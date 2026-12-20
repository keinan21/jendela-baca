package io.github.iiddon.jendelabaca

import android.app.Activity
import android.app.AlertDialog
import android.content.Context
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Rect
import android.graphics.drawable.GradientDrawable
import android.os.Handler
import android.os.Looper
import android.speech.tts.TextToSpeech
import android.speech.tts.UtteranceProgressListener
import android.util.TypedValue
import android.view.Gravity
import android.view.PixelCopy
import android.view.View
import android.widget.FrameLayout
import android.widget.TextView
import android.widget.Toast
import com.google.mlkit.vision.common.InputImage
import com.google.mlkit.vision.text.TextRecognition
import com.google.mlkit.vision.text.latin.TextRecognizerOptions
import org.json.JSONArray
import org.json.JSONObject
import java.util.Locale

val main = Handler(Looper.getMainLooper())
fun Context.dp(v: Float) = TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, v, resources.displayMetrics)
fun Context.toast(m: String) = main.post { Toast.makeText(this, m, Toast.LENGTH_SHORT).show() }

/** Suara bawaan Android (Text-to-Speech). */
class Speaker(ctx: Context, private val onEnd: (String, Boolean) -> Unit) : TextToSpeech.OnInitListener {
    private val tts = TextToSpeech(ctx.applicationContext, this)
    private var ready = false
    private val queue = ArrayList<() -> Unit>()
    override fun onInit(status: Int) {
        ready = status == TextToSpeech.SUCCESS
        tts.setOnUtteranceProgressListener(object : UtteranceProgressListener() {
            override fun onStart(id: String?) {}
            override fun onDone(id: String?) { if (id != null) onEnd(id, true) }
            @Deprecated("") override fun onError(id: String?) { if (id != null) onEnd(id, true) }
            override fun onStop(id: String?, interrupted: Boolean) { if (id != null) onEnd(id, false) }
        })
        synchronized(queue) { queue.forEach { it() }; queue.clear() }
    }
    fun speak(id: String, text: String, lang: String, rate: Float) {
        val job: () -> Unit = {
            if (!ready) onEnd(id, false) else {
                tts.language = Locale.forLanguageTag(lang)
                tts.setSpeechRate(rate)
                val t = if (text.length > 3900) text.substring(0, 3900) else text
                tts.speak(t, TextToSpeech.QUEUE_FLUSH, null, id)
                Unit
            }
        }
        synchronized(queue) { if (!ready && queue.size < 5) { queue.add(job); return } }
        job()
    }
    fun stop() { try { tts.stop() } catch (_: Exception) {} }
    fun shutdown() { try { tts.shutdown() } catch (_: Exception) {} }
}

/** Membaca tulisan di layar (termasuk di dalam gambar) lalu menempelkan terjemahannya di atasnya. */
class ScreenTranslator(private val act: Activity, private val overlay: FrameLayout) {
    private val recognizer = TextRecognition.getClient(TextRecognizerOptions.DEFAULT_OPTIONS)
    @Volatile private var busy = false
    private var boxes = 0
    val showing get() = boxes > 0
    private var banner: TextView? = null
    private val hideBanner = Runnable { banner?.let { overlay.removeView(it) }; banner = null; if (overlay.childCount == 0) overlay.visibility = View.GONE }

    fun clear() { main.post { boxes = 0; main.removeCallbacks(hideBanner); banner = null; overlay.removeAllViews(); overlay.visibility = View.GONE } }

    /** Pesan kecil di atas layar (lebih andal daripada Toast di beberapa HP). */
    private fun status(msg: String, autoHideMs: Long = 0) = main.post {
        val b = banner ?: TextView(act).also { t ->
            t.setTextColor(Color.WHITE); t.textSize = 14f
            val p = act.dp(12f).toInt(); t.setPadding(p * 2, p, p * 2, p)
            t.background = GradientDrawable().apply { setColor(Color.argb(230, 20, 26, 51)); cornerRadius = act.dp(20f) }
            val lp = FrameLayout.LayoutParams(FrameLayout.LayoutParams.WRAP_CONTENT, FrameLayout.LayoutParams.WRAP_CONTENT, Gravity.TOP or Gravity.CENTER_HORIZONTAL)
            lp.topMargin = act.dp(14f).toInt()
            overlay.addView(t, lp); banner = t
        }
        b.text = msg
        overlay.visibility = View.VISIBLE
        main.removeCallbacks(hideBanner)
        if (autoHideMs > 0) main.postDelayed(hideBanner, autoHideMs)
    }

