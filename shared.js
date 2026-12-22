'use strict';
const BUDGET=300, MAX_PIECES=12, MSG_MAX=50;
const FLOORS=[
 {id:'a',f:'1F',name:'禮品',list:[['拐杖糖',15],['貓掌暖暖包',20],['薑餅人餅乾',30],['聖誕襪',40],['熱可可馬克杯',60],['巧克力禮盒',70],['毛茸茸圍巾',80],['雪花水晶球',90],['麋鹿娃娃',100],['星空小夜燈',110],['音樂盒',120],['拍立得相機',180]]},
 {id:'b',f:'2F',name:'文具',list:[['水果橡皮擦',10],['彩虹鉛筆',15],['貓咪便利貼',20],['閃亮貼紙包',25],['恐龍造型尺',30],['紙膠帶組',35],['十色原子筆',45],['火箭削鉛筆機',50],['太空人筆袋',75],['密碼鎖日記本',85],['48 色色鉛筆',130],['豪華水彩組',160]]},
 {id:'c',f:'3F',name:'桌遊',list:[['迷你撲克牌',25],['骰子寶盒',40],['動物記憶翻牌',50],['魔術方塊',55],['疊疊樂',60],['跳棋',80],['西洋棋',90],['圍棋組',95],['500 片拼圖',100],['月夜村莊推理桌遊',130],['海盜尋寶桌遊',140],['城堡大冒險桌遊',200]]},
 {id:'d',f:'4F',name:'古怪的東西',list:[['一顆普通的石頭',1],['校園空氣罐頭',5],['王小正明信片',10],['隱形帽子（真的看不到）',20],['王小正簽名照',35],['尖叫雞',40],['香蕉電話',55],['王小正抱枕',65],['會唱歌的仙人掌',75],['王小正搖頭公仔',100],['王小正雕像',150],['黃金王小正',200]]},
 {id:'e',f:'5F',name:'點心美食',list:[['一顆糖果',5],['棉花糖',15],['雞蛋糕',25],['甜甜圈',30],['珍珠奶茶',45],['草莓大福',50],['鯛魚燒',55],['超大包洋芋片',65],['彩虹冰淇淋',70],['草莓蛋糕',95],['巧克力噴泉',150],['三層糖果屋',190]]},
 {id:'f',f:'6F',name:'魔法奇幻',list:[['神祕羽毛',10],['幸運四葉草',20],['會發光的小石頭',30],['許願瓶',45],['魔法棒',60],['巫師帽',70],['變色藥水',80],['水晶球',95],['魔法書',110],['飛天掃帚',140],['龍蛋',170],['飛天魔毯',200]]},
 {id:'g',f:'7F',name:'動物朋友',list:[['小蝸牛',8],['黃色小鴨',15],['小金魚',25],['倉鼠',40],['刺蝟',55],['兔子',65],['貓頭鷹',80],['柴犬',100],['橘貓',105],['企鵝',125],['水豚',145],['迷你恐龍',200]]},
 {id:'h',f:'8F',name:'運動戶外',list:[['跳繩',20],['飛盤',30],['泡泡機',40],['羽球拍',60],['躲避球',65],['風箏',75],['籃球',85],['滑板',120],['雙筒望遠鏡',130],['露營帳篷',160],['腳踏車',180],['熱氣球',200]]},
 {id:'i',f:'9F',name:'王小正專賣',list:[['王小正貼紙',10],['王小正鑰匙圈',25],['王小正鉛筆',30],['王小正馬克杯',50],['王小正襪子',55],['王小正 T 恤',80],['王小正雨傘',90],['王小正鬧鐘',100],['王小正水晶球',120],['王小正公仔盲盒',135],['王小正巨型氣球',160],['鑽石王小正',200]]}
];
const ITEMS={};
FLOORS.forEach(F=>F.items=F.list.map(([name,price],i)=>{const id=F.id+String(i+1).padStart(2,'0');return ITEMS[id]={id,name,price,img:`img/${id}.webp`}}));
const total=it=>Object.entries(it||{}).reduce((s,[k,n])=>s+(ITEMS[k]?ITEMS[k].price*n:0),0);
const pieces=it=>Object.values(it||{}).reduce((s,n)=>s+n,0);

