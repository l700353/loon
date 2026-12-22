// Pixiv 去广告（Loon 版）
// 等价于 https://github.com/ddgksf2013/Scripts/blob/master/pixivAds.js （已去混淆）
// 触发：oauth.secure.pixiv.net/auth/token 的响应
// 作用：把响应里的 is_premium 置为 true，隐藏底部广告

const raw = $response.body;
let out = raw;

try {
  const data = JSON.parse(raw);
  if (data && data.response && data.response.user) {
    data.response.user.is_premium = true;
  }
  if (data && data.user) {
    data.user.is_premium = true;
  }
  out = JSON.stringify(data);
} catch (e) {
  out = raw; // 非 JSON 响应时原样返回
}

$done({ body: out });
