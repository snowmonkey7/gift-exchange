'use strict';
const BUDGET=200, MAX_PIECES=12, MSG_MAX=50;
const FLOORS=[
 {id:'a',f:'1F',name:'禮品',list:[['拐杖糖',15],['貓掌暖暖包',20],['薑餅人餅乾',30],['聖誕襪',40],['熱可可馬克杯',60],['巧克力禮盒',70],['毛茸茸圍巾',80],['雪花水晶球',90],['麋鹿娃娃',100],['星空小夜燈',110],['音樂盒',120],['拍立得相機',180]]},
 {id:'b',f:'2F',name:'文具',list:[['水果橡皮擦',10],['彩虹鉛筆',15],['貓咪便利貼',20],['閃亮貼紙包',25],['恐龍造型尺',30],['紙膠帶組',35],['十色原子筆',45],['火箭削鉛筆機',50],['太空人筆袋',75],['密碼鎖日記本',85],['48 色色鉛筆',130],['豪華水彩組',160]]},
 {id:'c',f:'3F',name:'桌遊',list:[['迷你撲克牌',25],['骰子寶盒',40],['動物記憶翻牌',50],['魔術方塊',55],['疊疊樂',60],['跳棋',80],['西洋棋',90],['圍棋組',95],['500 片拼圖',100],['月夜村莊推理桌遊',130],['海盜尋寶桌遊',140],['城堡大冒險桌遊',200]]},
 {id:'d',f:'4F',name:'古怪的東西',list:[['一顆普通的石頭',1],['校園空氣罐頭',5],['王小正明信片',10],['隱形帽子（真的看不到）',20],['王小正簽名照',35],['尖叫雞',40],['香蕉電話',55],['王小正抱枕',65],['會唱歌的仙人掌',75],['王小正搖頭公仔',100],['王小正雕像',150],['黃金王小正',200]]}
];
const ITEMS={};
FLOORS.forEach(F=>F.items=F.list.map(([name,price],i)=>{const id=F.id+String(i+1).padStart(2,'0');return ITEMS[id]={id,name,price,img:`img/${id}.webp`}}));
const total=it=>Object.entries(it||{}).reduce((s,[k,n])=>s+(ITEMS[k]?ITEMS[k].price*n:0),0);
const pieces=it=>Object.values(it||{}).reduce((s,n)=>s+n,0);

