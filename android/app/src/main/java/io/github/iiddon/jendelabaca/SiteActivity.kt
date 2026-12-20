package io.github.iiddon.jendelabaca

import android.annotation.SuppressLint
import android.app.Activity
import android.content.Intent
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.net.Uri
import android.os.Bundle
import android.view.Gravity
import android.view.KeyEvent
import android.view.View
import android.view.ViewGroup
import android.view.inputmethod.EditorInfo
import android.view.inputmethod.InputMethodManager
import android.webkit.*
import android.widget.*
import androidx.webkit.WebViewCompat
import androidx.webkit.WebViewFeature
import org.json.JSONArray
import org.json.JSONObject

/** Browser di dalam aplikasi: situs dibuka utuh (skrip berjalan) lalu teksnya diterjemahkan langsung. */
class SiteActivity : Activity() {
    private lateinit var web: WebView
    private lateinit var url: EditText
    private lateinit var langBtn: TextView
    private lateinit var progress: ProgressBar
    private lateinit var overlay: FrameLayout
    private lateinit var ocr: ScreenTranslator
    private lateinit var speaker: Speaker
    private var lang = "id"
    private lateinit var script: String
    private lateinit var ocrBtn: ImageView
    private var auto = false
    private val autoRun = Runnable { if (auto) translateImages(true) }

    private fun paintOcrBtn() {
        ocrBtn.background = GradientDrawable().apply { setColor(if (auto) ACCENT else CARD); cornerRadius = dp(12f); if (!auto) setStroke(dp(2f).toInt(), ACCENT) }
        ocrBtn.setColorFilter(if (auto) Color.parseColor("#1A1530") else ACCENT)
    }
    private fun setAuto(on: Boolean) {
        auto = on; paintOcrBtn()
        getSharedPreferences("jb", MODE_PRIVATE).edit().putBoolean("ocrAuto", on).apply()
        toast(if (on) "Terjemahan gambar otomatis aktif" else "Terjemahan gambar dimatikan")
        main.removeCallbacks(autoRun); ocr.clear()
        if (on) translateImages(true)
    }
    /** Halaman berganti (gulir, geser, gambar baru dimuat): hapus terjemahan lama, terjemahkan lagi bila otomatis. */
    private fun pageChanged() {
        if (ocr.showing) ocr.clear()
        main.removeCallbacks(autoRun)
        if (auto) main.postDelayed(autoRun, 700)
    }

    private val BG = Color.parseColor("#141A33")
    private val CARD = Color.parseColor("#232A4A")
    private val ACCENT = Color.parseColor("#F2B544")
    private val TEXT = Color.parseColor("#EEF0F7")

    private fun chip(label: String, filled: Boolean = false, onClick: () -> Unit): TextView {
        val t = TextView(this)
        t.text = label; t.textSize = 13f; t.typeface = Typeface.DEFAULT_BOLD; t.gravity = Gravity.CENTER
        t.setTextColor(if (filled) Color.parseColor("#1A1530") else TEXT)
        val p = dp(10f).toInt(); t.setPadding(p, 0, p, 0)
        t.minWidth = dp(44f).toInt(); t.minHeight = dp(40f).toInt()
        t.background = GradientDrawable().apply { setColor(if (filled) ACCENT else CARD); cornerRadius = dp(12f) }
        t.setOnClickListener { onClick() }
        return t
    }

    @SuppressLint("SetJavaScriptEnabled", "JavascriptInterface")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        lang = intent.getStringExtra("lang") ?: "id"
        script = assets.open("jb-translate.js").bufferedReader().use { it.readText() }
        window.statusBarColor = BG; window.navigationBarColor = BG

