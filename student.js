'use strict';
const app=$('#app'),top_=$('#top');
let uid,seat=null,state=null,gift,delivery=null,floor='a',step='shop',cart={},wrap={shape:'box',paper:'stripe',ribbon:'#e8ab2e'},msg='',view='',subs=[],opened=false,busy=false,online=true;
const store={get(k){try{return localStorage.getItem(k)}catch{return null}},set(k,v){try{v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch{}}};
const seatKey='gx-seat'+(DB.demo?'-demo':'');
const seatStore=DB.demo?{get(){try{return sessionStorage.getItem(seatKey)}catch{return null}},set(v){try{v===null?sessionStorage.removeItem(seatKey):sessionStorage.setItem(seatKey,v)}catch{}}}:{get:()=>store.get(seatKey),set:v=>store.set(seatKey,v)};
const draftKey=()=>`gx-draft-${DB.demo?'demo-':''}${state?.round}-${seat}`;
const saveDraft=()=>store.set(draftKey(),JSON.stringify({cart,wrap,msg}));
const left=()=>BUDGET-total(cart);
const timeLeft=()=>(state?.endAt||0)-DB.now();

(async()=>{
 try{uid=await DB.student()}catch(e){app.innerHTML='<div class="notice"><h1>連不上百貨公司</h1><p>請檢查網路，再重新整理頁面。</p></div>';return}
 DB.online(v=>{online=v;document.body.classList.toggle('offline',!v)});
 DB.on('state',s=>{const old=state;state=s||{phase:'prep'};if(old&&seat&&old.round!==state.round){leave('老師重新開始了，請再登入一次。');return}
  if(seat&&state.phase==='drawn')watchDelivery();
  if(state.phase!=='drawn')stopDelivery();
  render()});
 const s=seatStore.get();if(s){const c=await DB.get('seats/'+s).catch(()=>null);if(c&&c.uid===uid)enter(s);else seatStore.set(null)}
 render(true);setInterval(tick,250);
})();

function leave(m){subs.forEach(f=>f());subs=[];stopDelivery();seat=null;gift=undefined;step='shop';cart={};msg='';seatStore.set(null);render(true);if(m)toast(m)}
function enter(s){
 seat=s;seatStore.set(s);gift=undefined;
 subs.push(DB.on('seats/'+s,c=>{if(seat===s&&(!c||c.uid!==uid))leave('這個座號已經在這台裝置登出。')}));
 let first=true;
 subs.push(DB.on('gifts/'+s,g=>{const was=gift?.status;gift=g||null;
  if(first){first=false;let d=null;try{d=JSON.parse(store.get(draftKey()))}catch{}
   const src=g?{cart:g.items,wrap:g.wrap,msg:g.msg}:d;if(src){cart={...src.cart};wrap={...wrap,...src.wrap};msg=src.msg||''}}
  if(g?.status==='returned'&&was!=='returned'){cart={...g.items};wrap={...g.wrap};msg=g.msg;step='wrap'}
  render()}));
 if(state?.phase==='drawn')watchDelivery();
}
// 抽籤後才讀得到自己的禮物；等「禮物」和「是否開過」都載入才顯示
let dsubs=[],openLoaded=false,dkey='';
function stopDelivery(){dsubs.forEach(f=>f());dsubs=[];dkey='';delivery=null;opened=false;openLoaded=false}
function watchDelivery(){const k=seat+'-'+state.round+'-'+state.openAt;if(k===dkey)return;stopDelivery();dkey=k;
 dsubs.push(DB.on('deliveries/'+seat,d=>{delivery=d;render()}));
 dsubs.push(DB.on('opened/'+seat,o=>{if(!openLoaded){openLoaded=true;opened=!!o;render()}}))}

function want(){
 if(!seat)return'login';if(!state||gift===undefined)return'load';
 if(state.phase==='drawn'){if(DB.now()<(state.openAt||0))return'drawing';if(!delivery||!openLoaded)return'load';return opened?'opened':'open'}
 if(gift?.status==='sent')return'sent';
 if(state.phase!=='shop')return'prep';
 if(timeLeft()<=0)return'late';
 return step;
}
function render(force){const w=want();if(w===view&&!force){head();return}view=w;document.body.dataset.view=w;({login,load,prep,shop,wrap:wrapView,sent,late,drawing,open:()=>openView(false),opened:()=>openView(true)})[w]();head();scrollTo(0,0);if(w==='drawing')tick()}
function tick(){if(want()!==view)render();const t=$('#clock');if(t){const ms=timeLeft();t.textContent=mmss(ms);t.classList.toggle('hot',ms<120000)}if(view==='drawing'){const n=$('#count');if(n)n.textContent=Math.max(1,Math.ceil((state.openAt-DB.now())/1000))}}
function head(){top_.hidden=!seat;if(!seat)return;
 top_.innerHTML=`<strong class="brand">501 交換禮物百貨</strong><span class="who">${num(seat)}</span>${['shop','wrap','sent'].includes(view)&&state.phase==='shop'?'<span class="time">剩下 <b id="clock"></b></span>':''}${state?.phase!=='drawn'?'<button class="link" id="swap">換座號</button>':''}`;
 const b=$('#swap');if(b)b.onclick=async()=>{if(await ask('要換座號嗎？',`${num(seat)}會在這台裝置登出，已經送出的禮物不會消失。`,'換座號')){const s=seat;try{await DB.update({['seats/'+s]:null})}catch{}if(seat)leave()}};
 tick2()}
function tick2(){const t=$('#clock');if(t)t.textContent=mmss(timeLeft())}

function load(){app.innerHTML='<p class="loading">稍等一下…</p>'}
function login(){
 app.innerHTML=`<section class="login"><div class="facade"><div class="sign">501 交換禮物百貨</div><div class="windows">${['a09','b03','c02','d08','d09','a08'].map(i=>`<span><img src="img/${i}.webp" alt=""></span>`).join('')}</div>
 <form class="door"><label for="seat">班級座號</label><input id="seat" inputmode="numeric" autocomplete="off" maxlength="5" placeholder="例如 50101" required><button class="btn">進入百貨</button><p class="err" role="alert"></p></form></div><div class="street"></div></section>`;
 const f=$('form'),i=$('#seat'),er=$('.err');i.focus();
 f.onsubmit=async e=>{e.preventDefault();if(busy)return;const s=i.value.trim();er.textContent='';
  if(!/^\d{5}$/.test(s)){er.textContent='請輸入 5 位數字，例如 1 號是 50101。';return}
  busy=true;try{
   if(!await DB.get('config/seats/'+s)){er.textContent='名單裡沒有這個座號，再檢查一次。';return}
   const c=await DB.get('seats/'+s);
   if(c&&c.uid!==uid){er.textContent='這個座號已經在另一台裝置登入。如果不是你，請告訴老師。';return}
   if(!c)await DB.update({['seats/'+s]:{uid,at:DB.now()}});
   enter(s);render(true)
  }catch(x){er.textContent='登入沒有成功，請再按一次；還是不行就告訴老師。'}finally{busy=false}}}
function prep(){app.innerHTML=`<div class="notice">${giftSVG({shape:'sack',paper:'tree'})}<h1>還沒開始營業</h1><p>老師按下開始後，這裡會自動開門。你有 ${BUDGET} 金幣可以挑禮物。</p></div>`}
function late(){app.innerHTML=`<div class="notice">${giftSVG({shape:'bag',paper:'kraft'})}<h1>選購時間到了</h1><p>你還沒有送出禮物，系統會幫你準備一份。如果老師延長時間，你可以繼續完成。</p></div>`}

function shop(){
 app.innerHTML=`<div class="store"><nav class="lift" aria-label="樓層">${FLOORS.slice().reverse().map(F=>`<button data-f="${F.id}" style="--o:${parseInt(F.f)}"><b>${F.f}</b><span>${F.name}</span></button>`).join('')}</nav>
 <section class="hall"><div id="shelf" class="shelf"></div></section>
 <aside class="cart"><div class="coins"><span>還有</span><b id="coins"></b><span>金幣</span></div><div id="bag"></div><button class="btn big" id="next">去包裝</button></aside></div>`;
 $('.lift').onclick=e=>{const b=e.target.closest('button');if(b){floor=b.dataset.f;shelf();scrollTo(0,0)}};
 app.querySelector('.store').addEventListener('click',e=>{const a=e.target.closest('[data-add]'),m=e.target.closest('[data-sub]');if(a)add(a.dataset.add);if(m)sub(m.dataset.sub)});
 $('#next').onclick=()=>{step='wrap';render()};shelf()}
function shelf(){const F=FLOORS.find(x=>x.id===floor);$$('.lift button').forEach(b=>b.setAttribute('aria-current',b.dataset.f===floor));
 $('#shelf').innerHTML=F.items.map(i=>`<button class="good" data-add="${i.id}"><img src="${i.img}" alt="" width="150" height="150"><span class="nm">${i.name}</span><span class="tag">${i.price}</span><i class="qty"></i></button>`).join('');bag()}
function add(id){const i=ITEMS[id];if(i.price>left())return toast(`還差 ${i.price-left()} 金幣，先拿掉一些東西再買。`);if(pieces(cart)>=MAX_PIECES)return toast(`一份禮物最多放 ${MAX_PIECES} 件。`);cart[id]=(cart[id]||0)+1;saveDraft();bag()}
function sub(id){if(--cart[id]<=0)delete cart[id];saveDraft();bag()}
function bag(){$('#coins').textContent=left();const ks=Object.keys(cart);
 $('#bag').innerHTML=ks.length?ks.map(k=>`<div class="line"><img src="${ITEMS[k].img}" alt=""><span>${ITEMS[k].name}<small>${ITEMS[k].price} 金幣</small></span><button data-sub="${k}" aria-label="拿掉一個${ITEMS[k].name}">−</button><b>${cart[k]}</b><button data-add="${k}" aria-label="再買一個${ITEMS[k].name}">＋</button></div>`).join(''):'<p class="empty">點架上的商品，就會放進你的禮物裡。</p>';
 $('#next').disabled=!ks.length;
 $$('.good').forEach(b=>{const n=cart[b.dataset.add]||0;b.classList.toggle('poor',ITEMS[b.dataset.add].price>left());b.classList.toggle('has',n>0);$('.qty',b).textContent=n||''})}

function wrapView(){
 const back=gift?.status==='returned';
 const sw=(n,L,f)=>L.map(([v,t])=>`<label title="${t}"><input type="radio" name="${n}" value="${v}" aria-label="${t}"><span>${f(v,t)}</span></label>`).join('');
 app.innerHTML=`<form class="wrapdesk"><div class="table"><div id="pv"></div><div class="inside">${Object.keys(cart).map(k=>`<span><img src="${ITEMS[k].img}" alt="${ITEMS[k].name}">${cart[k]>1?`<b>×${cart[k]}</b>`:''}</span>`).join('')}</div></div>
 <div class="opts">${back?`<p class="back"><b>老師請你修改：</b>${esc(gift.note||'請再檢查一次祝福的話')}</p>`:''}
 <fieldset><legend>包裝造型</legend><div class="shapes">${sw('shape',SHAPES,(v,n)=>giftSVG({shape:v,paper:'kraft'})+n)}</div></fieldset>
 <fieldset><legend>包裝紙</legend><div class="papers">${sw('paper',PAPERS,v=>`<svg viewBox="0 0 60 44"><defs>${PAT[v].replace('ID','s'+v)}</defs><rect width="60" height="44" fill="url(#s${v})"/></svg>`)}</div></fieldset>
 <div class="two"><fieldset><legend>緞帶顏色</legend><div class="ribs">${RIBBONS.map(([v,n])=>`<label title="${n}"><input type="radio" name="ribbon" value="${v}" aria-label="${n}色"><span style="background:${v}"></span></label>`).join('')}</div></fieldset>
 <fieldset><legend>小裝飾</legend><div class="decos">${sw('deco',DECOS,(v,n)=>DECO[v]?`<svg viewBox="-34 -40 68 72">${DECO[v]}</svg>`:n)}</div></fieldset></div></div>
 <div class="say2"><label class="msg" for="msg">祝福的話<textarea id="msg" maxlength="${MSG_MAX}" rows="2" placeholder="還不知道誰會收到，寫一段給任何同學都開心的話吧。"></textarea><small id="left"></small></label>
 <div class="row"><button type="button" class="btn ghost" id="bk">回去選購</button><button class="btn big" id="send">送出禮物</button></div></div></form>`;
 for(const k of['shape','paper','ribbon','deco'])$$(`[name=${k}]`).forEach(r=>{r.checked=r.value===(wrap[k]||'none');r.onchange=()=>{wrap[k]=r.value;saveDraft();pv()}});
 const pv=()=>$('#pv').innerHTML=giftSVG(wrap),t=$('#msg'),n=()=>{$('#left').textContent=`${t.value.length} / ${MSG_MAX}`};
 t.value=msg;t.oninput=()=>{msg=t.value;saveDraft();n()};n();pv();
 $('#bk').onclick=()=>{step='shop';render()};
 $('form').onsubmit=async e=>{e.preventDefault();if(busy)return;
  if(!pieces(cart)){step='shop';render();return toast('禮物還是空的，先選一樣商品。')}
  if(total(cart)>BUDGET){step='shop';render();return toast('超過 '+BUDGET+' 金幣了，請拿掉一些東西。')}
  if(msg.trim().length<2){t.focus();return toast('寫一小段祝福的話再送出。')}
  if(!online)return toast('網路斷線了，連上後再按一次送出。');
  busy=true;$('#send').disabled=true;
  try{await DB.update({['gifts/'+seat]:{items:cart,wrap,msg:msg.trim(),status:'sent',at:DB.now()}})}catch(x){toast('沒有送出成功，請再按一次。');const b=$('#send');if(b)b.disabled=false}finally{busy=false}}}
function sent(){const can=state.phase==='shop'&&timeLeft()>0;
 app.innerHTML=`<div class="notice">${giftSVG(gift.wrap)}<h1>禮物送到老師那裡了</h1><p>等大家都準備好，老師就會開始抽籤。</p><button class="btn ghost" id="edit">拿回來修改</button></div>`;
 $('#edit').hidden=!can;$('#edit').onclick=async()=>{if(timeLeft()<=0)return toast('選購時間已經到了，不能再修改。');cart={...gift.items};wrap={...gift.wrap};msg=gift.msg;step='wrap';try{await DB.update({['gifts/'+seat]:{...gift,status:'editing',at:DB.now()}});toast('改好之後，記得再按一次送出。')}catch{toast('現在不能修改。')}}}
function drawing(){app.innerHTML=`<div class="notice night"><div class="parade">${PAPERS.slice(0,5).map(([p],i)=>giftSVG({shape:SHAPES[i%4][0],paper:p,ribbon:RIBBONS[i][0]})).join('')}</div><h1>老師正在抽籤</h1><p id="count" class="count"></p></div>`}
function openView(done){
 const d=delivery,list=[];for(const k in d.items)if(ITEMS[k])for(let i=0;i<d.items[k];i++)list.push(ITEMS[k]);
 app.innerHTML=`<div class="stage ${done?'s3':'s0'}"><h1>${num(d.from)}送給你的禮物</h1><button class="giftbtn">${giftSVG(d.wrap)}</button><p class="hint"></p>
 <div class="reveal"><div class="loot n${Math.min(list.length,12)}">${list.map((i,n)=>`<figure style="--n:${n}"><img src="${i.img}" alt=""><figcaption>${i.name}</figcaption></figure>`).join('')}</div>
 <div class="card" style="--n:${list.length}"><p>${esc(d.msg)}</p><footer>${d.by==='system'?`${num(d.from)}的禮物，由系統代為準備`:num(d.from)+' 敬上'}</footer></div><p class="to">你準備的禮物送給了 ${num(d.to)}</p></div></div>`;
 const st=$('.stage'),h=$('.hint'),b=$('.giftbtn');if(done){b.disabled=true;return}
 h.textContent='點一下禮物，拉開緞帶';let s=0;
 b.onclick=()=>{if(s===0){s=1;st.className='stage s1';h.textContent='再點一下，打開看看'}else if(s===1){s=2;st.className='stage s2';h.textContent='';b.disabled=true;setTimeout(()=>{st.className='stage s3 play'},750);DB.update({['opened/'+seat]:true}).catch(()=>{})}}}
