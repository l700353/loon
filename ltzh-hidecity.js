/*
 * ltzh-hidecity.js v2 —— 隐藏「省份 / 城市」选择条
 *
 * v2 修正：不再用 HTML 外壳做文字预检
 *   （文字由 JSON 渲染，外壳里不存在，v1 因此从未注入）
 *   改为注入后在页面内用 MutationObserver 持续隐藏
 */

var CFG = {
  CLIMB: 0,      // 0 = 只隐藏文字所在元素；1 = 再往上隐藏一层
  KEEP_MS: 15000 // 注入后持续观察多久（毫秒）
};

var SNIPPET =
"(function(){" +
"var CLIMB=" + CFG.CLIMB + ",STOP=Date.now()+" + CFG.KEEP_MS + ";" +
"function hide(){" +
"var a=document.querySelectorAll('div,section,ul,li,p,span'),n=0;" +
"for(var i=0;i<a.length;i++){" +
"var e=a[i];if(!e||e.children.length>10)continue;" +
"var t=(e.textContent||'').replace(/\\s+/g,' ').trim();" +
"if(!t||t.length>80)continue;" +
"var en=(/Province/.test(t)&&/City/.test(t));" +
"var zh=(/\\u7701\\u4efd/.test(t)&&/\\u57ce\\u5e02/.test(t));" +
"if(!en&&!zh)continue;" +
"var g=e;for(var c=0;c<CLIMB;c++){if(g.parentElement)g=g.parentElement;}" +
"g.setAttribute('data-ltzh-hidden','1');" +
"g.style.setProperty('display','none','important');" +
"n++;}" +
"return n;}" +
"hide();" +
"var ticks=0;" +
"var iv=setInterval(function(){" +
"hide();ticks++;" +
"if(Date.now()>STOP||ticks>120){clearInterval(iv);}" +
"},300);" +
"try{var mo=new MutationObserver(function(){hide();});" +
"mo.observe(document.documentElement,{childList:true,subtree:true});" +
"setTimeout(function(){mo.disconnect();},STOP);}catch(e){}" +
"})();";

function log(s) {
  try { console.log("[ltzh-hidecity] " + s); } catch (e) {}
}

function inject(html) {
  if (html.indexOf("data-ltzh-hidden") >= 0) return null;
  var tag = "<scr" + "ipt>" + SNIPPET + "</scr" + "ipt>";
  var i = html.toLowerCase().lastIndexOf("</body>");
  if (i >= 0) return html.substring(0, i) + tag + html.substring(i);
  i = html.toLowerCase().lastIndexOf("</html>");
  if (i >= 0) return html.substring(0, i) + tag + html.substring(i);
  return html + tag;
}

(function () {
  try {
    var url = ($request && $request.url) || "";
    var body = $response && $response.body;

    if (typeof body !== "string" || body.length === 0) { $done({}); return; }

    /* 只处理 HTML 文档；JSON / JS 资源一律跳过 */
    if (!/<!DOCTYPE|<html|<body/i.test(body)) { $done({}); return; }

    var out = inject(body);
    if (out === null) { $done({}); return; }

    log("injected " + body.length + "B -> " + url.substring(0, 90));
    $done({ body: out });
  } catch (e) {
    log("error " + e);
    $done({});
  }
})();
