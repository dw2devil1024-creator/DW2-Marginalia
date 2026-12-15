// DW2 · Marginalia / TT v2.3.0
const core = function core(){
 const KEY="DW2_MARGINALIA_V1", MAX=20000, LIMIT=1500;
 const colors=["gold","rose","sage"];
 function hash(s){let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return (h>>>0).toString(16)+":"+s.length;}
 function scope(ref){if(!ref)return null;if(ref.kind==="character"&&ref.characterId!=null&&typeof ref.fileName==="string"&&ref.fileName)return JSON.stringify(["character",String(ref.characterId),ref.fileName]);if(ref.kind==="group"&&ref.chatId!=null&&String(ref.chatId))return JSON.stringify(["group",String(ref.chatId)]);return null;}
 const uid=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+"-"+Math.random().toString(36).slice(2);
 const validString=(x,n)=>typeof x==="string"&&x.length<=n;
 function validate(r){
  if(!r||!validString(r.id,100)||!r.id||!validString(r.scope,2048)||!r.scope||!validString(r.character,300)||!validString(r.chat,1000)||!Number.isSafeInteger(r.floor)||r.floor<0||!validString(r.hash,64)||!r.hash||!Number.isSafeInteger(r.start)||r.start<0||!Number.isSafeInteger(r.end)||r.end<=r.start||!validString(r.text,MAX)||!r.text.trim()||r.end-r.start!==r.text.length||!validString(r.note,MAX)||!colors.includes(r.color)||typeof r.favorite!=="boolean"||!Number.isFinite(r.created)||r.created<0||r.created>8640000000000000)throw Error("书摘记录格式不正确");
  const avatarName=x=>typeof x==="string"&&x.length<=512&&x!== "."&&x!==".."&&!/[\\/\x00-\x1f]/.test(x)?x:"";
  return {id:r.id,scope:r.scope,character:r.character,chat:r.chat,floor:r.floor,hash:r.hash,start:r.start,end:r.end,text:r.text,note:r.note,color:r.color,favorite:r.favorite,created:r.created,charAvatar:avatarName(r.charAvatar),userAvatar:avatarName(r.userAvatar),userName:typeof r.userName==="string"?r.userName.slice(0,300):""};
 }
 function decode(s){if(s===null)return [];const a=JSON.parse(s);if(a?.format!=="dw2-marginalia"||a.version!==1||!Array.isArray(a.records)||a.records.length>LIMIT)throw Error("不支持的备份格式或记录过多");const rows=a.records.map(validate);if(new Set(rows.map(r=>r.id)).size!==rows.length)throw Error("重复记录 ID");return rows;}
 function encode(rows){if(rows.length>LIMIT)throw Error("已达记录上限，请先备份整理");const s=JSON.stringify({format:"dw2-marginalia",version:1,records:rows.map(validate)});if(s.length>2000000)throw Error("已达本地容量上限，请先备份整理");return s;}
 const anchor=r=>JSON.stringify([r.scope,r.floor,r.hash,r.start,r.end,r.text]);
 function merge(old,newRows){const ids=new Set(old.map(r=>r.id)),keys=new Set(old.map(anchor)),next=old.slice();for(const r of newRows.map(validate)){if(ids.has(r.id)||keys.has(anchor(r)))continue;ids.add(r.id);keys.add(anchor(r));next.push(r);}encode(next);return next;}
 const offsets=(r,text)=>hash(text)===r.hash&&text.slice(r.start,r.end)===r.text?[r.start,r.end]:null;
 return {KEY,MAX,LIMIT,colors,hash,scope,uid,validate,decode,encode,anchor,merge,offsets};
};
const cardEngine = function cardEngine(){
 const themes={london:{name:"伦敦 · 私人杂志",bg:"#202024",fg:"#eee4db",accent:"#b8a398"},shijian:{name:"诗笺 · 雾粉",bg:"#f1e7e7",fg:"#51434b",accent:"#a77e8b"},yuehen:{name:"月痕 · 香槟",bg:"#eee7d8",fg:"#4f4639",accent:"#9d8459"}};
 Object.assign(themes,{"classic":{"name":"经典 · 藏书页","bg":"#f7f0e5","fg":"#4d4137","accent":"#a38b72","title":"THE READING ROOM","mark":"“","header":112},"portrait":{"name":"人像 · 私人肖像","bg":"#e8dcd2","fg":"#54443d","accent":"#ad8c7c","title":"PORTRAIT / 侧影","mark":"◯","header":152},"banner":{"name":"横幅 · 片刻","bg":"#e3eaf0","fg":"#3c4856","accent":"#839bb3","title":"A MOMENT IN TIME","mark":"▰","header":98},"cassette":{"name":"磁带 · 回声","bg":"#29272d","fg":"#eee2d9","accent":"#caad9f","title":"SIDE A / ECHOES","mark":"◎","header":144},"film":{"name":"影帧 · 留影","bg":"#252629","fg":"#f0e9dd","accent":"#b3a99b","title":"STILL FRAME","mark":"▣","header":152},"vertical":{"name":"诗笺 · 竖排","bg":"#f2e9e2","fg":"#55463f","accent":"#a77d73","title":"诗笺 · 长卷","mark":"縦","header":90},"brocade":{"name":"锦书 · 信笺","bg":"#eee3d2","fg":"#554538","accent":"#ad865b","title":"锦书 / A LETTER","mark":"◇","header":118},"calendar":{"name":"日历 · 一日一页","bg":"#f2f2ed","fg":"#424a43","accent":"#8a9b88","title":"DAILY LEAF","mark":"日","header":133}});
 const namedFonts={"local_sourcehanserif":["思源宋体","https://github.com/adobe-fonts/source-han-serif/releases"],"local_kinghwaoldsong":["京华老宋体",""],"local_lxgwwenkai":["霞鹜文楷","https://github.com/lxgw/LxgwWenKai/releases"],"local_tsangerjinkai":["仓耳今楷","https://www.tsanger.cn/product/7"],"local_sourcehansans":["思源黑体","https://github.com/adobe-fonts/source-han-sans/releases"],"local_pingfangshaohua":["平方韶华",""]};
 const palettes={"london":{"name":"伦敦夜色","bg":"#202024","fg":"#eee4db","accent":"#b8a398"},"shijian":{"name":"诗笺雾粉","bg":"#f1e7e7","fg":"#51434b","accent":"#a77e8b"},"yuehen":{"name":"月痕香槟","bg":"#eee7d8","fg":"#4f4639","accent":"#9d8459"},"milk":{"name":"奶油纸","bg":"#faf3e7","fg":"#504336","accent":"#b09672"},"ink":{"name":"墨白","bg":"#f4f4f2","fg":"#292a2c","accent":"#8b8d90"},"coffee":{"name":"焦糖拿铁","bg":"#e9d6c2","fg":"#563f32","accent":"#aa7855"},"rose":{"name":"枯玫瑰","bg":"#e4c5cc","fg":"#573940","accent":"#a4687c"},"lavender":{"name":"暮紫","bg":"#e6e0f0","fg":"#483b5e","accent":"#9381b2"},"blue":{"name":"冰雾蓝","bg":"#dce9f2","fg":"#354959","accent":"#7696b1"},"sage":{"name":"鼠尾草","bg":"#dce5da","fg":"#3e5144","accent":"#7b9680"},"matcha":{"name":"抹茶奶霜","bg":"#eeeecf","fg":"#4c5738","accent":"#919b5e"},"peach":{"name":"蜜桃苏打","bg":"#fae4d6","fg":"#654336","accent":"#bf8c73"},"wine":{"name":"勃艮第","bg":"#472c38","fg":"#f0dce2","accent":"#d3a0af"},"night":{"name":"午夜蓝","bg":"#192a3a","fg":"#e2ecf2","accent":"#8eafcb"},"forest":{"name":"深林","bg":"#24362e","fg":"#e5e9df","accent":"#9ab49c"},"obsidian":{"name":"黑曜石","bg":"#151517","fg":"#ededed","accent":"#aaa9af"},"ocean":{"name":"海盐灰","bg":"#dce4e5","fg":"#35484d","accent":"#7d969c"},"parchment":{"name":"旧书页","bg":"#e8dbc0","fg":"#574733","accent":"#ab9064"},"plum":{"name":"烟紫夜","bg":"#322d3d","fg":"#e9e0ef","accent":"#b6a2cb"},"snow":{"name":"初雪","bg":"#f7f8fb","fg":"#444b59","accent":"#9ba9bf"}};
 const webFonts={"local_sourcehanserif":["Noto Serif SC","https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@400&display=swap"],"local_sourcehansans":["Noto Sans SC","https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400&display=swap"],"local_kinghwaoldsong":["KingHwaOldSong","https://fontsapi.zeoseven.com/309/main/result.css"],"local_lxgwwenkai":["LXGW WenKai","https://fontsapi.zeoseven.com/292/main/result.css"],"local_pingfangshaohua":["PING FANG SHAO HUA","https://fontsapi.zeoseven.com/157/main/result.css"]};
 const fontNames={"serif":"宋体 / Songti","sans":"苹方 / PingFang","kai":"楷体 / Kaiti","heiti":"黑体 / Heiti","hiragino":"冬青黑体","georgia":"Georgia · 复古衬线","times":"Times · 经典书页","avenir":"Avenir · 现代杂志"};
 const fonts={"serif":"\"Songti SC\",\"STSong\",Georgia,serif","sans":"-apple-system,\"PingFang SC\",sans-serif","kai":"\"Kaiti SC\",KaiTi,serif","heiti":"\"Heiti SC\",\"PingFang SC\",sans-serif","hiragino":"\"Hiragino Sans GB\",\"PingFang SC\",sans-serif","georgia":"Georgia,\"Songti SC\",serif","times":"\"Times New Roman\",\"Songti SC\",serif","avenir":"\"Avenir Next\",\"PingFang SC\",sans-serif"};
 fontNames.system="跟随系统";fontNames.tavern="跟随酒馆正文";fonts.system="system-ui,-apple-system,sans-serif";fonts.tavern=fonts.system;
 const defaults={theme:"london",palette:"auto",font:"serif",size:19,leading:1.8,tracking:0,width:480,scale:3,note:true,source:true,watermark:"DW2 · MARGINALIA",twoPoint:true,color:"gold",launcher:true,avatarMode:"char"};
 const clamp=(n,a,b,d)=>Number.isFinite(Number(n))?Math.max(a,Math.min(b,Number(n))):d;
 const hex=(v,f)=>/^#[0-9a-f]{6}$/i.test(v||"")?v:f;
 function normalize(s){s=s&&typeof s==="object"?s:{};return {...defaults,theme:Object.hasOwn(themes,s.theme)?s.theme:defaults.theme,palette:Object.hasOwn(palettes,s.palette)?s.palette:"auto",font:Object.hasOwn(fonts,s.font)||/^local_[a-z0-9]{8,64}$/.test(s.font||"")?s.font:defaults.font,size:Math.round(clamp(s.size,13,30,19)),leading:clamp(s.leading,1.35,2.3,1.8),tracking:clamp(s.tracking,0,3,0),width:Math.round(clamp(s.width,320,720,480)),scale:[2,3,4,5].includes(Number(s.scale))?Number(s.scale):3,note:s.note!==false,source:s.source!==false,watermark:typeof s.watermark==="string"?s.watermark.slice(0,80):defaults.watermark,twoPoint:s.twoPoint!==false,launcher:s.launcher!==false,avatarMode:["char","user","both","none"].includes(s.avatarMode)?s.avatarMode:"char",color:["gold","rose","sage"].includes(s.color)?s.color:"gold",bg:hex(s.bg,""),fg:hex(s.fg,"")};}
 function glyphs(s){if(typeof Intl.Segmenter==="function")return Array.from(new Intl.Segmenter("zh",{granularity:"grapheme"}).segment(s),x=>x.segment);return Array.from(s);}
 function wrap(text,max,measure){const result=[];for(const paragraph of String(text).replace(/\r\n?/g,"\n").split("\n")){let line="";for(const g of glyphs(paragraph)){if(line&&measure(line+g)>max){result.push(line);line=g;}else line+=g;}result.push(line);}return result;}
 function paginate(items,capacity){if(!Number.isFinite(capacity)||capacity<=0)throw Error("卡片尺寸不足");const result=[];let page=[],used=0;for(const item of items){if(item.height>capacity)throw Error("文字尺寸超出卡片范围");if(page.length&&used+item.height>capacity){result.push(page);page=[];used=0;}page.push(item);used+=item.height;}if(page.length||!result.length)result.push(page);return result;}
 function colors(s){const p=palettes[s.palette]||themes[s.theme]||themes.london;return {...p,bg:hex(s.bg,p.bg),fg:hex(s.fg,p.fg)};}
 return {themes,palettes,fontNames,fonts,namedFonts,webFonts,defaults,normalize,glyphs,wrap,paginate,colors};
};
const runtime = function runtime(C){
 const w=window,d=document,slot=Symbol.for("dw2.marginalia.runtime");
 w[slot]?.();
 const ac=new AbortController(),signal=ac.signal;
 const on=(el,ev,fn,opt={})=>el.addEventListener(ev,fn,{...opt,signal});
 const $=(s,p=d)=>p.querySelector(s), $$=(s,p=d)=>Array.from(p.querySelectorAll(s));
 const el=(t,c,s)=>{const x=d.createElement(t);if(c)x.className=c;if(s!==undefined)x.textContent=s;return x;};
 const button=(s,fn,c="")=>{const x=el("button","dw2m-btn "+c,s);x.type="button";on(x,"click",fn);return x;};
 const api=w.__TAURITAVERN__?.api;
 const ctx=()=>{try{return w.SillyTavern?.getContext?.();}catch{return null;}};
 function safeAvatarName(v){return typeof v==="string"&&v.length<=512&&v!== "."&&v!==".."&&!/[\\/\x00-\x1f]/.test(v)?v:"";}
 function avatarFromImage(img,type){try{const u=new URL(img?.currentSrc||img?.src||"",w.location.href);if(u.origin!==w.location.origin)return "";if(u.pathname.endsWith("/thumbnail")&&u.searchParams.get("type")===type)return safeAvatarName(u.searchParams.get("file"));const dir=type==="persona"?"/User Avatars/":"/characters/";const p=decodeURIComponent(u.pathname);if(p.startsWith(dir))return safeAvatarName(p.slice(dir.length));}catch{}return "";}
 function latestAvatar(kind){const selector=kind==="user"?"#chat .mes[is_user='true'] .avatar img":"#chat .mes[is_user='false']:not([is_system='true']) .avatar img";const nodes=d.querySelectorAll(selector);return nodes.length?nodes[nodes.length-1]:null;}
 function selectedPersona(){return $("#user_avatar_block .avatar-container.selected, #user_avatar_block .avatar.selected, #user_avatar_block .avatar-container.active, #user_avatar_block .avatar-container[aria-selected='true']");}
 function nativeThumbnail(kind,name){if(!safeAvatarName(name))return "";const type=kind==="user"?"persona":"avatar";try{const v=ctx()?.getThumbnailUrl?.(type,name);if(typeof v==="string"&&v)return v;}catch{}return "/thumbnail?type="+type+"&file="+encodeURIComponent(name);}
 function avatarContext(c,ref){const char=c?.characters?.[c.characterId],selected=selectedPersona(),userMsg=latestAvatar("user");const charName=safeAvatarName(char?.avatar);const candidates=[avatarFromImage(userMsg,"persona"),c?.userAvatar,w.user_avatar,selected?.getAttribute("data-avatar-id"),selected?.querySelector("[data-avatar-id]")?.getAttribute("data-avatar-id"),c?.chatMetadata?.persona,avatarFromImage(selected?.querySelector("img"),"persona"),avatarFromImage(userMsg,"persona")];const user=candidates.map(safeAvatarName).find(Boolean)||"";return {charAvatar:ref.kind==="character"?(charName||avatarFromImage(latestAvatar("char"),"avatar")):"",userAvatar:user,userName:String(c?.name1||w.name1||"").slice(0,300)};}
 function identity(){try{const ref=api?.chat?.current?.ref(),scope=C.scope(ref);if(!scope)return null;const c=ctx();const label=ref.kind==="group"?(c?.groups?.find?.(g=>String(g.id)===String(c.groupId))?.name||c?.name2||"群聊"):(c?.characters?.[c.characterId]?.name||c?.name2||"角色");return {scope,character:String(label).slice(0,300),chat:String(ref.fileName??ref.chatId).slice(0,1000),};}catch{return null;}}
 function withAvatars(i){if(!i)return null;try{return {...i,...avatarContext(ctx(),api.chat.current.ref())};}catch(e){console.warn("[DW2 Marginalia] avatar context",e);return {...i,charAvatar:"",userAvatar:"",userName:String(ctx()?.name1||"").slice(0,300)};}}
 const managed=api?.chatSurface?.isManagedOwnershipRequired?.()===true;
 const highlighter=!managed&&!!w.CSS?.highlights&&typeof w.Highlight==="function";
 let rows=[],pending=null,whole=false,selectionTimer=0,toastTimer=0,frame=0,observer=null,observed=null,editing=false,filter="all",query="",role="",readError="",previousFocus=null;
 const CE=cardEngine(),PREF_KEY="DW2_MARGINALIA_PREFS_V1";
 let firstAnchor=null,cardDispose=null,prefs=CE.normalize(null);
 try{prefs=CE.normalize(JSON.parse(w.localStorage.getItem(PREF_KEY)||"null"));}catch{}

 const fontLibrary=new Map();let fontDB=null,fontBusy=false,fontError="";
 function openFontDB(){if(fontDB)return Promise.resolve(fontDB);return new Promise((resolve,reject)=>{if(!w.indexedDB){reject(Error("当前 WebView 不支持字体存储"));return;}const q=w.indexedDB.open("DW2_Marginalia_Fonts",1);q.onupgradeneeded=()=>{if(!q.result.objectStoreNames.contains("fonts"))q.result.createObjectStore("fonts",{keyPath:"id"});};q.onsuccess=()=>{if(signal.aborted){q.result.close();reject(Error("扩展已关闭"));return;}fontDB=q.result;resolve(fontDB);};q.onerror=()=>reject(q.error||Error("字体数据库无法打开"));q.onblocked=()=>reject(Error("字体数据库被占用"));});}
 async function dbFonts(action,value){const db=await openFontDB();return new Promise((resolve,reject)=>{const tx=db.transaction("fonts",action==="getAll"?"readonly":"readwrite"),st=tx.objectStore("fonts");const req=action==="getAll"?st.getAll():action==="put"?st.put(value):st.delete(value);tx.oncomplete=()=>resolve(req.result);tx.onerror=tx.onabort=()=>reject(tx.error||Error("字体存储失败"));});}
 async function installFont(rec){if(!rec||!/^local_[a-z0-9]{8,64}$/.test(rec.id)||typeof rec.name!=="string"||!(rec.bytes instanceof ArrayBuffer)||rec.bytes.byteLength>40*1024*1024)throw Error("字体格式无效");if(typeof w.FontFace!=="function"||!d.fonts)throw Error("当前 WebView 不支持导入字体");const face=new w.FontFace("dw2m_"+rec.id,rec.bytes);await face.load();if(signal.aborted)throw Error("扩展已关闭");d.fonts.add(face);fontLibrary.set(rec.id,{id:rec.id,name:rec.name,face});return face;}
 const fontsReady=(async()=>{try{const records=await dbFonts("getAll");for(const rec of records.slice(0,8)){try{await installFont(rec);}catch(e){fontError="部分字体无法加载";}}}catch(e){fontError=String(e?.message||e);}})();
 const webFontReady=new Set(),webFontLinks=new Map(),webFontLoading=new Map();
 const FONT_CONSENT="DW2_MARGINALIA_WEBFONT_OPTIN";
 function fontConsent(){try{return w.localStorage.getItem(FONT_CONSENT)==="yes";}catch{return false;}}
 let consentSession=false;
 function permitFonts(){if(consentSession||fontConsent())return true;if(!w.confirm("启用在线字体？浏览器会从 Google Fonts 或 ZeoSeven 请求字体资源；服务方可能看到 IP、浏览器信息与所需字符分片。不会上传完整书摘、头像或笔记。也可取消并使用本地字体。"))return false;consentSession=true;try{w.localStorage.setItem(FONT_CONSENT,"yes");}catch{}return true;}
 function bounded(p,ms){return new Promise((resolve,reject)=>{const t=setTimeout(()=>reject(Error("字体或图片加载超时")),ms);Promise.resolve(p).then(v=>{clearTimeout(t);resolve(v);},e=>{clearTimeout(t);reject(e);});});}
 async function prepareFont(id,sample="春山如梦 Aa"){if(fontLibrary.has(id)||!Object.hasOwn(CE.webFonts,id))return;if(!consentSession&&!fontConsent())throw Error("请先在字体馆点击启用该在线字体");if(!d.fonts)throw Error("当前环境不支持网页字体");const [family,href]=CE.webFonts[id];if(!webFontLoading.has(id)){const task=(async()=>{const link=el("link");link.rel="stylesheet";link.href=href;link.referrerPolicy="no-referrer";link.crossOrigin="anonymous";webFontLinks.set(id,link);try{await bounded(new Promise((resolve,reject)=>{link.onload=resolve;link.onerror=()=>reject(Error("在线字体样式加载失败"));d.head.append(link);}),12000);if(signal.aborted)throw Error("扩展已关闭");}catch(e){link.remove();webFontLinks.delete(id);throw e;}})();webFontLoading.set(id,task);task.catch(()=>webFontLoading.delete(id));}await webFontLoading.get(id);const faces=await bounded(d.fonts.load('400 19px "'+family+'"',sample||"春山如梦"),20000);if(!faces.length||faces.some(f=>f.status!=="loaded"))throw Error("字体资源未加载，未使用假预览");if(signal.aborted)throw Error("扩展已关闭");webFontReady.add(id);}
 function fontStack(id){if(id==="tavern"){try{return w.getComputedStyle($(" #chat .mes_text")||d.body).fontFamily||CE.fonts.system;}catch{return CE.fonts.system;}}const custom=fontLibrary.get(id);if(!custom&&webFontReady.has(id))return '"'+CE.webFonts[id][0]+'",'+CE.fonts.serif;return custom?'"dw2m_'+id+'","Songti SC",serif':CE.fonts[id]||CE.fonts.serif;}
 async function addLocalFont(file,targetId){await fontsReady;if(fontBusy)throw Error("正在处理字体");fontBusy=true;try{if(!file||! /\.(ttf|otf|woff2?|TTF|OTF|WOFF2?)$/.test(file.name)||file.size>40*1024*1024||!file.size)throw Error("请选择 40 MB 以内的 TTF、OTF、WOFF 或 WOFF2");const stored=await dbFonts("getAll");if(stored.length>=8&&!stored.some(x=>x.id===targetId))throw Error("最多保存 8 个本地字体，请先删除不用的字体");if(targetId&&!Object.hasOwn(CE.namedFonts,targetId))throw Error("未知字体位置");if(targetId&&stored.some(x=>x.id===targetId))throw Error("请先删除该字体，再重新导入");if(stored.reduce((sum,x)=>sum+(x.bytes?.byteLength||0),0)+file.size>120*1024*1024)throw Error("本地字体总容量不能超过 120 MB");const rec={id:targetId||"local_"+(w.crypto?.randomUUID?.().replace(/-/g,"")||Date.now().toString(36)+Math.random().toString(36).slice(2)),name:targetId?CE.namedFonts[targetId][0]:file.name.replace(/\.[^.]+$/,"").slice(0,80),bytes:await file.arrayBuffer()};const face=await installFont(rec);try{await dbFonts("put",rec);}catch(e){d.fonts.delete(face);fontLibrary.delete(rec.id);throw e;}return rec.id;}finally{fontBusy=false;}}
 async function removeLocalFont(id){if(fontBusy)throw Error("正在处理字体");fontBusy=true;try{await dbFonts("delete",id);const rec=fontLibrary.get(id);if(rec)d.fonts.delete(rec.face);fontLibrary.delete(id);if(prefs.font===id){prefs={...prefs,font:"serif"};try{w.localStorage.setItem(PREF_KEY,JSON.stringify(prefs));}catch{}}}finally{fontBusy=false;}}
 function clearCard(){if(cardDispose){const fn=cardDispose;cardDispose=null;fn();}root.classList.remove("dw2m-studio-mode");}
 function savePrefs(next,quiet=false){const normalized=CE.normalize(next);try{w.localStorage.setItem(PREF_KEY,JSON.stringify(normalized));prefs=normalized;launcher.hidden=!prefs.launcher;if(!quiet)tip("设置已保存");return true;}catch(err){tip("设置保存失败："+err.message);return false;}}
 let displayLimit=40, lastScope="";
 const root=el("div");root.id="dw2m-root";root.dataset.ttMobileSurface="none";
 const launcher=button("",openFromControl,"dw2m-launcher");
 // Use an independently labelled icon; no remote assets.
 launcher.replaceChildren(el("span","dw2m-launch-icon","❝"));launcher.setAttribute("aria-label","打开页间拾语");launcher.title="页间拾语";launcher.dataset.ttMobileSurface="free-window";launcher.setAttribute("aria-expanded","false");launcher.setAttribute("aria-controls","dw2m-dialog");
 // button's click listener is explicitly attached below.
 const overlay=el("div","dw2m-overlay");overlay.hidden=true;overlay.dataset.ttMobileSurface="backdrop";
 const dialog=el("section","dw2m-dialog");dialog.id="dw2m-dialog";dialog.dataset.ttMobileSurface="fullscreen-window";dialog.setAttribute("role","dialog");dialog.setAttribute("aria-modal","true");dialog.setAttribute("aria-label","页间拾语");dialog.tabIndex=-1;
 const head=el("header","dw2m-head"),brand=el("div");brand.append(el("div","dw2m-title","Marginalia."),el("div","dw2m-kicker","DW2 / 页间拾语 · PRIVATE NOTES"));
 const headTools=el("div","dw2m-head-tools");headTools.append(button("设置",openSettings),button("×",close,"dw2m-close"));head.append(brand,headTools);
 const notice=el("div","dw2m-notice");notice.setAttribute("role","status");notice.setAttribute("aria-live","polite");
 const main=el("div","dw2m-main");dialog.append(head,notice,main);overlay.append(dialog);
 const bar=el("div","dw2m-toolbar");bar.hidden=true;bar.dataset.ttMobileSurface="free-window";
 const add=button("摘录",()=>{if(pending)openCard({...pending});},"dw2m-primary");
 const quick=button("快速收藏",()=>{if(pending)save({...pending,favorite:true},false);});
 const cardButton=button("写批注",()=>{if(pending)openEditor({...pending},false);});
 const pointButton=button("设为开头",choosePoint);
 const cancel=button("取消",resetSelection);bar.append(add,quick,cardButton,pointButton,cancel);
 const toast=el("div","dw2m-toast");toast.hidden=true;toast.setAttribute("role","status");root.append(launcher,overlay,bar,toast);d.body.append(root);launcher.hidden=!prefs.launcher;
 function tip(s){toast.textContent=s;toast.hidden=false;notice.textContent=s;clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.hidden=true,2600);}
 function read(){try{rows=C.decode(w.localStorage.getItem(C.KEY));readError="";return true;}catch{readError="无法读取本地数据，已暂停写入以保护原记录。";return false;}}
 function change(fn){try{const next=fn(C.decode(w.localStorage.getItem(C.KEY)));w.localStorage.setItem(C.KEY,C.encode(next));rows=next;readError="";schedule();return true;}catch(err){tip("未保存："+err.message);return false;}}
 function textBody(node){const n=node?.nodeType===1?node:node?.parentElement;const b=n?.closest?.(".mes_text");return b&&b.closest("#chat .mes[mesid]")?b:null;}
 const excluded="script,style,iframe,button,input,textarea,select,details,summary,[hidden],.displayNone,.mes_reasoning,.mes_reasoning_header,[contenteditable=true]";
 function clean(b,r){if(textBody(r.startContainer)!==b||textBody(r.endContainer)!==b)return false;return ! $$(excluded,b).some(n=>r.intersectsNode(n));}
 function capture(b,r){const i=identity(),m=b?.closest(".mes[mesid]"),n=m?.getAttribute("mesid");if(!i||!m||!b.isConnected||!/^\d+$/.test(n||"")||!clean(b,r))return null;
  if(m.getAttribute("is_system")==="true"||b.getAttribute("aria-busy")==="true")return null;
  const all=d.createRange();all.selectNodeContents(b);const text=all.toString(),pre=d.createRange();pre.selectNodeContents(b);pre.setEnd(r.startContainer,r.startOffset);
  const raw=r.toString(),quote=raw.trim(),start=pre.toString().length+raw.length-raw.trimStart().length;
  if(!quote||quote.length>C.MAX||text.slice(start,start+quote.length)!==quote)return null;
  return C.validate({...withAvatars(i),id:C.uid(),floor:Number(n),hash:C.hash(text),start,end:start+quote.length,text:quote,note:"",color:prefs.color,favorite:false,created:Date.now()});
 }
 let selectionRetries=[];
 function positionSelectionBar(r){try{const rects=r.getClientRects(),rect=rects.length?rects[rects.length-1]:r.getBoundingClientRect();if(!rect||(!rect.width&&!rect.height))return;const vv=w.visualViewport,h=vv?.height||w.innerHeight,top=vv?.offsetTop||0,bh=bar.offsetHeight||44;bar.style.setProperty("--dw2m-selection-top",Math.max(top+12,Math.min(rect.bottom+16,top+h-bh-96))+"px");bar.classList.add("dw2m-near-selection");}catch{}}
 function inspectSelection(){if(whole||!overlay.hidden)return;try{const s=w.getSelection();if(!s||s.isCollapsed||!s.rangeCount){return;}const r=s.getRangeAt(0),b=textBody(r.startContainer);if(!b||!s.toString().trim()){pending=null;bar.hidden=true;return;}pending=capture(b,r);if(!pending){bar.hidden=true;return;}bar.hidden=false;add.hidden=false;quick.hidden=false;cardButton.hidden=false;pointButton.hidden=!prefs.twoPoint;pointButton.textContent=firstAnchor?"设为结尾":"设为开头";cancel.textContent="取消";positionSelectionBar(r);}catch(e){pending=null;bar.hidden=true;console.warn("[DW2 Marginalia] selection",e);}}
 function retrySelection(){for(const t of selectionRetries)clearTimeout(t);selectionRetries=[40,140,350].map(ms=>setTimeout(inspectSelection,ms));}
 function queue(){clearTimeout(selectionTimer);selectionTimer=setTimeout(inspectSelection,90);}
 function resetSelection(){pending=null;firstAnchor=null;whole=false;bar.hidden=true;bar.classList.remove("dw2m-near-selection");for(const t of selectionRetries)clearTimeout(t);selectionRetries=[];root.classList.remove("dw2m-picking");try{w.getSelection()?.removeAllRanges();}catch{}}
 function show(){if(overlay.hidden){previousFocus=d.activeElement;overlay.hidden=false;launcher.setAttribute("aria-expanded","true");}notice.textContent=readError;}
 function close(){clearCard();overlay.hidden=true;launcher.setAttribute("aria-expanded","false");editing=false;main.replaceChildren();try{if(previousFocus?.isConnected)previousFocus.focus({preventScroll:true});}catch{}}
 function openList(){resetSelection();read();editing=false;displayLimit=40;show();render();}
 function openFromControl(ev){ev?.preventDefault();ev?.stopPropagation();try{if(overlay.hidden){inspectSelection();if(pending){openCard({...pending});return;}openList();}}catch(err){console.error("[DW2 Marginalia] open failed",err);show();main.replaceChildren(el("div","dw2m-empty","手札打开失败："+String(err?.message||err)),button("重试",()=>{close();openFromControl();}));tip("打开失败，请截图反馈");}}
 let menuEntry=null,settingsEntry=null;
 function installEntries(){const menu=d.getElementById("extensionsMenu");if(menu&&!menuEntry?.isConnected){menuEntry=el("div","list-group-item flex-container flexGap5 interactable");menuEntry.id="dw2m-menu-open";menuEntry.tabIndex=0;menuEntry.setAttribute("role","button");const icon=el("i","fa-solid fa-book-open");icon.setAttribute("aria-hidden","true");menuEntry.append(icon,el("span","","Marginalia · 页间拾语"));on(menuEntry,"click",openFromControl);on(menuEntry,"keydown",ev=>{if(ev.key==="Enter"||ev.key===" ")openFromControl(ev);});menu.append(menuEntry);}const host=d.getElementById("extensions_settings2")||d.getElementById("extensions_settings");if(host&&!settingsEntry?.isConnected){settingsEntry=el("div");settingsEntry.id="dw2m-settings";const title=el("div","","DW2 · Marginalia v0.2.5");const b=el("button","menu_button","打开页间拾语");b.type="button";on(b,"click",openFromControl);settingsEntry.append(title,b);host.append(settingsEntry);}}
 function openEditor(r,existing){clearCard();resetSelection();editing=true;show();main.replaceChildren();const title=el("div","dw2m-row");title.append(button("‹ 手札",()=>{editing=false;render();}),el("span","dw2m-meta",r.character+" · 楼层 "+r.floor));main.append(title,el("div","dw2m-quote",r.text),el("div","dw2m-meta","我的批注"));
  const note=el("textarea","dw2m-field");note.value=r.note;note.maxLength=C.MAX;note.placeholder="记下这一刻的感想…";on(note,"input",()=>r.note=note.value);main.append(note);
  const colors=el("div","dw2m-row");for(const col of C.colors){const x=button({gold:"香槟",rose:"雾粉",sage:"灰绿"}[col],()=>{r.color=col;for(const n of $$("[data-color]",colors))n.setAttribute("aria-pressed",String(n.dataset.color===col));});x.dataset.color=col;x.setAttribute("aria-pressed",String(r.color===col));colors.append(x);}
  const fav=button(r.favorite?"★ 已收藏":"☆ 收藏",()=>{r.favorite=!r.favorite;fav.textContent=r.favorite?"★ 已收藏":"☆ 收藏";});colors.append(fav);main.append(colors,button("保存书摘",()=>save(r,existing),"dw2m-primary dw2m-wide"),button("制作书摘图片",()=>openCard({...r}),"dw2m-wide"));
 }
 function findRange(r){if(identity()?.scope!==r.scope)return null;const b=$("#chat .mes[mesid='"+r.floor+"'] .mes_text");if(!b)return null;const f=d.createRange();f.selectNodeContents(b);const p=C.offsets(r,f.toString());if(!p)return null;const walker=d.createTreeWalker(b,NodeFilter.SHOW_TEXT);let n,off=0,a=null,z=null;while((n=walker.nextNode())){const end=off+n.length;if(!a&&p[0]<end)a=[n,p[0]-off];if(p[1]<=end){z=[n,p[1]-off];break;}off=end;}if(!a||!z)return null;const r2=d.createRange();r2.setStart(...a);r2.setEnd(...z);return clean(b,r2)&&r2.toString()===r.text?r2:null;}
 function save(r,existing){if(!existing&&identity()?.scope!==r.scope){tip("聊天已切换，请重新选取");return;}if(!existing&&!findRange(r)){tip("原文已变化或已卸载，请重新选取");return;}let dup=false;if(change(old=>{const x=C.validate(r);if(existing){if(!old.some(y=>y.id===x.id))throw Error("记录不存在");return old.map(y=>y.id===x.id?x:y);}dup=old.some(y=>C.anchor(y)===C.anchor(x));return C.merge(old,[x]);})){resetSelection();tip(dup?"这段已经摘录过了":"已保存到私人手札");if(!overlay.hidden){editing=false;render();}}}
 function startWhole(){close();resetSelection();whole=true;root.classList.add("dw2m-picking");bar.hidden=false;add.hidden=true;quick.hidden=true;cardButton.hidden=true;pointButton.hidden=true;cancel.textContent="取消整条摘录";tip("点一下聊天正文，摘录整条消息");}
 function wholeClick(ev){if(!whole)return;const b=textBody(ev.target);if(!b||ev.target.closest?.("button,a,input,textarea,iframe,summary,[contenteditable=true]"))return;ev.preventDefault();ev.stopImmediatePropagation();try{const r=d.createRange();r.selectNodeContents(b);const q=capture(b,r);if(q){openCard(q);}else tip("含交互组件或过长，请尝试局部选取");}catch{tip("无法识别这条消息");}}
 function jump(r){if(identity()?.scope!==r.scope){tip("请先打开对应角色的原聊天存档");return;}const range=findRange(r);if(!range){tip("原楼层未加载或内容已变化，请手动查找");return;}const m=textBody(range.startContainer)?.closest(".mes");close();m?.scrollIntoView({block:"center",behavior:"auto"});tip("已定位原文");}
 function exportBackup(){try{const raw=w.localStorage.getItem(C.KEY);if(raw===null){tip("暂无书摘");return;}const blob=new Blob([raw],{type:"application/json"}),url=URL.createObjectURL(blob),a=el("a");a.href=url;a.download="DW2-Marginalia-"+new Date().toISOString().slice(0,10)+".json";root.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);tip("已请求导出，请检查下载结果");}catch{tip("导出失败");}}
 function render(){clearCard();main.replaceChildren();notice.textContent=readError;
  const stats=el("div","dw2m-stats");for(const [n,t] of [[rows.length,"书摘"],[rows.filter(x=>x.note).length,"批注"],[new Set(rows.map(x=>x.character)).size,"角色"]]){const x=el("div");x.append(el("strong","",String(n)),el("small","",t));stats.append(x);}main.append(stats);
  if(!identity())main.append(el("div","dw2m-meta","尚未识别当前 TT 聊天；已保存的书摘仍可阅读。"));
  if(!highlighter)main.append(el("div","dw2m-meta","当前渲染模式仅启用书摘收藏，正文持续高亮暂不启用。"));
  const search=el("input","dw2m-field");search.type="search";search.placeholder="寻找字里行间…";search.value=query;
  const tabs=el("div","dw2m-row");for(const [k,t] of [["all","全部"],["current","当前聊天"],["favorite","收藏"],["notes","批注"]]){const b=button(t,()=>{filter=k;displayLimit=40;for(const n of $$("[data-filter]",tabs))n.setAttribute("aria-pressed",String(n.dataset.filter===k));paint();});b.dataset.filter=k;b.setAttribute("aria-pressed",String(k===filter));tabs.append(b);}
  const select=el("select","dw2m-field"),opt=el("option","","全部角色");opt.value="";select.append(opt);for(const x of [...new Set(rows.map(x=>x.character))].sort()){const o=el("option","",x);o.value=x;select.append(o);}if(!Array.from(select.options).some(x=>x.value===role))role="";select.value=role;select.setAttribute("aria-label","角色分类");
  const list=el("div","dw2m-list"),foot=el("div","dw2m-row dw2m-footer"),file=el("input");file.type="file";file.accept=".json,application/json";file.hidden=true;
  function paint(){list.replaceChildren();const current=identity()?.scope,k=query.trim().toLowerCase();const found=rows.filter(x=>(!role||x.character===role)&&(filter!=="current"||x.scope===current)&&(filter!=="favorite"||x.favorite)&&(filter!=="notes"||x.note)&&(!k||[x.text,x.note,x.character,x.chat].join(" ").toLowerCase().includes(k))).sort((a,b)=>b.created-a.created);
   if(!found.length)list.append(el("div","dw2m-empty","还没有书摘。回到聊天，选中喜欢的文字，或使用整条摘录。"));
   for(const r of found.slice(0,displayLimit)){const card=el("article","dw2m-card");card.dataset.color=r.color;const top=el("div","dw2m-cardhead");top.append(el("span","","EXCERPT / "+r.character),el("span","",new Date(r.created).toLocaleDateString()));card.append(top,el("div","dw2m-quote",r.text));if(r.note)card.append(el("div","dw2m-note",r.note));card.append(el("div","dw2m-meta",r.chat+" · 楼层 "+r.floor));const actions=el("div","dw2m-row");actions.append(button(r.favorite?"★":"☆",()=>{if(change(old=>old.map(x=>x.id===r.id?{...x,favorite:!x.favorite}:x)))paint();}),button("批注",()=>openEditor({...r},true)),button("书摘图",()=>openCard({...r})),button("原文",()=>jump(r)),button("删除",()=>{if(w.confirm("删除书摘？原聊天不会受影响。")&&change(old=>old.filter(x=>x.id!==r.id)))render();}));card.append(actions);list.append(card);}
   if(found.length>displayLimit)list.append(button("显示更多",()=>{displayLimit+=40;paint();},"dw2m-wide"));
  }
  on(search,"input",()=>{query=search.value;displayLimit=40;paint();});on(select,"change",()=>{role=select.value;displayLimit=40;paint();});
  foot.append(button("整条摘录",startWhole),button("随机回顾",()=>{if(!rows.length){tip("还没有书摘");return;}openCard({...rows[Math.floor(Math.random()*rows.length)]});}),button("导出备份",exportBackup),button("导入备份",()=>file.click()),file);
  on(file,"change",async()=>{const f=file.files?.[0];if(!f)return;try{if(f.size>8*1024*1024)throw Error("文件过大");const incoming=C.decode(await f.text());let added=0;if(change(old=>{const next=C.merge(old,incoming);added=next.length-old.length;return next;})){render();tip("已合并 "+added+" 条，原记录保留");}}catch(err){tip("导入失败："+err.message);}finally{file.value="";}});
  main.append(search,tabs,select,list,foot);paint();
 }
 function clearMarks(){if(highlighter)for(const c of C.colors)w.CSS.highlights.delete("dw2m-"+c);}
 function refresh(){frame=0;if(!highlighter)return;clearMarks();const scope=identity()?.scope;if(!scope)return;const chat=$("#chat");if(!chat)return;const loaded=new Set($$("#chat .mes[mesid]").map(n=>Number(n.getAttribute("mesid"))));const groups={gold:[],rose:[],sage:[]};for(const r of rows){if(r.scope!==scope||!loaded.has(r.floor))continue;const range=findRange(r);if(range)groups[r.color].push(range);}for(const c of C.colors)if(groups[c].length)w.CSS.highlights.set("dw2m-"+c,new w.Highlight(...groups[c]));}
 function schedule(){if(highlighter&&!frame)frame=w.requestAnimationFrame(refresh);}
 function bindChat(){const chat=$("#chat");if(observed===chat)return;observer?.disconnect();observed=chat;if(highlighter&&chat){observer=new MutationObserver(schedule);observer.observe(chat,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:["mesid"]});}schedule();}
 function tick(){installEntries();const now=identity()?.scope||"";if(lastScope!==now){lastScope=now;resetSelection();schedule();if(!overlay.hidden&&!editing&&filter==="current")render();}if(highlighter)bindChat();}
 // The launcher click is registered once by button().
 on(overlay,"click",ev=>{if(ev.target===overlay)close();});
 on(d,"selectionchange",queue);on(d,"touchend",retrySelection,{passive:true,capture:true});on(d,"mouseup",retrySelection,{capture:true});
 on(bar,"pointerdown",ev=>{if(ev.target.closest("button"))ev.preventDefault();});
 on(d,"pointerdown",ev=>{if(!root.contains(ev.target)&&!whole){const s=w.getSelection();if(!s||s.isCollapsed){pending=null;bar.hidden=true;bar.classList.remove("dw2m-near-selection");}}},{capture:true});
 on(d,"click",wholeClick,{capture:true});
 on(d,"keydown",ev=>{if(ev.key==="Escape"){if(!overlay.hidden)close();else resetSelection();}});
 on(w,"storage",ev=>{if(ev.key===C.KEY){read();schedule();if(!overlay.hidden&&!editing)render();}});
 const timer=setInterval(()=>{tick();if(overlay.hidden&&!whole&&w.getSelection()?.rangeCount&&!w.getSelection().isCollapsed&&!pending)inspectSelection();},800);read();tick();schedule();

 function choosePoint(){
  if(!pending||!prefs.twoPoint)return;
  const r={...pending};
  if(!firstAnchor){firstAnchor=r;pending=null;bar.hidden=true;try{w.getSelection()?.removeAllRanges();}catch{}tip("已记住开头，请选中同一楼层的结尾");return;}
  const a=firstAnchor;
  if(a.scope!==r.scope||a.floor!==r.floor||a.hash!==r.hash||r.end<=a.start){tip("请选择同一条未修改消息中、开头之后的文字");return;}
  const b=$("#chat .mes[mesid='"+a.floor+"'] .mes_text");if(!b){tip("原文已卸载，请重新选择");resetSelection();return;}
  const full=d.createRange();full.selectNodeContents(b);const t=full.toString();
  const merged={...a,id:C.uid(),end:r.end,text:t.slice(a.start,r.end),created:Date.now()};
  if(merged.text.length>C.MAX){tip("选区太长，请缩短范围");return;}
  if(!findRange(merged)){tip("选区包含不支持的交互组件或原文已变化");return;}
  pending=merged;firstAnchor=null;try{w.getSelection()?.removeAllRanges();}catch{}bar.hidden=false;pointButton.textContent="设为开头";tip("两点选取完成，可摘录或制作书摘图");
 }
 function backToList(){editing=false;render();}
 function groupTitle(s){return el("div","dw2m-setting-title",s);}
 function field(label,input){const wrap=el("label","dw2m-setting");wrap.append(el("span","dw2m-setting-label",label),input);return wrap;}
 function choose(label,values,value,onChange){
  const s=el("select","dw2m-field");for(const [v,name] of values){const o=el("option","",name);o.value=v;s.append(o);}s.value=String(value);on(s,"change",()=>onChange(s.value));return field(label,s);
 }
 function textField(label,value,onChange,type="text",max=80){const x=el("input","dw2m-field");x.type=type;x.value=value;x.maxLength=max;on(x,"input",()=>onChange(x.value));return field(label,x);}
 function toggle(label,value,onChange){const x=el("input","dw2m-toggle");x.type="checkbox";x.checked=value;on(x,"change",()=>onChange(x.checked));return field(label,x);}
 function slider(label,value,min,max,step,onChange){const x=el("input","dw2m-range");x.type="range";x.min=min;x.max=max;x.step=step;x.value=value;const showValue=el("span","dw2m-range-value",String(value));const wrap=el("div","dw2m-setting");const h=el("div","dw2m-setting-row");h.append(el("span","dw2m-setting-label",label),showValue);wrap.append(h,x);on(x,"input",()=>{showValue.textContent=x.value;onChange(Number(x.value));});return wrap;}
 function optionFields(container,s,refresh){
  const set=(k,v)=>{s[k]=v;refresh();};
  const paletteGrid=el("div","dw2m-palette-grid"),fontGrid=el("div","dw2m-font-grid"),colorControls=el("div","dw2m-card-colors");
  const colorInputs={};function syncPalette(){const c=CE.colors(s);for(const k of ["bg","fg"])if(colorInputs[k])colorInputs[k].value=c[k];for(const x of paletteGrid.querySelectorAll("[data-palette]"))x.setAttribute("aria-pressed",String(x.dataset.palette===(s.palette||"auto")&&!s.bg&&!s.fg));}
  function selectPalette(id){s.palette=id;s.bg="";s.fg="";syncPalette();refresh();}
  function drawPalettes(){paletteGrid.replaceChildren();for(const [id,p] of [["auto",{...CE.themes[s.theme],name:"跟随版式"}],...Object.entries(CE.palettes)]){const x=button("",()=>selectPalette(id),"dw2m-palette");x.dataset.palette=id;const sample=el("span","dw2m-palette-sample","Aa");sample.style.backgroundColor=p.bg;sample.style.color=p.fg;sample.style.borderColor=p.accent;x.append(sample,el("span","dw2m-palette-name",p.name));paletteGrid.append(x);}syncPalette();}
  const fontStatus=el("div","dw2m-meta","系统字体可能回退；在线字体点选后加载，失败会提示。也可以导入本地字体，完全离线使用。");
  const removeBox=el("div","dw2m-row dw2m-font-remove");let targetFont=null;
  function drawFonts(){fontGrid.replaceChildren();removeBox.replaceChildren();for(const [id,label] of [...Object.entries(CE.fontNames),...Array.from(fontLibrary.values(),f=>[f.id,f.name])]){const x=button("",()=>{s.font=id;for(const y of fontGrid.querySelectorAll("[data-font]"))y.setAttribute("aria-pressed",String(y.dataset.font===id));refresh();},"dw2m-font");x.dataset.font=id;x.setAttribute("aria-pressed",String(s.font===id));const sample=el("span","dw2m-font-sample","春山如梦 Aa");sample.style.setProperty("font-family",fontStack(id),"important");x.append(sample,el("span","dw2m-palette-name",label));fontGrid.append(x);if(id.startsWith("local_"))removeBox.append(button("删除 "+label,async()=>{if(!w.confirm("删除本地字体「"+label+"」？书摘不会被删除。"))return;try{await removeLocalFont(id);if(s.font===id)s.font="serif";if(container.isConnected){drawFonts();refresh();}tip("字体已删除");}catch(e){tip(e.message);}}));}
   for(const [id,[name,source]] of Object.entries(CE.namedFonts)){if(fontLibrary.has(id))continue;const item=el("div","dw2m-font-slot");if(Object.hasOwn(CE.webFonts,id)){const b=button("",async()=>{if(!permitFonts())return;const before=b.textContent;b.disabled=true;status.textContent="加载中…";try{await prepareFont(id);if(!container.isConnected)return;s.font=id;drawFonts();refresh();}catch(e){if(container.isConnected)status.textContent="未加载："+e.message;}finally{b.disabled=false;}},"dw2m-font");b.dataset.font=id;b.setAttribute("aria-pressed",String(s.font===id));const sample=el("span","dw2m-font-sample",webFontReady.has(id)?"春山如梦 Aa":name);if(webFontReady.has(id))sample.style.setProperty("font-family",fontStack(id),"important");const status=el("span","dw2m-palette-name",webFontReady.has(id)?name+" · 在线已加载":name+" · 点选加载");b.append(sample,status);item.append(b);}else item.append(el("span","dw2m-meta",name+" · 需本地文件"));item.append(button("本地导入",()=>{targetFont=id;upload.click();},"dw2m-wide"));if(source){const link=el("a","dw2m-font-source","字体来源");link.href=source;link.target="_blank";link.rel="noopener noreferrer";item.append(link);}fontGrid.append(item);}if(fontError)fontStatus.textContent="系统字体可用；本地字体提示："+fontError;
  }
  const upload=el("input");upload.type="file";upload.accept=".ttf,.otf,.woff,.woff2";upload.hidden=true;
  const importBtn=button("＋ 导入其他本地字体",()=>{targetFont=null;upload.click();},"dw2m-wide");
  on(upload,"change",async()=>{const file=upload.files?.[0];if(!file)return;importBtn.disabled=true;try{const id=await addLocalFont(file,targetFont);if(container.isConnected){s.font=id;drawFonts();refresh();}tip("字体已导入");}catch(e){tip("字体导入失败："+e.message);}finally{targetFont=null;upload.value="";importBtn.disabled=false;}});
  const layoutGrid=el("div","dw2m-layout-grid");function drawLayouts(){layoutGrid.replaceChildren();for(const [id,t] of Object.entries(CE.themes)){const b=button("",()=>{s.theme=id;drawLayouts();drawPalettes();refresh();},"dw2m-layout-choice");b.setAttribute("aria-pressed",String(id===s.theme));const sample=el("span","dw2m-layout-mini",t.mark||({london:"Aa",shijian:"笺",yuehen:"☾"}[id]||"Aa"));sample.dataset.layout=id;sample.style.backgroundColor=t.bg;sample.style.color=t.fg;sample.style.borderColor=t.accent;b.append(sample,el("span","dw2m-palette-name",t.name));layoutGrid.append(b);}}drawLayouts();container.append(groupTitle("卡片版式 · 11 套"),layoutGrid,groupTitle("配色 · 20 套精选色卡"),paletteGrid);
  for(const [k,label] of [["bg","背景"],["fg","字色"]]){const x=el("input","dw2m-color");x.type="color";colorInputs[k]=x;x.value=CE.colors(s)[k];on(x,"input",()=>{s[k]=x.value;syncPalette();refresh();});colorControls.append(field(label,x));}
  colorControls.append(button("恢复当前配色",()=>selectPalette(s.palette||"auto")));container.append(colorControls,groupTitle("字体 · 预览选取"),fontGrid,importBtn,upload,fontStatus,removeBox);
  drawPalettes();drawFonts();fontsReady.then(()=>{if(container.isConnected){drawFonts();if(s.font.startsWith("local_"))refresh();}});
  container.append(
   slider("正文字号",s.size,13,30,1,v=>set("size",v)),
   slider("行距",s.leading,1.35,2.3,.05,v=>set("leading",v)),
   slider("字距",s.tracking,0,3,.25,v=>set("tracking",v)),
   slider("卡片宽度",s.width,320,720,10,v=>set("width",v)),
   choose("导出倍率",[[2,"2×"],[3,"3× 推荐"],[4,"4×"],[5,"5×"]],s.scale,v=>set("scale",Number(v))),
   toggle("显示私人批注",s.note,v=>set("note",v)),
   toggle("显示出处",s.source,v=>set("source",v)),
   choose("头像", [["char","角色 Char"],["user","人设 User"],["both","双人头像"],["none","不显示头像"]],s.avatarMode,v=>set("avatarMode",v)),
   textField("水印（留空即隐藏）",s.watermark,v=>set("watermark",v)));
 }
 function openSettings(){
  clearCard();resetSelection();editing=true;show();main.replaceChildren();
  const draft={...prefs};main.append(button("‹ 返回手札",backToList),groupTitle("阅读与划线"),
   toggle("启用两点选取",draft.twoPoint,v=>draft.twoPoint=v),choose("默认标记颜色",[["gold","香槟"],["rose","雾粉"],["sage","灰绿"]],draft.color,v=>draft.color=v),
   toggle("显示引号悬浮入口",draft.launcher,v=>draft.launcher=v),el("div","dw2m-meta","关闭悬浮入口后，仍可从 TT 扩展菜单或扩展设置打开手札。"),
   groupTitle("书摘卡片默认设置"));
  const options=el("div","dw2m-options");optionFields(options,draft,()=>{});main.append(options,groupTitle("数据与隐私"),el("div","dw2m-meta","书摘与设置均保存在当前设备。图片仅从酒馆同源读取或由你本地上传；在线字体仅在主动启用后请求 Google Fonts / ZeoSeven，字符分片可能暴露所需字符范围。本地字体单独保存在 IndexedDB，书摘 JSON 备份不包含字体或设置。"),
   button("导出书摘备份",exportBackup),button("保存设置",()=>{if(savePrefs(draft))backToList();},"dw2m-primary dw2m-wide"),
   button("恢复默认设置",()=>{if(w.confirm("恢复默认设置？不会删除已有书摘。")&&savePrefs(CE.defaults))openSettings();}));
 }
 function openCard(record){
  clearCard();resetSelection();editing=true;show();main.replaceChildren();root.classList.add("dw2m-studio-mode");
  const s={...prefs},current=withAvatars(identity()),sameScope=current?.scope===record.scope,avatarRefs={char:record.charAvatar||(sameScope?current.charAvatar:""),user:record.userAvatar||(sameScope?current.userAvatar:"")};
  let page=0,pages=1,gen=0,timer=0,blob=null,url=null,disposed=false,art=null,artSeq=0,drawerKind="",fontSeq=0,prefsTimer=0;
  const studioAc=new AbortController(),studioSignal=studioAc.signal;
  const listen=(node,ev,fn)=>node.addEventListener(ev,fn,{signal:studioSignal});
  const sb=(label,fn,cls="")=>{const b=el("button","dw2m-btn "+cls,label);b.type="button";listen(b,"click",fn);return b;};
  const avatarImages={},avatarJobs={},avatarErrors={};
  const avatarStatus=el("div","dw2m-meta","正在识别头像…");
  function localImageURL(v){try{const u=new URL(v,w.location.href);return (u.origin===w.location.origin&&["http:","https:","tauri:"].includes(u.protocol))||u.protocol==="blob:"||(/^data:image\/(?:png|jpeg|webp|gif);base64,/i.test(v))||((u.protocol==="asset:"||u.protocol==="https:"||u.protocol==="http:")&&["asset.localhost","asset"].includes(u.hostname))?u.href:"";}catch{return "";}}
  function imageSource(kind){if(!sameScope)return null;if(kind==="char"){if(api?.chat?.current?.ref()?.kind!=="character")return null;if(record.charAvatar&&record.charAvatar!==current?.charAvatar)return null;return latestAvatar("char");}if(record.userAvatar&&record.userAvatar!==current?.userAvatar)return null;return latestAvatar("user")||selectedPersona()?.querySelector("img");}
  // Draw only known local/TT image sources. A probe prevents tainted canvases from spoiling export.
  function copyAvatar(im){if(!im?.naturalWidth||!im.naturalHeight||im.naturalWidth*im.naturalHeight>24000000)throw Error("头像未就绪或尺寸过大");const cv=el("canvas"),side=Math.min(im.naturalWidth,im.naturalHeight);cv.width=cv.height=Math.min(512,side);const c=cv.getContext("2d");if(!c)throw Error("无法读取图片");c.drawImage(im,(im.naturalWidth-side)/2,(im.naturalHeight-side)/2,side,side,0,0,cv.width,cv.height);try{c.getImageData(0,0,1,1);}catch(e){cv.width=cv.height=1;throw Error("头像像素访问受限");}return cv;}
  function decodeImage(src){return bounded(new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(Error("头像解码失败"));im.src=src;if(im.complete&&im.naturalWidth)resolve(im);}),5000);}
  async function getAvatar(kind){
   if(avatarImages[kind])return avatarImages[kind];if(avatarJobs[kind])return avatarJobs[kind];if(avatarErrors[kind])return null;
   const job=(async()=>{let reason="未找到头像来源";const original=imageSource(kind),name=safeAvatarName(avatarRefs[kind]);const candidates=[];
    if(original){const src=localImageURL(original.currentSrc||original.src||"");if(src){try{if(original.complete&&original.naturalWidth){const cv=copyAvatar(original);if(disposed){cv.width=cv.height=1;return null;}return avatarImages[kind]=cv;}}catch(e){reason=e.message;}candidates.push(src);}}
    if(name){candidates.push(nativeThumbnail(kind,name),"/thumbnail?type="+(kind==="char"?"avatar":"persona")+"&file="+encodeURIComponent(name),kind==="char"?"/characters/"+encodeURIComponent(name):"/User Avatars/"+encodeURIComponent(name));}
    for(const src of new Set(candidates.map(localImageURL).filter(Boolean))){if(disposed)return null;
     let tmp="";try{const u=new URL(src,w.location.href);if(u.origin===w.location.origin&&["http:","https:","tauri:"].includes(u.protocol)){const response=await bounded(w.fetch(src,{credentials:"same-origin",mode:"same-origin",redirect:"error",signal:studioSignal}),5000);if(!response.ok)throw Error("头像 HTTP "+response.status);const bytes=await bounded(response.blob(),5000);if(bytes.size>12*1024*1024||!bytes.size)throw Error("头像文件大小异常");tmp=URL.createObjectURL(bytes);const im=await decodeImage(tmp);if(disposed)return null;return avatarImages[kind]=copyAvatar(im);}}catch(e){reason=e?.message||"读取头像文件失败";}finally{if(tmp)URL.revokeObjectURL(tmp);}
     try{const im=await decodeImage(src);if(disposed)return null;return avatarImages[kind]=copyAvatar(im);}catch(e){reason=e?.message||"加载失败";}
    }
    avatarErrors[kind]=reason;return null;
   })();avatarJobs[kind]=job;try{return await job;}finally{delete avatarJobs[kind];}
  }
  const data={quote:record.text||"",note:record.note||"",author:record.character||"",user:record.userName||(sameScope?current.userName:""),book:record.chat||"",chapter:"CHAPTER "+String(record.floor??0).padStart(3,"0")};
  const studio=el("div","dw2m-studio"),preview=el("div","dw2m-image-preview"),img=el("img","dw2m-card-image");img.alt="书摘图片预览，支持长按保存（视客户端而定）";img.draggable=false;img.hidden=true;
  const info=el("div","dw2m-meta","正在准备预览…");preview.append(img,info);studio.append(preview);
  const pager=el("div","dw2m-card-pager"),count=el("span","dw2m-meta","");
  const prev=sb("‹ 上一页",()=>{if(page>0){page--;refreshNow();}}),next=sb("下一页 ›",()=>{if(page+1<pages){page++;refreshNow();}});pager.append(prev,count,next);pager.hidden=true;studio.append(pager);
  const download=sb("保存图片",()=>{if(!blob||!url){tip("请等待预览完成");return;}try{const a=el("a");a.href=url;a.download="DW2-Marginalia-"+(page+1)+".png";root.append(a);a.click();a.remove();tip("已请求保存；无反应时可长按预览图");}catch{tip("下载不可用，请尝试长按预览图");}},"dw2m-primary");
  const share=sb("系统分享",()=>{if(!blob)return;try{const f=new File([blob],"DW2-Marginalia-"+(page+1)+".png",{type:"image/png"});if(!w.navigator.canShare?.({files:[f]})){tip("当前客户端不支持图片分享，请尝试下载或长按");return;}w.navigator.share({files:[f]}).catch(err=>{if(err.name!=="AbortError")tip("分享未完成");});}catch{tip("当前客户端不支持图片分享");}});
  download.disabled=true;share.disabled=true;
  const actions=el("div","dw2m-studio-actions");
  const alreadySaved=()=>rows.some(x=>x.id===record.id||C.anchor(x)===C.anchor(record));
  const collect=sb(alreadySaved()?"已收藏":"收藏书摘",()=>{if(alreadySaved()){tip("已在私人手札中");return;}if(identity()?.scope!==record.scope||!findRange(record)){tip("原文已变化，请重新选取");return;}if(change(old=>C.merge(old,[C.validate({...record,note:data.note})]))){collect.textContent="已收藏";tip("已收藏原文与批注");}});
  actions.append(sb("取消",close),sb("编辑出处",()=>openDrawer("source")),sb("模板",()=>openDrawer("template")),sb("字号",()=>openDrawer("size")),sb("编辑正文",()=>openDrawer("text")),download,collect,share,sb("手札",backToList));
  studio.append(actions);
  const drawer=el("section","dw2m-studio-drawer");drawer.hidden=true;drawer.setAttribute("aria-label","书摘调整");
  const handle=el("div","dw2m-drawer-handle"),drawerBody=el("div","dw2m-drawer-body"),done=sb("确定",closeDrawer,"dw2m-drawer-done");drawer.append(handle,drawerBody,done);
  main.append(studio,drawer);
  function remember(){clearTimeout(prefsTimer);prefsTimer=setTimeout(()=>{if(!disposed)savePrefs(s,true);},250);}
  function closeDrawer(){drawer.hidden=true;drawerKind="";savePrefs(s,true);}
  function changeStyle(k,v){s[k]=v;remember();queueCard();}
  function title(t){drawerBody.append(groupTitle(t));}
  function choiceRow(cls){const r=el("div","dw2m-quick-row "+cls);drawerBody.append(r);return r;}
  function updateSelected(row,key,value){for(const b of row.children)b.setAttribute("aria-pressed",String(b.dataset[key]===value));}
  function drawTemplates(){title("主题");const r=choiceRow("dw2m-quick-layouts");for(const [id,t] of Object.entries(CE.themes)){const b=sb(t.name.split(" · ")[0],()=>{s.theme=id;updateSelected(r,"layout",id);drawPaletteSelection();remember();queueCard();});b.dataset.layout=id;r.append(b);}updateSelected(r,"layout",s.theme);
   title("字体");const fr=choiceRow("dw2m-quick-fonts");
   const entries=[...Object.entries(CE.fontNames),...Object.entries(CE.namedFonts).filter(([id])=>Object.hasOwn(CE.webFonts,id)||fontLibrary.has(id)).map(([id,v])=>[id,v[0]]),...Array.from(fontLibrary.values()).filter(x=>!Object.hasOwn(CE.namedFonts,x.id)).map(x=>[x.id,x.name])];
   for(const [id,label] of entries){const b=sb(label,async()=>{const request=++fontSeq;if(Object.hasOwn(CE.webFonts,id)&&!fontLibrary.has(id)){if(!permitFonts())return;b.disabled=true;b.textContent="加载中…";try{await prepareFont(id);}catch(e){if(!disposed)tip(e.message);return;}finally{b.disabled=false;b.textContent=label;}}if(disposed||request!==fontSeq||drawerKind!=="template")return;s.font=id;b.style.setProperty("font-family",fontStack(id),"important");updateSelected(fr,"font",id);remember();queueCard();});b.dataset.font=id;if(fontLibrary.has(id)||webFontReady.has(id)||Object.hasOwn(CE.fonts,id))b.style.setProperty("font-family",fontStack(id),"important");fr.append(b);}updateSelected(fr,"font",s.font);
   title("颜色");const cr=choiceRow("dw2m-quick-palettes");const colors=[["auto",CE.themes[s.theme]],...Object.entries(CE.palettes)];for(const [id,p] of colors){const b=sb("A",()=>{s.palette=id;s.bg="";s.fg="";drawPaletteSelection();remember();queueCard();},"dw2m-quick-color");b.dataset.palette=id;b.title=id==="auto"?"跟随版式":p.name;b.setAttribute("aria-label",b.title);b.style.setProperty("background-color",p.bg,"important");b.style.setProperty("color",p.fg,"important");cr.append(b);}
   function drawPaletteSelection(){const auto=cr.firstElementChild,c=CE.themes[s.theme];auto.style.setProperty("background-color",c.bg,"important");auto.style.setProperty("color",c.fg,"important");updateSelected(cr,"palette",s.bg||s.fg?"custom":s.palette||"auto");}
   drawPaletteSelection();
   const custom=el("div","dw2m-quick-custom");for(const [k,label] of [["bg","背景"],["fg","字色"]]){const x=el("input","dw2m-color");x.type="color";x.value=CE.colors(s)[k];listen(x,"input",()=>{s[k]=x.value;drawPaletteSelection();remember();queueCard();});custom.append(field(label,x));}drawerBody.append(custom);
  }
  function area(label,key){const t=el("textarea","dw2m-field");t.value=data[key];t.maxLength=C.MAX;listen(t,"input",()=>{data[key]=t.value;queueCard();});return field(label,t);}
  const artFile=el("input");artFile.type="file";artFile.accept="image/png,image/jpeg,image/webp";artFile.hidden=true;
  const artLabel=el("div","dw2m-meta","可为人像、横幅、影帧添加本地照片（仅本次卡片）。");
  listen(artFile,"change",async()=>{const f=artFile.files?.[0];if(!f)return;const t=++artSeq;try{if(!["image/png","image/jpeg","image/webp"].includes(f.type)||f.size>12*1024*1024)throw Error("请选择 12 MB 以内的 PNG / JPEG / WebP");const u=URL.createObjectURL(f);try{const im=new Image();im.src=u;await im.decode();if(disposed||t!==artSeq)return;if(im.naturalWidth*im.naturalHeight>24000000)throw Error("图片像素过大");const cv=el("canvas"),ratio=Math.min(1,1200/Math.max(im.naturalWidth,im.naturalHeight));cv.width=Math.max(1,Math.round(im.naturalWidth*ratio));cv.height=Math.max(1,Math.round(im.naturalHeight*ratio));cv.getContext("2d").drawImage(im,0,0,cv.width,cv.height);if(art){art.width=art.height=1;}art=cv;artLabel.textContent="本地照片已添加";queueCard();}finally{URL.revokeObjectURL(u);}}catch(e){tip("图片导入失败："+e.message);}finally{artFile.value="";}});
  function openDrawer(kind){if(disposed)return;if(drawerKind===kind&&!drawer.hidden){closeDrawer();return;}drawerKind=kind;drawerBody.replaceChildren();drawer.hidden=false;drawerBody.scrollTop=0;
   if(kind==="template"){drawTemplates();fontsReady.then(()=>{if(!disposed&&drawerKind==="template"&&fontLibrary.size){drawerBody.replaceChildren();drawTemplates();}});}
   else if(kind==="source"){title("编辑出处");drawerBody.append(textField("角色 / 作者",data.author,v=>{data.author=v;queueCard();}),textField("人设 / User",data.user,v=>{data.user=v;queueCard();}),textField("书名 / 存档",data.book,v=>{data.book=v;queueCard();}),textField("章节",data.chapter,v=>{data.chapter=v;queueCard();}),choose("头像",[["char","角色 Char"],["user","人设 User"],["both","双人头像"],["none","隐藏"]],s.avatarMode,v=>changeStyle("avatarMode",v)),avatarStatus,sb("重新读取头像",()=>{for(const k of Object.keys(avatarErrors))delete avatarErrors[k];queueCard();}),artLabel,sb("添加本地照片",()=>artFile.click()),sb("移除照片",()=>{artSeq++;if(art){art.width=art.height=1;art=null;}artLabel.textContent="未添加照片";queueCard();}),artFile,toggle("显示出处",s.source,v=>changeStyle("source",v)),textField("水印",s.watermark,v=>changeStyle("watermark",v)));}
   else if(kind==="text"){title("编辑正文");drawerBody.append(area("摘录正文","quote"),area("私人批注","note"),toggle("显示批注",s.note,v=>changeStyle("note",v)),el("div","dw2m-meta","图片正文修改不影响原聊天；收藏保留原文。"));}
   else if(kind==="size"){title("字号与排版");drawerBody.append(slider("正文字号",s.size,13,30,1,v=>changeStyle("size",v)),slider("行距",s.leading,1.35,2.3,.05,v=>changeStyle("leading",v)),slider("字距",s.tracking,0,3,.25,v=>changeStyle("tracking",v)),slider("卡片宽度",s.width,320,720,10,v=>changeStyle("width",v)),choose("导出倍率",[[2,"2×"],[3,"3×"],[4,"4×"],[5,"5×"]],s.scale,v=>changeStyle("scale",Number(v))));}
  }
  function clearImage(){blob=null;download.disabled=true;share.disabled=true;img.hidden=true;img.removeAttribute("src");if(url){URL.revokeObjectURL(url);url=null;}}
  function queueCard(){if(disposed)return;clearTimeout(timer);gen++;page=0;blob=null;download.disabled=true;share.disabled=true;info.textContent="正在更新预览…";timer=setTimeout(refreshNow,120);}
  async function refreshNow(){
   if(disposed)return;clearTimeout(timer);const token=++gen;blob=null;download.disabled=true;share.disabled=true;info.textContent="正在生成本地图像…";
   const canvas=el("canvas");
   try{
    const conf=CE.normalize(s),col=CE.colors(conf),width=conf.width,scale=conf.scale,ctx=canvas.getContext("2d");
    if(Object.hasOwn(CE.webFonts,conf.font)&&!fontLibrary.has(conf.font)){info.textContent="正在加载选定字体…";await prepareFont(conf.font,data.quote+(conf.note?data.note:"")+"春山如梦 Aa");}
    const kinds=conf.avatarMode==="both"?["char","user"]:conf.avatarMode==="none"?[]:[conf.avatarMode];
    await Promise.all(kinds.map(getAvatar));if(disposed||token!==gen){canvas.width=1;canvas.height=1;return;}avatarStatus.textContent=kinds.length?kinds.map(k=>(k==="char"?"角色":"人设")+(avatarImages[k]?"头像已读取":"头像不可用："+(avatarErrors[k]||"未找到来源"))).join(" · "):"头像已隐藏";
    if(!ctx)throw Error("当前 WebView 不支持 Canvas");
    if(!data.quote.trim())throw Error("请输入书摘正文");
    const layout=CE.themes[conf.theme],vertical=conf.theme==="vertical";const margin=Math.round(width*(conf.theme==="banner"?.065:conf.theme==="brocade"?.12:.085)),inner=width-margin*2;
    const maxH=Math.floor(Math.min(1500,4096/scale,11000000/(width*scale*scale)));
    const headerH=layout.header||100,footerH=(conf.source?116:66)+(kinds.some(k=>avatarImages[k])&&conf.theme!=="portrait"?54:0),capacity=maxH-headerH-footerH;
    const items=[];
    const fontFor=(size)=>size+"px "+fontStack(conf.font);
    const measure=(str,tracking)=>tracking?CE.glyphs(str).reduce((a,g,i)=>a+ctx.measureText(g).width+(i?tracking:0),0):ctx.measureText(str).width;
    function pushLines(txt,kind,size){ctx.font=fontFor(size);for(const line of CE.wrap(txt,inner,q=>measure(q,conf.tracking))){items.push({line,kind,size,height:Math.ceil(size*conf.leading)});}}
    pushLines(data.quote,"quote",conf.size);
    if(conf.note&&data.note.trim()){items.push({line:"",kind:"gap",size:12,height:18},{line:"NOTE / 我的批注",kind:"label",size:11,height:26});pushLines(data.note,"note",Math.max(12,conf.size-3));}
    let list,verticalHeight=0,columnsPerPage=0;
    if(vertical){const step=Math.ceil(conf.size*1.28+conf.tracking),pitch=Math.ceil(conf.size*conf.leading),rowsPerCol=Math.max(1,Math.floor(capacity/step));columnsPerPage=Math.max(1,Math.floor(inner/pitch));const columns=[];const fullText=data.quote+(conf.note&&data.note.trim()?"\n\n批注\n"+data.note:"");for(const para of fullText.replace(/\r\n?/g,"\n").split("\n")){const g=CE.glyphs(para);if(!g.length)columns.push([]);else for(let i=0;i<g.length;i+=rowsPerCol)columns.push(g.slice(i,i+rowsPerCol));}list=[];for(let i=0;i<columns.length;i+=columnsPerPage)list.push(columns.slice(i,i+columnsPerPage));if(!list.length)list=[[]];verticalHeight=rowsPerCol*step;}else list=CE.paginate(items,capacity);
    pages=list.length;page=Math.max(0,Math.min(page,pages-1));const lines=list[page];
    const bodyH=vertical?Math.max(conf.size*2,Math.max(0,...lines.map(x=>x.length))*Math.ceil(conf.size*1.28+conf.tracking)):lines.reduce((a,x)=>a+x.height,0);
    const height=Math.ceil(headerH+footerH+bodyH);
    canvas.width=width*scale;canvas.height=height*scale;ctx.setTransform(scale,0,0,scale,0,0);ctx.fillStyle=col.bg;ctx.fillRect(0,0,width,height);
    ctx.textBaseline="top";ctx.textAlign="left";
    function rule(y){ctx.strokeStyle=col.accent;ctx.globalAlpha=.55;ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(margin,y);ctx.lineTo(width-margin,y);ctx.stroke();ctx.globalAlpha=1;}
    function lineText(text,x,y,limit,size,color){ctx.font=size+'px -apple-system,"PingFang SC",sans-serif';ctx.fillStyle=color;let t=String(text||"");if(ctx.measureText(t).width>limit){const g=CE.glyphs(t);while(g.length&&ctx.measureText(g.join("")+"…").width>limit)g.pop();t=g.join("")+"…";}ctx.fillText(t,x,y);}
    function textLine(item,y){ctx.font=fontFor(item.size);ctx.fillStyle=item.kind==="label"?col.accent:col.fg;ctx.globalAlpha=item.kind==="note"?.83:1;const track=item.kind==="label"?0:conf.tracking;if(track){let x=margin;for(const g of CE.glyphs(item.line)){ctx.fillText(g,x,y);x+=ctx.measureText(g).width+track;}}else ctx.fillText(item.line,margin,y);ctx.globalAlpha=1;}
    if(conf.theme==="shijian"){ctx.strokeStyle=col.accent;ctx.globalAlpha=.35;ctx.strokeRect(12,12,width-24,height-24);ctx.globalAlpha=1;}
    if(conf.theme==="yuehen"){ctx.strokeStyle=col.accent;ctx.globalAlpha=.45;ctx.beginPath();ctx.arc(width-margin-13,38,14,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=1;}
    function cover(x,y,w,h,source=art){if(!source)return false;const k=Math.max(w/source.width,h/source.height),sw=w/k,sh=h/k;ctx.drawImage(source,(source.width-sw)/2,(source.height-sh)/2,sw,sh,x,y,w,h);return true;}
    function avatarCircle(source,x,y,size){if(!source)return;ctx.save();ctx.beginPath();ctx.arc(x+size/2,y+size/2,size/2,0,Math.PI*2);ctx.clip();cover(x,y,size,size,source);ctx.restore();circle(x+size/2,y+size/2,size/2); }
    function frame(x,y,w,h,opacity=.55){ctx.strokeStyle=col.accent;ctx.globalAlpha=opacity;ctx.lineWidth=1;ctx.strokeRect(x,y,w,h);ctx.globalAlpha=1;}
    function circle(x,y,r){ctx.strokeStyle=col.accent;ctx.lineWidth=1;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.stroke();}
    const title=layout.title||(conf.theme==="london"?"MARGINALIA.":conf.theme==="shijian"?"诗笺 · LETTERS ON PAPER":"月痕 · TRACES OF MOON");
    const serial="PRIVATE COLLECTION / "+String(page+1).padStart(2,"0");
    switch(conf.theme){
      case "classic":ctx.fillStyle=col.accent;ctx.font="65px Georgia,serif";ctx.fillText("“",margin,14);lineText(title,margin+47,30,inner-47,15,col.fg);lineText(serial,margin+47,55,inner-47,10,col.accent);rule(86);break;
      case "portrait":{const size=96,cx=width-margin-size/2,cy=70;ctx.save();ctx.beginPath();ctx.arc(cx,cy,size/2,0,Math.PI*2);ctx.clip();if(!cover(cx-size/2,cy-size/2,size,size,art||avatarImages[kinds[0]]||avatarImages[kinds[1]])){ctx.fillStyle=col.accent;ctx.globalAlpha=.22;ctx.fillRect(cx-size/2,cy-size/2,size,size);}ctx.restore();circle(cx,cy,size/2+3);if(kinds.length===2&&avatarImages.user)avatarCircle(avatarImages.user,cx+size/2-35,cy+size/2-35,38);lineText(title,margin,35,inner-size-12,15,col.fg);lineText(data.author||"PRIVATE PORTRAIT",margin,62,inner-size-12,13,col.accent);lineText(serial,margin,87,inner-size-12,9,col.accent);rule(133);break;}
      case "banner":{ctx.save();ctx.globalAlpha=.18;ctx.fillStyle=col.accent;ctx.fillRect(0,0,width,79);ctx.restore();if(art){const iw=Math.round(width*.27);cover(width-iw,0,iw,79);}lineText(title,margin,20,inner*(art ? .66 : 1),18,col.fg);lineText(serial,margin,49,inner*(art ? .66 : 1),10,col.accent);break;}
      case "cassette":{frame(margin,17,inner,112);const cx=margin+inner*.27,dx=margin+inner*.73;circle(cx,85,17);circle(dx,85,17);circle(cx,85,5);circle(dx,85,5);ctx.strokeStyle=col.accent;ctx.strokeRect(cx+18,77,dx-cx-36,16);lineText(title,margin+10,26,inner-20,16,col.fg);lineText(serial,margin+10,48,inner-20,9,col.accent);break;}
      case "film":{const x=margin,y=16,ww=inner,hh=112;frame(x,y,ww,hh);ctx.fillStyle=col.accent;for(let k=0;k<Math.floor(ww/20);k++){ctx.fillRect(x+5+k*20,y+5,9,5);ctx.fillRect(x+5+k*20,y+hh-10,9,5);}if(art)cover(x+10,y+16,ww-20,hh-32);else{lineText(title,x+14,y+28,ww-28,18,col.fg);lineText(serial,x+14,y+57,ww-28,10,col.accent);}break;}
      case "vertical":frame(12,12,width-24,height-24,.35);lineText(title,margin,23,inner,18,col.fg);lineText(serial,margin,49,inner,10,col.accent);rule(72);break;
      case "brocade":frame(12,12,width-24,height-24,.5);frame(17,17,width-34,height-34,.25);lineText(title,margin,27,inner,19,col.fg);lineText("SEALED WITH WORDS / "+String(page+1).padStart(2,"0"),margin,59,inner,10,col.accent);rule(88);break;
      case "calendar":{const stamp=new Date(Number.isFinite(record.created)?record.created:Date.now());ctx.font="52px Georgia,serif";ctx.fillStyle=col.fg;ctx.fillText(String(stamp.getDate()).padStart(2,"0"),margin,20);lineText(stamp.toLocaleDateString("en-US",{month:"long",year:"numeric"}),margin+80,30,inner-80,16,col.fg);lineText(title+" / "+String(page+1).padStart(2,"0"),margin+80,59,inner-80,10,col.accent);rule(103);break;}
      default:lineText(title,margin,26,inner-32,18,col.fg);lineText(serial,margin,52,inner,10,col.accent);rule(76);
    }
    let y=headerH;if(vertical){ctx.font=fontFor(conf.size);ctx.fillStyle=col.fg;ctx.textAlign="center";const step=Math.ceil(conf.size*1.28+conf.tracking),pitch=Math.ceil(conf.size*conf.leading),punct={"。":"︒","、":"︑","，":"︐","：":"︓","；":"︔","！":"︕","？":"︖","（":"︵","）":"︶","《":"︽","》":"︾"};for(let i=0;i<lines.length;i++){const x=width-margin-pitch/2-i*pitch;for(let j=0;j<lines[i].length;j++)ctx.fillText(punct[lines[i][j]]||lines[i][j],x,headerH+j*step);}ctx.textAlign="left";y+=bodyH;}else for(const item of lines){if(item.kind!=="gap")textLine(item,y);y+=item.height;}
    rule(y+17);let foot=y+30;
    if(conf.theme!=="portrait"&&kinds.some(k=>avatarImages[k])){let x=margin;for(const k of kinds){if(avatarImages[k]){avatarCircle(avatarImages[k],x,foot,42);x+=50;}}foot+=54;}
    if(conf.source){lineText([data.author,data.user].filter(Boolean).join(" · "),margin,foot,inner,14,col.fg);foot+=23;lineText([data.book,data.chapter].filter(Boolean).join(" · "),margin,foot,inner,11,col.accent);foot+=24;}
    lineText(conf.watermark,margin,foot,inner-46,9,col.accent);ctx.font='9px -apple-system,sans-serif';ctx.fillStyle=col.accent;ctx.textAlign="right";ctx.fillText((page+1)+"/"+pages,width-margin,foot);
    pager.hidden=pages<=1;count.textContent=(page+1)+" / "+pages;prev.disabled=page===0;next.disabled=page+1>=pages;
    canvas.toBlob(b=>{canvas.width=1;canvas.height=1;if(disposed||token!==gen)return;if(!b||!b.size){info.textContent="PNG 生成失败，请降低倍率后重试";return;}blob=b;const oldURL=url;url=URL.createObjectURL(b);img.src=url;if(oldURL)URL.revokeObjectURL(oldURL);img.hidden=false;info.textContent=width*scale+" × "+height*scale+" px · "+(page+1)+"/"+pages+" 页";download.disabled=false;share.disabled=false;}, "image/png");
   }catch(err){canvas.width=1;canvas.height=1;if(disposed||token!==gen)return;info.textContent="生成失败："+String(err?.message||err);count.textContent="";prev.disabled=true;next.disabled=true;}
  }
  cardDispose=()=>{savePrefs(s,true);disposed=true;gen++;artSeq++;fontSeq++;studioAc.abort();clearTimeout(timer);clearTimeout(prefsTimer);clearImage();for(const cv of Object.values(avatarImages)){cv.width=1;cv.height=1;}if(art){art.width=1;art.height=1;art=null;}};
  refreshNow();
 }

 function dispose(){clearCard();for(const t of selectionRetries)clearTimeout(t);ac.abort();for(const link of webFontLinks.values())link.remove();webFontReady.clear();for(const f of fontLibrary.values())d.fonts.delete(f.face);fontLibrary.clear();fontDB?.close();clearInterval(timer);clearTimeout(toastTimer);clearTimeout(selectionTimer);observer?.disconnect();if(frame)w.cancelAnimationFrame(frame);clearMarks();menuEntry?.remove();settingsEntry?.remove();root.remove();if(w[slot]===dispose)delete w[slot];}
 w[slot]=dispose;return dispose;
};
let dispose = null;
export async function activate(){
 await (window.__TAURITAVERN__?.ready ?? window.__TAURITAVERN_MAIN_READY__);
 if(!window.__TAURITAVERN__?.api?.chat?.current?.ref){console.warn("[DW2 Marginalia] TT ChatRef unavailable");return;}
 dispose?.();dispose=runtime(core());
}
export function disable(){dispose?.();dispose=null;}
export const clean=disable;
