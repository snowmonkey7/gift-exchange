// 兩篇文章的碎片（A～F 已打亂；正確順序只放在 teacher.html）
const STORIES=[
{title:'小氣財神',from:'改寫自 英國作家狄更斯《小氣財神》',p:{
A:'那天深夜，過世七年的合夥人馬里竟然站在他的房裡，身上纏著沉重的鐵鍊。「這條鍊子，是我活著的時候，用貪心一節一節打造出來的。」馬里嘆了口氣，「今晚會有三位訪客來找你，那是你唯一的機會。」',
B:'懊悔還壓在胸口，另一個高大的身影又把他帶到職員鮑伯家的窗外。桌上的烤鵝小得可憐，一家人卻吃得津津有味。最小的兒子提姆拄著拐杖，笑著祝福每一個人。「這孩子……活得下去嗎？」史古基問。那身影回答：「如果什麼都不改變，明年那張椅子就會空下來。」',
C:'他睜開眼，懷裡抱著的是自己的床柱，窗外傳來耶誕節早晨的鐘聲。史古基又哭又笑，買下店裡最大的一隻火雞，悄悄叫人送到鮑伯家，自己則換上最好的衣服，去敲外甥家的門。後來，提姆沒有離開，還多了一位像爺爺一樣疼他的人。',
D:'史古基是城裡出了名的吝嗇鬼。耶誕節前一天，辦公室冷得像冰窖，他卻只准職員鮑伯在爐子裡放一小塊煤炭。外甥好心來邀他一起吃耶誕大餐，他冷冷的丟下一句：「無聊！」就把人打發走了。',
E:'披著黑袍的身影一句話也不說，只伸手指向前方。史古基看見牆角靠著一根小小的拐杖，主人卻不在了；又看見一座沒有人打掃的墓碑，上面刻著的，竟是他自己的名字。他跪倒在地，哭喊著：「我願意改！請告訴我，這一切還來得及！」',
F:'一個發著光的小小身影牽起他的手，四周的牆壁消失了。空蕩蕩的教室裡，有個沒人接回家過節的男孩，正獨自低頭看書。史古基認出那是小時候的自己，喉嚨一緊，忽然想起白天有個孩子在門口唱耶誕歌，被他趕跑了。「當時要是給他一點什麼就好了。」他喃喃的說。'}},
{title:'樅樹',from:'改寫自 丹麥作家安徒生〈樅樹〉',note:'「樅」讀作ㄘㄨㄥ，樅樹是常被用來當耶誕樹的樹。',p:{
A:'這一年，斧頭終於落在它身上。倒下的那一刻，它沒有想像中快樂，只感到一陣疼，並且忽然明白，自己再也見不到身旁的小花和老朋友了。可是當它被抬進華麗的大廳，聽見僕人說：「今晚，它會閃閃發光。」它又把難過忘得一乾二淨。',
B:'然而等著它的，卻是又黑又冷的閣樓。日子一天天過去，只有幾隻小老鼠來作伴。它把矮胖子的故事說給牠們聽，說著說著，又講起森林裡的陽光。「你以前好幸福喔！」老鼠們說。樅樹愣了很久，才輕輕的說：「是啊，那時候其實很快樂。」',
C:'森林裡有一棵小樅樹，陽光很溫暖，空氣很新鮮，可是它一點也不開心。野兔常常從它頭上一躍而過，讓它覺得丟臉極了。「要是我能快點長大就好了！」它天天這麼想，從來沒有聽見陽光對它說：「好好享受你的年輕吧。」',
D:'春天來了，有人把它拖到院子裡。它想伸展枝葉，才發現自己早已枯黃。一個孩子扯下它頂端那顆還在發亮的金星，別在自己胸前。不久，它被劈成木柴，在火焰中發出一聲聲嘆息，每一聲，都想著森林裡的一個夏日。',
E:'燭光亮起，孩子們圍著它又叫又跳，把禮物一個個搶下來，扯得樹枝劈啪作響，只剩頂端的金星還好好的。接著，有位先生坐在樹下，說了矮胖子滾下樓梯，最後仍然娶到公主的故事。樅樹聽得入迷，心想：「說不定我也會這樣！明天，我一定要好好享受。」',
F:'過了幾個冬天，野兔得繞路才過得去了，樅樹卻有了新的煩惱：每到年底，總有幾棵漂亮的樹被馬車載走。麻雀說，牠們曾在城裡的窗外看過，那些樹站在溫暖的屋子裡，身上掛滿金蘋果和蠟燭。「然後呢？」樅樹急著問。「後來的事，我們就沒看見了。」'}}
];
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
function cleanCfg(c){c=c||{};const ans=[0,1].map(i=>{const a=cleanOrder((c.ans||{})['s'+i]);return a.includes('-')?null:a});
 return{open:[0,1,2].includes(c.open)?c.open:0,groups:Number.isInteger(c.groups)&&c.groups>=2&&c.groups<=MAXG?c.groups:5,ans}}
function offline(cb){firebase.database().ref('.info/connected').on('value',s=>cb(!s.val()))}
