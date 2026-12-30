'use strict';
/* 生物：img 對應 img/資料夾的 名稱1~3.webp（三個進化階段）
   要換圖時，把同名檔案蓋過去就好；要讓變色版改用新圖，改 hue 那一欄 */
const SKILL={
 wise:{n:'智慧',i:'🪶',d:'擔任隊長時，每答對 4 題得到 1 根提示羽毛'},
 guard:{n:'守護',i:'🛡️',d:'擔任隊長時，守門王戰多 1 顆愛心'},
 power:{n:'猛攻',i:'⚔️',d:'擔任隊長時，王戰一開始先造成 10 點傷害'},
 luck:{n:'招財',i:'🪙',d:'擔任隊長時，每次答對多得 2 金幣'}};
/* 王戰招式：dmg 傷害（守門王 100 點體力），lose 答錯扣幾顆愛心 */
const MOVE={
 power:{n:'猛攻',dmg:20,lose:2,d:'傷害 20，答錯扣 2 顆愛心'},
 guard:{n:'守護',dmg:13,lose:0,d:'傷害 13，答錯不扣愛心'},
 wise:{n:'智慧',dmg:16,lose:1,d:'傷害 16，刪去一個錯的選項，填答題可以多答一次'},
 luck:{n:'招財',dmg:16,lose:1,d:'傷害 16，答對多得 8 金幣'}};
const BASE={
 glass:['彩窗幼獅','琉璃翼獅','聖輝獅王','power'],turtle:['瓦頂小龜','海浪塔龜','海都玄龜','guard'],phx:['紫絨雛鳥','蕾絲靈鳥','骨飾聖凰','luck'],
 whale:['珊瑚小鯨','浪紋游鯨','深海珊瑚鯨','guard'],ele:['鈴鐺小象','香料戰象','金飾象王','guard'],drag:['小火岩獸','熔岩角獸','爆炎岩龍','power'],
 deer:['螢光小鹿','燈籠林鹿','森光聖鹿','luck'],fox:['火尾小狐','燈火靈狐','九尾燈狐將','luck'],owl:['晨羽小鴞','護甲夜鴞','曙光鴞騎士','wise'],
 wolf:['日紋幼狼','烈陽狼','日輪戰狼','power'],hare:['抱月小兔','月刃武兔','星河月將','wise'],moth:['彩翼幼龍','蝶翼游龍','珊瑚蝶龍','wise']};
/* 變色版：前綴名稱、色相 */
const TINT={a:['極光',150],b:['紅寶',285],c:['霜晶',60]};
const SP={};
for(const k in BASE){SP[k]={id:k,img:k,hue:0,names:BASE[k].slice(0,3),skill:BASE[k][3]};
 for(const t in TINT)SP[k+'_'+t]={id:k+'_'+t,img:k,hue:TINT[t][1],names:BASE[k].slice(0,3).map(n=>TINT[t][0]+n),skill:BASE[k][3]}}
