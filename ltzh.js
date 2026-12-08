/*
 * 联通 App「英文界面」汉化 · Loon http-response 脚本
 * 版本 v6.0（v5.2 基础上补全省市 + 新增英文提示词）
 *
 * v5.2 相比 v5.1：
 *   1. 放宽词组匹配长度到 3 字符（RMB 这类短词才能命中），靠词边界防误伤
 *   2. 补全充值块的所有拼接写法：RMB20 / Price: 19.96RMB / Deadline2026/...
 *   3. 新增 SAFE_TEXT 兜底：文本节点匹配失败时，整段做一次安全字面替换
 *   4. DEBUG_LOG 打开后记录每个被改写的 URL
 */

var CFG = {
  HIDE_APPOINTMENT: false,  // true = 隐藏「预约办理」卡片
  TRANSLATE_REGION: true,   // 省市译中文
  SAFE_FALLBACK:    true,   // 兜底字面替换，关掉更保守
  DEBUG_LOG:        false,  // true = Loon 日志记录改写记录
  VER: "ltzh_v61"
};

/* ---------- 1. 整串精确匹配 ---------- */
var EXACT = {
  "Remaining Credit": "剩余话费",
  "Remaining Balance": "剩余话费",
  "Remaining Mobile Data": "剩余流量",
  "Remaining Data": "剩余流量",
  "Used Mobile Data": "已用流量",
  "Remaining Voice Call": "剩余通话",
  "Remaining Voice": "剩余通话",
  "Used Voice Call": "已用通话",
  "Remaining SMS": "剩余短信",

  /* 用量页 */
  "Time of inquiry": "查询时间",
  "Time of inquiry:": "查询时间：",
  "Current Plan": "当前套餐",
  "Current Plan:": "当前套餐：",
  "Monthly Total": "本月合计",
  "Monthly Total:": "本月合计：",
  "Monthly free usage": "本月已免流量",
  "Monthly free usage:": "本月已免流量：",
  "Current mobile number": "当前号码",
  "Current mobile number:": "当前号码：",
  "Data & data package included in the plan": "套餐内流量&流量包",
  "Primary SIM card": "主卡",
  "Secondary SIM card": "副卡",
  "short message service": "短信",
  "Service Hotline:": "客服热线：",
  "Service Hotline": "客服热线",
 "Usage Balance": "余量查询",

  /* 充值块 */
  "Recharge": "交费充值",
  "Custom:": "自定义：",
  "Custom": "自定义",
  "Please enter payment amount": "请输入交费金额",
  "Top up now!": "立即充值",
  "Top up now": "立即充值",
  "Price:": "售价：",
  "Price": "售价",

  /* 高频短词 */
  "Remaining": "剩余",
  "Used": "已用",
  "Total": "合计",
  "Usage": "流量",
  "Voice": "语音",
  "Plan": "套餐",
  "Appointment registration": "预约办理",
  "Integral mall": "积分商城",
  "Log Out": "退出登录",
  "Logout": "退出登录",
  "Go login": "去登录",
  "Sign in": "登录",
  "Province": "省份",
  "City": "城市",
  "Reminder": "提示",
  "Warm Reminder": "温馨提示",
  "Would you like to call the 10010 hotline?": "是否拨打 10010 客服热线？",
  "Cancel": "取消",
  "Comfirm": "确定",
  "Confirm": "确定",
  "Submit": "提交",
  "Back": "返回",
  "Next": "下一步",
  "Loading...": "加载中…",
  "Loading": "加载中",
  "No data": "暂无数据",
  "Retry": "重试",
  "Network error": "网络异常",
  "Details": "详情",
  "Bill": "账单",
  "Bill details": "账单详情",
  "Balance": "余额",
  "Points": "积分",
  "Orders": "订单",
  "Settings": "设置",
  "Home": "首页",
  "Service": "服务",
  "My": "我的",
  "Search": "搜索",
  "RMB": "元",
  "CNY": "元",
  "Switch to English version?": "切换到英文版？",
  "English": "英语",
  "mins": "分钟",
  "min": "分钟",
  "Business Hours:": "营业时间：",
  "Business Hours": "营业时间",
  "Address:": "地址：",
  "Address": "地址",
  "Business Hall": "营业厅"
};

