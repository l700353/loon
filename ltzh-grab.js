/* ltzh 抓取 v3
 * 规则：http-response  ^https?://(m\.)?client\.10010\.com/   需要 Body
 * 测试/导出：https://client.10010.com/ltzh-grab
 * 清空：    https://client.10010.com/ltzh-grab?reset=1
 */
var K="ltzh_g3",P="ltzh-grab",MAX=600;
function L(){try{return($persistentStore.read(K)||"").split("\n").filter(function(x){return x})}catch(e){return[]}}
function S(a){try{$persistentStore.write(a.join("\n"),K)}catch(e){}}
function H(t){
  var e=t.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
  return "<meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width\">"+
         "<pre style=\"font:15px/1.7 -apple-system;white-space:pre-wrap;word-break:break-word;padding:14px;margin:0\">"+e+"</pre>";
}
function ok(s){
  if(s.length<2||s.length>80)return false;
  if(!/[A-Za-z]/.test(s))return false;
  if(/[\u4e00-\u9fa5]/.test(s))return false;
  if(/^https?:/i.test(s))return false;
  if(/^[.\/]/.test(s))return false;
  if(/^[0-9a-fA-F-]{8,}$/.test(s))return false;
  if(!/\s/.test(s)){
    if(/^[a-z]/.test(s))return false;
    if(/^[A-Z]+$/.test(s))return false;
    if(!/^[A-Z][a-z]{2,}$/.test(s))return false;
  }
  if(!/\s/.test(s)&&/[0-9a-z]\.[a-z]{2,}/i.test(s))return false;
  return true;
}
(function(){
  var u=($request&&$request.url)||"",b=$response&&$response.body;
  if(u.indexOf(P)>=0){
    if(/reset=1/.test(u)){S([]);$done({body:H("ltzh v3 已清空\n\n现在去点 App，然后重新打开本页")});return}
    var a=L();
    $done({body:H("ltzh v3 已在运行\n用户："+((u.split("://")[1]||"").split("/")[0])+"\n已收集："+a.length+" 条\n\n"+
      (a.length?a.join("\n"):"（还没有数据。去打开 App，把各页面点一遍，再回来刷新本页）"))});
    return;
  }
  if(typeof b!="string"||!b){$done({});return}
  var a=L(),m={},i,c=[],x;
  for(i=0;i<a.length;i++)m[a[i].toLowerCase()]=1;
  if(b.charAt(0)=="{"||b.charAt(0)=="["){
    var r1=/"(?:[^"\\]|\\.){1,200}"/g;
    while((x=r1.exec(b)))c.push(x[0].slice(1,-1));
  }else{
    var r2=/>([^<]{1,200})</g;
    while((x=r2.exec(b)))c.push(x[1]);
  }
  var add=0;
  for(i=0;i<c.length;i++){
    var s=c[i].replace(/\\u([0-9a-fA-F]{4})/g,function(_,h){return String.fromCharCode(parseInt(h,16))})
                .replace(/\\[nrt]/g," ").replace(/\s+/g," ").trim();
    if(!ok(s))continue;
    var k=s.toLowerCase();
    if(m[k])continue;
    m[k]=1;a.push(s);add++;
    if(a.length>=MAX)break;
  }
  if(add){
    S(a);
    try{console.log("[ltzh-v3] +"+add+" 累计 "+a.length+"  "+u.split("?")[0].slice(0,70))}catch(e){}
    try{$notification.post("ltzh v3 抓取","累计 "+a.length+" 条","打开 client.10010.com/ltzh-grab 查看")}catch(e){}
  }
  $done({});
})();