const SHAPES=[['box','方形禮盒'],['round','圓筒帽盒'],['bag','提袋'],['sack','束口布袋']];
const PAPERS=[['stripe','紅白條紋'],['snow','藍底雪花'],['tree','聖誕樹林'],['plaid','格紋'],['dots','粉紅圓點'],['star','夜空星星'],['kraft','牛皮紙'],['candy','彩色糖粒']];
const RIBBONS=[['#c62f3b','紅'],['#e8ab2e','金'],['#2c7a58','綠'],['#2f5fa8','藍'],['#8a54a8','紫'],['#ffffff','白']];
const PAT={
 stripe:'<pattern id="ID" width="24" height="24" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="24" height="24" fill="#fff6f2"/><rect width="12" height="24" fill="#d6434b"/></pattern>',
 snow:'<pattern id="ID" width="36" height="36" patternUnits="userSpaceOnUse"><rect width="36" height="36" fill="#3f7fb5"/><g stroke="#fff" stroke-width="2" stroke-linecap="round"><path d="M10 3v14M4 6.5l12 7M16 6.5l-12 7"/><path d="M28 23v10M23.7 25.5l8.6 5M32.3 25.5l-8.6 5"/></g></pattern>',
 tree:'<pattern id="ID" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#e6f0dc"/><path d="M11 3l8 14H3zM31 22l8 14H23z" fill="#2f7d55"/><path d="M10 17h2v4h-2zM30 36h2v4h-2z" fill="#8a5a34"/><circle cx="31" cy="8" r="2.5" fill="#d6434b"/><circle cx="11" cy="30" r="2.5" fill="#e8ab2e"/></pattern>',
 plaid:'<pattern id="ID" width="32" height="32" patternUnits="userSpaceOnUse"><rect width="32" height="32" fill="#2c6e58"/><rect width="12" height="32" fill="#c62f3b" opacity=".65"/><rect width="32" height="12" fill="#c62f3b" opacity=".65"/><path d="M22 0v32M0 22h32" stroke="#f3d27a" stroke-width="1.5"/></pattern>',
 dots:'<pattern id="ID" width="26" height="26" patternUnits="userSpaceOnUse"><rect width="26" height="26" fill="#f4a9b8"/><circle cx="7" cy="7" r="4" fill="#fff"/><circle cx="20" cy="20" r="4" fill="#fff"/></pattern>',
 star:'<pattern id="ID" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#2e3f78"/><path d="M11 3l2.4 5 5.4.700-4 3.7 1 5.4-4.8-2.6-4.8 2.6 1-5.4-4-3.7 5.4-.700z" fill="#f6cf62"/><circle cx="30" cy="9" r="1.5" fill="#fff"/><circle cx="8" cy="31" r="1.5" fill="#fff"/><path d="M30 24l1.7 4.3 4.3 1.7-4.3 1.7L30 36l-1.7-4.3-4.3-1.7 4.3-1.7z" fill="#fff"/></pattern>',
 kraft:'<pattern id="ID" width="30" height="30" patternUnits="userSpaceOnUse"><rect width="30" height="30" fill="#c79a66"/><path d="M3 7h5M17 4h4M10 18h6M23 23h4M4 26h3" stroke="#a97c4b" stroke-width="1.5"/></pattern>',
 candy:'<pattern id="ID" width="36" height="36" patternUnits="userSpaceOnUse"><rect width="36" height="36" fill="#fff3c9"/><g stroke-width="4" stroke-linecap="round"><path d="M6 6l6 4" stroke="#d6434b"/><path d="M24 5l-3 6" stroke="#3f7fb5"/><path d="M8 22l-3 6" stroke="#2f9a68"/><path d="M20 21l7 1" stroke="#ee8a3c"/><path d="M28 31l-6 2" stroke="#8a54a8"/></g></pattern>'
};
let _g=0;
function shade(hex){return hex==='#ffffff'?'#cfd6de':'color-mix(in srgb,'+hex+' 72%,#101830)'}
function bow(x,y,c,s=1){const d=shade(c);return `<g transform="translate(${x} ${y}) scale(${s})" stroke="${d}" stroke-width="2.5" stroke-linejoin="round" fill="${c}"><path d="M-4 4C-14 22-24 32-36 38l14 2 4 12C-6 36 0 20 2 6zM4 4C14 22 24 32 36 38l-14 2-4 12C6 36 0 20-2 6z"/><path d="M0 0C-16-30-48-34-52-16S-26 14 0 4zM0 0C16-30 48-34 52-16S26 14 0 4z"/><path d="M-12-4C-22-14-34-18-40-14M12-4C22-14 34-18 40-14" fill="none"/><rect x="-10" y="-9" width="20" height="19" rx="7"/></g>`}
// 三層：.g-body 本體、.g-lid 蓋子、.g-bow 緞帶，開箱動畫靠這三層
function giftSVG(w){
 w=w||{};const id='p'+(++_g),r=RIBBONS.some(x=>x[0]===w.ribbon)?w.ribbon:'#c62f3b',d=shade(r),P=`url(#${id})`;
 const pat=(PAT[w.paper]||PAT.stripe).replace('ID',id),k='stroke="#2a2f45" stroke-opacity=".55" stroke-width="2.5" stroke-linejoin="round"';
 let body,lid,bw;
 if(w.shape==='round'){
  body=`<path d="M46 112v112c0 16 148 16 148 0V112z" fill="${P}" ${k}/><path d="M108 112v124h24V112z" fill="${r}"/><path d="M46 112v112c0 5 14 9 34 10V112z" fill="#101830" opacity=".1"/>`;
  lid=`<path d="M38 88v26c0 17 164 17 164 0V88z" fill="${P}" ${k}/><ellipse cx="120" cy="88" rx="82" ry="17" fill="${P}" ${k}/><path d="M108 104.8v22h24v-22zM109 71h22l2 34h-26z" fill="${r}"/><path d="M38 100v14c0 17 164 17 164 0v-14c0 17-164 17-164 0z" fill="#101830" opacity=".1"/>`;
  bw=bow(120,80,r);
 }else if(w.shape==='bag'){
  body=`<path d="M46 96h148l10 142H36z" fill="${P}" ${k}/><path d="M46 96h22l-6 142H36z" fill="#101830" opacity=".1"/><path d="M88 98V66c0-34 64-34 64 0v32" fill="none" stroke="${d}" stroke-width="7" stroke-linecap="round"/>`;
  lid=`<path d="M54 97l8-36 18 20 12-32 20 26 14-32 14 30 18-22 6 30 18-18 4 34z" fill="#fff" ${k}/><path d="M92 97l0-28 20 18 14-28 12 26 18-16-4 28z" fill="#e8eef4"/>`;
  bw=`<path d="M41 158h157l1.6 22H39.5z" fill="${r}"/>`+bow(120,166,r,.95);
 }else if(w.shape==='sack'){
  body=`<path d="M92 92C40 116 22 176 34 220c6 22 166 22 172 0 12-44-6-104-58-128z" fill="${P}" ${k}/><path d="M92 92C40 116 22 176 34 220c2 7 18 12 38 14C44 200 58 128 100 92z" fill="#101830" opacity=".1"/>`;
  lid=`<path d="M94 92C84 74 72 62 66 50l22 6 14-14 18 12 18-12 14 14 22-6c-6 12-18 24-28 42z" fill="${P}" ${k}/>`;
  bw=`<path d="M88 84h64a6 6 0 0 1 0 15H88a6 6 0 0 1 0-15z" fill="${r}" stroke="${d}" stroke-width="2.5"/>`+bow(120,94,r,.9);
 }else{
  body=`<path d="M42 112h156v126H42z" fill="${P}" ${k}/><path d="M107 112h26v126h-26z" fill="${r}"/><path d="M42 112h156v12H42z" fill="#101830" opacity=".16"/>`;
  lid=`<path d="M32 80h176v36H32z" fill="${P}" ${k}/><path d="M107 80h26v36h-26z" fill="${r}"/>`;
  bw=bow(120,76,r);
 }
 return `<svg class="gift" viewBox="0 0 240 256" aria-hidden="true"><defs>${pat}</defs><ellipse cx="120" cy="240" rx="92" ry="9" fill="#101830" opacity=".18"/><g class="g-body">${body}</g><g class="g-lid">${lid}</g><g class="g-bow">${bw}</g></svg>`;
}
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=seat=>parseInt(String(seat).slice(3),10)+' 號';
const mmss=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const pick=a=>a[Math.floor(Math.random()*a.length)];
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
let _t;function toast(m){let e=$('#toast');if(!e){e=document.createElement('div');e.id='toast';e.setAttribute('role','status');document.body.append(e)}e.textContent=m;e.classList.add('on');clearTimeout(_t);_t=setTimeout(()=>e.classList.remove('on'),2800)}
function ask(title,text,yes='確定',no='取消'){return new Promise(res=>{const d=document.createElement('dialog');d.className='ask';d.innerHTML=`<h2>${esc(title)}</h2><p>${esc(text)}</p><div class="row"><button class="btn ghost" value="n">${esc(no)}</button><button class="btn" value="y">${esc(yes)}</button></div>`;document.body.append(d);let v=false;d.onclick=e=>{const b=e.target.closest('button');if(b){v=b.value==='y';d.close()}};d.onclose=()=>{d.remove();res(v)};d.showModal()})}