/* ---------- 2. 省份 / 城市 ---------- */
var REGION = {
  "Beijing": "北京", "Shanghai": "上海", "Tianjin": "天津", "Chongqing": "重庆",
  "Hebei": "河北", "Shanxi": "山西", "Liaoning": "辽宁", "Jilin": "吉林",
  "Heilongjiang": "黑龙江", "Jiangsu": "江苏", "Zhejiang": "浙江", "Anhui": "安徽",
  "Fujian": "福建", "Jiangxi": "江西", "Shandong": "山东", "Henan": "河南",
  "Hubei": "湖北", "Hunan": "湖南", "Guangdong": "广东", "Hainan": "海南",
  "Sichuan": "四川", "Guizhou": "贵州", "Yunnan": "云南", "Shaanxi": "陕西",
  "Gansu": "甘肃", "Qinghai": "青海", "Guangxi": "广西", "Inner Mongolia": "内蒙古",
  "Tibet": "西藏", "Ningxia": "宁夏", "Xinjiang": "新疆",
  "Nanjing": "南京", "Suzhou": "苏州", "Wuxi": "无锡", "Changzhou": "常州",
  "Nantong": "南通", "Xuzhou": "徐州", "Yangzhou": "扬州", "Zhenjiang": "镇江",
  "Taizhou": "泰州", "Yancheng": "盐城", "Huaian": "淮安", "Lianyungang": "连云港",
  "Suqian": "宿迁", "Hangzhou": "杭州", "Ningbo": "宁波", "Wenzhou": "温州",
  "Shaoxing": "绍兴", "Jiaxing": "嘉兴", "Jinhua": "金华",
  "Guangzhou": "广州", "Shenzhen": "深圳", "Dongguan": "东莞", "Foshan": "佛山",
  "Zhuhai": "珠海", "Zhongshan": "中山", "Huizhou": "惠州", "Shantou": "汕头",
  "Chengdu": "成都", "Mianyang": "绵阳", "Wuhan": "武汉", "Yichang": "宜昌",
  "Changsha": "长沙", "Zhengzhou": "郑州", "Luoyang": "洛阳",
  "Jinan": "济南", "Qingdao": "青岛", "Yantai": "烟台", "Weifang": "潍坊",
  "Shenyang": "沈阳", "Dalian": "大连", "Harbin": "哈尔滨", "Changchun": "长春",
  "Xian": "西安", "Lanzhou": "兰州", "Urumqi": "乌鲁木齐",
  "Kunming": "昆明", "Guiyang": "贵阳", "Nanning": "南宁",
  "Fuzhou": "福州", "Xiamen": "厦门", "Quanzhou": "泉州",
  "Hefei": "合肥", "Wuhu": "芜湖", "Nanchang": "南昌",
  "Shijiazhuang": "石家庄", "Tangshan": "唐山", "Taiyuan": "太原",
  "Hohhot": "呼和浩特", "Yinchuan": "银川", "Xining": "西宁",
  "Haikou": "海口", "Sanya": "三亚", "Lhasa": "拉萨",
  "Xizang": "西藏", "Qinhuangdao": "秦皇岛",
  "Handan": "邯郸", "Xingtai": "邢台",
  "Baoding": "保定", "Zhangjiakou": "张家口",
  "Chengde": "承德", "Langfang": "廊坊",
  "Cangzhou": "沧州", "Hengshui": "衡水",
  "Xiongan": "雄安", "Datong": "大同",
  "Yangquan": "阳泉", "Shuozhou": "朔州",
  "Xinzhou": "忻州", "Jinzhong": "晋中",
  "Lvliang": "吕梁", "Changzhi": "长治",
  "Jincheng": "晋城", "Linfen": "临汾",
  "Yuncheng": "运城", "Baotou": "包头",
  "Wuhai": "乌海", "Chifeng": "赤峰",
  "Hulunbeie": "呼伦贝尔", "Xingan League": "兴安盟",
  "Tongliao": "通辽", "Xilinguole League": "锡林郭勒盟",
  "Wulanchabu": "乌兰察布", "Erdos": "鄂尔多斯",
  "Bayannur": "巴彦淖尔", "Alashan League": "阿拉善盟",
  "Anshan": "鞍山", "Fushun": "抚顺",
  "Benxi": "本溪", "Dandong": "丹东",
  "Jinzhou": "锦州", "Yingkou": "营口",
  "Fuxin": "阜新", "Liaoyang": "辽阳",
  "Tieling": "铁岭", "Chaoyang": "朝阳",
  "Panjin": "盘锦", "Huludao": "葫芦岛",
  "Yanbian Chaoxianzu Autonomous Prefecture": "延边朝鲜族自治州", "Siping": "四平",
  "Tonghua": "通化", "Baicheng": "白城",
  "Liaoyuan": "辽源", "Songyuan": "松原",
  "Baishan": "白山", "Qiqihar": "齐齐哈尔",
  "Mudanjiang": "牡丹江", "Jiamusi": "佳木斯",
  "Suihua": "绥化", "Daqing": "大庆",
  "Jixi": "鸡西", "Heihe": "黑河",
  "Yichun": "伊春", "Shuangyashan": "双鸭山",
  "Hegang": "鹤岗", "Qitaihe": "七台河",
  "Quzhou": "衢州", "Huzhou": "湖州",
  "Lishui": "丽水", "Zhoushan": "舟山",
  "Anqing": "安庆", "Bengbu": "蚌埠",
  "Bozhou": "亳州", "Chaohu": "巢湖",
  "Chizhou": "池州", "Chuzhou": "滁州",
  "Fuyang": "阜阳", "Huaibei": "淮北",
  "Huainan": "淮南", "Huangshan": "黄山",
  "Tongling": "铜陵", "Xuancheng": "宣城",
  "Zhangzhou": "漳州", "Ningde": "宁德",
  "Putian": "莆田", "Nanping": "南平",
  "Sanming": "三明", "Longyan": "龙岩",
  "Jiujiang": "九江", "Shangrao": "上饶",
  "Ganzhou": "赣州", "Xinyu": "新余",
  "Jingdezhen": "景德镇", "Yingtan": "鹰潭",
  "Pingxiang": "萍乡", "Zibo": "淄博",
  "Zaozhuang": "枣庄", "Dongying": "东营",
  "Jining": "济宁", "Weihai": "威海",
  "Rizhao": "日照", "Laiwu": "莱芜",
  "Linyi": "临沂", "Dezhou": "德州",
  "Liaocheng": "聊城", "Binzhou": "滨州",
  "Heze": "菏泽", "Kaifeng": "开封",
  "Xinxiang": "新乡", "Xuchang": "许昌",
  "Luohe": "漯河", "Anyang": "安阳",
  "Shangqiu": "商丘", "Zhoukou": "周口",
  "Zhumadian": "驻马店", "Hebi": "鹤壁",
  "Xinyang": "信阳", "Nanyang": "南阳",
  "Sanmenxia": "三门峡", "Puyang": "濮阳",
  "Jiaozuo": "焦作", "Pingdingshan": "平顶山",
  "Jiyuan": "济源", "Jingzhou": "荆州",
  "Huanggang": "黄冈", "Huangshi": "黄石",
  "Xiangyang": "襄阳", "Xiaogan": "孝感",
  "Ezhou": "鄂州", "Xianning": "咸宁",
  "Shiyan": "十堰", "Suizhou": "随州",
  "Jingmen": "荆门", "Enshi Tujia and Miao Autonomous Prefecture": "恩施土家族苗族自治州",
  "Xiantao": "仙桃", "Qianjiang": "潜江",
  "Tianmen": "天门", "Shennongjia": "神农架",
  "Zhuzhou": "株洲", "Xiangtan": "湘潭",
  "Hengyang": "衡阳", "Yueyang": "岳阳",
  "Yiyang": "益阳", "Chenzhou": "郴州",
  "Changde": "常德", "Loudi": "娄底",
  "Shaoyang": "邵阳", "Zhangjiajie": "张家界",
  "Huaihua": "怀化", "Yongzhou": "永州",
  "Xiangxi Tujia and Miao Autonomous Prefecture": "湘西土家族苗族自治州", "Shaoguan": "韶关",
  "Heyuan": "河源", "Meizhou": "梅州",
  "Shanwei": "汕尾", "Jiangmen": "江门",
  "Yangjiang": "阳江", "Zhanjiang": "湛江",
  "Maoming": "茂名", "Zhaoqing": "肇庆",
  "Qingyuan": "清远", "Chaozhou": "潮州",
  "Jieyang": "揭阳", "Yunfu": "云浮",
  "Liuzhou": "柳州", "Guilin": "桂林",
  "Wuzhou": "梧州", "Yulin": "玉林",
  "Baise": "百色", "Qinzhou": "钦州",
  "Hechi": "河池", "Beihai": "北海",
  "Fangchenggang": "防城港", "Guigang": "贵港",
  "Hezhou": "贺州", "Chongzuo": "崇左",
  "Laibin": "来宾", "Qionghai": "琼海",
  "Danzhou": "儋州", "Wenchang": "文昌",
  "Dongfang": "东方", "Wuzhishan": "五指山",
  "Wanning": "万宁", "Tunchang": "屯昌",
  "Chengmai": "澄迈", "Lingao": "临高",
  "Lingshui": "陵水", "Qiongzhong": "琼中",
  "Baoting": "保亭", "Ledong": "乐东",
  "Changjiang": "昌江", "Baisha": "白沙",
  "Panzhihua": "攀枝花", "Luzhou": "泸州",
  "Deyang": "德阳", "Guangyuan": "广元",
  "Suining": "遂宁", "Neijiang": "内江",
  "Leshan": "乐山", "Nanchong": "南充",
  "Yibin": "宜宾", "Dazhou": "达州",
  "Bazhong": "巴中", "Meishan": "眉山",
  "Ziyang": "资阳", "Zigong": "自贡",
  "Aba Tibetan and Qiang Autonomous Prefecture": "阿坝藏族羌族自治州", "Liangshan Yi Autonomous Prefecture": "凉山彝族自治州",
  "Ganzi Tibetan Autonomous Prefecture": "甘孜藏族自治州", "Zunyi": "遵义",
  "Bijie": "毕节", "Liupanshui": "六盘水",
  "Qiannan Buyi and Miao autonomous prefecture": "黔南布依族苗族自治州", "Qiandongnan Miao and Dong autonomous prefecture": "黔东南苗族侗族自治州",
  "Anshun": "安顺", "Qianxinan Buyi and Miao autonomous": "黔西南布依族苗族自治州",
  "Tongren": "铜仁", "Dali Bai autonomous prefecture": "大理白族自治州",
  "Honghe Hani and Yi autonomous prefecture": "红河哈尼族彝族自治州", "Lijiang": "丽江",
  "Qujing": "曲靖", "Xishuangbanna": "西双版纳",
  "Yuxi": "玉溪", "Chuxiong Yi autonomous prefecture": "楚雄彝族自治州",
  "Zhaotong": "昭通", "Baoshan": "保山",
  "Wenshan Zhuang and Miao autonomous prefecture": "文山壮族苗族自治州", "Lincang": "临沧",
  "Dehong Dai and Jingpo autonomous prefecture": "德宏傣族景颇族自治州", "Diqing Tibetan autonomous prefecture": "迪庆藏族自治州",
  "Nujiang Lisu autonomous prefecture": "怒江傈僳族自治州", "Shigatse": "日喀则",
  "Shannan": "山南", "Nyingchi": "林芝",
  "Nakchu": "那曲", "Chamdo": "昌都",
  "Ngari prefecture": "阿里地区", "Xianyang": "咸阳",
  "Weinan": "渭南", "Baoji": "宝鸡",
  "Hanzhong": "汉中", "Tongchuan": "铜川",
  "Ankang": "安康", "Shangluo": "商洛",
  "Jiuquan": "酒泉", "Baiyin": "白银",
  "Qingyang": "庆阳", "Tianshui": "天水",
  "Pingliang": "平凉", "Dingxi": "定西",
  "Linxia Hui autonomous prefecture": "临夏回族自治州", "Longnan": "陇南",
  "Gannan Tibetan autonomous prefecture": "甘南藏族自治州", "Zhangye": "张掖",
  "Wuwei": "武威", "Jinchang": "金昌",
  "Haidong": "海东", "Huangnan Tibetan autonomous prefecture": "黄南藏族自治州",
  "Golmud": "格尔木", "Haixi Mongol and Tibetan autonomous prefecture": "海西蒙古族藏族自治州",
  "Haibei Tibetan autonomous prefecture": "海北藏族自治州", "Hainan Tibetan autonomous prefecture": "海南藏族自治州",
  "Yushu Tibetan autonomous prefecture": "玉树藏族自治州", "Guoluo Tibetan autonomous prefecture": "果洛藏族自治州",
  "Wuzhong": "吴忠", "Shizuishan": "石嘴山",
  "Zhongwei": "中卫", "Guyuan": "固原",
  "Changji Hui autonomous prefecture": "昌吉回族自治州", "Altay": "阿勒泰",
  "Kashgar prefecture": "喀什地区", "Shihezi": "石河子",
  "Ili Kazakh autonomous prefecture": "伊犁哈萨克自治州", "Karamay": "克拉玛依",
  "Bayingolin": "巴音郭楞", "Aksu": "阿克苏",
  "Hami": "哈密", "Turpan": "吐鲁番",
  "Kuitun": "奎屯", "Bortala": "博尔塔拉",
  "Tacheng": "塔城", "Hotan prefecture": "和田地区",
  "Kizilsu Kirgiz autonomous prefecture": "克孜勒苏柯尔克孜自治州"
};

