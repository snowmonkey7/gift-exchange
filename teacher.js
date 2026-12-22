'use strict';
const app=$('#app'),SCREEN=new URLSearchParams(location.search).get('view')==='screen';
let D={},tab=null,ready=false,busy=false;
const KEYS=['state','config','seats','gifts','deliveries','opened'];
const SYS_MSG=['祝你天天開心，考試順利！','願你的冬天暖呼呼，每天都有好事發生。','聖誕快樂！希望這份禮物讓你笑一個。','新的一年，祝你健康平安、心想事成。','謝謝你是我們班的一份子，祝你佳節愉快！'];
const seats=()=>Object.keys(D.config?.seats||{}).sort(), absent=s=>!!D.config?.absent?.[s], sentG=s=>D.gifts?.[s]?.status==='sent'&&total(D.gifts[s].items)<=BUDGET;
const leftMs=()=>(D.state?.endAt||0)-DB.now();
DB.teacherWatch(async u=>{
 if(!u){ready=false;app.innerHTML='<div class="notice"><h1>老師端</h1><p>請用設定好的 Google 帳號登入。</p><button class="btn big" id="in">用 Google 登入</button></div>';$('#in').onclick=()=>DB.teacherLogin().catch(e=>toast(e.code==='auth/popup-blocked'?'瀏覽器擋住登入視窗，請允許彈出視窗後再試。':'登入沒有完成，請再試一次。'));return}
 try{if(!await DB.get('config'))await DB.update({state:DB.DEF.state,config:DB.DEF.config})}catch(e){app.innerHTML=`<div class="notice"><h1>這個帳號不能進入</h1><p>${esc(u.email)} 不是設定好的老師帳號。</p><button class="btn" id="out">換一個帳號</button></div>`;$('#out').onclick=()=>DB.teacherLogout();return}
 if(ready)return;ready=true;KEYS.forEach(k=>DB.on(k,v=>{D[k]=v;if(KEYS.every(x=>x in D))draw()}))});
let last='';setInterval(tick,250);
function tick(){const t=$('#clock');if(t){const ms=leftMs();t.textContent=mmss(ms);t.classList.toggle('hot',ms<120000)}const m=mode();if(ready&&last&&m!==last)draw();const c=$('#count');if(c)c.textContent=Math.max(1,Math.ceil(((D.state.openAt||0)-DB.now())/1000))}
const mode=()=>{const p=D.state?.phase;return p==='shop'?(leftMs()>0?'shop':'late'):p==='drawn'?(DB.now()<(D.state.openAt||0)?'drawing':'drawn'):'prep'};
function draw(){last=mode();document.body.classList.toggle('screen',SCREEN);SCREEN?screen_():desk();tick()}
const act=async(f,ok)=>{if(busy)return;busy=true;try{await f();ok&&toast(ok)}catch(e){console.error(e);toast('沒有成功，請檢查網路後再試一次。')}finally{busy=false}};

function controls(){const m=mode();return m==='prep'?`<label class="mins">選購時間 <input id="mins" type="number" min="1" max="60" value="15"> 分鐘</label><button class="btn big" data-a="start">開始選購</button>`:
 m==='shop'?`<button class="btn ghost" data-a="more">加 3 分鐘</button><button class="btn big" data-a="draw">開始抽籤</button>`:
 m==='late'?`<button class="btn ghost" data-a="more">再給 3 分鐘</button><button class="btn big" data-a="draw">開始抽籤</button>`:''}