    private fun capture(target: View, cb: (Bitmap?) -> Unit) {
        val w = target.width; val h = target.height
        if (w <= 0 || h <= 0) { cb(null); return }
        val bmp = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
        val loc = IntArray(2); target.getLocationInWindow(loc)
        try {
            // PixelCopy mengambil piksel yang benar-benar tampil di layar (gambar, kanvas, video)
            PixelCopy.request(act.window, Rect(loc[0], loc[1], loc[0] + w, loc[1] + h), bmp, { r ->
                if (r == PixelCopy.SUCCESS) cb(bmp) else cb(drawFallback(target, bmp))
            }, main)
        } catch (e: Exception) { cb(drawFallback(target, bmp)) }
    }
    private fun drawFallback(target: View, bmp: Bitmap): Bitmap? = try { target.draw(Canvas(bmp)); bmp } catch (e: Exception) { null }

    fun run(target: View) {
        if (busy) { status("Masih membaca tulisan…", 1500); return }
        if (showing) { clear(); return }
        busy = true
        overlay.removeAllViews(); overlay.visibility = View.GONE; banner = null
        capture(target) { bmp ->
            if (bmp == null) { busy = false; status("Layar tidak bisa dibaca", 3000); return@capture }
            status("Membaca tulisan di gambar…")
            recognizer.process(InputImage.fromBitmap(bmp, 0))
                .addOnSuccessListener { text -> onText(text.textBlocks.filter { b -> b.boundingBox != null && b.text.count { it.isLetter() } >= 2 }) }
                .addOnFailureListener { busy = false; status("Gagal membaca tulisan: ${it.message}", 4000) }
        }
    }

    private fun onText(blocks: List<com.google.mlkit.vision.text.Text.TextBlock>) {
        if (blocks.isEmpty()) { busy = false; status("Tidak ada tulisan yang terbaca di layar", 3000); return }
        status("Menerjemahkan ${blocks.size} teks…")
        val texts = blocks.map { b -> b.lines.joinToString(" ") { it.text }.replace(Regex("-\\s+(?=[a-zA-Z])"), "") }
        Translator.pool.execute {
            val res = try { Translator.translate(texts, "auto", "id") } catch (e: Exception) { List(texts.size) { null } }
            main.post {
                busy = false
                overlay.removeAllViews(); banner = null; main.removeCallbacks(hideBanner)
                var shown = 0
                blocks.forEachIndexed { i, b ->
                    val r = res[i] ?: return@forEachIndexed
                    val box = b.boundingBox!!
                    val pad = act.dp(3f).toInt()
                    val tv = TextView(act)
                    tv.text = r
                    tv.setTextColor(Color.BLACK)
                    tv.gravity = Gravity.CENTER
                    tv.setPadding(pad, pad, pad, pad)
                    tv.background = GradientDrawable().apply { setColor(Color.argb(245, 255, 255, 255)); cornerRadius = act.dp(6f); setStroke(1, Color.argb(60, 0, 0, 0)) }
                    tv.setAutoSizeTextTypeUniformWithConfiguration(6, 22, 1, TypedValue.COMPLEX_UNIT_SP)
                    val lp = FrameLayout.LayoutParams(box.width() + pad * 2, maxOf(box.height() + pad * 2, act.dp(18f).toInt()))
                    lp.leftMargin = maxOf(0, box.left - pad); lp.topMargin = maxOf(0, box.top - pad)
                    tv.setOnClickListener { clear() }
                    overlay.addView(tv, lp); shown++
                }
                boxes = shown
                if (shown == 0) { status("Terjemahan gagal. Periksa internet.", 3500); return@post }
                val close = TextView(act)
                close.text = "Tutup terjemahan gambar"
                close.setTextColor(Color.parseColor("#1A1530"))
                close.textSize = 13f
                val p = act.dp(10f).toInt()
                close.setPadding(p * 2, p, p * 2, p)
                close.background = GradientDrawable().apply { setColor(Color.parseColor("#F2B544")); cornerRadius = act.dp(22f) }
                close.setOnClickListener { clear() }
                val clp = FrameLayout.LayoutParams(FrameLayout.LayoutParams.WRAP_CONTENT, FrameLayout.LayoutParams.WRAP_CONTENT, Gravity.BOTTOM or Gravity.CENTER_HORIZONTAL)
                clp.bottomMargin = act.dp(16f).toInt()
                overlay.addView(close, clp)
                overlay.visibility = View.VISIBLE
            }
        }
    }
}

