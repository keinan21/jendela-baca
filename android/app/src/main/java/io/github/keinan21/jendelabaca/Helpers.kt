package io.github.keinan21.jendelabaca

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

    @Volatile private var gen = 0
    private var pending: (() -> Unit)? = null
    private var quiet = false

    /** Selama jari menyentuh gambar, terjemahan disembunyikan agar teks aslinya terlihat; dilepas = muncul lagi. */
    fun touch(ev: android.view.MotionEvent) {
        if (boxes == 0) return
        when (ev.actionMasked) {
            android.view.MotionEvent.ACTION_DOWN -> {
                val loc = IntArray(2); overlay.getLocationOnScreen(loc)
                val x = ev.rawX - loc[0]; val y = ev.rawY - loc[1]
                if (x >= 0 && y >= 0 && x <= overlay.width && y <= overlay.height) overlay.animate().alpha(0f).setDuration(90).start()
            }
            android.view.MotionEvent.ACTION_UP, android.view.MotionEvent.ACTION_CANCEL -> overlay.animate().alpha(1f).setDuration(140).start()
        }
    }

    fun clear() { gen++; main.post { overlay.animate().cancel(); overlay.alpha = 1f; boxes = 0; main.removeCallbacks(hideBanner); banner = null; overlay.removeAllViews(); overlay.visibility = View.GONE } }

    /** Pesan kecil di atas layar (lebih andal daripada Toast di beberapa HP). */
    private fun status(msg: String, autoHideMs: Long = 0) = main.post {
        val b = banner ?: TextView(act).also { t ->
            t.setTextColor(Color.WHITE); t.textSize = 14f
            val p = act.dp(12f).toInt(); t.setPadding(p * 2, p, p * 2, p)
            t.background = GradientDrawable().apply { setColor(Color.argb(230, 30, 27, 22)); cornerRadius = act.dp(20f) }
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

    private var regions: List<Rect> = emptyList()

    /** regions: area gambar (dalam piksel layar target) yang boleh diterjemahkan; kosong = seluruh layar. */
    private var target = "id"
    fun run(target: View, regs: List<Rect> = emptyList(), force: Boolean = false, quietMode: Boolean = false, tl: String = "id") {
        if (busy) { if (force) pending = { run(target, regs, true, quietMode, tl) } else status("Masih membaca tulisan…", 1500); return }
        if (showing && !force) { clear(); return }
        regions = regs; quiet = quietMode; this.target = tl
        busy = true
        gen++; boxes = 0
        main.removeCallbacks(hideBanner); overlay.removeAllViews(); overlay.visibility = View.GONE; banner = null
        val g = gen
        // tunggu satu frame agar lapisan lama benar-benar hilang dari layar sebelum diambil gambarnya
        main.postDelayed({ capture(target) { bmp ->
            if (g != gen) { finish(); return@capture }
            if (bmp == null) { finish(); if (!quiet) status("Layar tidak bisa dibaca", 3000); return@capture }
            status(if (quiet) "Menerjemahkan gambar…" else "Membaca tulisan di gambar…")
            recognizer.process(InputImage.fromBitmap(bmp, 0))
                .addOnSuccessListener { text ->
                    if (g != gen) { finish(); return@addOnSuccessListener }
                    val bl = text.textBlocks.filter { b -> b.boundingBox != null && b.text.count { it.isLetter() } >= 2 }
                        .filter { b -> regions.isEmpty() || regions.any { it.contains(b.boundingBox!!.centerX(), b.boundingBox!!.centerY()) } }
                    onText(bl, g)
                }
                .addOnFailureListener { finish(); if (!quiet) status("Gagal membaca tulisan: ${it.message}", 4000) }
        } }, 60)
    }

    private fun finish() {
        busy = false
        val p = pending; pending = null
        if (p != null) main.post(p)
    }

    /** Satu balon dialog = satu kelompok teks. */
    private class Bubble(var box: Rect, val lines: MutableList<String>, var lineH: Int)

    // Gabungkan potongan teks yang berdekatan (satu balon sering terbaca jadi beberapa potongan)
    private fun merge(blocks: List<com.google.mlkit.vision.text.Text.TextBlock>): List<Bubble> {
        val bs = blocks.map { b ->
            val box = Rect(b.boundingBox!!)
            val lh = maxOf(8, box.height() / maxOf(1, b.lines.size))
            Bubble(box, b.lines.map { it.text }.toMutableList(), lh)
        }.sortedBy { it.box.top }.toMutableList()
        var changed = true
        while (changed) {
            changed = false
            loop@ for (i in bs.indices) for (j in i + 1 until bs.size) {
                val a = bs[i]; val c = bs[j]
                val ovX = minOf(a.box.right, c.box.right) - maxOf(a.box.left, c.box.left)
                val minW = minOf(a.box.width(), c.box.width())
                val gapY = maxOf(c.box.top - a.box.bottom, a.box.top - c.box.bottom)
                val lh = maxOf(a.lineH, c.lineH)
                if (ovX > minW * 0.3 && gapY < lh * 0.9) {
                    val first = if (a.box.top <= c.box.top) a else c; val second = if (first === a) c else a
                    first.lines.addAll(second.lines); first.box.union(second.box); first.lineH = lh
                    bs.remove(second); changed = true; break@loop
                }
            }
        }
        return bs
    }

    // Efek suara (GRAAAH, VRRRN) dibiarkan apa adanya
    private fun isSfx(t: String): Boolean {
        val w = t.trim().split(Regex("\\s+"))
        return w.size == 1 && (Regex("(\\p{L})\\1{2,}").containsMatchIn(t) || t.count { it.isLetter() } <= 1)
    }

    private fun prepare(lines: List<String>): Pair<String, Boolean> {
        val sb = StringBuilder()
        for (l in lines) {
            val t = l.trim(); if (t.isEmpty()) continue
            if (sb.endsWith("-") && t.first().isLetter()) sb.setLength(sb.length - 1) else if (sb.isNotEmpty()) sb.append(' ')
            sb.append(t)
        }
        var text = sb.toString().replace(Regex("\\s+"), " ").replace(Regex("\\.{2,}"), "…")
        val letters = text.filter { it.isLetter() }
        val caps = letters.isNotEmpty() && letters.count { it.isUpperCase() } >= letters.length * 0.8
        if (caps) {
            // huruf kapital semua (gaya manga) membuat terjemahan kaku: ubah ke huruf kalimat dulu
            val low = text.lowercase()
            val out = StringBuilder(); var start = true
            for (ch in low) { if (start && ch.isLetter()) { out.append(ch.uppercaseChar()); start = false } else out.append(ch); if (ch in ".!?…") start = true }
            text = out.toString().replace(Regex("\\bi\\b"), "I").replace(Regex("\\bi'"), "I'")
        }
        return text to caps
    }

    private fun onText(blocks: List<com.google.mlkit.vision.text.Text.TextBlock>, g: Int) {
        if (blocks.isEmpty()) { finish(); if (quiet) { hideBanner.run(); return }; status(if (regions.isEmpty()) "Tidak ada tulisan yang terbaca di layar" else "Tidak ada tulisan yang terbaca di gambar", 3000); return }
        val bubbles = merge(blocks).filter { !isSfx(it.lines.joinToString(" ")) }
        if (bubbles.isEmpty()) { finish(); if (quiet) { hideBanner.run(); return }; status("Hanya ada efek suara, tidak ada yang perlu diterjemahkan", 3000); return }
        val prep = bubbles.map { prepare(it.lines) }
        status("Menerjemahkan ${bubbles.size} teks…")
        Translator.pool.execute {
            val res = try { Translator.translate(prep.map { it.first }, "auto", target) } catch (e: Exception) { List(prep.size) { null } }
            main.post {
                if (g != gen) { finish(); return@post }
                finish()
                overlay.removeAllViews(); banner = null; main.removeCallbacks(hideBanner)
                var shown = 0
                val W = overlay.width; val H = overlay.height
                bubbles.forEachIndexed { i, b ->
                    var r = res[i] ?: return@forEachIndexed
                    // tulisan yang sudah berbahasa tujuan tidak perlu ditutup
                    val norm = { x: String -> x.lowercase().replace(Regex("[^\\p{L}\\p{N}]+"), "") }
                    if (norm(r) == norm(prep[i].first)) return@forEachIndexed
                    if (prep[i].second) r = r.uppercase()
                    val box = Rect(b.box)
                    // beri ruang sedikit lebih lebar agar kata tidak terpotong di tengah
                    val growX = maxOf(act.dp(6f).toInt(), (box.width() * 0.12f).toInt()); val growY = act.dp(4f).toInt()
                    box.inset(-growX, -growY)
                    if (box.left < 0) box.offset(-box.left, 0); if (W > 0 && box.right > W) box.offset(W - box.right, 0)
                    box.left = maxOf(0, box.left); box.top = maxOf(0, box.top)
                    val pad = act.dp(3f).toInt()
                    // satu kata tidak boleh terpotong: ukuran huruf dihitung sendiri dengan StaticLayout,
                    // dipilih yang terbesar yang muat tinggi kotak DAN setiap pindah baris jatuh di spasi/tanda hubung.
                    val face = android.graphics.Typeface.create("sans-serif-condensed", android.graphics.Typeface.BOLD)
                    val sp = act.resources.displayMetrics.scaledDensity
                    val tp = android.text.TextPaint(android.graphics.Paint.ANTI_ALIAS_FLAG).apply { typeface = face }
                    fun clean(l: android.text.StaticLayout): Boolean {
                        for (li in 0 until l.lineCount - 1) {
                            val e = l.getLineEnd(li)
                            val prev = r.getOrNull(e - 1) ?: ' '; val next = r.getOrNull(e) ?: ' '
                            if (!(prev.isWhitespace() || prev == '-' || prev == '/' || prev == '\u2014' || next.isWhitespace())) return false
                        }
                        return true
                    }
                    fun layout(w: Int, px: Float): android.text.StaticLayout {
                        tp.textSize = px
                        return android.text.StaticLayout.Builder.obtain(r, 0, r.length, tp, maxOf(1, w))
                            .setAlignment(android.text.Layout.Alignment.ALIGN_CENTER)
                            .setBreakStrategy(android.text.Layout.BREAK_STRATEGY_BALANCED)
                            .setHyphenationFrequency(android.text.Layout.HYPHENATION_FREQUENCY_NONE)
                            .setIncludePad(false).build()
                    }
                    var chosen = 0f
                    for (attempt in 0..2) {
                        val iw = box.width() - pad * 2; val ih = maxOf(box.height(), act.dp(20f).toInt()) - pad * 2
                        var spv = 20f
                        while (spv >= 6f) {
                            val l = layout(iw, spv * sp)
                            if (l.height <= ih && clean(l)) { chosen = spv; break }
                            spv -= 0.5f
                        }
                        if (chosen >= 7f || (attempt == 2 && chosen > 0f)) break
                        // terlalu sempit: lebarkan kotak supaya kata terpanjang muat di ukuran 8sp
                        chosen = 0f
                        tp.textSize = 8f * sp
                        val longest = r.split(Regex("\\s+")).maxOfOrNull { tp.measureText(it) } ?: 0f
                        val need = maxOf((longest + pad * 2 + act.dp(4f)).toInt() - box.width(), act.dp(8f).toInt())
                        box.inset(-(need / 2 + 1), -act.dp(4f).toInt())
                        if (box.left < 0) box.offset(-box.left, 0); if (W > 0 && box.right > W) box.offset(W - box.right, 0)
                        box.left = maxOf(0, box.left); if (W > 0) box.right = minOf(W, box.right); box.top = maxOf(0, box.top)
                    }
                    if (chosen <= 0f) chosen = 6f
                    val tv = TextView(act)
                    tv.text = r
                    tv.setTextColor(Color.BLACK)
                    tv.gravity = Gravity.CENTER
                    tv.typeface = face
                    tv.setPadding(pad, pad, pad, pad)
                    tv.breakStrategy = android.text.Layout.BREAK_STRATEGY_BALANCED
                    tv.hyphenationFrequency = android.text.Layout.HYPHENATION_FREQUENCY_NONE
                    tv.background = GradientDrawable().apply { setColor(Color.argb(250, 255, 255, 255)); cornerRadius = act.dp(10f) }
                    tv.setTextSize(TypedValue.COMPLEX_UNIT_PX, chosen * sp)
                    tv.includeFontPadding = false
                    val lp = FrameLayout.LayoutParams(box.width(), maxOf(box.height(), act.dp(20f).toInt()))
                    lp.leftMargin = box.left; lp.topMargin = box.top
                    if (H > 0 && lp.topMargin + lp.height > H) lp.topMargin = maxOf(0, H - lp.height)
                    // kotak tidak menangkap sentuhan: geser/ketuk tetap sampai ke halaman di bawahnya
                    tv.isClickable = false; tv.isFocusable = false
                    overlay.addView(tv, lp); shown++
                }
                boxes = shown
                if (shown == 0) { if (!quiet) status(if (res.any { it != null }) "Tulisan di gambar sudah dalam bahasa ${if (target == "en") "Inggris" else "Indonesia"}" else "Terjemahan gagal. Periksa internet.", 3500); return@post }
                if (quiet) { overlay.visibility = View.VISIBLE; return@post }
                val close = TextView(act)
                close.text = "Tutup terjemahan gambar"
                close.setTextColor(Color.parseColor("#FFFFFF"))
                close.textSize = 13f
                val p = act.dp(10f).toInt()
                close.setPadding(p * 2, p, p * 2, p)
                close.background = GradientDrawable().apply { setColor(Color.parseColor("#2F5D50")); cornerRadius = act.dp(22f) }
                close.setOnClickListener { clear() }
                val clp = FrameLayout.LayoutParams(FrameLayout.LayoutParams.WRAP_CONTENT, FrameLayout.LayoutParams.WRAP_CONTENT, Gravity.BOTTOM or Gravity.CENTER_HORIZONTAL)
                clp.bottomMargin = act.dp(16f).toInt()
                overlay.addView(close, clp)
                overlay.visibility = View.VISIBLE
            }
        }
    }
}

data class OcrReq(val rects: List<Rect>, val force: Boolean, val quiet: Boolean, val tl: String)
fun parseReq(json: String?): OcrReq = try {
    val o = org.json.JSONObject(json ?: "{}"); OcrReq(parseRegions(json), o.optBoolean("force"), o.optBoolean("quiet"), o.optString("tl", "id").ifBlank { "id" })
} catch (e: Exception) { OcrReq(emptyList(), false, false, "id") }

/** Mengubah daftar area dari halaman web (piksel CSS) menjadi piksel layar. */
fun parseRegions(json: String?): List<Rect> = try {
    val o = org.json.JSONObject(json ?: "{}"); val dpr = o.optDouble("dpr", 1.0); val a = o.optJSONArray("rects") ?: JSONArray()
    List(a.length()) { i -> val r = a.getJSONArray(i); Rect((r.getDouble(0) * dpr).toInt(), (r.getDouble(1) * dpr).toInt(), (r.getDouble(2) * dpr).toInt(), (r.getDouble(3) * dpr).toInt()) }
} catch (e: Exception) { emptyList() }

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