SP.king={id:'king',img:'king',one:1,hue:0,names:['萬彩聖獅','萬彩聖獅','萬彩聖獅'],skill:'power'};
/* 地圖：sp＝[常見, 少見, 稀有]；pal＝[天空上, 天空下, 遠山, 近山, 強調色] */
const MAPS=[
 {id:'c7',sub:'cn',no:'第七課',name:'高第的魔法建築',land:'奇想之城',sp:['turtle','phx','glass'],pal:['#2b3f8f','#ffb88a','#7a5fa8','#3b2f66','#ffb347'],motif:'tower'},
 {id:'c8',sub:'cn',no:'第八課',name:'嘗嘗我的家鄉味',land:'香氣海灣',sp:['whale','ele','drag'],pal:['#0f5e8c','#ffe0a3','#2d8fa8','#12495f','#ff7b54'],motif:'wave'},
 {id:'c9',sub:'cn',no:'第九課',name:'小小力量將世界照亮',land:'螢光森林',sp:['deer','owl','fox'],pal:['#0b2a3f','#3f8f7a','#1c5a52','#0c2f30','#ffd34d'],motif:'light'},
 {id:'c10',sub:'cn',no:'第十課',name:'男生說，女生說',land:'日月草原',sp:['wolf','whale_a','hare'],pal:['#3d4fb0','#ffc6d3','#7f6fc0','#3a3576','#ff8fa3'],motif:'moon'},
 {id:'c11',sub:'cn',no:'第十一課',name:'耶誕禮物',land:'雪夜小鎮',sp:['deer_a','ele_c','glass_a'],pal:['#16244f','#8fb4e8','#5f7fc0','#e8f1ff','#f2c14e'],motif:'snow'},
 {id:'c12',sub:'cn',no:'第十二課',name:'漫遊詩情',land:'水墨江山',sp:['owl_c','phx_b','moth'],pal:['#6f8f8f','#f3e8cf','#8fa8a0','#34524f','#c0563a'],motif:'peak'},
 {id:'m6',sub:'ma',no:'第六單元',name:'異分母分數的加減',land:'碎晶海岸',sp:['turtle_b','fox_a','drag_a'],pal:['#1565a0','#bdf0ea','#3fa7b8','#0f4c63','#5ee0c8'],motif:'wave'},
 {id:'m7',sub:'ma',no:'第七單元',name:'線對稱圖形',land:'鏡像花園',sp:['moth_b','hare_b','wolf_a'],pal:['#6a3d9a','#ffd0ea','#a767b8','#4a2468','#ff9ed2'],motif:'mirror'},
 {id:'m8',sub:'ma',no:'第八單元',name:'整數四則運算',land:'齒輪峽谷',sp:['ele_b','owl_a','glass_b'],pal:['#7a3b1d','#ffd59a','#b8703a','#4f2812','#ffb52e'],motif:'gear'},
 {id:'m9',sub:'ma',no:'第九單元',name:'面積',land:'拼布梯田',sp:['deer_b','whale_c','phx_a'],pal:['#2f7d4f','#f0f7b2','#6fae55','#23573a','#ffd84d'],motif:'field'},
 {id:'m10',sub:'ma',no:'第十單元',name:'柱體、錐體和球',land:'幾何遺跡',sp:['wolf_c','moth_c','hare_a'],pal:['#273a5e','#f5c9a0','#7a7fa5','#2a3350','#7fd1ff'],motif:'solid'}];
const SUB={cn:{n:'國語',tower:'詩文天塔',q:CNQ},ma:{n:'數學',tower:'萬象數塔',q:MATHQ}};
const TILES=['start','wild','know','wild','chance','wild','camp','wild','fate','know','wild','chest','wild','chance','know','wild','fate','wild','camp','know','wild','chance','know','fate'];
const WILD={1:0,3:1,5:0,7:2,10:0,12:1,15:1,17:0,20:2};
const TI={start:['🏁','起點'],know:['📖','知識'],chance:['🍀','機會'],fate:['🔮','命運'],camp:['⛺','營地'],chest:['🎁','寶箱'],wild:['','野生']};
const ITEMS={feather:{n:'提示羽毛',i:'🪶',p:25,d:'選擇題刪去兩個錯誤選項'},shield:{n:'護盾符',i:'🛡️',p:30,d:'答錯時自動發動，可以再答一次'},dice:{n:'遙控骰',i:'🎯',p:25,d:'自己決定要走幾步'},fruit:{n:'經驗果',i:'🍎',p:30,d:'讓一隻生物得到 40 經驗'}};
/* 卡片：k＝效果種類 */
const CHANCE=[
 {t:'順風快遞',d:'一陣順風吹來，再擲一次骰子！',k:'again'},{t:'撿到錢包',d:'把錢包交給老師，得到 30 金幣獎勵。',k:'coin',v:30},
 {t:'獵人的禮物',d:'獲得 1 根提示羽毛。',k:'item',v:'feather'},{t:'老鐵匠的手藝',d:'獲得 1 張護盾符。',k:'item',v:'shield'},
 {t:'神奇遙控器',d:'獲得 1 顆遙控骰。',k:'item',v:'dice'},{t:'果園大豐收',d:'獲得 1 顆經驗果。',k:'item',v:'fruit'},
 {t:'隊伍特訓',d:'隊伍裡的每隻生物都得到 15 經驗。',k:'xp',v:15},{t:'雙倍時光',d:'接下來 3 題答對，經驗加倍！',k:'double',v:3},
 {t:'神祕腳印',d:'跟著腳印前進 3 格。',k:'move',v:3},{t:'稀有氣息',d:'下一次遇到的野生生物，一定是稀有的！',k:'rare'}];
