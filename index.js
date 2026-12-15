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
  return {id:r.id,scope:r.scope,character:r.character,chat:r.chat,floor:r.floor,hash:r.hash,start:r.start,end:r.end,text:r.text,note:r.note,color:r.color,favorite:r.favorite,created:r.created};
 }
 function decode(s){if(s===null)return [];const a=JSON.parse(s);if(a?.format!=="dw2-marginalia"||a.version!==1||!Array.isArray(a.records)||a.records.length>LIMIT)throw Error("不支持的备份格式或记录过多");const rows=a.records.map(validate);if(new Set(rows.map(r=>r.id)).size!==rows.length)throw Error("重复记录 ID");return rows;}
 function encode(rows){if(rows.length>LIMIT)throw Error("已达记录上限，请先备份整理");const s=JSON.stringify({format:"dw2-marginalia",version:1,records:rows.map(validate)});if(s.length>2000000)throw Error("已达本地容量上限，请先备份整理");return s;}
 const anchor=r=>JSON.stringify([r.scope,r.floor,r.hash,r.start,r.end,r.text]);
 function merge(old,newRows){const ids=new Set(old.map(r=>r.id)),keys=new Set(old.map(anchor)),next=old.slice();for(const r of newRows.map(validate)){if(ids.has(r.id)||keys.has(anchor(r)))continue;ids.add(r.id);keys.add(anchor(r));next.push(r);}encode(next);return next;}
 const offsets=(r,text)=>hash(text)===r.hash&&text.slice(r.start,r.end)===r.text?[r.start,r.end]:null;
 return {KEY,MAX,LIMIT,colors,hash,scope,uid,validate,decode,encode,anchor,merge,offsets};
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
 function identity(){try{const ref=api?.chat?.current?.ref(),scope=C.scope(ref);if(!scope)return null;const c=ctx();const label=ref.kind==="group"?(c?.groups?.find?.(g=>String(g.id)===String(c.groupId))?.name||c?.name2||"群聊"):(c?.characters?.[c.characterId]?.name||c?.name2||"角色");return {scope,character:String(label).slice(0,300),chat:String(ref.fileName??ref.chatId).slice(0,1000)};}catch{return null;}}
 const managed=api?.chatSurface?.isManagedOwnershipRequired?.()===true;
 const highlighter=!managed&&!!w.CSS?.highlights&&typeof w.Highlight==="function";
 let rows=[],pending=null,whole=false,selectionTimer=0,toastTimer=0,frame=0,observer=null,observed=null,editing=false,filter="all",query="",role="",readError="",previousFocus=null;
 let displayLimit=40, lastScope="";
 const root=el("div");root.id="dw2m-root";root.dataset.ttMobileSurface="none";
 const launcher=button("",openFromControl,"dw2m-launcher");
 // Use an independently labelled icon; no remote assets.
 launcher.replaceChildren(el("span","dw2m-launch-icon","❝"));launcher.setAttribute("aria-label","打开页间拾语");launcher.title="页间拾语";launcher.dataset.ttMobileSurface="free-window";launcher.setAttribute("aria-expanded","false");launcher.setAttribute("aria-controls","dw2m-dialog");
 // button's click listener is explicitly attached below.
 const overlay=el("div","dw2m-overlay");overlay.hidden=true;overlay.dataset.ttMobileSurface="backdrop";
 const dialog=el("section","dw2m-dialog");dialog.id="dw2m-dialog";dialog.dataset.ttMobileSurface="fullscreen-window";dialog.setAttribute("role","dialog");dialog.setAttribute("aria-modal","true");dialog.setAttribute("aria-label","页间拾语");dialog.tabIndex=-1;
 const head=el("header","dw2m-head"),brand=el("div");brand.append(el("div","dw2m-title","Marginalia."),el("div","dw2m-kicker","DW2 / 页间拾语 · PRIVATE NOTES"));
 head.append(brand,button("×",close,"dw2m-close"));
 const notice=el("div","dw2m-notice");notice.setAttribute("role","status");notice.setAttribute("aria-live","polite");
 const main=el("div","dw2m-main");dialog.append(head,notice,main);overlay.append(dialog);
 const bar=el("div","dw2m-toolbar");bar.hidden=true;bar.dataset.ttMobileSurface="free-window";
 const add=button("＋ 摘录",()=>{if(pending)openEditor({...pending},false);},"dw2m-primary");
 const quick=button("快速收藏",()=>{if(pending)save({...pending,favorite:true},false);});
 const cancel=button("取消",resetSelection);bar.append(add,quick,cancel);
 const toast=el("div","dw2m-toast");toast.hidden=true;toast.setAttribute("role","status");root.append(launcher,overlay,bar,toast);d.body.append(root);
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
  return C.validate({...i,id:C.uid(),floor:Number(n),hash:C.hash(text),start,end:start+quote.length,text:quote,note:"",color:"gold",favorite:false,created:Date.now()});
 }
 function inspectSelection(){if(whole||!overlay.hidden)return;try{const s=w.getSelection();if(!s||s.isCollapsed||s.rangeCount!==1){return;}const r=s.getRangeAt(0),b=textBody(r.startContainer);pending=b?capture(b,r):null;}catch{pending=null;}bar.hidden=!pending;add.hidden=false;quick.hidden=false;cancel.textContent="取消";}
 function queue(){clearTimeout(selectionTimer);selectionTimer=setTimeout(inspectSelection,90);}
 function resetSelection(){pending=null;whole=false;bar.hidden=true;root.classList.remove("dw2m-picking");try{w.getSelection()?.removeAllRanges();}catch{}}
 function show(){if(overlay.hidden){previousFocus=d.activeElement;overlay.hidden=false;launcher.setAttribute("aria-expanded","true");}notice.textContent=readError;}
 function close(){overlay.hidden=true;launcher.setAttribute("aria-expanded","false");editing=false;main.replaceChildren();try{if(previousFocus?.isConnected)previousFocus.focus({preventScroll:true});}catch{}}
 function openList(){resetSelection();read();editing=false;displayLimit=40;show();render();}
 function openFromControl(ev){ev?.preventDefault();ev?.stopPropagation();try{if(overlay.hidden)openList();}catch(err){console.error("[DW2 Marginalia] open failed",err);show();main.replaceChildren(el("div","dw2m-empty","手札打开失败："+String(err?.message||err)),button("重试",()=>{close();openFromControl();}));tip("打开失败，请截图反馈");}}
 let menuEntry=null,settingsEntry=null;
 function installEntries(){const menu=d.getElementById("extensionsMenu");if(menu&&!menuEntry?.isConnected){menuEntry=el("div","list-group-item flex-container flexGap5 interactable");menuEntry.id="dw2m-menu-open";menuEntry.tabIndex=0;menuEntry.setAttribute("role","button");const icon=el("i","fa-solid fa-book-open");icon.setAttribute("aria-hidden","true");menuEntry.append(icon,el("span","","Marginalia · 页间拾语"));on(menuEntry,"click",openFromControl);on(menuEntry,"keydown",ev=>{if(ev.key==="Enter"||ev.key===" ")openFromControl(ev);});menu.append(menuEntry);}const host=d.getElementById("extensions_settings2")||d.getElementById("extensions_settings");if(host&&!settingsEntry?.isConnected){settingsEntry=el("div");settingsEntry.id="dw2m-settings";const title=el("div","","DW2 · Marginalia v0.1.1");const b=el("button","menu_button","打开页间拾语");b.type="button";on(b,"click",openFromControl);settingsEntry.append(title,b);host.append(settingsEntry);}}
 function openEditor(r,existing){resetSelection();editing=true;show();main.replaceChildren();const title=el("div","dw2m-row");title.append(button("‹ 手札",()=>{editing=false;render();}),el("span","dw2m-meta",r.character+" · 楼层 "+r.floor));main.append(title,el("div","dw2m-quote",r.text),el("div","dw2m-meta","我的批注"));
  const note=el("textarea","dw2m-field");note.value=r.note;note.maxLength=C.MAX;note.placeholder="记下这一刻的感想…";on(note,"input",()=>r.note=note.value);main.append(note);
  const colors=el("div","dw2m-row");for(const col of C.colors){const x=button({gold:"香槟",rose:"雾粉",sage:"灰绿"}[col],()=>{r.color=col;for(const n of $$("[data-color]",colors))n.setAttribute("aria-pressed",String(n.dataset.color===col));});x.dataset.color=col;x.setAttribute("aria-pressed",String(r.color===col));colors.append(x);}
  const fav=button(r.favorite?"★ 已收藏":"☆ 收藏",()=>{r.favorite=!r.favorite;fav.textContent=r.favorite?"★ 已收藏":"☆ 收藏";});colors.append(fav);main.append(colors,button("保存书摘",()=>save(r,existing),"dw2m-primary dw2m-wide"));
 }
 function findRange(r){if(identity()?.scope!==r.scope)return null;const b=$("#chat .mes[mesid='"+r.floor+"'] .mes_text");if(!b)return null;const f=d.createRange();f.selectNodeContents(b);const p=C.offsets(r,f.toString());if(!p)return null;const walker=d.createTreeWalker(b,NodeFilter.SHOW_TEXT);let n,off=0,a=null,z=null;while((n=walker.nextNode())){const end=off+n.length;if(!a&&p[0]<end)a=[n,p[0]-off];if(p[1]<=end){z=[n,p[1]-off];break;}off=end;}if(!a||!z)return null;const r2=d.createRange();r2.setStart(...a);r2.setEnd(...z);return clean(b,r2)&&r2.toString()===r.text?r2:null;}
 function save(r,existing){if(!existing&&identity()?.scope!==r.scope){tip("聊天已切换，请重新选取");return;}if(!existing&&!findRange(r)){tip("原文已变化或已卸载，请重新选取");return;}let dup=false;if(change(old=>{const x=C.validate(r);if(existing){if(!old.some(y=>y.id===x.id))throw Error("记录不存在");return old.map(y=>y.id===x.id?x:y);}dup=old.some(y=>C.anchor(y)===C.anchor(x));return C.merge(old,[x]);})){resetSelection();tip(dup?"这段已经摘录过了":"已保存到私人手札");if(!overlay.hidden){editing=false;render();}}}
 function startWhole(){close();resetSelection();whole=true;root.classList.add("dw2m-picking");bar.hidden=false;add.hidden=true;quick.hidden=true;cancel.textContent="取消整条摘录";tip("点一下聊天正文，摘录整条消息");}
 function wholeClick(ev){if(!whole)return;const b=textBody(ev.target);if(!b||ev.target.closest?.("button,a,input,textarea,iframe,summary,[contenteditable=true]"))return;ev.preventDefault();ev.stopImmediatePropagation();try{const r=d.createRange();r.selectNodeContents(b);const q=capture(b,r);if(q){openEditor(q,false);}else tip("含交互组件或过长，请尝试局部选取");}catch{tip("无法识别这条消息");}}
 function jump(r){if(identity()?.scope!==r.scope){tip("请先打开对应角色的原聊天存档");return;}const range=findRange(r);if(!range){tip("原楼层未加载或内容已变化，请手动查找");return;}const m=textBody(range.startContainer)?.closest(".mes");close();m?.scrollIntoView({block:"center",behavior:"auto"});tip("已定位原文");}
 function exportBackup(){try{const raw=w.localStorage.getItem(C.KEY);if(raw===null){tip("暂无书摘");return;}const blob=new Blob([raw],{type:"application/json"}),url=URL.createObjectURL(blob),a=el("a");a.href=url;a.download="DW2-Marginalia-"+new Date().toISOString().slice(0,10)+".json";root.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);tip("已请求导出，请检查下载结果");}catch{tip("导出失败");}}
 function render(){main.replaceChildren();notice.textContent=readError;
  const stats=el("div","dw2m-stats");for(const [n,t] of [[rows.length,"书摘"],[rows.filter(x=>x.note).length,"批注"],[new Set(rows.map(x=>x.character)).size,"角色"]]){const x=el("div");x.append(el("strong","",String(n)),el("small","",t));stats.append(x);}main.append(stats);
  if(!identity())main.append(el("div","dw2m-meta","尚未识别当前 TT 聊天；已保存的书摘仍可阅读。"));
  if(!highlighter)main.append(el("div","dw2m-meta","当前渲染模式仅启用书摘收藏，正文持续高亮暂不启用。"));
  const search=el("input","dw2m-field");search.type="search";search.placeholder="寻找字里行间…";search.value=query;
  const tabs=el("div","dw2m-row");for(const [k,t] of [["all","全部"],["current","当前聊天"],["favorite","收藏"],["notes","批注"]]){const b=button(t,()=>{filter=k;displayLimit=40;for(const n of $$("[data-filter]",tabs))n.setAttribute("aria-pressed",String(n.dataset.filter===k));paint();});b.dataset.filter=k;b.setAttribute("aria-pressed",String(k===filter));tabs.append(b);}
  const select=el("select","dw2m-field"),opt=el("option","","全部角色");opt.value="";select.append(opt);for(const x of [...new Set(rows.map(x=>x.character))].sort()){const o=el("option","",x);o.value=x;select.append(o);}if(!Array.from(select.options).some(x=>x.value===role))role="";select.value=role;select.setAttribute("aria-label","角色分类");
  const list=el("div","dw2m-list"),foot=el("div","dw2m-row dw2m-footer"),file=el("input");file.type="file";file.accept=".json,application/json";file.hidden=true;
  function paint(){list.replaceChildren();const current=identity()?.scope,k=query.trim().toLowerCase();const found=rows.filter(x=>(!role||x.character===role)&&(filter!=="current"||x.scope===current)&&(filter!=="favorite"||x.favorite)&&(filter!=="notes"||x.note)&&(!k||[x.text,x.note,x.character,x.chat].join(" ").toLowerCase().includes(k))).sort((a,b)=>b.created-a.created);
   if(!found.length)list.append(el("div","dw2m-empty","还没有书摘。回到聊天，选中喜欢的文字，或使用整条摘录。"));
   for(const r of found.slice(0,displayLimit)){const card=el("article","dw2m-card");card.dataset.color=r.color;const top=el("div","dw2m-cardhead");top.append(el("span","","EXCERPT / "+r.character),el("span","",new Date(r.created).toLocaleDateString()));card.append(top,el("div","dw2m-quote",r.text));if(r.note)card.append(el("div","dw2m-note",r.note));card.append(el("div","dw2m-meta",r.chat+" · 楼层 "+r.floor));const actions=el("div","dw2m-row");actions.append(button(r.favorite?"★":"☆",()=>{if(change(old=>old.map(x=>x.id===r.id?{...x,favorite:!x.favorite}:x)))paint();}),button("批注",()=>openEditor({...r},true)),button("原文",()=>jump(r)),button("删除",()=>{if(w.confirm("删除书摘？原聊天不会受影响。")&&change(old=>old.filter(x=>x.id!==r.id)))render();}));card.append(actions);list.append(card);}
   if(found.length>displayLimit)list.append(button("显示更多",()=>{displayLimit+=40;paint();},"dw2m-wide"));
  }
  on(search,"input",()=>{query=search.value;displayLimit=40;paint();});on(select,"change",()=>{role=select.value;displayLimit=40;paint();});
  foot.append(button("整条摘录",startWhole),button("导出备份",exportBackup),button("导入备份",()=>file.click()),file);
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
 on(d,"selectionchange",queue);on(d,"touchend",queue,{passive:true});on(d,"mouseup",queue);
 on(bar,"pointerdown",ev=>{if(ev.target.closest("button"))ev.preventDefault();});
 on(d,"pointerdown",ev=>{if(!root.contains(ev.target)&&!whole){pending=null;bar.hidden=true;}},{capture:true});
 on(d,"click",wholeClick,{capture:true});
 on(d,"keydown",ev=>{if(ev.key==="Escape"){if(!overlay.hidden)close();else resetSelection();}});
 on(w,"storage",ev=>{if(ev.key===C.KEY){read();schedule();if(!overlay.hidden&&!editing)render();}});
 const timer=setInterval(tick,800);read();tick();schedule();
 function dispose(){ac.abort();clearInterval(timer);clearTimeout(toastTimer);clearTimeout(selectionTimer);observer?.disconnect();if(frame)w.cancelAnimationFrame(frame);clearMarks();menuEntry?.remove();settingsEntry?.remove();root.remove();if(w[slot]===dispose)delete w[slot];}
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
