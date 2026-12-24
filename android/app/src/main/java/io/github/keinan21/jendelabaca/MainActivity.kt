package io.github.keinan21.jendelabaca

import android.annotation.SuppressLint
import android.app.Activity
import android.app.AlertDialog
import android.content.ContentValues
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Environment
import android.provider.MediaStore
import android.view.View
import android.view.ViewGroup
import android.webkit.*
import android.widget.FrameLayout
import androidx.documentfile.provider.DocumentFile
import androidx.webkit.ServiceWorkerClientCompat
import androidx.webkit.ServiceWorkerControllerCompat
import androidx.webkit.WebViewFeature
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.net.HttpURLConnection
import java.net.URL
import java.util.UUID
import java.util.concurrent.ConcurrentHashMap

class MainActivity : Activity() {
    companion object {
        const val HOST = "keinan21.github.io"
        const val APP_URL = "https://keinan21.github.io/jendela-baca/?app=1"
        const val VERSION_URL = "https://keinan21.github.io/jendela-baca/apk/version.json"
        const val REQ_FILE = 11
        const val REQ_TREE = 12
        val SUPPORTED = Regex("\\.(pdf|epub|docx|txt|text|md|markdown|html?|xhtml|mobi|azw3?|kf8|prc|fb2|fbz|cbz)$|\\.fb2\\.zip$", RegexOption.IGNORE_CASE)
    }

    private lateinit var web: WebView
    private lateinit var overlay: FrameLayout
    private lateinit var speaker: Speaker
    private lateinit var ocr: ScreenTranslator
    private var fileCb: ValueCallback<Array<Uri>>? = null
    private val served = ConcurrentHashMap<String, Uri>()
    private val prefs by lazy { getSharedPreferences("jb", Context.MODE_PRIVATE) }