const SHAPES=[['box','方形禮盒'],['round','圓筒帽盒'],['bag','提袋'],['sack','束口布袋'],['stocking','聖誕襪'],['candy','糖果'],['chest','寶箱'],['egg','驚喜蛋'],['letter','信封袋']];
const PAPERS=[['stripe','紅白條紋'],['snow','藍底雪花'],['tree','聖誕樹林'],['plaid','格紋'],['dots','粉紅圓點'],['star','夜空星星'],['kraft','牛皮紙'],['candy','彩色糖粒'],['ginger','薑餅人'],['deer','麋鹿'],['rainbow','彩虹條紋'],['paw','貓掌'],['galaxy','銀河'],['glitter','金色亮片']];
const RIBBONS=[['#c62f3b','紅'],['#e8ab2e','金'],['#2c7a58','綠'],['#2f5fa8','藍'],['#8a54a8','紫'],['#ffffff','白']];
const DECOS=[['none','不加'],['bell','鈴鐺'],['holly','冬青'],['snowman','小雪人'],['tag','吊牌']];
const DECO={
 bell:'<path d="M-4-26a4 4 0 0 1 8 0c12 3 14 14 15 26l6 9h-50l6-9c1-12 3-23 15-26z" fill="#f2bd3c" stroke="#8a5a12" stroke-width="2.5" stroke-linejoin="round"/><circle cy="14" r="5.500" fill="#d08f1c" stroke="#8a5a12" stroke-width="2.5"/><path d="M-10-12c1-4 3-6 6-7" stroke="#fff3c4" stroke-width="3" fill="none" stroke-linecap="round"/>',
 holly:'<g fill="#2f7d55" stroke="#174b34" stroke-width="2.5" stroke-linejoin="round"><path d="M0 2c-4-8-9-4-12-10-5 3-9-1-16-2 3 6 0 10 4 13-3 5 0 8-2 13 8-3 11 0 15-3 5 1 9-5 11-11z"/><path d="M0 2c4-8 9-4 12-10 5 3 9-1 16-2-3 6 0 10-4 13 3 5 0 8 2 13-8-3-11 0-15-3-5 1-9-5-11-11z"/></g><g fill="#d6343f" stroke="#7d1822" stroke-width="2"><circle cx="-6" cy="4" r="6.500"/><circle cx="6" cy="4" r="6.500"/><circle cy="-6" r="6.500"/></g>',
 snowman:'<g stroke="#4a5a78" stroke-width="2.5"><circle cy="14" r="16" fill="#fff"/><circle cy="-10" r="12" fill="#fff"/><path d="M-13-19h26M-8-20v-12h16v12z" fill="#2a3556" stroke="#2a3556"/><path d="M-11-1c7 5 15 5 22 0l1 6c-8 4-16 4-24 0z" fill="#d6343f" stroke="#8c1f2a" stroke-width="1.5"/></g><g fill="#2a3556"><circle cx="-4" cy="-12" r="1.8"/><circle cx="4" cy="-12" r="1.8"/><circle cy="13" r="2"/><circle cy="21" r="2"/></g><path d="M0-9l9 3-9 1z" fill="#ee8a3c"/>',
 tag:'<path d="M0-22c-8-10-16-8-22-14" fill="none" stroke="#a97c4b" stroke-width="3"/><path d="M-10-26h20l10 12v36h-40v-36z" fill="#fff3d6" stroke="#8a5a34" stroke-width="2.5" stroke-linejoin="round"/><circle cy="-16" r="4" fill="#fff" stroke="#8a5a34" stroke-width="2"/><path d="M0 14c-14-9-10-19-4-18 2 0 4 2 4 4 0-2 2-4 4-4 6-1 10 9-4 18z" fill="#d6343f"/>'
};
const DECO_AT={box:[172,206],round:[166,200],bag:[176,212],sack:[176,206],stocking:[96,130],candy:[168,204],chest:[176,210],egg:[164,208],letter:[180,212]};
const PAT={
 ginger:'<pattern id="ID" width="44" height="44" patternUnits="userSpaceOnUse"><rect width="44" height="44" fill="#fbe3cf"/><g fill="#b5733c"><circle cx="22" cy="11" r="6.500"/><path d="M22 16c3 0 5 2 11 1a3 3 0 0 1 0 6l-6 1 4 9a3 3 0 0 1-6 2l-3-6-3 6a3 3 0 0 1-6-2l4-9-6-1a3 3 0 0 1 0-6c6 1 8-1 11-1z"/></g><g fill="#fff"><circle cx="20" cy="10" r="1.2"/><circle cx="24" cy="10" r="1.2"/><circle cx="22" cy="20" r="1.3"/><circle cx="22" cy="25" r="1.3"/></g><circle cx="3" cy="40" r="2.500" fill="#d6434b"/><circle cx="41" cy="4" r="2.500" fill="#2f9a68"/></pattern>',
 deer:'<pattern id="ID" width="46" height="46" patternUnits="userSpaceOnUse"><rect width="46" height="46" fill="#cfe4ea"/><path d="M15 16c-6-2-8-6-8-10M10 12l-5-1M31 16c6-2 8-6 8-10M36 12l5-1" fill="none" stroke="#6b4426" stroke-width="2.500" stroke-linecap="round"/><path d="M12 19c0-8 22-8 22 0 0 9-5 18-11 18s-11-9-11-18z" fill="#a8703f"/><path d="M12 18l-7-1 5 6zM34 18l7-1-5 6z" fill="#8a5a34"/><circle cx="18" cy="21" r="1.8" fill="#2a2f45"/><circle cx="28" cy="21" r="1.8" fill="#2a2f45"/><circle cx="23" cy="30" r="4" fill="#d6343f"/></pattern>',
 rainbow:'<pattern id="ID" width="60" height="60" patternUnits="userSpaceOnUse" patternTransform="rotate(-30)"><rect width="60" height="10" fill="#e5626a"/><rect y="10" width="60" height="10" fill="#f3a04f"/><rect y="20" width="60" height="10" fill="#f7d65c"/><rect y="30" width="60" height="10" fill="#6fbf7f"/><rect y="40" width="60" height="10" fill="#5aa5d6"/><rect y="50" width="60" height="10" fill="#9a78c4"/></pattern>',
 paw:'<pattern id="ID" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#fff4ee"/><g fill="#e58a96"><ellipse cx="14" cy="17" rx="6" ry="5"/><circle cx="6.500" cy="12" r="2.500"/><circle cx="11" cy="8" r="2.500"/><circle cx="17" cy="8" r="2.500"/><circle cx="21.500" cy="12" r="2.500"/></g><g fill="#b98a6a"><ellipse cx="31" cy="35" rx="4" ry="3.300"/><circle cx="26" cy="31.500" r="1.700"/><circle cx="29" cy="29" r="1.700"/><circle cx="33" cy="29" r="1.700"/><circle cx="36" cy="31.500" r="1.700"/></g></pattern>',
 galaxy:'<pattern id="ID" width="64" height="64" patternUnits="userSpaceOnUse"><rect width="64" height="64" fill="#35255f"/><ellipse cx="18" cy="20" rx="20" ry="9" fill="#8347a8" opacity=".7" transform="rotate(-25 18 20)"/><ellipse cx="46" cy="48" rx="16" ry="8" fill="#3b7fc0" opacity=".7" transform="rotate(-25 46 48)"/><circle cx="46" cy="16" r="7" fill="#f0a35e"/><ellipse cx="46" cy="16" rx="12" ry="3" fill="none" stroke="#ffe2a0" stroke-width="2" transform="rotate(-18 46 16)"/><g fill="#fff"><circle cx="8" cy="8" r="1.500"/><circle cx="28" cy="34" r="1.500"/><circle cx="60" cy="34" r="1.200"/><circle cx="12" cy="52" r="1.800"/><circle cx="34" cy="58" r="1.200"/><path d="M24 12l1.500 4 4 1.500-4 1.500-1.500 4-1.500-4-4-1.500 4-1.500z"/></g></pattern>',
 glitter:'<pattern id="ID" width="30" height="30" patternUnits="userSpaceOnUse"><rect width="30" height="30" fill="#e2ab36"/><g fill="#fff0b8"><circle cx="4" cy="5" r="2"/><circle cx="17" cy="3" r="1.300"/><circle cx="25" cy="11" r="2"/><circle cx="11" cy="14" r="1.500"/><circle cx="4" cy="23" r="1.300"/><circle cx="19" cy="21" r="2.200"/><circle cx="27" cy="27" r="1.300"/></g><g fill="#b97f14"><circle cx="10" cy="7" r="1.500"/><circle cx="19" cy="12" r="1.500"/><circle cx="11" cy="24" r="1.800"/><circle cx="26" cy="19" r="1.300"/></g></pattern>',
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

 }else if(w.shape==='stocking'){
  body=`<path d="M78 74h86v76c0 10 4 16 14 22l24 14c22 14 12 52-16 52h-60c-34 0-48-20-48-50z" fill="${P}" ${k}/><path d="M78 74h18v110c0 30 8 46 26 53-30-3-44-22-44-49z" fill="#101830" opacity=".1"/><path d="M196 184c24 12 16 54-10 54h-14c-6-26 4-46 24-54z" fill="${r}"/>`;
  lid=`<path d="M70 40c-10 4-10 40 0 46 8 6 14 0 22 3s18 2 28-1 18 4 28 1 18 2 24-3c10-6 10-42 0-46-8-5-16 0-24-3s-18 3-28 0-18-1-26 1-16-4-24 2z" fill="#fff" ${k}/>`;
  bw=bow(121,60,r,.8);
 }else if(w.shape==='candy'){
  body=`<circle cx="120" cy="160" r="78" fill="${P}" ${k}/><path d="M66 104a78 78 0 0 0 20 126A92 92 0 0 1 66 104z" fill="#101830" opacity=".1"/>`;
  lid=`<path d="M54 142C36 128 22 116 6 118c4 12-2 18-2 28s-4 14 0 26c-2 10 4 16 2 28 16 0 32-10 48-24zM186 142c18-14 32-26 48-24-4 12 2 18 2 28s4 14 0 26c2 10-4 16-2 28-16 0-32-10-48-24z" fill="${P}" ${k}/><path d="M48 142v34M192 142v34" stroke="${r}" stroke-width="10" stroke-linecap="round"/>`;
  bw=bow(120,88,r);
 }else if(w.shape==='chest'){
  body=`<path d="M36 138h168v100H36z" fill="${P}" ${k}/><path d="M36 138h168v12H36z" fill="#101830" opacity=".16"/><path d="M56 138h16v100H56zM168 138h16v100h-16z" fill="${r}"/>`;
  lid=`<path d="M30 140v-22c0-60 180-60 180 0v22z" fill="${P}" ${k}/><path d="M56 140V88l16-7v59zM168 140V81l16 7v52z" fill="${r}"/><path d="M28 130h184v14H28z" fill="${r}" stroke="${d}" stroke-width="2.500"/>`;
  bw=bow(120,136,r,.9);
 }else if(w.shape==='egg'){
  body=`<path d="M43 150l16-14 17 14 15-14 15 14 14-14 14 14 15-14 15 14 17-14 16 14c8 50-26 88-77 88s-85-38-77-88z" fill="${P}" ${k}/><path d="M43 150c-8 50 26 88 77 88-40-8-58-46-54-94l-7-8z" fill="#101830" opacity=".1"/>`;
  lid=`<path d="M43 150c8-58 40-106 77-106s69 48 77 106l-16-14-17 14-15-14-15 14-14-14-14 14-15-14-15 14-17-14z" fill="${P}" ${k}/><path d="M84 74c6-10 12-15 20-19" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7"/>`;
  bw=`<path d="M41 158c48 16 110 16 158 0l1 18c-50 16-110 16-160 0z" fill="${r}" stroke="${d}" stroke-width="2"/>`+bow(120,168,r,.9);
 }else if(w.shape==='letter'){
  body=`<path d="M24 104h192v134H24z" fill="${P}" ${k}/><path d="M24 238l80-68M216 238l-80-68" fill="none" ${k}/>`;
  lid=`<path d="M24 104l96 82 96-82z" fill="${P}" ${k}/><path d="M24 104l96 82 96-82-96 68z" fill="#101830" opacity=".14"/>`;
  bw=bow(120,160,r,.9);
 }else{
  body=`<path d="M42 112h156v126H42z" fill="${P}" ${k}/><path d="M107 112h26v126h-26z" fill="${r}"/><path d="M42 112h156v12H42z" fill="#101830" opacity=".16"/>`;
  lid=`<path d="M32 80h176v36H32z" fill="${P}" ${k}/><path d="M107 80h26v36h-26z" fill="${r}"/>`;
  bw=bow(120,76,r);
 }
 const at=DECO_AT[w.shape]||DECO_AT.box,dc=DECO[w.deco]?`<g transform="translate(${at[0]} ${at[1]}) scale(1.05)">${DECO[w.deco]}</g>`:'';
 return `<svg class="gift" viewBox="0 0 240 256" aria-hidden="true"><defs>${pat}</defs><ellipse cx="120" cy="240" rx="92" ry="9" fill="#101830" opacity=".18"/><g class="g-body">${body}${dc}</g><g class="g-lid">${lid}</g><g class="g-bow">${bw}</g></svg>`;
}
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=seat=>parseInt(String(seat).slice(3),10)+' 號';
const mmss=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const pick=a=>a[Math.floor(Math.random()*a.length)];
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
let _t;function toast(m){let e=$('#toast');if(!e){e=document.createElement('div');e.id='toast';e.setAttribute('role','status');document.body.append(e)}e.textContent=m;e.classList.add('on');clearTimeout(_t);_t=setTimeout(()=>e.classList.remove('on'),2800)}
function ask(title,text,yes='確定',no='取消'){return new Promise(res=>{const d=document.createElement('dialog');d.className='ask';d.innerHTML=`<h2>${esc(title)}</h2><p>${esc(text)}</p><div class="row"><button class="btn ghost" value="n">${esc(no)}</button><button class="btn" value="y">${esc(yes)}</button></div>`;document.body.append(d);let v=false;d.onclick=e=>{const b=e.target.closest('button');if(b){v=b.value==='y';d.close()}};d.onclose=()=>{d.remove();res(v)};d.showModal()})}