const FATE=[
 {t:'迷路了',d:'霧太濃，往後退 3 格。',k:'move',v:-3},{t:'口袋破洞',d:'掉了 10 金幣。',k:'coin',v:-10},
 {t:'時空漩渦',d:'被捲到地圖上的另一個地方！',k:'warp'},{t:'流星許願',d:'獲得 40 金幣。',k:'coin',v:40},
 {t:'稀有現身',d:'稀有生物突然跳到你面前！',k:'meet'},{t:'命運考驗',d:'回答一題。答對得 40 金幣，答錯不處罰。',k:'quiz',v:40},
 {t:'大風吹',d:'被風吹回起點，但是得到 25 金幣。',k:'home',v:25},{t:'小偷的歉意',d:'小偷還給你 1 張護盾符。',k:'item',v:'shield'},
 {t:'踩到香蕉皮',d:'往前滑了 2 格。',k:'move',v:2},{t:'靈光一閃',d:'下一題答對，經驗加倍！',k:'double',v:1}];
/* 總複習：每次隨機抽 2 條今日規則 */
const RULES=[{k:'coin2',n:'黃金雨',d:'金幣加倍'},{k:'xp15',n:'修練日',d:'經驗多五成'},{k:'shiny',n:'流星夜',d:'容易遇到閃光生物'},{k:'heart',n:'生命之泉',d:'多 1 顆愛心'},{k:'feather',n:'羽毛雨',d:'開始時得到 2 根提示羽毛'},{k:'redeem',n:'逆轉時刻',d:'答對以前錯過的題目，多得 15 金幣'},{k:'combo',n:'連擊狂潮',d:'連對越多，金幣越多'},{k:'door4',n:'四重門',d:'每層有 4 扇門可以選'}];
const BLESS=[{k:'heal',n:'治癒之光',d:'馬上恢復 1 顆愛心',i:'💗'},{k:'fury',n:'戰意高昂',d:'塔主戰攻擊力提高',i:'⚔️'},{k:'greed',n:'點石成金',d:'之後每次答對多 5 金幣',i:'🪙'},{k:'study',n:'專注之心',d:'之後經驗多 3 成',i:'📘'},{k:'gift',n:'百寶袋',d:'得到護盾符和遙控骰',i:'🎒'},{k:'lure',n:'誘餌鈴鐺',d:'下一間獸窩一定出現閃光生物',i:'🔔'}];

/* 地圖機關。s＝這張地圖的存檔。
   init 初始化｜mark 格子角落的記號｜pass 經過格子｜land 停在格子上｜after 回合結束｜lap 繞完一圈｜right 答對題目 */
