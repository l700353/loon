/*
 * 联通 App · 隐藏「预约办理」卡片（独立小脚本）
 * 只处理 getEnterInfo：把这个入口的 switch 置 0
 */
(function () {
  try {
    var url = ($request && $request.url) || "";

    if (url.indexOf("getEnterInfo") < 0) {
      return $done({});
    }

    return $done({
      body: JSON.stringify({ code: "0000", data: { switch: "0" } })
    });
  } catch (e) {
    return $done({});
  }
})();
