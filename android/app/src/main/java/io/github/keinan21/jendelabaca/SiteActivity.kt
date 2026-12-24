package io.github.keinan21.jendelabaca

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
    private lateinit var top: LinearLayout
    private lateinit var tab: View
    private var barShown = true
    private val hideRun = Runnable { hideBar() }

    /** Bilah atas melayang di atas halaman dan sembunyi sendiri supaya situs tampil penuh. */
    private fun showBar(stay: Boolean = false) {
        main.removeCallbacks(hideRun)
        if (!barShown) {
            barShown = true
            top.animate().translationY(0f).setDuration(160).start()
            tab.animate().alpha(0f).setDuration(120).withEndAction { if (barShown) tab.visibility = View.GONE }.start()
        }
        if (!stay) main.postDelayed(hideRun, 2500)
    }
    private fun hideBar() {
        main.removeCallbacks(hideRun)
        if (!barShown || url.hasFocus() || progress.visibility == View.VISIBLE) { if (barShown && !url.hasFocus()) main.postDelayed(hideRun, 1200); return }
        barShown = false
        top.animate().translationY(-top.height.toFloat()).setDuration(180).start()
        tab.alpha = 0f; tab.visibility = View.VISIBLE; tab.animate().alpha(1f).setDuration(180).start()
    }
    private fun scrolled(dy: Int) {
        if (dy > 6 && barShown) hideBar()
        else if (dy < -10 && !barShown) showBar()
    }

    private var adOn = true
    private var pageDone = false
    private lateinit var adBtn: ImageView
    private fun paintAdBtn() {
        adBtn.background = GradientDrawable().apply { setColor(if (adOn) ACCENT else CARD); cornerRadius = dp(12f); if (!adOn) setStroke(dp(1f).toInt(), LINE) }
        adBtn.setColorFilter(if (adOn) ON else MUTED)
        adBtn.contentDescription = if (adOn) "Blokir iklan: aktif" else "Blokir iklan: mati"
    }
    private fun note(m: String) { Toast.makeText(this, m, Toast.LENGTH_SHORT).show() }
    private var lastNote = 0L
    private fun blockedNote(m: String) { val t = System.currentTimeMillis(); if (t - lastNote > 2500) { lastNote = t; main.post { note(m) } } }
    private fun curHost(): String? = try { Uri.parse(web.url ?: "").host } catch (e: Exception) { null }

    private fun paintOcrBtn() {
        ocrBtn.background = GradientDrawable().apply { setColor(if (auto) ACCENT else CARD); cornerRadius = dp(12f); if (!auto) setStroke(dp(1f).toInt(), LINE) }
        ocrBtn.setColorFilter(if (auto) ON else MUTED)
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

    private val BG = Color.parseColor("#F6F3EC")
    private val CARD = Color.parseColor("#FFFDF8")
    private val ACCENT = Color.parseColor("#2F5D50")
    private val TEXT = Color.parseColor("#1E1B16")
    private val ON = Color.parseColor("#FFFFFF")
    private val MUTED = Color.parseColor("#6F685C")
    private val LINE = Color.parseColor("#D8D1C2")

    private fun chip(label: String, filled: Boolean = false, onClick: () -> Unit): TextView {
        val t = TextView(this)
        t.text = label; t.textSize = 13f; t.typeface = Typeface.DEFAULT_BOLD; t.gravity = Gravity.CENTER
        t.setTextColor(if (filled) ON else TEXT)
        val p = dp(10f).toInt(); t.setPadding(p, 0, p, 0)
        t.minWidth = dp(44f).toInt(); t.minHeight = dp(40f).toInt()
        t.background = GradientDrawable().apply { setColor(if (filled) ACCENT else CARD); cornerRadius = dp(12f); if (!filled) setStroke(dp(1f).toInt(), LINE) }
        t.setOnClickListener { onClick() }
        return t
    }

    @SuppressLint("SetJavaScriptEnabled", "JavascriptInterface")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        lang = intent.getStringExtra("lang") ?: "id"
        script = assets.open("jb-translate.js").bufferedReader().use { it.readText() }
        window.statusBarColor = BG; window.navigationBarColor = BG
        @Suppress("DEPRECATION")
        window.decorView.systemUiVisibility = window.decorView.systemUiVisibility or
            View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR or View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR

        val root = FrameLayout(this).apply { setBackgroundColor(BG) }
        top = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setBackgroundColor(BG); elevation = dp(4f) }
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
            setSingleLine(); textSize = 14f; setTextColor(TEXT); setHintTextColor(MUTED)
            hint = "Alamat situs"; imeOptions = EditorInfo.IME_ACTION_GO; inputType = android.text.InputType.TYPE_TEXT_VARIATION_URI
            val p = dp(12f).toInt(); setPadding(p, 0, p, 0)
            background = GradientDrawable().apply { setColor(CARD); cornerRadius = dp(12f); setStroke(dp(1f).toInt(), LINE) }
            setOnEditorActionListener { _, a, e -> if (a == EditorInfo.IME_ACTION_GO || e?.keyCode == KeyEvent.KEYCODE_ENTER) { go(text.toString()); true } else false }
            setSelectAllOnFocus(true)
            setOnFocusChangeListener { _, f -> if (f) showBar(true) else main.postDelayed(hideRun, 2500) }
        }
        add(url, 0, 1f)
        langBtn = chip(if (lang == "id") "ID" else "EN", true) { toggleLang() }
        add(langBtn)
        AdBlock.init(this)
        adOn = getSharedPreferences("jb", MODE_PRIVATE).getBoolean("adblock", true)
        adBtn = ImageView(this).apply {
            setImageResource(R.drawable.ic_shield); scaleType = ImageView.ScaleType.CENTER
            isClickable = true; isFocusable = true
            setOnClickListener {
                adOn = !adOn; getSharedPreferences("jb", MODE_PRIVATE).edit().putBoolean("adblock", adOn).apply()
                paintAdBtn(); note(if (adOn) "Blokir iklan aktif" else "Blokir iklan dimatikan untuk sementara"); web.reload()
            }
        }
        paintAdBtn()
        add(adBtn, dp(44f).toInt())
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
        bar.setOnTouchListener { _, _ -> showBar(); false }
        top.addView(bar)

        progress = ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal).apply { max = 100; progressTintList = android.content.res.ColorStateList.valueOf(ACCENT) }
        top.addView(progress, LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, dp(3f).toInt()))

        val frame = FrameLayout(this)
        web = WebView(this)
        overlay = FrameLayout(this).apply { visibility = View.GONE }
        frame.addView(web, FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT))
        frame.addView(overlay, FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT))
        root.addView(frame, FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT))
        root.addView(top, FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT, Gravity.TOP))
        // pil kecil di atas untuk memunculkan bilah lagi
        tab = FrameLayout(this).apply {
            visibility = View.GONE; contentDescription = "Tampilkan bilah alamat"; isClickable = true
            val pill = View(this@SiteActivity).apply { background = GradientDrawable().apply { setColor(Color.argb(170, 30, 27, 22)); cornerRadius = dp(8f); setStroke(dp(1f).toInt(), Color.argb(120, 47, 93, 80)) } }
            addView(pill, FrameLayout.LayoutParams(dp(56f).toInt(), dp(8f).toInt(), Gravity.CENTER))
            setOnClickListener { showBar() }
        }
        root.addView(tab, FrameLayout.LayoutParams(dp(96f).toInt(), dp(28f).toInt(), Gravity.TOP or Gravity.CENTER_HORIZONTAL))
        setContentView(root)

        speaker = Speaker(this) { _, _ -> }
        ocr = ScreenTranslator(this, overlay)

        with(web.settings) {
            javaScriptEnabled = true; domStorageEnabled = true; databaseEnabled = true
            loadWithOverviewMode = true; useWideViewPort = true
            builtInZoomControls = true; displayZoomControls = false; setSupportZoom(true)
            mediaPlaybackRequiresUserGesture = true
            setSupportMultipleWindows(true); javaScriptCanOpenWindowsAutomatically = false
            userAgentString = userAgentString.replace("; wv", "")
        }
        CookieManager.getInstance().setAcceptThirdPartyCookies(web, true)
        web.addJavascriptInterface(SiteBridge(), "JBSite")
        val start = "window.__jbLang=" + JSONObject.quote(lang) + ";\n" + script
        val early = WebViewFeature.isFeatureSupported(WebViewFeature.DOCUMENT_START_SCRIPT)
        if (early) WebViewCompat.addDocumentStartJavaScript(web, "window.__jbLang=window.__jbLang||" + JSONObject.quote(lang) + ";\n" + script, setOf("*"))
        val cosmetic = "if(!window.JBSite||!JBSite.adOn||JBSite.adOn()){" + AdBlock.COSMETIC + "}"
        if (early) WebViewCompat.addDocumentStartJavaScript(web, cosmetic, setOf("*"))
        web.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(view: WebView, req: WebResourceRequest): Boolean {
                val s = req.url.scheme ?: ""
                if (s == "http" || s == "https") {
                    if (!adOn || !req.isForMainFrame) return false
                    val h = req.url.host; val c = curHost()
                    if (AdBlock.isAd(h)) { blockedNote("Iklan diblokir"); return true }
                    if (AdBlock.isShop(h) && !AdBlock.isShop(c)) { blockedNote("Pengalihan ke toko online diblokir"); return true }
                    // lompat ke situs lain tanpa ketukan (setelah halaman selesai dimuat) = pola iklan pengalihan
                    if (pageDone && !req.hasGesture() && !req.isRedirect && c != null && AdBlock.site(h) != AdBlock.site(c)) { blockedNote("Pengalihan otomatis diblokir"); return true }
                    return false
                }
                if (s == "mailto" || s == "tel" || s == "sms" || !adOn) { try { startActivity(Intent(Intent.ACTION_VIEW, req.url)) } catch (_: Exception) {}; return true }
                blockedNote("Membuka aplikasi lain diblokir (iklan)")
                return true
            }
            override fun shouldInterceptRequest(view: WebView, req: WebResourceRequest): WebResourceResponse? {
                if (adOn && AdBlock.isAd(req.url.host)) { AdBlock.blocked++; return AdBlock.empty() }
                return null
            }
            override fun onPageStarted(view: WebView, u: String, favicon: android.graphics.Bitmap?) { pageDone = false; url.setText(u); ocr.clear(); main.removeCallbacks(autoRun); showBar() }
            override fun onPageFinished(view: WebView, u: String) {
                main.postDelayed({ pageDone = true }, 1500)
                if (adOn && !early) view.evaluateJavascript(AdBlock.COSMETIC, null)
                url.setText(u); if (barShown) { main.removeCallbacks(hideRun); main.postDelayed(hideRun, 2500) }
                view.evaluateJavascript("window.__jbLang=" + JSONObject.quote(lang) + ";", null)
                view.evaluateJavascript(start, null)
            }
        }
        web.webChromeClient = object : WebChromeClient() {
            // jendela baru (window.open / target=_blank): iklan diblokir, tautan biasa dibuka di sini
            override fun onCreateWindow(view: WebView, isDialog: Boolean, isUserGesture: Boolean, resultMsg: android.os.Message): Boolean {
                if (adOn && !isUserGesture) { blockedNote("Jendela iklan diblokir"); return false }
                val tmp = WebView(this@SiteActivity)
                tmp.webViewClient = object : WebViewClient() {
                    var done = false
                    private fun take(u: Uri?) {
                        if (done || u == null) return; done = true
                        val h = u.host; val c = curHost()
                        val bad = adOn && (AdBlock.isAd(h) || (AdBlock.isShop(h) && !AdBlock.isShop(c)) || (c != null && AdBlock.site(h) != AdBlock.site(c)))
                        if (bad) blockedNote("Jendela iklan diblokir")
                        else if (u.scheme == "http" || u.scheme == "https") web.loadUrl(u.toString())
                        else if (!adOn) try { startActivity(Intent(Intent.ACTION_VIEW, u)) } catch (_: Exception) {}
                        main.post { try { tmp.stopLoading(); tmp.destroy() } catch (_: Exception) {} }
                    }
                    override fun shouldOverrideUrlLoading(v: WebView, r: WebResourceRequest): Boolean { take(r.url); return true }
                    override fun onPageStarted(v: WebView, u: String, f: android.graphics.Bitmap?) { take(Uri.parse(u)) }
                }
                (resultMsg.obj as WebView.WebViewTransport).webView = tmp
                resultMsg.sendToTarget()
                main.postDelayed({ try { tmp.destroy() } catch (_: Exception) {} }, 8000)
                return true
            }
            override fun onProgressChanged(view: WebView, p: Int) { progress.progress = p; progress.visibility = if (p >= 100) View.INVISIBLE else View.VISIBLE }
        }
        web.setOnScrollChangeListener { _, _, y, _, oy -> pageChanged(); scrolled(y - oy) }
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
            url.hasFocus() -> { url.clearFocus(); (getSystemService(INPUT_METHOD_SERVICE) as InputMethodManager).hideSoftInputFromWindow(url.windowToken, 0) }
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
        @JavascriptInterface fun adOn(): Boolean = this@SiteActivity.adOn
        @JavascriptInterface fun onScroll(dy: Int) { main.post { scrolled(dy) } }
        @JavascriptInterface fun lookup(word: String, ctx: String, shown: String, title: String) {
            main.post { WordBook.lookupAndShow(this@SiteActivity, word, ctx, shown, title, speaker) }
        }
    }
}
