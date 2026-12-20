package io.github.iiddon.jendelabaca

import android.util.LruCache
import org.json.JSONArray
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLEncoder
import java.util.concurrent.Executors

/** Terjemahan lewat layanan Google (tanpa kunci), dipanggil dari utas latar. */
object Translator {
    private const val GT = "https://translate.googleapis.com/translate_a/single"
    private val cache = LruCache<String, String>(6000)
    val pool = Executors.newFixedThreadPool(3)

    private fun http(url: String, body: String? = null): String {
        var last: Exception? = null
        repeat(2) { attempt ->
            try {
                val c = URL(url).openConnection() as HttpURLConnection
                c.connectTimeout = 12000; c.readTimeout = 20000
                c.setRequestProperty("User-Agent", "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/131 Mobile Safari/537.36")
                if (body != null) {
                    c.requestMethod = "POST"; c.doOutput = true
                    c.setRequestProperty("Content-Type", "application/x-www-form-urlencoded;charset=UTF-8")
                    c.outputStream.use { it.write(body.toByteArray()) }
                }
                if (c.responseCode != 200) throw Exception("HTTP ${c.responseCode}")
                return c.inputStream.bufferedReader().use { it.readText() }
            } catch (e: Exception) { last = e; Thread.sleep(400L) }
        }
        throw last ?: Exception("gagal")
    }

    private fun google(text: String, sl: String, tl: String): String {
        val raw = http("$GT?client=gtx&sl=$sl&tl=$tl&dt=t", "q=" + URLEncoder.encode(text, "UTF-8"))
        val d = JSONArray(raw).getJSONArray(0)
        val sb = StringBuilder()
        for (i in 0 until d.length()) { val s = d.optJSONArray(i) ?: continue; if (!s.isNull(0)) sb.append(s.optString(0)) }
        return sb.toString()
    }

    private val net = Executors.newFixedThreadPool(4)

    /** Satu permintaan untuk banyak teks sekaligus; urutan hasil selalu sama dengan urutan teks. */
    private fun googleMany(texts: List<String>, sl: String, tl: String): List<String> {
        val body = texts.joinToString("&") { "q=" + URLEncoder.encode(it, "UTF-8") }
        val raw = http("https://translate.googleapis.com/translate_a/t?client=gtx&sl=$sl&tl=$tl&dt=t", body)
        val a = JSONArray(raw)
        if (a.length() != texts.size) throw Exception("jumlah hasil tidak cocok")
        return List(a.length()) { i -> val x = a.get(i); if (x is JSONArray) x.optString(0) else x.toString() }
    }

    /** Menerjemahkan banyak teks sekaligus. Hasil null berarti gagal. */
    fun translate(texts: List<String>, sl: String = "auto", tl: String = "id"): List<String?> {
        val out = arrayOfNulls<String>(texts.size)
        val need = ArrayList<Int>()
        texts.forEachIndexed { i, t -> val c = cache.get("$sl>$tl|$t"); if (c != null) out[i] = c else need.add(i) }
        val groups = ArrayList<List<Int>>(); var g = ArrayList<Int>(); var len = 0
        for (i in need) {
            val l = texts[i].length
            if (g.isNotEmpty() && (len + l > 4500 || g.size >= 100)) { groups.add(g); g = ArrayList(); len = 0 }
            g.add(i); len += l + 3
        }
        if (g.isNotEmpty()) groups.add(g)
        // kelompok dikirim bersamaan supaya cepat
        val jobs = groups.map { grp ->
            net.submit {
                val rs: List<String> = try { googleMany(grp.map { texts[it] }, sl, tl) }
                    catch (e: Exception) {
                        // dibatasi Google (terlalu banyak permintaan): tunggu sebentar, jangan dipecah per teks
                        if (e.message?.contains("429") == true) { Thread.sleep(1500); try { googleMany(grp.map { texts[it] }, sl, tl) } catch (_: Exception) { emptyList() } }
                        else grp.map { try { google(texts[it], sl, tl) } catch (_: Exception) { "" } }
                    }
                grp.forEachIndexed { k, i -> val r = rs.getOrNull(k) ?: ""; if (r.isNotEmpty()) { out[i] = r; cache.put("$sl>$tl|${texts[i]}", r) } }
            }
        }
        jobs.forEach { try { it.get() } catch (_: Exception) {} }
        return out.toList()
    }

    data class Entry(val main: String, val ph: String, val pos: List<Pair<String, List<String>>>)

    fun lookup(word: String, sl: String, tl: String): Entry {
        val raw = http("$GT?client=gtx&sl=$sl&tl=$tl&dt=t&dt=bd&dt=rm&q=" + URLEncoder.encode(word, "UTF-8"))
        val d = JSONArray(raw)
        var main = ""; var ph = ""
        d.optJSONArray(0)?.let { a -> for (i in 0 until a.length()) { val s = a.optJSONArray(i) ?: continue; if (!s.isNull(0)) main += s.optString(0); if (s.length() > 3 && !s.isNull(3) && ph.isEmpty()) ph = s.optString(3) } }
        val pos = ArrayList<Pair<String, List<String>>>()
        d.optJSONArray(1)?.let { a -> for (i in 0 until a.length()) { val p = a.optJSONArray(i) ?: continue; val terms = p.optJSONArray(1); val l = ArrayList<String>(); if (terms != null) for (k in 0 until minOf(6, terms.length())) l.add(terms.optString(k)); pos.add(p.optString(0) to l) } }
        return Entry(main.trim(), ph, pos)
    }

    val POS_ID = mapOf("noun" to "kata benda", "verb" to "kata kerja", "adjective" to "kata sifat", "adverb" to "kata keterangan", "pronoun" to "kata ganti", "preposition" to "kata depan", "conjunction" to "kata hubung", "interjection" to "kata seru", "abbreviation" to "singkatan", "phrase" to "frasa")
}
