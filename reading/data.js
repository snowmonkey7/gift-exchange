// 文章的碎片（A～F 已打亂；正確順序只放在 teacher.html）
const STORIES=[
{title:'小氣財神',from:'改寫自 英國作家狄更斯《小氣財神》',p:{
A:'那天深夜，過世七年的合夥人馬里竟然站在他的房裡，身上纏著沉重的鐵鍊。「這條鍊子，是我活著的時候，用貪心一節一節打造出來的。」馬里嘆了口氣，「今晚會有三位訪客來找你，那是你唯一的機會。」',
B:'懊悔還壓在胸口，另一個高大的身影又把他帶到職員鮑伯家的窗外。桌上的烤鵝小得可憐，一家人卻吃得津津有味。最小的兒子提姆拄著拐杖，笑著祝福每一個人。「這孩子……活得下去嗎？」史古基問。那身影回答：「如果什麼都不改變，明年那張椅子就會空下來。」',
C:'他睜開眼，懷裡抱著的是自己的床柱，窗外傳來耶誕節早晨的鐘聲。史古基又哭又笑，買下店裡最大的一隻火雞，悄悄叫人送到鮑伯家，自己則換上最好的衣服，去敲外甥家的門。後來，提姆沒有離開，還多了一位像爺爺一樣疼他的人。',
D:'史古基是城裡出了名的吝嗇鬼。耶誕節前一天，辦公室冷得像冰窖，他卻只准職員鮑伯在爐子裡放一小塊煤炭。外甥好心來邀他一起吃耶誕大餐，他冷冷的丟下一句：「無聊！」就把人打發走了。',
E:'披著黑袍的身影一句話也不說，只伸手指向前方。史古基看見牆角靠著一根小小的拐杖，主人卻不在了；又看見一座沒有人打掃的墓碑，上面刻著的，竟是他自己的名字。他跪倒在地，哭喊著：「我願意改！請告訴我，這一切還來得及！」',
F:'一個發著光的小小身影牽起他的手，四周的牆壁消失了。空蕩蕩的教室裡，有個沒人接回家過節的男孩，正獨自低頭看書。史古基認出那是小時候的自己，喉嚨一緊，忽然想起白天有個孩子在門口唱耶誕歌，被他趕跑了。「當時要是給他一點什麼就好了。」他喃喃的說。'}}
];
const STORY=STORIES[0];
// 圖片用「甲乙丙丁戊己」編號，和文字的 A～F 打亂方式不同，避免互相洩漏答案
const PN={A:'甲',B:'乙',C:'丙',D:'丁',E:'戊',F:'己'};
const lab=(k,c)=>k==='p'?PN[c]:c;
function pic(c){const i=el('img');i.src=`img/${c.toLowerCase()}.svg`;i.alt=`圖片${PN[c]}`;i.draggable=false;return i}
const L=['A','B','C','D','E','F'],EMPTY='------',MAXG=8;
const COLORS=['#c8372d','#d97706','#2f8f4e','#1f78c1','#8b45b8','#c2407f','#0f8a8a','#7a5a3a'];
// 使用「健康競賽」的 Firebase 專案，資料都放在 readingPuzzle 底下，不影響健康競賽
firebase.initializeApp({
 apiKey:"AIzaSyAGSxxrDk-1myZolu34PZUrmJyVeJkI25c",authDomain:"health-quiz-ba9ba.firebaseapp.com",
 databaseURL:"https://health-quiz-ba9ba-default-rtdb.asia-southeast1.firebasedatabase.app",
 projectId:"health-quiz-ba9ba",appId:"1:818519633780:web:a11806adb6f77cb1f9c621"});
const ROOT=firebase.database().ref('readingPuzzle');
const $=s=>document.querySelector(s);
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
// 資料庫來的值一律檢查過才使用
function cleanOrder(o){if(typeof o!=='string'||!/^[A-F-]{6}$/.test(o))return EMPTY;const x=o.replace(/-/g,'');return new Set(x).size===x.length?o:EMPTY}
function cleanCfg(c){c=c||{};const f=x=>{const a=cleanOrder(x);return a.includes('-')?null:a},n=c.ans||{};
 return{step:c.step===2?2:1,groups:Number.isInteger(c.groups)&&c.groups>=2&&c.groups<=MAXG?c.groups:5,ans:{p:f(n.p),s0:f(n.s0)}}}
function offline(cb){firebase.database().ref('.info/connected').on('value',s=>cb(!s.val()))}