        val root = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setBackgroundColor(BG) }
        val bar = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER_VERTICAL
            val p = dp(8f).toInt(); setPadding(p, p, p, p)
        }
        val gap = dp(6f).toInt()
        fun add(v: View, w: Int = ViewGroup.LayoutParams.WRAP_CONTENT, weight: Float = 0f) {
            val lp = LinearLayout.LayoutParams(w, dp(40f).toInt(), weight); lp.marginEnd = gap; bar.addView(v, lp)
        }
        add(chip("✕") { finish() })
        url = EditText(this).apply {
            setSingleLine(); textSize = 14f; setTextColor(TEXT); setHintTextColor(Color.parseColor("#8E95B5"))
            hint = "Alamat situs"; imeOptions = EditorInfo.IME_ACTION_GO; inputType = android.text.InputType.TYPE_TEXT_VARIATION_URI
            val p = dp(12f).toInt(); setPadding(p, 0, p, 0)
            background = GradientDrawable().apply { setColor(CARD); cornerRadius = dp(12f) }
            setOnEditorActionListener { _, a, e -> if (a == EditorInfo.IME_ACTION_GO || e?.keyCode == KeyEvent.KEYCODE_ENTER) { go(text.toString()); true } else false }
            setSelectAllOnFocus(true)
        }
        add(url, 0, 1f)
        langBtn = chip(if (lang == "id") "ID" else "EN", true) { toggleLang() }
        add(langBtn)
        ocrBtn = ImageView(this).apply {
            setImageResource(R.drawable.ic_translate_image)
            contentDescription = "Terjemahan gambar otomatis"
            scaleType = ImageView.ScaleType.CENTER
            isClickable = true; isFocusable = true
            setOnClickListener { setAuto(!auto) }
        }
        auto = getSharedPreferences("jb", MODE_PRIVATE).getBoolean("ocrAuto", false)
        paintOcrBtn()
        add(ocrBtn, dp(48f).toInt())
        val lpLast = bar.getChildAt(bar.childCount - 1).layoutParams as LinearLayout.LayoutParams; lpLast.marginEnd = 0
        root.addView(bar)

        progress = ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal).apply { max = 100; progressTintList = android.content.res.ColorStateList.valueOf(ACCENT) }
        root.addView(progress, LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, dp(3f).toInt()))

        val frame = FrameLayout(this)
        web = WebView(this)
        overlay = FrameLayout(this).apply { visibility = View.GONE }
        frame.addView(web, FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT))
        frame.addView(overlay, FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT))
        root.addView(frame, LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f))
        setContentView(root)

        speaker = Speaker(this) { _, _ -> }
        ocr = ScreenTranslator(this, overlay)

        with(web.settings) {
            javaScriptEnabled = true; domStorageEnabled = true; databaseEnabled = true
            loadWithOverviewMode = true; useWideViewPort = true
            builtInZoomControls = true; displayZoomControls = false; setSupportZoom(true)
            mediaPlaybackRequiresUserGesture = true
            userAgentString = userAgentString.replace("; wv", "")
        }
        CookieManager.getInstance().setAcceptThirdPartyCookies(web, true)
        web.addJavascriptInterface(SiteBridge(), "JBSite")
        val start = "window.__jbLang=" + JSONObject.quote(lang) + ";\n" + script
        val early = WebViewFeature.isFeatureSupported(WebViewFeature.DOCUMENT_START_SCRIPT)
        if (early) WebViewCompat.addDocumentStartJavaScript(web, "window.__jbLang=window.__jbLang||" + JSONObject.quote(lang) + ";\n" + script, setOf("*"))
        web.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(view: WebView, req: WebResourceRequest): Boolean {
                val s = req.url.scheme ?: ""
                if (s == "http" || s == "https") return false
                try { startActivity(Intent(Intent.ACTION_VIEW, req.url)) } catch (_: Exception) {}
                return true
            }
            override fun onPageStarted(view: WebView, u: String, favicon: android.graphics.Bitmap?) { url.setText(u); ocr.clear(); main.removeCallbacks(autoRun) }
            override fun onPageFinished(view: WebView, u: String) {
                url.setText(u)
                view.evaluateJavascript("window.__jbLang=" + JSONObject.quote(lang) + ";", null)
                view.evaluateJavascript(start, null)
            }
        }
        web.webChromeClient = object : WebChromeClient() {
            override fun onProgressChanged(view: WebView, p: Int) { progress.progress = p; progress.visibility = if (p >= 100) View.INVISIBLE else View.VISIBLE }
        }
        web.setOnScrollChangeListener { _, _, _, _, _ -> pageChanged() }
        go(intent.getStringExtra("url") ?: "https://en.wikipedia.org")
    }

    private fun go(raw: String) {
        var u = raw.trim(); if (u.isEmpty()) return
        if (!u.matches(Regex("^https?://.*", RegexOption.IGNORE_CASE))) {
            u = if (!u.contains(" ") && u.contains(".")) "https://$u" else "https://html.duckduckgo.com/html/?q=" + Uri.encode(u)
        }
        (getSystemService(INPUT_METHOD_SERVICE) as InputMethodManager).hideSoftInputFromWindow(url.windowToken, 0)
        url.clearFocus()
        web.loadUrl(u)
    }

    // hanya gambar yang terlihat di layar (bukan menu/tulisan situs yang sudah diterjemahkan)
    private fun translateImages(force: Boolean = false) {
        if (ocr.showing && !force) { ocr.clear(); return }
        val js = "(function(){var v=window.visualViewport||{offsetLeft:0,offsetTop:0,scale:1},H=innerHeight,W=innerWidth,o=[];" +
            "document.querySelectorAll('img,canvas,video').forEach(function(e){var r=e.getBoundingClientRect();" +
            "if(r.width>100&&r.height>100&&r.bottom>0&&r.top<H&&r.right>0&&r.left<W){var s=v.scale||1;" +
            "o.push([(Math.max(0,r.left)-v.offsetLeft)*s,(Math.max(0,r.top)-v.offsetTop)*s,(Math.min(W,r.right)-v.offsetLeft)*s,(Math.min(H,r.bottom)-v.offsetTop)*s])}});" +
            "return JSON.stringify({dpr:devicePixelRatio,rects:o})})()"
        web.evaluateJavascript(js) { res ->
            val raw = try { org.json.JSONTokener(res).nextValue() as? String } catch (e: Exception) { null }
            val r = parseRegions(raw)
            if (force && r.isEmpty()) return@evaluateJavascript
            ocr.run(web, r, force, force, lang)
        }
    }

    private fun toggleLang() {
        lang = if (lang == "id") "en" else "id"
        langBtn.text = if (lang == "id") "ID" else "EN"
        web.evaluateJavascript("window.__jbLang=" + JSONObject.quote(lang) + ";window.__jbtSetLang&&window.__jbtSetLang(" + JSONObject.quote(lang) + ")", null)
        ocr.clear(); main.removeCallbacks(autoRun); if (auto) main.postDelayed(autoRun, 300)
    }

    override fun dispatchTouchEvent(ev: android.view.MotionEvent): Boolean {
        ocr.touch(ev)
        return super.dispatchTouchEvent(ev)
    }

    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
        when {
            ocr.showing -> ocr.clear()
            web.canGoBack() -> web.goBack()
            else -> finish()
        }
    }

    override fun onResume() { super.onResume(); web.onResume() }
    override fun onPause() { web.onPause(); super.onPause() }
    override fun onDestroy() { speaker.shutdown(); (web.parent as? ViewGroup)?.removeView(web); web.destroy(); super.onDestroy() }

    inner class SiteBridge {
        @JavascriptInterface fun translate(id: String, json: String) {
            Translator.pool.execute {
                val texts = try { JSONArray(json).let { a -> List(a.length()) { a.optString(it) } } } catch (e: Exception) { emptyList() }
                val res = try { Translator.translate(texts, "auto", "id") } catch (e: Exception) { List(texts.size) { null } }
                val arr = JSONArray(); res.forEach { arr.put(it ?: JSONObject.NULL) }
                main.post { web.evaluateJavascript("window.__jbtDone&&window.__jbtDone(" + JSONObject.quote(id) + "," + arr + ")", null) }
            }
        }
        @JavascriptInterface fun pageChanged() { main.post { this@SiteActivity.pageChanged() } }
        @JavascriptInterface fun lookup(word: String, ctx: String, shown: String, title: String) {
            main.post { WordBook.lookupAndShow(this@SiteActivity, word, ctx, shown, title, speaker) }
        }
    }
}