const JUMP={3:9,13:19};
const GIM={
 c7:{i:'🌀',n:'傳送門',s:'停在門上可以選擇傳送',d:'地圖上有兩扇傳送門 🌀。停在門上時，可以選擇留下來，或是傳送到另一扇門。',mark:(s,i)=>i===5||i===17?'🌀':'',async land(s,g){if(s.pos!==5&&s.pos!==17)return;if(await g.choose('<h2>🌀 傳送門</h2><p>要傳送到另一扇門嗎？</p>',['傳送過去','留在這裡']))return;s.pos=s.pos===5?17:5;g.put();return'🌀 咻！傳送到另一扇門了'}},
 c8:{i:'🌊',n:'海浪',s:'每走 3 回合，浪會推你一把',d:'每 3 回合就有一波海浪，走完以後會再把你往前推 2 格。先算好再選骰子！',async land(s,g){if(s.turn%3||s.wave===s.turn)return;s.wave=s.turn;g.toast('🌊 海浪來了！往前推 2 格');await g.walk(2)}},
 c9:{i:'🏮',n:'黑暗森林',s:'走近才看得到格子',d:'森林裡一片漆黑，只看得到前方 3 格。走過的地方會一直亮著，慢慢把森林照亮吧！全部點亮可以得到 60 金幣。',dark:1,init(s){s.lit=s.lit||[]},async land(s){if(s.lit.length>=24&&!s.allLit){s.allLit=1;S.coins+=60;return'🏮 整座森林都亮起來了！得到 60 金幣'}}},
 c10:{i:'🌗',n:'日夜交替',s:'晚上容易遇到稀有生物',d:'每一回合，白天和晚上會輪流出現。晚上遇到的野生生物會高一級：常見變少見、少見變稀有！',night:1},
 c11:{i:'🧊',n:'冰面',s:'踩到冰面會多滑 1 格',d:'結冰的格子 🧊 很滑，停在上面會再往前滑 1 格。',mark:(s,i)=>[2,8,13,18].includes(i)?'🧊':'',async land(s,g){if(![2,8,13,18].includes(s.pos))return;g.toast('🧊 好滑！多滑 1 格');await g.walk(1)}},
 c12:{i:'⛵',n:'輕舟',s:'停在渡口可以順流而下',d:'停在渡口 ⛵，可以搭上輕舟，一口氣前進 6 格。一日就能過萬重山！',mark:(s,i)=>JUMP[i]?'⛵':'',async land(s,g){if(!JUMP[s.pos])return;if(await g.choose('<h2>⛵ 渡口</h2><p>要搭輕舟前進 6 格嗎？</p>',['上船出發','留在這裡']))return;await g.walk(6)}},
 m6:{i:'💎',n:'碎晶',s:'經過就能撿，3 個換道具',d:'路上散落著碎晶 💎，經過就會撿起來。每收集 3 個，就能換 1 個隨機道具。',init(s){if(!s.gem||!s.gem.length)s.gem=SH([...Array(23).keys()].map(x=>x+1)).slice(0,8)},mark:(s,i)=>s.gem.includes(i)?'💎':'',pass(s,i){if(!s.gem.includes(i))return;s.gem=s.gem.filter(x=>x!==i);s.got=(s.got||0)+1;if(!s.gem.length)this.init(s);if(s.got%3)return`💎 撿到碎晶（${s.got%3}／3）`;const k=P(Object.keys(ITEMS));S.items[k]++;return`💎 3 個碎晶換到${ITEMS[k].n}！`}},
 m7:{i:'🪞',n:'鏡像',s:'可以選擇往前或往後走',d:'在鏡像花園裡，每次擲骰後可以選擇往前走，或是往後走。',back:1},
 m8:{i:'⚙️',n:'齒輪轉動',s:'每繞一圈，格子會重新排列',d:'每繞完一圈，齒輪就會轉動，除了起點以外，所有格子的位置都會改變。',lap(s){s.lay=[0,...SH([...Array(23).keys()].map(x=>x+1))]}},
 m9:{i:'🌱',n:'播種',s:'答對會長出作物，再經過可以收成',d:'在格子上答對題目，那一格就會長出作物 🌱。下次經過時可以收成，得到 12 金幣。',init(s){s.sow=s.sow||[]},mark:(s,i)=>s.sow.includes(i)?'🌱':'',right(s){if(!s.sow.includes(s.pos))s.sow.push(s.pos)},pass(s,i){if(!s.sow.includes(i))return;s.sow=s.sow.filter(x=>x!==i);S.coins+=12;return'🌾 收成！得到 12 金幣'}},
 m10:{i:'🪨',n:'滾動巨石',s:'被巨石追上會損失金幣',d:'巨石 🪨 每回合會往前滾 3 格。被它追上會掉 10 金幣，並被往前撞 2 格。快跑！',init(s){if(s.rock==null)s.rock=(s.pos+10)%24},mark:(s,i)=>s.rock===i?'🪨':'',async after(s,g){for(let k=0;k<3;k++){s.rock=(s.rock+1)%24;if(s.rock===s.pos){S.coins=Math.max(0,S.coins-10);s.rock=(s.pos+12)%24;await g.walk(2);return'🪨 被巨石撞到了！掉了 10 金幣'}}}}};