/** Kamus kata: mencari arti, menampilkan dialog, dan menyimpan ke kosakata. */
object WordBook {
    private fun prefs(c: Context) = c.getSharedPreferences("jb", Context.MODE_PRIVATE)

    fun save(c: Context, w: JSONObject) {
        val p = prefs(c)
        val arr = try { JSONArray(p.getString("words", "[]")) } catch (_: Exception) { JSONArray() }
        arr.put(w)
        p.edit().putString("words", arr.toString()).apply()
    }
    fun take(c: Context): String {
        val p = prefs(c); val s = p.getString("words", "[]") ?: "[]"
        p.edit().putString("words", "[]").apply(); return s
    }

    private fun matchIn(ctx: String, cand: String): Boolean {
        val ws = cand.trim().split(Regex("\\s+")); if (ws.isEmpty() || ws[0].isEmpty()) return false
        val f = if (ws[0].length > 3) Regex.escape(ws[0].removeSuffix("e")) + "\\w{0,4}" else Regex.escape(ws[0])
        val rest = ws.drop(1).joinToString("\\s+") { Regex.escape(it) }
        return Regex("\\b$f${if (rest.isNotEmpty()) "\\s+$rest" else ""}\\b", RegexOption.IGNORE_CASE).containsMatchIn(ctx)
    }

    fun lookupAndShow(act: Activity, word: String, ctx: String, shown: String, source: String, speaker: Speaker?) {
        act.toast("Mencari arti \"$word\"…")
        Translator.pool.execute {
            try {
                var en = word; var fromId: String? = null
                if (shown == "id") {
                    val r = Translator.lookup(word, "id", "en")
                    val cands = listOf(r.main) + r.pos.flatMap { it.second }
                    fromId = word
                    en = cands.firstOrNull { it.isNotBlank() && matchIn(ctx, it) } ?: r.main.ifBlank { word }
                    if (word == word.lowercase()) en = en.lowercase()
                }
                val e = Translator.lookup(en, "en", "id")
                val sent = Regex("[^.!?]+[.!?]*").findAll(ctx).map { it.value.trim() }.firstOrNull { Regex("\\b" + Regex.escape(en), RegexOption.IGNORE_CASE).containsMatchIn(it) } ?: ""
                val sb = StringBuilder()
                if (fromId != null && !fromId.equals(en, true)) sb.append("dari kata Indonesia \"$fromId\"\n\n")
                sb.append(e.main)
                e.pos.take(3).forEach { (p, t) -> sb.append("\n\n").append(Translator.POS_ID[p] ?: p).append(": ").append(t.joinToString(", ")) }
                if (sent.isNotEmpty()) sb.append("\n\n\"").append(sent).append("\"")
                main.post {
                    if (act.isFinishing) return@post
                    AlertDialog.Builder(act)
                        .setTitle(if (e.ph.isNotEmpty()) "$en  /${e.ph}/" else en)
                        .setMessage(sb.toString())
                        .setPositiveButton("Simpan ke Kosakata") { _, _ ->
                            val w = JSONObject()
                            w.put("w", en.lowercase()); w.put("word", en); w.put("tr", e.main); w.put("ph", e.ph)
                            w.put("pos", e.pos.take(2).joinToString(" · ") { (p, t) -> (Translator.POS_ID[p] ?: p) + ": " + t.take(4).joinToString(", ") })
                            w.put("ex", sent); w.put("src", source); w.put("bookId", JSONObject.NULL)
                            w.put("added", System.currentTimeMillis()); w.put("box", 0); w.put("due", System.currentTimeMillis() + 86_400_000L)
                            save(act, w); act.toast("Tersimpan ke Kosakata")
                        }
                        .setNeutralButton("Dengarkan") { _, _ -> speaker?.speak("w" + System.nanoTime(), en, "en-US", 0.9f) }
                        .setNegativeButton("Tutup", null)
                        .show()
                }
            } catch (ex: Exception) { act.toast("Arti kata belum bisa diambil. Periksa internet.") }
        }
    }
}
