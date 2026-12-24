package io.github.keinan21.jendelabaca

import android.content.Context
import android.webkit.WebResourceResponse
import java.io.ByteArrayInputStream

/** Pemblokir iklan sederhana untuk browser di aplikasi: domain iklan, pengalihan ke toko online, dan banner. */
object AdBlock {
    private var ads: Set<String> = emptySet()
    private var shops: Set<String> = emptySet()
    var blocked = 0

    fun init(c: Context) {
        if (ads.isNotEmpty()) return
        fun read(n: String) = try { c.assets.open(n).bufferedReader().readLines().map { it.trim().lowercase() }.filter { it.isNotEmpty() && !it.startsWith("#") }.map { it.substringBefore('/') }.toSet() } catch (e: Exception) { emptySet() }
        ads = read("adhosts.txt"); shops = read("shophosts.txt")
    }
    private fun match(host: String?, set: Set<String>): Boolean {
        var h = (host ?: return false).lowercase()
        while (true) {
            if (h in set) return true
            val i = h.indexOf('.'); if (i < 0 || h.indexOf('.', i + 1) < 0) return false
            h = h.substring(i + 1)
        }
    }
    fun isAd(host: String?) = match(host, ads)
    fun isShop(host: String?) = match(host, shops)
    /** domain utama, mis. "m.mangafire.to" -> "mangafire.to" */
    fun site(host: String?): String {
        val p = (host ?: "").lowercase().split('.').filter { it.isNotEmpty() }
        if (p.size <= 2) return p.joinToString(".")
        val two = p.takeLast(2).joinToString(".")
        return if (p[p.size - 2].length <= 3 && p.last().length <= 3) p.takeLast(3).joinToString(".") else two
    }
    fun empty() = WebResourceResponse("text/plain", "utf-8", ByteArrayInputStream(ByteArray(0)))

    /** Sembunyikan banner umum dan lapisan tak terlihat yang membajak ketukan. */
    const val COSMETIC = """(function(){if(window.__jbAd)return;window.__jbAd=1;
var css='ins.adsbygoogle,[id^="google_ads"],[id^="div-gpt-ad"],iframe[src*="doubleclick"],iframe[src*="googlesyndication"],iframe[id^="aswift"],[class*="adsbox"],[class^="ad-banner"],[class*=" ad-banner"],[id^="ad-slot"],[class*="ad-slot"],[data-ad-slot],[id*="taboola"],[id*="outbrain"],div[id^="adngin"],a[href*="shope.ee"],a[href*="s.shopee"],a[href*="tokopedia.link"],a[href*="c.lazada"]{display:none!important}';
function addCss(){var r=document.head||document.documentElement;if(!r)return false;var st=document.createElement('style');st.textContent=css;r.appendChild(st);return true}
if(!addCss()){document.addEventListener('readystatechange',function f(){if(addCss())document.removeEventListener('readystatechange',f)})}
function sweep(){var W=innerWidth,H=innerHeight;var els=document.querySelectorAll('body > div, body > a, body > iframe, body > span');
for(var i=0;i<els.length;i++){var e=els[i],cs=getComputedStyle(e);if(cs.position!=='fixed'&&cs.position!=='absolute')continue;
var z=parseInt(cs.zIndex)||0;if(z<1000)continue;var r=e.getBoundingClientRect();if(r.width*r.height<W*H*0.5)continue;
var op=parseFloat(cs.opacity);var bg=cs.backgroundColor;var clear=op<0.15||bg==='transparent'||bg==='rgba(0, 0, 0, 0)';
if(clear&&(e.tagName==='A'||e.tagName==='IFRAME'||e.querySelector('a[target],iframe'))&&(e.innerText||'').trim().length<3){e.remove();}}}
var t=0,mo=new MutationObserver(function(){clearTimeout(t);t=setTimeout(sweep,250)});
function watch(){if(document.documentElement){mo.observe(document.documentElement,{childList:true,subtree:true});return true}return false}
if(!watch()){var iv=setInterval(function(){if(watch())clearInterval(iv)},50)}
document.addEventListener('DOMContentLoaded',sweep);setTimeout(sweep,800);setTimeout(sweep,2500);
})();"""
}