    @SuppressLint("SetJavaScriptEnabled", "JavascriptInterface")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val root = FrameLayout(this)
        web = WebView(this)
        overlay = FrameLayout(this).apply { visibility = View.GONE }
        root.addView(web, FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT))
        root.addView(overlay, FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT))
        setContentView(root)
        web.setBackgroundColor(Color.parseColor("#F6F3EC"))

        speaker = Speaker(this) { id, ok -> js("window.__jbSpeakEnd && window.__jbSpeakEnd('$id', $ok)") }
        ocr = ScreenTranslator(this, overlay)

        with(web.settings) {
            javaScriptEnabled = true
            domStorageEnabled = true
            databaseEnabled = true
            mediaPlaybackRequiresUserGesture = false
            allowFileAccess = false
            textZoom = 100
            setSupportMultipleWindows(false)
        }
        web.addJavascriptInterface(Bridge(), "JBNative")
        web.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(view: WebView, req: WebResourceRequest): Boolean {
                val u = req.url
                if (u.host == HOST && u.path?.startsWith("/jendela-baca") == true) return false
                openExternal(u.toString()); return true
            }
            override fun shouldInterceptRequest(view: WebView, req: WebResourceRequest) = serveFile(req.url)
            override fun onReceivedError(view: WebView, req: WebResourceRequest, err: WebResourceError) {
                if (req.isForMainFrame) showOffline()
            }
        }
        if (WebViewFeature.isFeatureSupported(WebViewFeature.SERVICE_WORKER_BASIC_USAGE) && WebViewFeature.isFeatureSupported(WebViewFeature.SERVICE_WORKER_SHOULD_INTERCEPT_REQUEST)) {
            ServiceWorkerControllerCompat.getInstance().setServiceWorkerClient(object : ServiceWorkerClientCompat() {
                override fun shouldInterceptRequest(request: WebResourceRequest) = serveFile(request.url)
            })
        }
        web.webChromeClient = object : WebChromeClient() {
            override fun onShowFileChooser(v: WebView, cb: ValueCallback<Array<Uri>>, params: FileChooserParams): Boolean {
                fileCb?.onReceiveValue(null); fileCb = cb
                val i = Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*")
                    .putExtra(Intent.EXTRA_ALLOW_MULTIPLE, params.mode == FileChooserParams.MODE_OPEN_MULTIPLE)
                return try { startActivityForResult(i, REQ_FILE); true } catch (e: Exception) { fileCb = null; false }
            }
        }
        val shared = intent?.getStringExtra(Intent.EXTRA_TEXT)
        web.loadUrl(if (shared != null) APP_URL + "&url=" + Uri.encode(shared) else APP_URL)
        checkUpdate()
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        intent.getStringExtra(Intent.EXTRA_TEXT)?.let { t -> Regex("https?://\\S+").find(t)?.value?.let { u -> js("webLoad(${JSONObject.quote(u)})") } }
    }

    private fun js(code: String) = main.post { web.evaluateJavascript(code, null) }

    private fun serveFile(url: Uri): WebResourceResponse? {
        val p = url.path ?: return null
        val i = p.indexOf("/__jbfile/"); if (i < 0) return null
        val uri = served[p.substring(i + 10)] ?: return WebResourceResponse("text/plain", "utf-8", 404, "Not Found", mapOf(), null)
        return try {
            WebResourceResponse(contentResolver.getType(uri) ?: "application/octet-stream", null, 200, "OK",
                mapOf("Access-Control-Allow-Origin" to "*", "Cache-Control" to "no-store"), contentResolver.openInputStream(uri))
        } catch (e: Exception) { null }
    }

    private fun showOffline() {
        val html = """<html><body style="margin:0;height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;background:#F6F3EC;color:#1E1B16;font-family:sans-serif;text-align:center;padding:24px;box-sizing:border-box">
            <h2 style="margin:0">Jendela Baca</h2><p style="color:#6F685C">Belum bisa terhubung ke internet. Untuk pertama kali, aplikasi perlu internet untuk dimuat.</p>
            <a href="$APP_URL" style="background:#2F5D50;color:#FFFFFF;padding:14px 22px;border-radius:14px;text-decoration:none;font-weight:bold">Coba lagi</a></body></html>"""
        web.loadDataWithBaseURL("https://$HOST/jendela-baca/offline", html, "text/html", "utf-8", null)
    }

    override fun dispatchTouchEvent(ev: android.view.MotionEvent): Boolean {
        ocr.touch(ev)
        return super.dispatchTouchEvent(ev)
    }

    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
        if (ocr.showing) { ocr.clear(); return }
        web.evaluateJavascript("(typeof onBack==='function')?(onBack(),'1'):'0'") { r -> if (r == null || r.contains("0")) finish() }
    }

    @Deprecated("Deprecated in Java")
    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        super.onActivityResult(requestCode, resultCode, data)
        if (requestCode == REQ_FILE) {
            val cb = fileCb; fileCb = null
            if (cb == null) return
            if (resultCode != RESULT_OK || data == null) { cb.onReceiveValue(null); return }
            val list = ArrayList<Uri>()
            data.clipData?.let { c -> for (i in 0 until c.itemCount) list.add(c.getItemAt(i).uri) }
            if (list.isEmpty()) data.data?.let { list.add(it) }
            cb.onReceiveValue(list.toTypedArray())
        } else if (requestCode == REQ_TREE && resultCode == RESULT_OK) {
            val tree = data?.data ?: return
            try { contentResolver.takePersistableUriPermission(tree, Intent.FLAG_GRANT_READ_URI_PERMISSION) } catch (_: Exception) {}
            scanTree(tree, true)
        }
    }

    private fun scanTree(tree: Uri, remember: Boolean, quiet: Boolean = false, manual: Boolean = false) {
        Translator.pool.execute {
            try {
                val root = DocumentFile.fromTreeUri(this, tree) ?: throw Exception("folder tidak terbaca")
                val name = root.name ?: "Folder"
                if (remember) {
                    val f = JSONObject(prefs.getString("folders", "{}") ?: "{}"); f.put(name, tree.toString())
                    prefs.edit().putString("folders", f.toString()).apply()
                }
                val files = JSONArray()
                fun walk(d: DocumentFile, path: String, depth: Int) {
                    for (c in d.listFiles()) {
                        if (files.length() >= 400) return
                        val n = c.name ?: continue
                        if (n.startsWith(".")) continue
                        if (c.isDirectory) { if (depth < 5) walk(c, "$path/$n", depth + 1) }
                        else if (SUPPORTED.containsMatchIn(n)) {
                            val tok = UUID.randomUUID().toString(); served[tok] = c.uri
                            files.put(JSONObject().put("url", "https://$HOST/jendela-baca/__jbfile/$tok").put("name", n).put("size", c.length()).put("folder", path).put("modified", c.lastModified()))
                        }
                    }
                }
                walk(root, name, 0)
                js("window.__jbFolder && window.__jbFolder(${JSONObject().put("folder", name).put("files", files).put("quiet", quiet).put("manual", manual)})")
            } catch (e: Exception) { if (!quiet || manual) js("window.__jbToast && __jbToast(${JSONObject.quote("Folder tidak bisa dibaca: " + e.message)})") }
        }
    }

    fun openExternal(url: String) {
        try { startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url))) } catch (e: Exception) { toast("Tidak ada aplikasi untuk membuka tautan ini") }
    }

    private fun checkUpdate() {
        val last = prefs.getLong("updChecked", 0)
        if (System.currentTimeMillis() - last < 6 * 3600_000L) return
        Translator.pool.execute {
            try {
                val c = URL(VERSION_URL + "?t=" + System.currentTimeMillis()).openConnection() as HttpURLConnection
                c.connectTimeout = 8000; c.readTimeout = 8000
                val j = JSONObject(c.inputStream.bufferedReader().use { it.readText() })
                prefs.edit().putLong("updChecked", System.currentTimeMillis()).apply()
                val cur = packageManager.getPackageInfo(packageName, 0).let { if (Build.VERSION.SDK_INT >= 28) it.longVersionCode else @Suppress("DEPRECATION") it.versionCode.toLong() }
                if (j.optLong("versionCode") > cur) main.post {
                    if (isFinishing) return@post
                    AlertDialog.Builder(this).setTitle("Versi baru Jendela Baca")
                        .setMessage("Versi ${j.optString("versionName")} sudah tersedia.\n\n${j.optString("notes")}\n\nUnduh lalu pasang file APK-nya untuk memperbarui.")
                        .setPositiveButton("Perbarui") { _, _ -> openExternal(j.optString("url")) }
                        .setNegativeButton("Nanti", null).show()
                }
            } catch (_: Exception) {}
        }
    }

    override fun onResume() { super.onResume(); web.onResume(); js("window.takeNativeWords && takeNativeWords()") }
    override fun onPause() { web.onPause(); super.onPause() }
    override fun onDestroy() { speaker.shutdown(); web.destroy(); super.onDestroy() }

    inner class Bridge {
        @JavascriptInterface fun version(): String = try { packageManager.getPackageInfo(packageName, 0).versionName ?: "" } catch (e: Exception) { "" }
        @JavascriptInterface fun exit() { main.post { finishAndRemoveTask() } }
        @JavascriptInterface fun speak(id: String, text: String, lang: String, rate: Double) { speaker.speak(id, text, lang, rate.toFloat()) }
        @JavascriptInterface fun stopSpeak() { speaker.stop() }
        @JavascriptInterface fun openSite(url: String, lang: String) {
            main.post { startActivity(Intent(this@MainActivity, SiteActivity::class.java).putExtra("url", url).putExtra("lang", lang)) }
        }
        @JavascriptInterface fun openExternal(url: String) { main.post { this@MainActivity.openExternal(url) } }
        @JavascriptInterface fun pickFolder() {
            main.post { try { startActivityForResult(Intent(Intent.ACTION_OPEN_DOCUMENT_TREE), REQ_TREE) } catch (e: Exception) { toast("Pemilih folder tidak tersedia") } }
        }
        @JavascriptInterface fun rescanFolder(name: String) {
            val f = try { JSONObject(prefs.getString("folders", "{}") ?: "{}") } catch (e: Exception) { JSONObject() }
            val u = f.optString(name, "")
            if (u.isEmpty()) pickFolder() else scanTree(Uri.parse(u), false)
        }
        /** Pindai semua folder yang pernah dipilih; hanya file baru yang diambil oleh halaman. */
        @JavascriptInterface fun rescanAll(manual: Boolean) {
            val f = try { JSONObject(prefs.getString("folders", "{}") ?: "{}") } catch (e: Exception) { JSONObject() }
            val held = contentResolver.persistedUriPermissions.map { it.uri.toString() }.toSet()
            if (f.length() == 0 && manual) { js("window.__jbToast && __jbToast('Belum ada folder yang dipilih. Ketuk Buka file › Pilih folder.')"); return }
            for (k in f.keys()) { val u = f.optString(k); if (u.isNotEmpty() && u in held) scanTree(Uri.parse(u), false, true, manual) }
        }
        @JavascriptInterface fun setAdblock(on: Boolean) { prefs.edit().putBoolean("adblock", on).apply() }
        @JavascriptInterface fun adblock(): Boolean = prefs.getBoolean("adblock", true)
        @JavascriptInterface fun takeWords(): String = WordBook.take(this@MainActivity)
        @JavascriptInterface fun translateScreen(lang: String) { main.post { ocr.run(web, tl = lang) } }
        @JavascriptInterface fun translateRegions(json: String) { val q = parseReq(json); main.post { ocr.run(web, q.rects, q.force, q.quiet, q.tl) } }
        @JavascriptInterface fun clearOverlay() { if (ocr.showing) ocr.clear() }
        @JavascriptInterface fun setBarColor(hex: String, dark: Boolean) {
            main.post {
                try {
                    val c = Color.parseColor(hex)
                    window.statusBarColor = c; window.navigationBarColor = c
                    var f = window.decorView.systemUiVisibility
                    f = if (dark) f and View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR.inv() and View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR.inv()
                        else f or View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR or View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR
                    @Suppress("DEPRECATION") window.decorView.systemUiVisibility = f
                } catch (_: Exception) {}
            }
        }
        @JavascriptInterface fun saveFile(name: String, mime: String, content: String) {
            try {
                if (Build.VERSION.SDK_INT >= 29) {
                    val v = ContentValues().apply { put(MediaStore.Downloads.DISPLAY_NAME, name); put(MediaStore.Downloads.MIME_TYPE, mime) }
                    val uri = contentResolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v) ?: throw Exception("gagal")
                    contentResolver.openOutputStream(uri)?.use { it.write(content.toByteArray()) }
                    toast("Tersimpan di folder Download: $name")
                } else {
                    val f = File(getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS), name); f.writeText(content)
                    toast("Tersimpan: ${f.absolutePath}")
                }
            } catch (e: Exception) { toast("Gagal menyimpan file") }
        }

        private fun headerMap(json: String): Map<String, String> {
            val out = LinkedHashMap<String, String>()
            try {
                val o = JSONObject(json)
                for (k in o.keys()) if (!o.isNull(k)) out[k] = o.optString(k)
            } catch (_: Exception) {}
            return out
        }

        private fun aiReply(id: String, status: Int, body: String, err: String?) {
            js("window.__jbAiDone&&window.__jbAiDone(" + JSONObject.quote(id) + "," + status + "," + JSONObject.quote(body) + "," + (if (err == null) "null" else JSONObject.quote(err)) + ")")
        }

        private fun aiCall(id: String, url: String, method: String, headers: String, payload: String?, readMs: Int) {
            Translator.pool.execute {
                try {
                    val r = Translator.request(url, method, headerMap(headers), payload, readMs)
                    aiReply(id, r.status, r.body, null)
                } catch (e: Exception) {
                    aiReply(id, 0, "", e.message ?: "jaringan")
                }
            }
        }

        @JavascriptInterface fun setTranslatorConfig(json: String) { Translator.setConfig(json) }

        @JavascriptInterface fun aiRequest(id: String, url: String, headers: String, payload: String) {
            aiCall(id, url, "POST", headers, payload, 65000)
        }

        @JavascriptInterface fun aiGet(id: String, url: String, headers: String) {
            aiCall(id, url, "GET", headers, null, 15000)
        }
    }
}