function desk(){
 const m=mode(),S=seats(),n=S.filter(sentG).length,op=S.filter(s=>D.opened?.[s]).length,open=$('details.set')?.open,mv=$('#mins')?.value,rs=$('#rs'),rv=rs&&rs.value!==rs.defaultValue?rs.value:null,foc=document.activeElement?.id;
 const t={prep:'還沒開始',shop:'選購中',late:'選購時間到了',drawing:'抽籤中',drawn:'開箱中'}[m];
 app.innerHTML=`<header class="tbar"><div><h1>${t}</h1><p>${m==='drawn'||m==='drawing'?`已開箱 ${op} / ${S.length} 人`:`已送出 ${n} / ${S.length} 人`}${m==='shop'?'，剩下 <b id="clock"></b>':''}</p></div><div class="row">${controls()}<a class="btn ghost" href="?${DB.demo?'demo&':''}view=screen" target="_blank">開啟大螢幕</a></div></header>
 ${DB.demo?'<p class="demo">目前是試用模式，資料只存在這台電腦，學生還不能連線。</p>':''}
 <section class="roster">${S.map(card).join('')}</section>
 <details class="set"${open?' open':''}><summary>名單與重新開始</summary><div><label for="rs">班級座號（用逗號或空格分開）</label><textarea id="rs" rows="3">${S.join(' ')}</textarea><div class="row"><button class="btn ghost" data-a="roster">儲存名單</button>${D.state?.phase==='drawn'?'<button class="btn ghost" data-a="undraw">取消抽籤，回到選購</button>':''}<button class="btn danger" data-a="reset">清空重來</button></div><p>清空重來會刪除所有禮物、抽籤結果和裝置登入，名單會留著。測試完、正式上課前請按一次。</p></div></details>`;
 if(mv&&$('#mins'))$('#mins').value=mv;if(rv!==null)$('#rs').value=rv;if(foc==='rs'||foc==='mins')$('#'+foc)?.focus()}
function card(s){const g=D.gifts?.[s],on=!!D.seats?.[s],ab=absent(s),d=D.deliveries?.[s],drawn=D.state.phase==='drawn';
 const st=drawn?(D.opened?.[s]?'已開箱':'還沒開箱'):sentG(s)?'已送出':g?.status==='returned'?'已退回':g?.status==='editing'?'修改中':ab?'請假':on?'選購中':'未登入';
 const cls=drawn?(D.opened?.[s]?'ok':'wait'):sentG(s)?'ok':ab?'off':on?'wait':'off';
 return `<article class="st ${cls}"><header><b>${num(s)}</b><span>${st}</span></header>${g&&(sentG(s)||g.status==='returned'||g.status==='editing')?`<div class="mini">${giftSVG(g.wrap)}<div>${Object.entries(g.items||{}).map(([k,n])=>ITEMS[k]?`<img src="${ITEMS[k].img}" title="${ITEMS[k].name}" alt="${ITEMS[k].name}">${n>1?`<small>×${n}</small>`:''}`:'').join('')}</div></div><p class="say">${esc(g.msg)}</p>`:''}
 ${drawn&&d?`<p class="pair">收到 ${num(d.from)}的禮物${D.gifts?.[s]?.by==='system'?'；送出的由系統配禮':''}</p>`:''}
 <footer>${!drawn&&sentG(s)?`<button data-ret="${s}">退回重寫</button>`:''}${!drawn&&!sentG(s)?`<button data-abs="${s}">${ab?'取消請假':'記為請假'}</button>`:''}${on?`<button data-free="${s}">解除裝置</button>`:''}</footer></article>`}
function screen_(){
 const m=mode(),S=seats();
 if(m==='drawing'){app.innerHTML=`<div class="wall"><div class="parade">${PAPERS.map(([p],i)=>giftSVG({shape:SHAPES[i%4][0],paper:p,ribbon:RIBBONS[i%6][0]})).join('')}</div><h1>抽籤中</h1><p id="count" class="count"></p></div>`;return}
 if(m==='drawn'){const P=S.filter(s=>D.deliveries?.[s]),op=P.filter(s=>D.opened?.[s]).length;app.innerHTML=`<div class="wall"><h1>${op===P.length?'全部開箱完成':'可以開箱了'}</h1><p class="sub">已開箱 ${op} / ${P.length} 人</p><div class="pairs">${P.map(r=>[D.deliveries[r].from,r]).sort().map(([f,r])=>`<div class="${D.opened?.[r]?'ok':''}"><b>${num(f)}</b><span>送給</span>${giftSVG(D.deliveries[r].wrap)}<b>${num(r)}</b></div>`).join('')}</div></div>`;return}
 app.innerHTML=`<div class="wall"><h1>${m==='prep'?'501 交換禮物百貨':m==='shop'?'選購和包裝時間':'選購時間到了'}</h1>${m==='shop'?'<p id="clock" class="huge"></p>':m==='prep'?`<p class="sub">用 ${BUDGET} 金幣，為一位同學準備驚喜。</p>`:'<p class="sub">準備開始抽籤</p>'}
 <div class="lights">${S.map(s=>`<div class="${sentG(s)?'ok':absent(s)?'off':D.seats?.[s]?'wait':''}">${sentG(s)?giftSVG(D.gifts[s].wrap):'<i></i>'}<b>${num(s)}</b></div>`).join('')}</div><p class="sub">已送出 ${S.filter(sentG).length} 人</p><div class="row mid">${controls()}</div></div>`}

