// 文章的碎片（A～F 已打亂；正確順序只放在 teacher.html）
const STORIES=[
{title:'小氣財神',from:'改寫自 英國作家狄更斯《小氣財神》',p:{A:'那天晚上，史古基回到冷清的家，正準備上床睡覺，忽然聽見鐵鍊拖過地板的聲音。一個半透明的鬼魂走到他面前，原來是七年前過世的合夥人馬里。馬里難過的說：「我活著的時候只想著賺錢，從來不關心別人，所以死後只能拖著這條沉重的鐵鍊到處流浪。你如果不改變，也會和我一樣！今晚會有三位精靈來找你，請你一定要跟著他們走。」說完，馬里就消失了。',
B:'史古基還在為過去的事難過，房裡又亮了起來。這次來的是一位高大的精靈，身穿綠色長袍，頭上戴著花環。他帶著史古基穿過下雪的街道，來到職員鮑伯家的窗外。鮑伯的薪水很少，一家人只能分吃一隻小小的烤鵝，卻有說有笑，十分快樂。小兒子提姆身體很差，要拄著拐杖才能走路，他還是笑著說：「願大家都平安幸福！」史古基第一次擔心起別人，急忙問：「提姆會好起來嗎？」精靈嘆了口氣說：「如果一切都不改變，明年他就不在了。」',
C:'哭著哭著，史古基睜開眼睛，發現自己還在床上，窗外傳來耶誕節早晨的鐘聲。「我還活著，一切都還來得及！」他高興得又哭又笑。他立刻買下店裡最大的火雞，請一個男孩送到鮑伯家，接著換上最好的衣服，去敲外甥家的門。外甥又驚又喜，熱情的請他進屋一起吃大餐。從那天起，史古基替鮑伯加薪，也幫忙照顧提姆，讓他慢慢恢復健康。小氣的史古基，終於變成了一個懂得關心別人的人。',
D:'很久以前，倫敦有個叫史古基的老人。他開了一間公司，非常有錢，卻是出了名的小氣。耶誕節前一天，外頭下著雪，辦公室冷得像冰窖，他卻只准職員鮑伯在爐子裡放一小塊煤炭。這時，外甥笑著推門進來，邀請他明天到家裡吃耶誕大餐。史古基冷冷的說：「耶誕節？無聊！那只是浪費錢的日子。」外甥只好失望的離開。不久，有個孩子在門口唱起耶誕歌，也被他大聲趕走了。',
E:'史古基還想再問，高大的精靈卻不見了，眼前換成一個披著黑袍的精靈。黑袍精靈一句話也不說，只是伸出手，指向一片漆黑的墓園。矮牆邊靠著一根小小的拐杖，它的主人已經不在了。史古基想起那個愛笑的孩子，心裡一陣難過。接著，他看見一座沒有人來探望的墓碑，上面竟然刻著自己的名字！史古基嚇得跪在地上，哭著說：「我不要這樣的結局！我願意改變，請再給我一次機會！」',
F:'鐘聲響起，一個頭上閃著燭光的小精靈出現在床邊。他牽起史古基的手，帶他回到小時候的學校。同學們都回家過節了，空蕩蕩的教室裡，只剩下一個男孩孤單的看著書。史古基一眼就認出那是自己，忍不住流下眼淚。他想起白天在門口唱歌的孩子，後悔的說：「那時候，我應該對他好一點的。」話才說完，燭光漸漸熄滅，他又回到了自己的房間。'}}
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
