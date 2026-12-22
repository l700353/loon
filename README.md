# 联通 App 英文版汉化 · Loon 插件

把**中国联通 App 英文界面**的接口文案改写成中文的 Loon 脚本。

在 `http-response` 阶段改写接口返回，不修改 App 本体，只影响你自己手机上的界面显示。

> 只处理经过网络的文案。写死在 App 客户端的字符串（例如充值页的 `Recharge` / `Price` / `Top up now`）改不到。

---

## 文件

| 文件 | 作用 |
|---|---|
| `ltzh.js` | 主汉化脚本，处理首页数据与翻译表 |
| `ltzh-hide.js` | 隐藏「预约办理」入口 |
| `联通翻译.plugin` | Loon 插件入口，3 条规则 + MITM 域名 |

---

## 安装

### 1. 导入插件

Loon → 配置 → 插件 → `+` → 填入：

```
https://raw.githubusercontent.com/l700353/loon/main/联通翻译.plugin
```

raw 拉不动时换 CDN：

```
https://cdn.jsdelivr.net/gh/l700353/loon@main/联通翻译.plugin
```

### 2. 安装并信任证书（MITM 必需）

插件声明了 MITM 域名：

```
m.client.10010.com, mxx.client.10010.com
```

必须完成两步，否则脚本拿不到明文响应：

1. Loon → 配置 → MITM → 生成并安装根证书
2. iOS 设置 → 通用 → 关于本机 → 证书信任设置 → 打开 Loon 的开关

### 3. 检查脚本是否真的加载了

点进插件里的任意一条规则，看脚本内容：

| 看到什么 | 说明 |
|---|---|
| 几百行代码 | 正常 |
| 空白编辑器（只有行号） | **脚本没下载成功，规则等于没生效** |

Loon 添加插件时会分两次下载：先 `.plugin`，再按 `script-path` 下脚本。第二次失败**不会报错**，只会给你一个空脚本——这是最容易踩的坑。

修复：删掉插件重新添加（停用再启用不会重新下载）；仍然为空就把地址换成上面的 jsDelivr 版本。

### 4. 生效

强制退出联通 App，重新打开。

---

## 能改的和改不了的

| 界面 | 结果 | 原因 |
|---|---|---|
| 剩余话费 / 已用流量 / 剩余通话 | ✅ 中文 | 走接口 |
| 查询时间、截至、服务热线等固定文案 | ✅ 中文 | 走接口 |
| 预计翻译表语言包 | ✅ 中文 | `getVivienData` |
| 省市名称 | ❌ 保持英文 | 已按需求移除（地址串会被拆成中英混杂） |
| 营业厅名称 / 地址 / 营业时间 | ❌ 保持英文 | 不在本插件匹配范围 |
| 充值页（Recharge / Price / Custom / Top up now） | ❌ 无法解决 | 抓包确认这些字符串不经过任何接口，是 App 本地语言包渲染 |

---

## 脚本参数

`ltzh.js` 顶部：

```js
var CFG = {
  HIDE_APPOINTMENT: false,  // true = 隐藏「预约办理」卡片
  SAFE_FALLBACK:    true,   // 兜底字面替换，关掉更保守
  DEBUG_LOG:        false,  // true = Loon 日志记录改写记录
  VER: "ltzh_v52r1"
};
```

- `SAFE_FALLBACK` 关掉后只做精确匹配，误伤风险最低但漏译变多
- `DEBUG_LOG` 打开后，Loon 日志里能看到每条被改写的 URL，排查「哪条请求没生效」很方便

---

## 实现方式

`ltzh.js` 按响应类型分四路处理：

| 响应类型 | 处理方式 |
|---|---|
| JSON | 遍历字符串值（跳过 key），依次做精确匹配 → 正则规则 → 词组替换 |
| HTML | 跳过 `<script>` / `<style>`，只改文本节点和 `placeholder` / `title` / `alt` / `value` |
| JS 语言包 | 定位 `langEnglish:`，把中文 key 对应的值对齐成中文 |
| 纯文本 | 词组替换 + 兜底替换 |

`RMB` 这类短词靠词边界 `(^|[^A-Za-z0-9])` + `(?![A-Za-z0-9])` 防误伤，不会把 `RMB20` 或 `remaining` 拆坏。

---

## 版本

当前 `ltzh_v52r1`：在原版 v5.2 基础上移除省市翻译，其余逻辑保持不变。

---

## Pixiv 去广告

去除 Pixiv App 底部广告：把 `oauth.secure.pixiv.net/auth/token` 响应中的 `is_premium` 置为 `true`。

| 文件 | 作用 |
|---|---|
| `PixivAds.plugin` | 插件入口（新版 Script 语法，需 Loon ≥ 3.5.1(983)） |
| `PixivAds-legacy.plugin` | 插件入口（旧版语法，兼容旧版 Loon） |
| `pixivAds.js` | 去混淆后的等价脚本（来源 ddgksf2013/Scripts 的 pixivAds.js） |

安装（两个插件任选其一启用）：

```
https://raw.githubusercontent.com/l700353/loon/main/PixivAds.plugin
```

MITM 域名 `oauth.secure.pixiv.net` 已写在插件里；启用后强杀重开 Pixiv（或重新登录）触发 `/auth/token` 请求，广告即消失。

脚本原版写于 2022 年（Pixiv 7.14.9），若新版 App 不再用 `is_premium` 控制广告，插件会随之失效。

## License

MIT