function sysGift(){let b=BUDGET,items={},pool=Object.values(ITEMS).filter(i=>i.price>=10);for(let k=0;k<5;k++){const c=pool.filter(i=>i.price<=b&&!items[i.id]&&(k||i.price<=130));if(!c.length)break;const i=pick(c);items[i.id]=1;b-=i.price}
 return{items,wrap:{shape:pick(SHAPES)[0],paper:pick(PAPERS)[0],ribbon:pick(RIBBONS)[0],deco:pick(DECOS)[0]},msg:pick(SYS_MSG),status:'sent',by:'system',at:DB.now()}}
// 隨機排成一圈，每人送給下一位，所以一定不會抽到自己，也一定人人有禮物
async function doDraw(){
 const S=seats();if(S.length<2)return toast('名單至少要有 2 個人才能抽籤。');
 const miss=S.filter(s=>!sentG(s)),live=miss.filter(s=>!absent(s));
 if(!await ask('開始抽籤？',(miss.length?`${miss.map(num).join('、')}還沒送出，會由系統配禮。`:'全班都送出了。')+(live.length&&leftMs()>0?'選購時間也還沒結束，抽籤後就不能再修改。':''),'開始抽籤'))return;
 await act(async()=>{const up={},G={};S.forEach(s=>{G[s]=sentG(s)?D.gifts[s]:sysGift();if(!sentG(s))up['gifts/'+s]=G[s]});
  const o=shuffle(S),to={},from={};o.forEach((s,i)=>{const r=o[(i+1)%o.length];to[s]=r;from[r]=s});
  up.deliveries=Object.fromEntries(S.map(r=>{const g=G[from[r]];return[r,{from:from[r],to:to[r],items:g.items,wrap:g.wrap,msg:g.msg,...(g.by?{by:g.by}:{})}]}));
  up.opened=null;up['state/phase']='drawn';up['state/openAt']=DB.now()+7000;await DB.update(up)})}
app.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.a,d=b.dataset;
 if(a==='start'){const n=Math.min(60,Math.max(1,+$('#mins').value||15));act(()=>DB.update({'state/phase':'shop','state/endAt':DB.now()+n*60000}))}
 if(a==='more')act(()=>DB.update({'state/endAt':Math.max(DB.now(),D.state.endAt)+180000}),'已加 3 分鐘');
 if(a==='draw')doDraw();
 if(a==='undraw'&&await ask('取消抽籤？','抽籤結果會清除，並給學生 3 分鐘修改。系統配的禮物也會清除。','取消抽籤','不要'))act(()=>{const u={deliveries:null,opened:null,'state/phase':'shop','state/openAt':null,'state/endAt':DB.now()+180000};for(const s in D.gifts)if(D.gifts[s].by==='system')u['gifts/'+s]=null;return DB.update(u)});
 if(a==='reset'&&await ask('清空重來？','所有學生的禮物和抽籤結果都會刪除，無法復原。','清空重來'))act(()=>DB.update({seats:null,gifts:null,deliveries:null,opened:null,'config/absent':null,state:{phase:'prep',round:DB.now()}}),'已清空');
 if(a==='roster'){const L=[...new Set($('#rs').value.match(/\d+/g)||[])];if(D.state.phase==='drawn')return toast('已經抽籤，不能改名單。');if(L.length<2||L.some(x=>x.length!==5))return toast('每個座號要是 5 位數字，至少 2 個人。');$('#rs').defaultValue=$('#rs').value;act(()=>DB.update({'config/seats':Object.fromEntries(L.map(x=>[x,true]))}),'名單已儲存')}
 if(d.ret&&await ask(`退回${num(d.ret)}的禮物？`,'學生會看到「請修改祝福的話」，改好後可以再送出。','退回重寫'))act(()=>DB.update({['gifts/'+d.ret+'/status']:'returned',['gifts/'+d.ret+'/note']:'請修改祝福的話，寫一段收到的人會開心的內容。'}),'已退回');
 if(d.abs)act(()=>DB.update({['config/absent/'+d.abs]:absent(d.abs)?null:true}));
 if(d.free&&await ask(`解除${num(d.free)}的裝置？`,'原本的裝置會登出，學生可以在別台裝置重新登入。送出的禮物不會消失。','解除裝置'))act(()=>DB.update({['seats/'+d.free]:null}),'已解除')});