/* ---------- 3. 整串规则（顺序敏感，先匹配先返回） ---------- */
var RULES = [
  [/^China Unicom (.+?) Business Hall$/i, "中国联通 $1 营业厅"],
  [/^Deadline\s*[:：]?\s*(.*)$/i, "截至 $1"],
  [/^RMB$|^CNY$/i, "元"],
  [/^RMB\s*([\d.,]+)$/i, "¥$1"],
  [/^([\d.,]+)\s*(RMB|CNY)$/i, "$1元"],
  [/^Price\s*[:：]\s*([\d.,]+)\s*(RMB|CNY|元)?$/i, "售价：$1元"],
  [/^([¥￥]?\s*[\d.,]+)\s*Top\s*up\s*now!?$/i, "立即充值 $1"],
  [/^Top\s*up\s*now!?\s*([¥￥]?\s*[\d.,]+)$/i, "立即充值 $1"],
  [/^([\d.,]+)\s*mins?$/i, "$1 分钟"],
  [/^([\d.,]+)\s*h(ours?|r)$/i, "$1 小时"],
  [/^([\d.,]+)\s*(GB|MB|TB)\s+Remaining$/i, "$1$2 剩余"],
  [/^Used\s+([\d.,]+)\s*(GB|MB|TB)$/i, "已用 $1$2"],
  [/^Total\s+([\d.,]+)\s*(GB|MB|TB)$/i, "合计 $1$2"]
];

