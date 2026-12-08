/*
 * 联通 App · 隐藏「省份 / 城市」那行
 * 独立脚本，只做一件事：把省/市相关字段清空
 *
 * 说明：
 *   - 只处理 JSON，不碰 HTML/JS
 *   - 清空「值」和「标签」，看看界面会不会因为空而收起
 *   - 如果清空后只剩箭头，说明控件是页面写死的，脚本改不掉
 */
(function () {
  try {
    var body = $response && $response.body;
    if (typeof body !== "string" || !/^[\s]*[{[]/.test(body)) return $done({});

    // 没有省市相关字段就立刻放行
    if (!/province|city|prov|areaName|region/i.test(body)) return $done({});

    var out = body
      // 1) 字段值清空：provinceName / cityName / prov / area / region ...
      .replace(/("(?:[^"\\]*(?:province|city|prov|area|region)[^"\\]*)"\s*:\s*)"([^"\\]*)"/gi, '$1""')
      // 2) 界面上的标签也清空：值为 Province / City / 省份 / 城市
      .replace(/("[^"\\]*"\s*:\s*)"(Province|City|省份|城市)"/g, '$1""');

    return $done(out === body ? {} : { body: out });
  } catch (e) {
    return $done({});
  }
})();
