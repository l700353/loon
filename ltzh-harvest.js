/*
 * 联通 App 汉化 · 文案抓取脚本 v1
 *
 * 作用：把 App 里「还没被汉化」的英文文案全部收集起来，供后续补字典用。
 * 它不翻译，只收集 —— 所以跑这个脚本时界面会全是英文，属于正常现象。
 *
 * 用法：
 *   1. 安装「联通抓取.plugin」，并【停用】原来的「联通翻译.plugin」
 *   2. 打开联通 App，把各个页面都点一遍（每个页面停留 1~2 秒）
 *   3. Safari 打开 https://m.client.10010.com/ltzh-dump 查看结果，全选复制
 *      （若跳转到联通 WAP 首页，说明 Loon 没拦住，见 README 排错）
 *   4. 抓完记得停用本插件、重新启用汉化插件
 *
 * 清空重抓：Safari 打开 https://m.client.10010.com/ltzh-dump?reset=1
 */

var CFG = {
  KEY: "ltzh_harvest_v1",
  MAX: 600,          // 最多收集条数，满了停止
  MAX_LEN: 90,       // 单条最长字符，超长的多半是 JSON 片段，跳过
  DUMP_PATH: "ltzh-dump",
  MARK: "· "
};

/* 已经覆盖过的文案，命中就跳过，避免占额度 */
var KNOWN_ARR = ["Anhui","Appointment registration","Back","Balance","Beijing","Bill","Bill details","CNY","Cancel","Changchun","Changsha","Changzhou","Chengdu","Chongqing","City","Comfirm","Confirm","Current Plan","Current Plan:","Current mobile number","Current mobile number:","Custom","Custom:","Dalian","Data & data package included in the plan","Details","Dongguan","Foshan","Fujian","Fuzhou","Gansu","Go login","Guangdong","Guangxi","Guangzhou","Guiyang","Guizhou","Haikou","Hainan","Hangzhou","Harbin","Hebei","Hefei","Heilongjiang","Henan","Hohhot","Home","Huaian","Hubei","Huizhou","Hunan","Inner Mongolia","Integral mall","Jiangsu","Jiangxi","Jiaxing","Jilin","Jinan","Jinhua","Kunming","Lanzhou","Lhasa","Lianyungang","Liaoning","Loading","Loading...","Log Out","Logout","Luoyang","Mianyang","Monthly Total","Monthly Total:","Monthly free usage","Monthly free usage:","My","Nanchang","Nanjing","Nanning","Nantong","Network error","Next","Ningbo","Ningxia","No data","Orders","Plan","Please enter payment amount","Points","Price","Price:","Primary SIM card","Province","Qingdao","Qinghai","Quanzhou","RMB","Recharge","Remaining","Remaining Balance","Remaining Credit","Remaining Data","Remaining Mobile Data","Remaining SMS","Remaining Voice","Remaining Voice Call","Reminder","Retry","Sanya","Search","Secondary SIM card","Service","Service Hotline","Service Hotline:","Settings","Shaanxi","Shandong","Shanghai","Shantou","Shanxi","Shaoxing","Shenyang","Shenzhen","Shijiazhuang","Sichuan","Sign in","Submit","Suqian","Suzhou","Taiyuan","Taizhou","Tangshan","Tianjin","Tibet","Time of inquiry","Time of inquiry:","Top up now","Top up now!","Total","Urumqi","Usage","Usage Balance","Used","Used Mobile Data","Used Voice Call","Voice","Warm Reminder","Weifang","Wenzhou","Would you like to call the 10010 hotline?","Wuhan","Wuhu","Wuxi","Xiamen","Xian","Xining","Xinjiang","Xuzhou","Yancheng","Yangzhou","Yantai","Yichang","Yinchuan","Yunnan","Zhejiang","Zhengzhou","Zhenjiang","Zhongshan","Zhuhai","short message service"];

var KNOWN = {};
(function () {
  for (var i = 0; i < KNOWN_ARR.length; i++) {
    KNOWN[KNOWN_ARR[i].toLowerCase()] = 1;
  }
})();

/* ---------- 存储 ---------- */
function loadList() {
  var raw = "";
  try { raw = $persistentStore.read(CFG.KEY) || ""; } catch (e) { raw = ""; }
  if (!raw) return [];
  var parts = raw.split("\n");
  var out = [];
  for (var i = 0; i < parts.length; i++) {
    if (parts[i]) out.push(parts[i]);
  }
  return out;
}

function saveList(list) {
  try { $persistentStore.write(list.join("\n"), CFG.KEY); } catch (e) {}
}