/* ---------- 兜底字面替换（整段文本级，只放最安全的几个） ---------- */
var SAFE_TEXT = [
  ["Please enter payment amount", "请输入交费金额"],
  ["Appointment registration", "预约办理"],
  ["Top up now!", "立即充值"],
  ["Custom:", "自定义："],
  ["Price: ", "售价："],
  ["Price:", "售价："],
  ["Recharge", "交费充值"]
];

/* ---------- 工具 ---------- */
function esc(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

var PHRASE = (function () {
  var list = [];
  var keys = [];
  for (var k in EXACT) {
    if (!Object.prototype.hasOwnProperty.call(EXACT, k)) continue;
    if (k.length < 3) continue;          /* v5.2：放宽到 3 字符 */
    keys.push(k);
  }
  keys.sort(function (a, b) { return b.length - a.length; });
  for (var i = 0; i < keys.length; i++) {
    /* 词边界保证 RMB 不会命中 RMB20、remaining 之类 */
    list.push([
      new RegExp("(^|[^A-Za-z0-9])" + esc(keys[i]) + "(?![A-Za-z0-9])", "gi"),
      "$1" + EXACT[keys[i]]
    ]);
  }
  return list;
})();

function isPlainToken(t) {
  if (t.length > 300) return true;
  if (/^https?:\/\//i.test(t)) return true;
  if (/^[A-Za-z0-9_\-.\/:=?&%@+#]+$/.test(t) && /\d/.test(t)) return true;
  return false;
}

function phrase(t) {
  var s = t;

  /* 数字 + 单位/货币，先处理，避免被单词规则打散 */
  s = s.replace(/([¥￥]?\s*[\d.,]+)\s*Top\s*up\s*now!?/gi, "立即充值 $1");
  s = s.replace(/Price\s*[:：]\s*([\d.,]+)\s*(RMB|CNY)?/gi, "售价：$1元");
  s = s.replace(/\bRMB\s*([\d.,]+)/g, "¥$1");
  s = s.replace(/([\d.,]+)\s*(RMB|CNY)\b/g, "$1元");
  s = s.replace(/Deadline\s*[:：]?\s*/gi, "截至 ");
  s = s.replace(/([\d.,]+)\s*mins?\b/g, "$1 分钟");
  s = s.replace(/([\d.,]+)\s*(GB|MB|TB)\s+Remaining/gi, "$1$2 剩余");
  s = s.replace(/Used\s+([\d.,]+)\s*(GB|MB|TB)/gi, "已用 $1$2");
  s = s.replace(/Total\s+([\d.,]+)\s*(GB|MB|TB)/gi, "合计 $1$2");

  for (var i = 0; i < PHRASE.length; i++) {
    s = s.replace(PHRASE[i][0], PHRASE[i][1]);
  }
  return s;
}

function tr(s) {
  if (typeof s !== "string" || !s) return s;

  var lead = s.match(/^\s*/)[0];
  var tail = s.match(/\s*$/)[0];
  var t = s.substring(lead.length, s.length - tail.length);
  if (!t) return s;

  if (Object.prototype.hasOwnProperty.call(EXACT, t)) return lead + EXACT[t] + tail;

  if (CFG.TRANSLATE_REGION && Object.prototype.hasOwnProperty.call(REGION, t)) {
    return lead + REGION[t] + tail;
  }

  for (var i = 0; i < RULES.length; i++) {
    if (RULES[i][0].test(t)) return lead + t.replace(RULES[i][0], RULES[i][1]) + tail;
  }

  if (isPlainToken(t)) return s;

  var r = phrase(t);
  return r === t ? s : lead + r + tail;
}

function unesc(s) {
  if (s.indexOf("\\") < 0) return s;
  return s
    .replace(/\\u([0-9a-fA-F]{4})/g, function (m, h) {
      return String.fromCharCode(parseInt(h, 16));
    })
    .replace(/\\(["\\\/bfnrt])/g, function (m, c) {
      if (c === "n") return "\n";
      if (c === "r") return "\r";
      if (c === "t") return "\t";
      if (c === "b") return "\b";
      if (c === "f") return "\f";
      return c;
    });
}

function rewriteJson(text) {
  var out = "";
  var i = 0;
  var n = text.length;

  while (i < n) {
    var c = text.charAt(i);
    if (c !== '"') { out += c; i++; continue; }

    var j = i + 1;
    var buf = "";
    var closed = false;
    while (j < n) {
      var ch = text.charAt(j);
      if (ch === "\\") { buf += ch + (text.charAt(j + 1) || ""); j += 2; continue; }
      if (ch === '"') { closed = true; break; }
      buf += ch;
      j++;
    }
    if (!closed) { out += text.substring(i); break; }

    var raw = text.substring(i, j + 1);
    var k = j + 1;
    while (k < n && /\s/.test(text.charAt(k))) k++;
    var isKey = text.charAt(k) === ":";

    if (isKey) {
      out += raw;
    } else {
      var plain = unesc(buf);
      var t2 = tr(plain);
      out += (t2 === plain) ? raw : JSON.stringify(t2);
    }
    i = j + 1;
  }
  return out;
}

function collapseDict(text) {
  var re = /"([^"\\]*[\u4e00-\u9fa5][^"\\]*)"(\s*:\s*)"[^"\\]*"/g;
  var cnt = 0;
  text.replace(re, function () { cnt++; return ""; });
  if (cnt < 5) return null;
  return text.replace(re, function (m0, k, sep) {
    return '"' + k + '"' + sep + '"' + k + '"';
  });
}

function fixLangBundle(body) {
  var li = body.toLowerCase().indexOf("langenglish:");
  if (li < 0) return null;

  var from = li + "langenglish:".length;
  var m = /,\s*"lang[a-z]*"\s*:/i.exec(body.substring(from));
  var end = m ? from + m.index : body.length;

  var seg = body.substring(li, end);
  var fixed = seg.replace(/"([^"\\]{1,200})"(\s*:\s*)"([^"\\]{0,300})"/g, function (m0, k, sep) {
    return /[\u4e00-\u9fa5]/.test(k) ? '"' + k + '"' + sep + '"' + k + '"' : m0;
  });
  if (fixed === seg) return null;

  return body.substring(0, li) + fixed + body.substring(end);
}

function trTextNodes(s) {
  s = s.replace(/(\b(?:placeholder|title|alt|value)\s*=\s*")([^"]*)(")/gi,
    function (m0, a, v, c) { return a + tr(v) + c; });
  return s.replace(/>([^<]+)</g, function (m0, txt) { return ">" + tr(txt) + "<"; });
}

function rewriteHtml(html) {
  var re = /<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi;
  var out = "", last = 0, m;
  while ((m = re.exec(html)) !== null) {
    out += trTextNodes(html.substring(last, m.index)) + m[0];
    last = m.index + m[0].length;
  }
  out += trTextNodes(html.substring(last));
  return out;
}

/* 兜底：整段做安全字面替换 */
function safeFallback(text) {
  var s = text;
  for (var i = 0; i < SAFE_TEXT.length; i++) {
    s = s.split(SAFE_TEXT[i][0]).join(SAFE_TEXT[i][1]);
  }
  /* 数值拼接形式 */
  s = s.replace(/\bRMB\s*([\d.,]+)/g, "¥$1");
  s = s.replace(/([\d.,]+)\s*RMB\b/g, "$1元");
  s = s.replace(/Deadline\s*[:：]?\s*/gi, "截至 ");
  return s;
}

function log(s) {
  if (!CFG.DEBUG_LOG) return;
  try { console.log("[ltzh] " + s); } catch (e) {}
}

function mark() {
  try {
    if (!$persistentStore.read(CFG.VER)) {
      $persistentStore.write("1", CFG.VER);
      $notification.post("联通汉化 v5.2", "脚本已加载", "首次运行弹一次");
    }
  } catch (e) {}
}

/* ---------- 主流程 ---------- */
(function () {
  try {
    mark();

    var url = ($request && $request.url) || "";
    var body = $response && $response.body;

    if (typeof body !== "string" || body.length === 0) { $done({}); return; }

    var want = /Remaining|Recharge|Top up|Price|Custom|Province|City|Log Out|Deadline|Appointment|Integral|Service Hotline|Time of inquiry|Current Plan|Monthly|mins?|Used|Total|Primary SIM|Secondary SIM|RMB/i.test(body);
    if (!want && body.length < 400000 && /"[\u4e00-\u9fa5][^"\\]{0,80}"\s*:\s*"/.test(body)) want = true;
    if (!want) { $done({}); return; }

    var p = 0;
    while (p < body.length && /\s/.test(body.charAt(p))) p++;
    var head = body.charAt(p);
    var isJson = (head === "{" || head === "[");

    if (CFG.HIDE_APPOINTMENT && url.indexOf("getEnterInfo") >= 0) {
      $done({ body: JSON.stringify({ code: "0000", data: { switch: "0" } }) });
      return;
    }

    /* A. .js */
    if (/\.js(\?|$)/.test(url)) {
      var js = fixLangBundle(body);
      if (js !== null) { log("js " + url.slice(0, 90)); $done({ body: js }); return; }
      $done({});
      return;
    }

    /* B. JSON */
    if (isJson) {
      var dict = collapseDict(body);
      if (dict !== null) { log("dict " + url.slice(0, 90)); $done({ body: dict }); return; }
      var rj = rewriteJson(body);
      if (rj !== body) log("json " + url.slice(0, 90));
      $done({ body: rj });
      return;
    }

    /* C. HTML */
    if (/<html|<body|<div|<span|<!DOCTYPE/i.test(body)) {
      var h = rewriteHtml(body);
      if (CFG.SAFE_FALLBACK) h = safeFallback(h);
      if (h !== body) log("html " + url.slice(0, 90));
      $done({ body: h });
      return;
    }

    /* D. 纯文本 */
    var out = phrase(body);
    if (CFG.SAFE_FALLBACK) out = safeFallback(out);
    if (out !== body) log("text " + url.slice(0, 90));
    $done({ body: out });
  } catch (e) {
    log("fatal " + e);
    $done({});
  }
})();