/* ---------- 判断一条字符串值不值得收 ---------- */
function isWanted(s) {
  if (typeof s !== "string") return false;

  s = s.replace(/\s+/g, " ").trim();
  if (s.length < 2 || s.length > CFG.MAX_LEN) return false;
  if (!/[A-Za-z]/.test(s)) return false;                 /* 至少含一个字母 */
  if (/[\u4e00-\u9fa5]/.test(s)) return false;           /* 已经是中文 */
  if (/^https?:\/\//i.test(s)) return false;             /* URL */
  if (/^[\w.+-]+@[\w.-]+\.\w+$/.test(s)) return false;  /* 邮箱 */
  if (/^[\d\s.,:/\-+%°]+$/.test(s)) return false;       /* 纯数字 / 日期 */
  if (/^[A-Fa-f0-9]{16,}$/.test(s)) return false;         /* 哈希 / id */
  if (/^[\w\-./]+\.(js|css|png|jpg|jpeg|gif|webp|svg|json|html?|woff2?|ttf)$/i.test(s)) return false;
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return false;       /* 日期开头 */
  if (!/\s/.test(s) && /[_/=]/.test(s)) return false;     /* 标识符 / 路径 */
  if (/\{\{|\}\}|\$\{/.test(s)) return false;         /* 模板占位符 */
  if (KNOWN[s.toLowerCase()]) return false;              /* 已覆盖 */

  return true;
}

/* ---------- 从 JSON 里取值（跳过 key） ---------- */
function fromJson(v, out, depth) {
  if (depth > 10) return;
  if (typeof v === "string") { out.push(v); return; }
  if (v === null || typeof v !== "object") return;
  if (Object.prototype.toString.call(v) === "[object Array]") {
    for (var i = 0; i < v.length; i++) fromJson(v[i], out, depth + 1);
    return;
  }
  for (var k in v) {
    if (!Object.prototype.hasOwnProperty.call(v, k)) continue;
    fromJson(v[k], out, depth + 1);
  }
}

/* ---------- 从纯文本里取行 ---------- */
function fromText(t, out) {
  var lines = t.split(/[\n\r\t]+/);
  for (var i = 0; i < lines.length; i++) {
    var s = lines[i].replace(/\s+/g, " ").trim();
    if (s) out.push(s);
  }
}

/* ---------- 从 HTML 里取文本节点 ---------- */
function fromHtml(html, out) {
  var t = html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, " ");
  t = t.replace(/<[^>]+>/g, "\n");
  t = t.replace(/&nbsp;/g, " ")
       .replace(/&amp;/g, "&")
       .replace(/&lt;/g, "<")
       .replace(/&gt;/g, ">")
       .replace(/&quot;/g, String.fromCharCode(34))
       .replace(/&#39;/g, String.fromCharCode(39));
  fromText(t, out);
}

function log(s) {
  try { console.log(s); } catch (e) {}
}

/* ---------- 主流程 ---------- */
(function () {
  var url = ($request && $request.url) || "";
  var body = $response && $response.body;

  /* ---------- 导出通道 ---------- */
  function htmlOf(text) {
    var esc = text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    return "<meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width\">" +
      "<pre style=\"font:16px/1.7 -apple-system,BlinkMacSystemFont,sans-serif;white-space:pre-wrap;word-break:break-word;padding:16px;margin:0\">" +
      esc + "</pre>";
  }

  /* http-request 模式：直接伪造 200 响应，绕开运营商那边的 302 跳转 */
  function respond(text) {
    var html = htmlOf(text);
    if ($response) {
      $done({ body: html });
    } else {
      $done({
        status: 200,
        headers: { "Content-Type": "text/html; charset=utf-8" },
        body: html
      });
    }
  }

  if (url.indexOf(CFG.DUMP_PATH) >= 0) {
    if (/[?&]reset=1/.test(url)) {
      saveList([]);
      respond("ltzh 抓取记录已清空");
      return;
    }
    var cur = loadList();
    var head = "ltzh 抓取结果：" + cur.length + " 条\n" +
               "（全选下面内容复制即可）\n" +
               "----------------------------------------\n";
    respond(head + cur.join("\n"));
    return;
  }

  if (typeof body !== "string" || body.length === 0) { $done({}); return; }

  var list = loadList();
  if (list.length >= CFG.MAX) { $done({}); return; }

  var seen = {};
  for (var i = 0; i < list.length; i++) seen[list[i].toLowerCase()] = 1;

  var cands = [];
  var head2 = body.replace(/^\s+/, "").charAt(0);

  if (head2 === "{" || head2 === "[") {
    var obj = null;
    try { obj = JSON.parse(body); } catch (e) { obj = null; }
    if (obj) fromJson(obj, cands, 0);
    else fromText(body, cands);
  } else if (/<html|<body|<div|<!DOCTYPE/i.test(body)) {
    fromHtml(body, cands);
  } else {
    fromText(body, cands);
  }

  var added = 0;
  for (var j = 0; j < cands.length; j++) {
    if (list.length >= CFG.MAX) break;
    var s = cands[j];
    if (!isWanted(s)) continue;
    var key = s.replace(/\s+/g, " ").trim().toLowerCase();
    if (seen[key]) continue;
    seen[key] = 1;
    var cleaned = s.replace(/\s+/g, " ").trim();
    list.push(cleaned);
    log(CFG.MARK + cleaned);
    added++;
  }

  if (added > 0) {
    saveList(list);
    log("[ltzh-harvest] 本次新增 " + added + " 条，累计 " + list.length + " 条");
    if (list.length >= CFG.MAX) {
      try { $notification.post("ltzh 抓取完成", "已收满 " + CFG.MAX + " 条", "Safari 打开 m.client.10010.com/ltzh-dump 导出"); } catch (e) {}
    }
  }

  $done({});
})();
