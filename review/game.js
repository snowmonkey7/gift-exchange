'use strict';
const $=s=>document.querySelector(s),el=(h)=>{const d=document.createElement('div');d.innerHTML=h.trim();return d.firstElementChild};
const wait=ms=>new Promise(r=>setTimeout(r,TEST.fast?Math.min(ms,5):ms));
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/* 測試用網址參數，只在試玩模式有效 */
const TEST={fast:DEMO&&QS.has('fast'),all:DEMO&&QS.has('all')};
let S=null,cur=null,busy=false;
/* ── 音效 ── */
let AC=null,mute=LS.get('dice-mute')||false;
function snd(k){if(mute)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const N={ok:[[660,0],[880,.09],[1175,.18]],no:[[260,0],[200,.14]],step:[[420,0]],roll:[[300,0],[360,.06],[320,.12],[400,.18]],get:[[523,0],[659,.1],[784,.2],[1047,.32]],evo:[[392,0],[523,.15],[659,.3],[784,.45],[1047,.6],[1319,.75]],hit:[[180,0],[140,.05]],card:[[700,0],[900,.07]]}[k];
 for(const[f,t]of N){const o=AC.createOscillator(),g=AC.createGain(),n=AC.currentTime+t;o.type=k==='hit'||k==='no'?'sawtooth':'triangle';o.frequency.value=f;g.gain.setValueAtTime(k==='step'?.05:.11,n);g.gain.exponentialRampToValueAtTime(.001,n+.22);o.connect(g).connect(AC.destination);o.start(n);o.stop(n+.24)}}catch{}}
/* ── 存檔 ── */
const fresh=()=>({v:1,coins:50,items:{feather:2,shield:1,dice:1,fruit:0},mons:{},team:[],maps:{},wrong:{},stat:{},tower:{},frag:0,n:0,double:0,rare:0,lure:0,seen:{},txt:[],combo:0,daily:0});
function fix(o){const f=fresh();for(const k in f)if(o[k]==null)o[k]=f[k];for(const k in f.items)if(o.items[k]==null)o.items[k]=0;return o}
const stage=m=>m.lv>=10?3:m.lv>=5?2:1,need=lv=>15+lv*9;
const mp=id=>S.maps[id]=S.maps[id]||{pos:0,ok:[],recent:[],retry:0,win:0,laps:0};
const cleared=id=>!!(S.maps[id]&&S.maps[id].win);
const mapsOf=s=>MAPS.filter(m=>m.sub===s);
const unlocked=id=>{const m=MAPS.find(x=>x.id===id),l=mapsOf(m.sub),i=l.indexOf(m);return TEST.all||DB.seat==='50122'||i===0||cleared(l[i-1].id)};
const towerOpen=s=>TEST.all||DB.seat==='50122'||mapsOf(s).every(m=>cleared(m.id));
function save(){
 let a=0,c=0;for(const k in S.stat){a+=S.stat[k][0];c+=S.stat[k][1]}
 const w=Object.entries(S.wrong).sort((x,y)=>y[1].n-x[1].n).slice(0,30);
 DB.save(S,{a,c,maps:MAPS.map(m=>{const s=S.maps[m.id];return s?(s.win?'V':String(Math.min(s.ok.length,10))):'-'}).join(','),units:MAPS.map(m=>(S.stat[m.id]||[0,0]).join('/')).join(','),mons:Object.keys(S.mons).length,tower:`${(S.tower.cn||{}).best||0},${(S.tower.ma||{}).best||0}`,wrong:JSON.stringify(w.map(([k,v])=>[k,v.n]))});
}
/* ── 圖 ── */
const imgOf=(id,st)=>{const s=SP[id];return`<img class="mon" alt="${s.names[st-1]}" draggable="false" src="img/${s.one?s.img:s.img+st}.webp" style="${s.hue?`filter:hue-rotate(${s.hue}deg)`:''}">`};
const plate=(id,st,shiny,c='')=>`<span class="plate ${shiny?'shiny':''} ${c}">${imgOf(id,st)}</span>`;
function scene(m){
 const[p0,p1,p2,p3,ac]=m.pal;let sd=0;for(const ch of m.id)sd=sd*31+ch.charCodeAt(0);const rn=()=>{sd=(sd*1103515245+12345)&0x7fffffff;return sd/0x7fffffff};
 const ridge=(y,a,n)=>{let d=`M0 400V${y}`,x=0;const s=700/n;for(let i=0;i<n;i++){const y2=y-a*rn();d+=`Q${x+s*.5} ${y2-a*.35} ${x+s} ${y-a*.4*rn()}`;x+=s}return d+'V400Z'};
 let o='';const M=m.motif;
 if(M==='tower')for(const[x,h]of[[90,150],[130,200],[175,170],[540,190],[585,140],[620,175]])o+=`<path d="M${x-13} 330Q${x-11} ${330-h*.7} ${x} ${330-h}Q${x+11} ${330-h*.7} ${x+13} 330Z" fill="url(#mt)"/><circle cx="${x}" cy="${326-h}" r="5" fill="${ac}"/>`;
 if(M==='wave')for(let i=0;i<3;i++)o+=`<path d="M0 ${300+i*28}${Array.from({length:9},(_,k)=>`q20 ${-22+i*4} 40 0t40 0`).join('')}V400H0Z" fill="#fff" opacity="${.16+i*.05}"/>`;
 if(M==='light'||M==='snow')for(let i=0;i<46;i++)o+=`<circle cx="${rn()*700}" cy="${rn()*320}" r="${1.5+rn()*(M==='snow'?3.6:3)}" fill="${M==='snow'?'#fff':ac}" opacity="${.35+rn()*.6}"/>`;
 if(M==='snow')for(const x of[70,150,560,640])o+=`<path d="M${x} 318v-46l34-28 34 28v46z" fill="#3a3f6e"/><path d="M${x-6} 274l40-34 40 34-6 6-34-28-34 28z" fill="#fff"/><rect x="${x+24}" y="288" width="18" height="18" rx="2" fill="${ac}"/>`;
 if(M==='moon')o+=`<circle cx="140" cy="86" r="34" fill="#fff3c4"/><path d="M560 60a36 36 0 1 0 30 58a30 30 0 1 1-30-58z" fill="#fff"/>`;
 if(M==='peak')for(const[x,h,w]of[[110,190,70],[200,140,60],[560,200,76],[650,130,60]])o+=`<path d="M${x-w} 340Q${x-w*.35} ${340-h*.4} ${x-w*.18} ${340-h}Q${x} ${325-h} ${x+w*.2} ${340-h*.95}Q${x+w*.4} ${340-h*.35} ${x+w} 340Z" fill="url(#mt)" opacity=".8"/>`;
 if(M==='mirror')o+=`<path d="M350 40V400" stroke="#fff" stroke-width="2" stroke-dasharray="8 8" opacity=".7"/>`+[80,170,260].map((d,i)=>[350-d,350+d].map(x=>`<g fill="${ac}" opacity=".85"><circle cx="${x}" cy="${300-i*22}" r="9" fill="#fff"/>${[0,72,144,216,288].map(a=>`<ellipse cx="${x}" cy="${284-i*22}" rx="8" ry="13" transform="rotate(${a} ${x} ${300-i*22})"/>`).join('')}</g>`).join('')).join('');
 if(M==='gear')for(const[x,y,r]of[[100,250,58],[205,300,40],[590,240,64],[500,310,38]])o+=`<g transform="translate(${x} ${y})" fill="url(#mt)" opacity=".9">${Array.from({length:10},(_,i)=>`<rect x="-8" y="${-r-11}" width="16" height="20" rx="3" transform="rotate(${i*36})"/>`).join('')}<path fill-rule="evenodd" d="M${-r} 0a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0M${-r*.42} 0a${r*.42} ${r*.42} 0 1 1 ${r*.84} 0a${r*.42} ${r*.42} 0 1 1 ${-r*.84} 0"/></g>`;
 if(M==='field')o+=[['#8fd06a',0,330,230,280,300,400,0,400],['#f2d65c',230,280,470,268,440,400,300,400],['#5cb86f',470,268,700,300,700,400,440,400]].map(([c,...p])=>`<polygon points="${p.join(' ')}" fill="${c}" opacity=".85"/>`).join('');
 if(M==='solid')o+=`<path d="M90 320V210l40-22 40 22v110z" fill="url(#mt)"/><path d="M90 210l40-22 40 22-40 20z" fill="#fff" opacity=".45"/><path d="M590 180l62 140H528z" fill="url(#mt)"/><path d="M590 180l62 140h-50z" fill="#000" opacity=".18"/><circle cx="490" cy="298" r="30" fill="${ac}" opacity=".8"/>`;
 return`<svg class="scene" viewBox="0 0 700 400" preserveAspectRatio="xMidYMax slice"><defs><linearGradient id="sk" x2="0" y2="1"><stop stop-color="${p0}"/><stop offset=".8" stop-color="${p1}"/></linearGradient><linearGradient id="mt" x2="0" y2="1"><stop stop-color="${p2}"/><stop offset="1" stop-color="${p3}"/></linearGradient><radialGradient id="sun"><stop stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><rect width="700" height="400" fill="url(#sk)"/><circle cx="350" cy="190" r="230" fill="url(#sun)"/><path d="${ridge(290,130,5)}" fill="${p2}" opacity=".55"/><path d="${ridge(320,90,6)}" fill="${p2}" opacity=".85"/>${o}<path d="${ridge(362,36,5)}" fill="${p3}"/></svg>`;
}
/* ── 小工具 ── */
function toast(t){const b=el(`<div class="toast">${t}</div>`);document.body.append(b);setTimeout(()=>b.remove(),2300)}
function modal(html,cls=''){const m=el(`<div class="mask"><div class="box ${cls}" role="dialog" aria-modal="true">${html}</div></div>`);document.body.append(m);const f=m.querySelector('button:not([disabled]),input');f&&f.focus({preventScroll:true});return m}
const say=(html,btn='繼續',cls='')=>new Promise(r=>{const m=modal(`${html}<div class="acts"><button class="btn go">${btn}</button></div>`,cls);m.querySelector('.go').onclick=()=>{m.remove();r()}});
const choose=(html,opts,cls='')=>new Promise(r=>{const m=modal(`${html}<div class="acts">${opts.map((o,i)=>`<button class="btn ${i?'alt':''}" data-i="${i}">${o}</button>`).join('')}</div>`,cls);m.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{m.remove();r(+b.dataset.i)})});
const coin=v=>{S.coins=Math.max(0,S.coins+v)};
const lead=()=>S.team[0]&&SP[S.team[0]].skill;
/* ── 生物成長 ── */
async function giveXp(id,v){
 const m=S.mons[id];if(!m)return;m.xp+=Math.round(v);
 while(m.lv<30&&m.xp>=need(m.lv)){m.xp-=need(m.lv);const a=stage(m);m.lv++;const b=stage(m);if(b>a)await evolve(id,a,b)}
 if(m.lv>=30)m.xp=0;
}
async function evolve(id,a,b){
 snd('evo');const s=SP[id],m=S.mons[id];
 await say(`<h2>進化了！</h2><div class="evo"><div class="old">${plate(id,a,m.sh)}</div><div class="new">${plate(id,b,m.sh,'xl')}</div></div><p class="big">${s.names[a-1]} 進化成 <b>${s.names[b-1]}</b>！</p>`,'太帥了！','evobox');
}
async function gain(id,sh){
 track('catch');
 const s=SP[id],m=S.mons[id];
 if(m){m.n++;const up=sh&&!m.sh;if(sh)m.sh=1;snd('get');await say(`<h2>${up?'變成閃光生物了！':'又遇見老朋友！'}</h2>${plate(id,stage(m),m.sh,'xl')}<p class="big"><b>${s.names[stage(m)-1]}</b> 得到 40 經驗</p>`);await giveXp(id,40);return}
 S.mons[id]={lv:1,xp:0,n:1,sh:sh?1:0};if(S.team.length<3)S.team.push(id);snd('get');
 await say(`<h2>捕捉成功！</h2>${plate(id,1,sh,'xl')}<p class="big">${sh?'✦ 閃光 ':''}<b>${s.names[0]}</b> 成為你的夥伴</p><p class="dim">隊長技能「${SKILL[s.skill].n}」：${SKILL[s.skill].d.replace('擔任隊長時，','')}<br>王戰招式「${MOVE[s.skill].n}」：${MOVE[s.skill].d}</p>`);
}
/* ── 出題 ── */
const W={音:1,形:1,詞:1.5,句:1.4,文:1.7,算:1};let lastCat='';
const hash=t=>{let h=7;for(const c of t)h=(h*31+c.charCodeAt(0))|0;return h};
/* 像發牌一樣出題：同一課（單元）的題目全部出過，才會從最久以前的開始重來。
   例外是答錯的題目：至少隔 8 題後回來「再挑戰」，直到連對 2 次。 */
function pick(unit,pool){
 const all=unit[0]==='c'?CNQ[unit]:MATHQ[unit],L=pool||all,seen=S.seen[unit]=S.seen[unit]||[];
 const near=seen.slice(-14).map(x=>x.split('-').pop()),sib=q=>(q.cat==='音'||q.cat==='形')&&near.includes(q.id.split('-').pop());
 const due=L.filter(q=>S.wrong[q.id]&&S.n-S.wrong[q.id].t>=8&&!seen.slice(-6).includes(q.id));
 let c=due.length&&Math.random()<.3?due:L.filter(q=>!seen.includes(q.id));
 if(!c.length){const old=L.slice().sort((a,b)=>seen.indexOf(a.id)-seen.indexOf(b.id));c=old.slice(0,Math.max(1,Math.ceil(L.length/4)))}
 const c2=c.filter(q=>!sib(q));if(c2.length)c=c2;
 const cats=[...new Set(c.map(q=>q.cat))];let cs=cats.filter(x=>x!==lastCat);if(!cs.length)cs=cats;
 let t=cs.reduce((a,x)=>a+W[x],0)*Math.random(),k=cs[0];for(const x of cs){t-=W[x];if(t<=0){k=x;break}}lastCat=k;
 const q=P(c.filter(x=>x.cat===k));
 S.seen[unit]=[...seen.filter(x=>x!==q.id),q.id];
 if(!q.gen)return{...q};
 let g,h;for(let i=0;i<25;i++){g=q.gen();h=hash(g.q+(g.svg||'')+(g.given||''));if(!S.txt.includes(h))break}
 S.txt=[...S.txt,h].slice(-150);return{...g,id:q.id,cat:q.cat,name:q.name};
}
/* ── 每日任務 ── */
const TASKS={fix:{t:'訂正以前錯過的題目',g:3,i:'✏️'},ok:{t:'答對題目',g:15,i:'✅'},cn:{t:'答對國語題',g:8,i:'📖'},ma:{t:'答對數學題',g:8,i:'📐'},combo:{t:'連續答對',g:5,i:'🔥'},catch:{t:'捕捉生物',g:3,i:'🐾'},boss:{t:'打敗守門王或塔主',g:1,i:'👑'},lap:{t:'繞完地圖一圈',g:2,i:'🏁'}};
const today=()=>{const d=new Date();return`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`};
function daily(){
 if(S.daily&&S.daily.d===today())return S.daily;
 const fix=Object.keys(S.wrong).length>=3,l=SH(['cn','ma','combo','catch','boss','lap']);
 return S.daily={d:today(),t:[fix?'fix':'ok',l[0],l[1]].map(k=>({k,n:0,ok:0})),all:0};
}
function track(k,v=1,set){
 const D=daily();for(const t of D.t){if(t.k!==k||t.ok)continue;t.n=set?Math.max(t.n,v):t.n+v;if(t.n>=TASKS[k].g){t.n=TASKS[k].g;t.ok=1;coin(30);toast(`${TASKS[k].i} 完成每日任務「${TASKS[k].t}」，得到 30 金幣`)}}
 if(!D.all&&D.t.every(t=>t.ok)){D.all=1;S.items.fruit++;S.items.dice++;setTimeout(()=>toast('🎉 今天的任務全部完成！得到經驗果和遙控骰'),2400)}
 const b=$('#task');if(b)b.innerHTML=taskLabel();
}
const taskLabel=()=>{const n=daily().t.filter(t=>t.ok).length;return`今日任務 ${n}／3`};
function tasks(){const D=daily();return say(`<h2>今日任務</h2><div class="tasks">${D.t.map(t=>{const x=TASKS[t.k];return`<div class="${t.ok?'ok':''}"><span>${x.i}</span><b>${x.t} ${x.g} ${t.k==='lap'||t.k==='boss'?'次':t.k==='catch'?'隻':'題'}</b><i class="tb"><i style="width:${t.n/x.g*100}%"></i></i><small>${t.ok?'完成 ✓':`${t.n}／${x.g}`}</small></div>`}).join('')}</div><p class="dim">每完成一項得 30 金幣；三項都完成，再送經驗果和遙控骰。明天會換新任務。</p>`,'知道了','taskbox')}
/* 問一題；回傳 true/false。ctx：{unit,label,head} */
function ask(q,ctx){return new Promise(done=>{
 const back=!!S.wrong[q.id],u=MAPS.find(m=>m.id===ctx.unit);let tries=0,ended=false,free=ctx.free&&q.t!=='mc'&&q.t!=='tf';
 let body='';const opts=q.t==='mc'?SH(q.o.map((h,i)=>({h,ok:i===0}))):[];if(TEST.fast)window._q={q,opts};
 if(q.t==='mc')body=`<div class="opts ${q.big?'bigch':''} ${q.pic?'pics':''} ${opts.every(o=>o.h.replace(/<[^>]*>/g,'').length<=9)?'short':''}">${opts.map((o,i)=>`<button class="opt" data-i="${i}"><i>${i+1}</i><span>${o.h}</span></button>`).join('')}</div>`;
 if(q.t==='tf')body=`<div class="opts tf"><button class="opt" data-i="1"><span>⭕ 對</span></button><button class="opt" data-i="0"><span>❌ 錯</span></button></div>`;
 if(q.t==='num')body=`<form class="ans"><input id="n0" inputmode="numeric" autocomplete="off" maxlength="7" aria-label="答案"><b>${q.u||''}</b><button class="btn">作答</button></form>`;
 if(q.t==='frac')body=`<form class="ans"><input id="f0" inputmode="numeric" autocomplete="off" maxlength="3" aria-label="整數"><span class="fin"><input id="f1" inputmode="numeric" autocomplete="off" maxlength="4" aria-label="分子"><input id="f2" inputmode="numeric" autocomplete="off" maxlength="4" aria-label="分母"></span><button class="btn">作答</button></form><p class="dim">左邊填整數，右邊上面填分子、下面填分母。沒有整數就空著。</p>`;
 if(q.t==='grid'){const n=q.n,h=n/2;body=`<div class="gwrap"><div class="grid ${q.v?'gv':'gh'}" style="--n:${n}">${Array.from({length:n*n},(_,i)=>{const x=i%n,y=Math.floor(i/n),g=q.given.includes(x+','+y),mine=q.v?x>=h:y>=h;return`<button class="gc ${g?'on fixed':''} ${mine?'mine':''}" data-c="${x},${y}" ${mine?'':'disabled'} aria-label="第${y+1}列第${x+1}格"></button>`}).join('')}</div><button class="btn gdone">完成</button></div>`}
 const m=modal(`<div class="qhead"><span class="tag">${u?u.no:''}</span>${back?'<span class="tag re">再挑戰</span>':''}<span class="qlab">${ctx.label||''}</span></div>${ctx.head||''}<div class="qbody ${q.svg?'has':''}">${q.svg?`<div class="qfig">${q.svg}</div>`:''}<div class="qmain"><div class="q">${q.q}</div>${body}</div></div><div class="fb" hidden></div><div class="acts qacts">${q.t==='mc'?`<button class="btn alt hint" ${S.items.feather?'':'disabled'}>🪶 提示（剩 ${S.items.feather}）</button>`:''}</div>`,'qbox');
 const fb=m.querySelector('.fb');
 const fin=(ok,btn)=>{
  if(ended)return;
  if(!ok&&free){free=0;snd('no');fb.hidden=false;fb.className='fb sh';fb.innerHTML='🪶 智慧之力：再想一次，還有一次機會！';return}
  if(!ok&&S.items.shield>0&&!tries){tries=1;S.items.shield--;snd('no');btn&&(btn.disabled=true,btn.classList.add('bad'));fb.hidden=false;fb.className='fb sh';fb.innerHTML='🛡️ 護盾符幫你擋下來了！再想一次。';return}
  ended=true;S.n++;const st=S.stat[ctx.unit]=S.stat[ctx.unit]||[0,0];st[0]++;if(ok)st[1]++;S.combo=ok?S.combo+1:0;if(ok){track('ok');track(ctx.unit[0]==='c'?'cn':'ma');track('combo',S.combo,1);if(back)track('fix')}
  if(ok){if(back){const w=S.wrong[q.id];w.r=(w.r||0)+1;w.t=S.n;if(w.r>=2)delete S.wrong[q.id]}}else{const w=S.wrong[q.id]=S.wrong[q.id]||{n:0,r:0,t:0};w.n++;w.r=0;w.t=S.n}
  snd(ok?'ok':'no');m.querySelectorAll('.opt,.ans input,.ans .btn,.gc,.gdone,.hint').forEach(b=>b.disabled=true);
  if(q.t==='mc')m.querySelectorAll('.opt').forEach(b=>opts[b.dataset.i].ok&&b.classList.add('good'));
  if(q.t==='tf')m.querySelectorAll('.opt').forEach(b=>(+b.dataset.i===1)===q.a&&b.classList.add('good'));
  if(btn&&!ok)btn.classList.add('bad');
  if(q.t==='grid'&&!ok)m.querySelectorAll('.gc.mine').forEach(b=>{const a=q.a.includes(b.dataset.c),o=b.classList.contains('on');b.classList.toggle('miss',a&&!o);b.classList.toggle('extra',o&&!a)});
  const an=q.t==='num'?`正確答案是 ${q.a} ${q.u||''}。`:q.t==='frac'?`正確答案是 ${F(q.a)}。`:q.t==='grid'?'黃色是漏掉的，紅色是多塗的。':'';
  fb.hidden=false;fb.className='fb '+(ok?'yes':'no');fb.innerHTML=`<b>${ok?P(['答對了！','太棒了！','完全正確！','好厲害！']):'差一點點'}</b><span>${ok?'':an}${q.e}</span>`;
  const g=el(`<button class="btn go">繼續</button>`),a=m.querySelector('.qacts');a.innerHTML='';a.append(g);
  if(!ok){g.disabled=true;setTimeout(()=>{g.disabled=false;g.focus({preventScroll:true})},TEST.fast?0:2500)}else g.focus({preventScroll:true});
  g.scrollIntoView({block:'nearest'});g.onclick=()=>{m.remove();done(ok)};
 };
 if(q.t==='mc')m.querySelectorAll('.opt').forEach(b=>b.onclick=()=>fin(opts[b.dataset.i].ok,b));
 if(q.t==='tf')m.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{if(S.items.shield>0&&(+b.dataset.i===1)!==q.a)tries=1;fin((+b.dataset.i===1)===q.a,b)});
 const form=m.querySelector('form.ans');if(form){form.querySelector('input').focus({preventScroll:true});
  const v=i=>{const t=$('#'+i).value.trim().replace(/[０-９]/g,c=>String.fromCharCode(c.charCodeAt(0)-65248));return t===''?null:/^\d+$/.test(t)?+t:NaN};
  form.onsubmit=e=>{e.preventDefault();if(ended)return;
   if(q.t==='num'){const x=v('n0');if(x==null||isNaN(x))return toast('請填入數字');fin(x===q.a)}
   else{const w=v('f0'),a=v('f1'),b=v('f2');if([w,a,b].some(x=>Number.isNaN(x))||(w==null&&a==null)||((a==null)!==(b==null))||b===0)return toast('分數還沒填完整喔');const d=b||1,n=(w||0)*d+(a||0);fin(n*q.a.d===q.a.n*d)}}}
 if(q.t==='grid'){m.querySelectorAll('.gc.mine').forEach(b=>b.onclick=()=>b.classList.toggle('on'));m.querySelector('.gdone').onclick=()=>fin([...m.querySelectorAll('.gc.mine.on')].map(b=>b.dataset.c).sort().join(' ')===q.a.join(' '))}
 if(ctx.free&&q.t==='mc'){const b=P([...m.querySelectorAll('.opt')].filter(b=>!opts[b.dataset.i].ok));b.disabled=true;b.classList.add('gone')}
 const h=m.querySelector('.hint');if(h)h.onclick=()=>{if(S.items.feather<1)return;S.items.feather--;SH([...m.querySelectorAll('.opt')].filter(b=>!opts[b.dataset.i].ok&&!b.disabled)).slice(0,2).forEach(b=>{b.disabled=true;b.classList.add('gone')});h.disabled=true;h.textContent=`🪶 已使用（剩 ${S.items.feather}）`};
 m.onkeydown=e=>{if(!ended&&/^[1-4]$/.test(e.key)&&q.t==='mc'){const b=m.querySelectorAll('.opt')[e.key-1];b&&!b.disabled&&b.click()}};
})}
async function reward(ok,opt={}){
 if(!ok)return;let xp=10*(opt.xp||1),c=5+(opt.coin||0);if(S.double>0){S.double--;xp*=2}
 if(lead()==='luck')c+=2;c*=opt.mul||1;coin(Math.round(c));
 if(lead()==='wise'){S.wise=(S.wise||0)+1;if(S.wise>=4){S.wise=0;S.items.feather++;toast('🪶 隊長的智慧：得到 1 根提示羽毛')}}
 for(const id of S.team)await giveXp(id,xp);
}
/* ── 首頁 ── */
const bar=()=>`<div class="stats"><span title="金幣">🪙 <b>${S.coins}</b></span>${Object.keys(ITEMS).map(k=>`<span title="${ITEMS[k].n}：${ITEMS[k].d}">${ITEMS[k].i} <b>${S.items[k]}</b></span>`).join('')}</div>`;
const nav=back=>`<header class="top">${back?'<button class="ib" id="bk">← 地圖</button>':'<div class="logo">骰子大陸</div>'}${bar()}<div class="tools"><button class="ib tk" id="task">${taskLabel()}</button><button class="ib" id="dex">圖鑑</button><button class="ib" id="shop">商店</button><button class="ib" id="mute" aria-label="聲音">${mute?'🔇':'🔊'}</button>${back?'':'<button class="ib" id="out">登出</button>'}</div><span id="sync"></span></header>`;
function wire(redraw){
 const g=i=>document.getElementById(i);g('bk')&&(g('bk').onclick=()=>{if(!busy)home()});g('task').onclick=()=>{if(!busy)tasks()};g('dex').onclick=()=>{if(!busy)dex(redraw)};g('shop').onclick=()=>{if(!busy)shop(redraw)};
 g('mute').onclick=()=>{mute=!mute;LS.set('dice-mute',mute);g('mute').textContent=mute?'🔇':'🔊'};g('out')&&(g('out').onclick=()=>{sessionStorage.removeItem('dice-login');location.reload()});
}
function teamBar(){return`<div class="team">${[0,1,2].map(i=>{const id=S.team[i];if(!id)return`<button class="tm empty" data-t><span>空位</span></button>`;const m=S.mons[id],st=stage(m);return`<button class="tm" data-t>${plate(id,st,m.sh)}<span class="ti">${i?'':'<em>隊長</em>'}<b>${SP[id].names[st-1]}</b><small>Lv.${m.lv}</small><span class="xb"><i style="width:${m.lv>=30?100:m.xp/need(m.lv)*100}%"></i></span></span></button>`}).join('')}</div>`}
function home(){
 cur=null;document.body.className='home';const app=$('#app');
 const node=m=>{const o=unlocked(m.id),s=S.maps[m.id],w=cleared(m.id),n=s?Math.min(s.ok.length,10):0;return`<button class="node ${o?'':'lock'} ${w?'win':''}" data-m="${m.id}" ${o?'':'disabled'} style="--a:${m.pal[0]};--b:${m.pal[1]};--c:${m.pal[4]}"><span class="nart">${o?plate(m.sp[2],w?3:1):'<span class="lk">🔒</span>'}</span><span class="ntx"><small>${m.no}</small><b>${m.name}</b><span class="pg">${w?'已過關 ✓':o?`答對 ${n}／10 題`:'先完成上一張地圖'}</span></span></button>`};
 const tw=s=>{const o=towerOpen(s),t=S.tower[s]||{};return`<button class="node tower ${o?'':'lock'}" data-w="${s}" ${o?'':'disabled'}><span class="nart">${o?plate('king',3):'<span class="lk">🔒</span>'}</span><span class="ntx"><small>${SUB[s].n}總複習</small><b>${SUB[s].tower}</b><span class="pg">${o?`最高第 ${t.best||0} 層．完成 ${t.runs||0} 次`:'完成所有地圖後開啟'}</span></span></button>`};
 app.innerHTML=nav(false)+`<main class="world">${['cn','ma'].map(s=>`<section class="row ${s}"><h2>${SUB[s].n}大陸 <small>${mapsOf(s).filter(m=>cleared(m.id)).length}／${mapsOf(s).length}</small></h2><div class="path">${mapsOf(s).map(node).join('')}${tw(s)}</div></section>`).join('')}${teamBar()}</main>`;
 wire(home);app.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>board(b.dataset.m));app.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>tower(b.dataset.w));app.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>dex(home));
}
/* ── 圖鑑與隊伍 ── */
function dex(back){
 const all=[...MAPS.flatMap(m=>m.sp),'king'];let sel=S.team[0]||all[0];const m=modal('','dexbox');const box=m.querySelector('.box');
 const draw=()=>{const s=SP[sel],o=S.mons[sel],map=MAPS.find(x=>x.sp.includes(sel)),t=S.team.indexOf(sel);
  box.innerHTML=`<div class="dhead"><h2>生物圖鑑 <small>${all.filter(i=>S.mons[i]).length}／${all.length}</small></h2><button class="ib x">關閉</button></div><div class="dex"><div class="dl">${all.map(i=>`<button class="dc ${S.mons[i]?'':'no'} ${i===sel?'sel':''}" data-i="${i}">${S.mons[i]?plate(i,stage(S.mons[i]),S.mons[i].sh):plate(i,1)}${S.team.includes(i)?'<em>隊伍</em>':''}</button>`).join('')}</div><div class="dd">${o?`<div class="st3">${(s.one?[3]:[1,2,3]).map(k=>`<div class="${stage(o)>=k||s.one?'':'dark'}">${plate(sel,k,o.sh)}<small>${stage(o)>=k||s.one?s.names[k-1]:['','','Lv.5 進化','Lv.10 進化'][k]}</small></div>`).join('')}</div><h3>${o.sh?'✦ ':''}${s.names[stage(o)-1]}　Lv.${o.lv}</h3><p>經驗 ${o.lv>=30?'已滿':`${o.xp}／${need(o.lv)}`}　遇見 ${o.n} 次</p><p>${SKILL[s.skill].i} <b>${SKILL[s.skill].n}</b>：${SKILL[s.skill].d}</p><p>⚔️ 王戰招式「${MOVE[s.skill].n}」：${MOVE[s.skill].d}</p><div class="acts">${t<0?`<button class="btn" data-a="in">加入隊伍</button>`:t>0?`<button class="btn" data-a="cap">設為隊長</button><button class="btn alt" data-a="out">離開隊伍</button>`:'<span class="dim">目前是隊長</span>'}<button class="btn alt" data-a="eat" ${S.items.fruit&&o.lv<30?'':'disabled'}>🍎 餵經驗果（${S.items.fruit}）</button></div>`:`<div class="unk">${plate(sel,1)}</div><h3>還沒遇見</h3><p>${sel==='king'?`在總複習打敗塔主，收集 3 個聖獅碎片。（目前 ${S.frag}／3）`:`出沒地點：${map.no}「${map.land}」`}</p>`}</div></div>`;
  box.querySelector('.x').onclick=()=>{m.remove();save();back&&back()};box.querySelectorAll('.dc').forEach(b=>b.onclick=()=>{sel=b.dataset.i;const y=box.querySelector('.dl').scrollTop;draw();box.querySelector('.dl').scrollTop=y});
  box.querySelectorAll('[data-a]').forEach(b=>b.onclick=async()=>{const a=b.dataset.a;
   if(a==='in'){if(S.team.length<3)S.team.push(sel);else{const i=await choose('<h2>隊伍滿了，要換下誰？</h2>',S.team.map(x=>SP[x].names[stage(S.mons[x])-1]).concat('取消'));if(i<3)S.team[i]=sel}}
   if(a==='cap'){S.team=[sel,...S.team.filter(x=>x!==sel)]}if(a==='out')S.team=S.team.filter(x=>x!==sel);
   if(a==='eat'){S.items.fruit--;await giveXp(sel,40)}draw()});
 };draw();
}
function shop(back){const m=modal('','shopbox'),box=m.querySelector('.box');const draw=()=>{box.innerHTML=`<div class="dhead"><h2>旅人商店 <small>🪙 ${S.coins}</small></h2><button class="ib x">關閉</button></div><div class="goods">${Object.keys(ITEMS).map(k=>{const i=ITEMS[k];return`<div class="good"><span class="gi">${i.i}</span><b>${i.n}</b><p>${i.d}</p><small>擁有 ${S.items[k]}</small><button class="btn" data-k="${k}" ${S.coins<i.p?'disabled':''}>🪙 ${i.p}</button></div>`}).join('')}</div>`;box.querySelector('.x').onclick=()=>{m.remove();save();back&&back()};box.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const i=ITEMS[b.dataset.k];if(S.coins<i.p)return;S.coins-=i.p;S.items[b.dataset.k]++;snd('card');draw()})};draw()}
/* ── 王戰選招 ── */
const HP=(n,m)=>'❤️'.repeat(Math.max(0,n))+'🤍'.repeat(Math.max(0,m-n));
const duelHead=(b,foe,sh)=>`<div class="duel"><div class="me">${S.team.map(x=>`<span class="${x===b.who?'act':''}">${plate(x,stage(S.mons[x]),S.mons[x].sh)}</span>`).join('')}<span class="hts">${HP(b.ht,b.max)}</span></div><div class="vs">VS</div><div class="foe">${plate(foe,3,sh)}<span class="hp"><i style="width:${b.hp}%"></i></span></div></div>`;
/* 選出招的生物；b＝{hp,ht,max,who}。每擊最多 20，所以至少要答對 5 題 */
function pickMove(b,foe,sh){return new Promise(r=>{
 const last=b.who;b.who=null;const m=modal(`${duelHead(b,foe,sh)}<h2>這一回合由誰出招？</h2><div class="moves">${S.team.map(x=>{const k=SP[x].skill,v=MOVE[k],o=S.mons[x],tired=x===last,solo=S.team.length<2;return`<button data-x="${x}" ${tired&&!solo?'disabled':''}>${plate(x,stage(o),o.sh)}<b>${SP[x].names[stage(o)-1]}</b><span class="mv">${tired&&solo?'普通攻擊':v.n}</span><small>${tired?(solo?'剛出過招，這次只能普通攻擊':'休息一回合'):v.d}</small></button>`}).join('')}</div>`,'mvbox');
 m.querySelectorAll('[data-x]').forEach(e=>e.onclick=()=>{const x=e.dataset.x;m.remove();b.who=x;const v=x===last?{dmg:15,lose:1}:MOVE[SP[x].skill];r({...v,k:x===last?'':SP[x].skill,dmg:Math.min(20,v.dmg+Math.floor(S.mons[x].lv/6))})})})}
/* ── 棋盤 ── */
const POS=(()=>{const a=[];for(let x=1;x<=9;x++)a.push([x,1]);for(let y=2;y<=5;y++)a.push([9,y]);for(let x=8;x>=1;x--)a.push([x,5]);for(let y=4;y>=2;y--)a.push([1,y]);return a})();
const DOT={1:[5],2:[1,9],3:[1,5,9],4:[1,3,7,9],5:[1,3,5,7,9],6:[1,3,4,6,7,9]};
const face=n=>`<span class="face f${n}">${[1,2,3,4,5,6,7,8,9].map(i=>`<i class="${DOT[n].includes(i)?'d':''}"></i>`).join('')}</span>`;
const ROT={1:'0deg,0deg',2:'0deg,-90deg',3:'-90deg,0deg',4:'90deg,0deg',5:'0deg,90deg',6:'0deg,180deg'};
function board(id){
 const M=MAPS.find(m=>m.id===id),s=mp(id),G=GIM[id];cur=id;s.turn=s.turn||0;if(!s.lay)s.lay=TILES.map((_,i)=>i);if(G.init)G.init(s);
 const TT=i=>TILES[s.lay[i]],WL=i=>WILD[s.lay[i]];document.body.className='onboard';const app=$('#app');
 app.innerHTML=nav(true)+`<main class="stage" style="--a:${M.pal[0]};--b:${M.pal[1]};--d:${M.pal[3]};--c:${M.pal[4]}"><div class="brd">${TILES.map((_,i)=>`<div class="tile" style="grid-column:${POS[i][0]};grid-row:${POS[i][1]}" data-i="${i}"></div>`).join('')}<div class="mid">${scene(M)}<div class="mtop"><small>${M.no}．${M.land}</small><b>${M.name}</b><button class="gm">${G.i} ${G.n}：${G.s}</button></div><div class="mboss"></div><div class="ctl"></div></div><div class="pawn">${S.team[0]?plate(S.team[0],stage(S.mons[S.team[0]])):'🙂'}</div></div>${teamBar()}</main>`;
 wire(()=>board(id));app.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{if(!busy)dex(()=>board(id))});
 const pawn=app.querySelector('.pawn'),put=()=>{const[x,y]=POS[s.pos];pawn.style.gridColumn=x;pawn.style.gridRow=y;app.querySelectorAll('.tile').forEach(t=>t.classList.toggle('here',+t.dataset.i===s.pos))};
 const dark=i=>G.dark&&!s.lit.includes(i);
 const tname=i=>dark(i)?'？？？':TT(i)==='wild'?['野生','少見','稀有'][WL(i)]+'生物':TI[TT(i)][1];
 const paint=()=>app.querySelectorAll('.tile').forEach(t=>{const i=+t.dataset.i,k=TT(i),w=k==='wild'?M.sp[WL(i)]:0,d=dark(i);t.className=`tile t-${d?'dark':k}${i===s.pos?' here':''}`;t.onclick=null;t.innerHTML=d?'<span class="te">？</span>':`${w?plate(w,1,0,WL(i)===2?'rare':''):`<span class="te">${TI[k][0]}</span>`}<small>${w?['野生','少見','稀有'][WL(i)]:TI[k][1]}</small>${G.mark?`<em class="mk">${G.mark(s,i)||''}</em>`:''}`});
 const light=()=>{if(G.dark)for(let d=0;d<4;d++){const i=(s.pos+d)%24;if(!s.lit.includes(i))s.lit.push(i)}};
 light();paint();put();app.querySelector('.gm').onclick=()=>{if(!busy)say(`<h2>${G.i} ${G.n}</h2><p class="big">${G.d}</p>`,'知道了')};
 if(!s.told){s.told=1;setTimeout(()=>cur===id&&!busy&&say(`<h2>${G.i} 地圖機關：${G.n}</h2><p class="big">${G.d}</p>`,'出發！'),250)}
 const ready=()=>s.ok.length>=10&&s.retry<=0,bossId=M.sp[2];
 const ctl=(val)=>{const c=app.querySelector('.ctl'),n=Math.min(s.ok.length,10);
  app.querySelector('.mboss').innerHTML=`<div class="bossart ${ready()||s.win?'':'far'}">${plate(bossId,3)}</div>`;
  c.innerHTML=`<div class="prog"><span>${s.win?'已過關，可以繼續收集生物':ready()?'守門王現身了！':s.retry>0?`再答對 ${s.retry} 題，就能重新挑戰守門王`:`答對不同的題目 ${n}／10，守門王就會出現`}</span><div class="pbar">${Array.from({length:10},(_,i)=>`<i class="${i<n?'on':''}"></i>`).join('')}</div></div>${(s.dice||[1,6]).map(v=>`<div class="dice"><div class="cube" style="transform:rotateX(${ROT[v].split(',')[0]}) rotateY(${ROT[v].split(',')[1]})">${[1,2,3,4,5,6].map(face).join('')}</div></div>`).join('')}<div class="pick"></div><button class="btn roll">擲兩顆骰子</button>${S.items.dice?`<button class="btn alt rc">🎯 遙控骰（${S.items.dice}）</button>`:''}${ready()?`<button class="btn boss">${s.win?'再戰守門王':'挑戰守門王'}</button>`:''}`;
  c.querySelector('.roll').onclick=()=>turn();const r=c.querySelector('.rc');if(r)r.onclick=async()=>{if(busy)return;const i=await choose('<h2>想走幾步？</h2>',['1','2','3','4','5','6','取消'],'pickdie');if(i<6){S.items.dice--;turn(i+1)}};
  const b=c.querySelector('.boss');if(b)b.onclick=()=>{if(!busy)bossFight()};
 };ctl();
 const refresh=()=>{if(cur!==id)return;const x=app.querySelector('.stats');x.outerHTML=bar();app.querySelector('.team').outerHTML=teamBar();app.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{if(!busy)dex(()=>board(id))});pawn.innerHTML=S.team[0]?plate(S.team[0],stage(S.mons[S.team[0]])):'🙂';light();paint();put();ctl()};
 const lock=v=>{busy=v;app.querySelectorAll('.ctl button').forEach(b=>b.disabled=v)};
 async function walk(n){const d=n<0?-1:1;for(let i=0;i<Math.abs(n);i++){s.pos=(s.pos+d+24)%24;put();snd('step');await wait(210);if(d>0&&s.pos===0){s.laps++;coin(20);track('lap');toast('🏁 繞完一圈，得到 20 金幣');if(G.lap){G.lap(s);paint();put();await wait(500)}}if(G.pass&&d>0){const t=G.pass(s,s.pos);if(t){toast(t);paint();put()}}}light();paint();put()}
 async function Q(label,head){const q=pick(id),ok=await ask(q,{unit:id,label,head});if(ok){if(!s.ok.includes(q.id))s.ok.push(q.id);if(s.retry>0)s.retry--;if(G.right){const t=G.right(s);if(t)toast(t)}}await reward(ok);return ok}
 async function wild(sp){const rare=M.sp.indexOf(sp)===2;const ok=await Q(`野生的${SP[sp].names[0]}出現了，答對就能捕捉！`,`<div class="meet">${plate(sp,1,0,rare?'rare':'')}</div>`);if(ok)await gain(sp,Math.random()<.04);else await say(`<h2>${SP[sp].names[0]}溜走了</h2><p>把解說記起來，這一題之後還會再出現喔。</p>`)}
 async function land(depth=0){
  let i=s.pos;await wait(180);if(depth<3&&G.land){const g=await G.land(s,{walk,toast,choose,put,paint,wait});if(g)toast(g)}i=s.pos;light();paint();put();const t=TT(i);
  if(t==='wild'){let sp=M.sp[Math.min(2,WL(i)+(G.night&&s.turn%2?1:0))];if(S.rare){S.rare=0;sp=M.sp[2]}else if(Math.random()<.12)sp=P(M.sp);await wild(sp)}
  else if(t==='know'){const ok=await Q('知識格：答對多得 5 金幣');if(ok)coin(5)}
  else if(t==='chest'){const ok=await Q('寶箱格：答對才能打開寶箱');if(ok){const k=P(Object.keys(ITEMS));S.items[k]++;coin(20);snd('get');await say(`<h2>寶箱打開了！</h2><p class="huge">${ITEMS[k].i}</p><p class="big">得到 1 個<b>${ITEMS[k].n}</b>和 20 金幣</p>`)}}
  else if(t==='camp')await camp();
  else if(t==='chance'||t==='fate')await card(t,depth);
 }
 async function camp(){const k=await choose(`<h2>⛺ 營地</h2><p>休息一下，選一件事做。</p>`,['隊伍休息：每隻得 12 經驗','整理背包：得到 1 根提示羽毛','逛逛商店']);if(k===0)for(const x of[...S.team])await giveXp(x,12);if(k===1)S.items.feather++;if(k===2)await new Promise(r=>shop(r))}
 async function card(t,depth){
  const c=P(t==='chance'?CHANCE:FATE);snd('card');
  await say(`<div class="card ${t}"><div class="ci"><div class="cb">${TI[t][0]}<b>${TI[t][1]}</b></div><div class="cf"><b>${c.t}</b><p>${c.d}</p></div></div></div>`,'好','cardbox');
  if(c.k==='coin')coin(c.v);if(c.k==='item')S.items[c.v]++;if(c.k==='xp')for(const x of[...S.team])await giveXp(x,c.v);if(c.k==='double')S.double=c.v;if(c.k==='rare')S.rare=1;
  if(c.k==='meet')await wild(M.sp[2]);if(c.k==='quiz'){if(await Q('命運考驗'))coin(c.v)}
  if(c.k==='again'){refresh();lock(true);await wait(300);await go(0,depth+1)}
  if(c.k==='move'){await walk(c.v);if(depth<2)await land(depth+1)}
  if(c.k==='warp'){s.pos=(s.pos+R(5,19))%24;put();if(depth<2)await land(depth+1)}
  if(c.k==='home'){s.pos=0;put();coin(c.v)}
 }
 const spin=v=>app.querySelectorAll('.cube').forEach((c,k)=>{const[a,b]=ROT[v[k]].split(',').map(parseFloat);c.style.transform=`rotateX(${a+720}deg) rotateY(${b+720}deg)`});
 /* 擲兩顆，選一顆走 */
 async function throw2(){
  const v=[R(1,6),R(1,6)];s.dice=v;snd('roll');spin(v);await wait(850);
  let o=[...new Set(v)];if(G.back)o=o.flatMap(n=>[n,-n]);if(o.length<2)return o[0];
  return new Promise(r=>{const c=app.querySelector('.ctl'),done=n=>{c.classList.remove('picking');app.querySelectorAll('.tile').forEach(t=>{t.classList.remove('cand');t.onclick=null});r(n)};c.classList.add('picking');
   c.querySelector('.pick').innerHTML=o.map(n=>`<button class="btn" data-n="${n}"><b>${n<0?'後退':'前進'} ${Math.abs(n)}</b><small>${tname((s.pos+n+24)%24)}</small></button>`).join('');
   c.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>done(+b.dataset.n));
   for(const n of o){const t=app.querySelector(`.tile[data-i="${(s.pos+n+24)%24}"]`);t.classList.add('cand');t.onclick=()=>done(n)}});
 }
 async function go(n,depth=0){if(!n)n=await throw2();await walk(n);await land(depth);if(G.after){const t=await G.after(s,{walk,put,paint});if(t){toast(t);paint();put()}}}
 async function turn(n){if(busy)return;const was=ready();lock(true);try{s.turn++;if(G.night)app.querySelector('.stage').classList.toggle('night',s.turn%2===1);await go(n);if(!was&&ready()&&!s.win){snd('evo');await say(`<h2>守門王現身了！</h2>${plate(bossId,3,0,'xl')}<p class="big">「${SP[bossId].names[2]}」擋住了去路。</p><p>打敗牠，就能前往下一張地圖。</p>`,'準備好了')}}finally{busy=false;save();refresh()}}
 async function bossFight(){
  lock(true);const h=3+(lead()==='guard'?1:0),b={hp:100-(lead()==='power'?10:0),ht:h,max:h,who:null};
  try{while(b.hp>0&&b.ht>0){const mv=await pickMove(b,bossId),ok=await ask(pick(id),{unit:id,free:mv.k==='wise',label:`守門王戰：${SP[b.who].names[stage(S.mons[b.who])-1]}使出「${MOVE[mv.k]?MOVE[mv.k].n:'普通攻擊'}」`,head:duelHead(b,bossId)});await reward(ok,{coin:mv.k==='luck'?8:0});
    if(ok){b.hp=Math.max(0,b.hp-mv.dmg);snd('hit')}else b.ht-=mv.lose}
   const hp=b.hp;
   if(hp<=0){const first=!s.win;s.win++;track('boss');coin(first?100:30);snd('evo');await say(`<div class="won"><h2>${first?'地圖過關！':'又贏了！'}</h2>${plate(bossId,3,0,'xl')}<p class="big">守門王認可了你的實力，獲得 ${first?100:30} 金幣</p></div>`,first?'帶牠的孩子回家':'繼續','winbox');if(first)await gain(bossId,0);save();busy=false;if(first){home();const l=mapsOf(M.sub),nx=l[l.indexOf(M)+1];toast(nx?`🗺️ 新地圖「${nx.land}」開放了！`:towerOpen(M.sub)?`🏯 總複習「${SUB[M.sub].tower}」開放了！`:'')}return}
   s.retry=2;await say(`<h2>差一點就贏了</h2><p class="big">守門王還剩 ${hp} 點體力。</p><p>回到地圖再答對 2 題，就能重新挑戰。</p>`,'再接再厲');
  }finally{if(busy){busy=false;save();refresh()}}
 }
}
/* ── 總複習：每次都不一樣的塔 ── */
const DOORS={den:{i:'🐾',n:'獸窩',d:'答 2 題，全對就捕捉一隻生物'},chest:{i:'🎁',n:'寶箱室',d:'答 1 題，拿道具和金幣'},spring:{i:'⛲',n:'治癒之泉',d:'不用答題，恢復 1 顆愛心'},dice:{i:'🎲',n:'骰子賭桌',d:'先擲骰再答題，點數×8 金幣'},elite:{i:'👑',n:'菁英試煉',d:'答 3 題，獲得一個祝福'},shadow:{i:'👤',n:'影子房間',d:'答對後猜影子，猜中就捕捉'},rush:{i:'⏱️',n:'快問快答',d:'60 秒內答越多題，經驗越多'}};
async function tower(sub){
 const T=S.tower[sub]=S.tower[sub]||{best:0,runs:0},units=mapsOf(sub).map(m=>m.id);cur='tower';document.body.className='intower';
 let r=T.run;
 if(!r){const rl=SH(RULES).slice(0,2);await say(`<h2>${SUB[sub].tower}</h2><p>第 ${T.runs+1} 次挑戰，今天的塔規是：</p><div class="rules">${rl.map(x=>`<div><b>${x.n}</b><span>${x.d}</span></div>`).join('')}</div><p class="dim">每次的塔規、房間和題目都不一樣。爬 6 層，打敗塔主！</p>`,'出發');
  const k=rl.map(x=>x.k),h=3+(k.includes('heart')?1:0)+(lead()==='guard'?1:0);if(k.includes('feather'))S.items.feather+=2;r=T.run={f:1,ht:h,max:h,rules:k,bless:[],ok:0,all:0,combo:0,doors:null,spring:0};save()}
 const app=$('#app'),has=k=>r.rules.includes(k)||r.bless.includes(k);
 const nextQ=(f)=>{const ws=units.map(u=>{const[a,c]=S.stat[u]||[0,0];return 1+(a?(1-c/a)*3:1)});let t=Math.random()*ws.reduce((a,b)=>a+b),u=units[0];for(let i=0;i<units.length;i++){t-=ws[i];if(t<=0){u=units[i];break}}
  if(!f&&Math.random()<.3){const wr=units.filter(x=>SUB[sub].q[x].some(q=>S.wrong[q.id]&&S.n-S.wrong[q.id].t>=8));if(wr.length){u=P(wr);const l=SUB[sub].q[u].filter(q=>S.wrong[q.id]&&S.n-S.wrong[q.id].t>=8);return[pick(u,l),u]}}
  let pool=SUB[sub].q[u];if(f){pool=pool.filter(f);if(!pool.length){u=P(units.filter(x=>SUB[sub].q[x].some(f)));pool=SUB[sub].q[u].filter(f)}}
  return[pick(u,pool),u]};
 const hd=()=>`<div class="thp">${'❤️'.repeat(Math.max(0,r.ht))}${'🤍'.repeat(Math.max(0,r.max-r.ht))}　連對 ${r.combo}</div>`;
 async function TQ(label,head,safe,f,mv){const[q,u]=nextQ(f),old=!!S.wrong[q.id];const ok=await ask(q,{unit:u,label,head:head||hd(),free:mv&&mv.k==='wise'});r.all++;if(ok){r.ok++;r.combo++}else{r.combo=0;if(!safe)r.ht-=mv?mv.lose:1}
  await reward(ok,{xp:(has('xp15')?1.5:1)*(has('study')?1.3:1),coin:(mv&&mv.k==='luck'?8:0)+(has('greed')?5:0)+(has('combo')?Math.min(r.combo,8):0)+(ok&&old&&has('redeem')?15:0),mul:has('coin2')?2:1});return ok}
 const found=()=>{const l=mapsOf(sub).flatMap(m=>m.sp);const un=l.filter(x=>!S.mons[x]);return un.length&&Math.random()<.5?P(un):P(l)};
 const shinyRoll=()=>{if(r.lure){r.lure=0;return true}return Math.random()<(has('shiny')?.3:.12)};
 const bless=async()=>{const b=SH(BLESS).slice(0,3),i=await choose('<h2>選一個祝福</h2>',b.map(x=>`${x.i} ${x.n}：${x.d}`),'blessbox');const k=b[i].k;if(k==='heal')r.ht=Math.min(r.max,r.ht+1);else if(k==='gift'){S.items.shield++;S.items.dice++}else if(k==='lure')r.lure=1;else r.bless.push(k)};
 const ROOM={
  async den(){const sp=found(),sh=shinyRoll();const h=`${hd()}<div class="meet">${plate(sp,1,sh)}</div>`;const a=await TQ('獸窩 1／2',h);if(r.ht<1)return;const b=await TQ('獸窩 2／2',h);if(a&&b)await gain(sp,sh);else if(r.ht>0)await say('<h2>生物躲起來了</h2><p>兩題都要答對才能捕捉。</p>')},
  async chest(){if(await TQ('寶箱室')){const k=P(Object.keys(ITEMS));S.items[k]++;coin(25);snd('get');await say(`<h2>寶箱打開了！</h2><p class="huge">${ITEMS[k].i}</p><p class="big">${ITEMS[k].n} ×1，金幣 ×25</p>`)}},
  async spring(){r.ht=Math.min(r.max,r.ht+1);r.spring=r.f;snd('get');await say('<h2>⛲ 治癒之泉</h2><p class="big">清涼的泉水讓你恢復 1 顆愛心。</p>')},
  async dice(){const n=R(1,6);snd('roll');await say(`<h2>擲出了 ${n} 點！</h2><div class="bigdie">${face(n)}</div><p class="big">答對就能得到 ${n*8} 金幣</p>`);if(await TQ(`骰子賭桌：${n*8} 金幣`))coin(n*8)},
  async elite(){let c=0;for(let i=1;i<=3&&r.ht>0;i++)if(await TQ(`菁英試煉 ${i}／3`))c++;if(r.ht>0&&c>=2)await bless();else if(r.ht>0)await say('<h2>試煉失敗</h2><p>答對 2 題以上才能得到祝福。</p>')},
  async shadow(){const sp=found(),l=SH([sp,...SH(mapsOf(sub).flatMap(m=>m.sp).filter(x=>SP[x].img!==SP[sp].img)).filter((x,i,a)=>a.findIndex(y=>SP[y].img===SP[x].img)===i).slice(0,2)]);if(!await TQ('影子房間：先答對才能看影子'))return;const i=await choose(`<h2>這是誰的影子？</h2><div class="shade">${plate(sp,2)}</div>`,l.map(x=>SP[x].names[1]));if(l[i]===sp)await gain(sp,shinyRoll());else await say(`<h2>猜錯了</h2>${plate(sp,2,0,'xl')}<p>牠是${SP[sp].names[1]}。</p>`)},
  async rush(){await say('<h2>⏱️ 快問快答</h2><p class="big">60 秒內能答對幾題？答錯不會扣愛心。</p>','開始');const end=Date.now()+(TEST.fast?50:60000);let c=0,n=0;const f=q=>sub==='cn'?q.cat==='音'||q.cat==='形':/判斷|對稱軸|字母|名稱|球|底面|倍數|錯誤|面與面|觀念|相等|分辨/.test(q.name);do{n++;if(await TQ(`快問快答．剩 ${Math.max(0,Math.ceil((end-Date.now())/1000))} 秒．答對 ${c} 題`,'<span></span>',true,f))c++}while(Date.now()<end);for(const x of[...S.team])await giveXp(x,c*5);coin(c*4);await say(`<h2>時間到！</h2><p class="big">答對 ${c} 題，得到 ${c*4} 金幣，隊伍每隻多 ${c*5} 經驗。</p>`)}};
 const kingPick=()=>{const l=mapsOf(sub).map(m=>m.sp[2]);return r.king||(r.king=T.runs%3===2?'king':P(l))};
 async function king(){const k=kingPick(),b={hp:100-(lead()==='power'?10:0),ht:r.ht,max:r.max,who:null};
  while(b.hp>0&&r.ht>0){b.ht=r.ht;const mv=await pickMove(b,k,1);if(await TQ(`塔主戰：${SP[k].names[2]}`,duelHead(b,k,1),false,null,mv)){b.hp=Math.max(0,b.hp-mv.dmg-(has('fury')?5:0));snd('hit')}}
  if(b.hp<=0)track('boss');return b.hp<=0}
 async function end(win){
  T.runs++;T.best=Math.max(T.best,win?7:r.f-1);const rate=r.all?Math.round(r.ok/r.all*100):0;T.run=null;
  if(win){S.frag++;coin(80);snd('evo')}save();
  await say(`<h2>${win?'登頂成功！':'這次先到這裡'}</h2>${win?'<p class="huge">🏆</p>':''}<p class="big">答了 ${r.all} 題，答對 ${r.ok} 題（${rate}%）</p><p>${win?`得到 80 金幣和 1 個聖獅碎片（${Math.min(S.frag,3)}／3）`:`爬到第 ${r.f} 層。換一組塔規再試試看！`}</p>`,'回地圖','winbox');
  if(S.frag>=3&&!S.mons.king){S.frag=0;S.mons.king={lv:10,xp:0,n:1,sh:1};snd('evo');await say(`<h2>傳說降臨</h2>${plate('king',3,1,'xl')}<p class="big">三個碎片合而為一，<b>萬彩聖獅</b>成為你的夥伴！</p>`,'一起冒險','winbox');save()}
  busy=false;home();
 }
 function draw(){
  if(cur!=='tower')return;const M=mapsOf(sub)[(r.f-1+T.runs)%mapsOf(sub).length];
  if(!r.doors&&r.f<7){let k=Object.keys(DOORS).filter(x=>x!=='spring'||(r.ht<r.max&&r.f-r.spring>2));if(r.f===6)k=k.filter(x=>x!=='rush');r.doors=SH(k).slice(0,has('door4')?4:3)}
  app.innerHTML=nav(true)+`<main class="tw" style="--a:${M.pal[0]};--b:${M.pal[1]};--c:${M.pal[4]};--d:${M.pal[3]}">${scene(M)}<div class="twin"><div class="tinfo"><h2>${SUB[sub].tower}</h2>${hd()}<div class="floors">${[1,2,3,4,5,6,7].map(i=>`<i class="${i<r.f?'done':i===r.f?'now':''}">${i===7?'👑':i}</i>`).join('')}</div><div class="rl">${[...RULES,...BLESS].filter(x=>has(x.k)).map(x=>`<span title="${x.d}">${x.n}</span>`).join('')}</div></div><div class="doors">${r.f<7?r.doors.map(k=>`<button class="door" data-k="${k}"><span>${DOORS[k].i}</span><b>${DOORS[k].n}</b><small>${DOORS[k].d}</small></button>`).join(''):`<button class="door kingd" data-k="king">${plate(kingPick(),3,1)}<b>塔主：${SP[kingPick()].names[2]}</b><small>打敗牠就能登頂！</small></button>`}</div></div>${teamBar()}</main>`;
  wire(draw);app.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{if(!busy)dex(draw)});
  app.querySelectorAll('.door').forEach(b=>b.onclick=async()=>{if(busy)return;busy=true;const k=b.dataset.k;snd('card');
   if(k==='king'){const w=await king();return end(w)}
   await ROOM[k]();if(r.ht<1)return end(false);r.f++;r.doors=null;if(r.f===4)await bless();busy=false;save();draw()});
 }
 draw();
}
/* ── 登入 ── */
async function enter(seat,pin,first){
 const v=await DB.login(seat,pin,first);S=fix(v||fresh());sessionStorage.setItem('dice-login',JSON.stringify([seat,pin]));
 if(!S.team.length&&!Object.keys(S.mons).length)await starter();save();home();
}
function starter(){return new Promise(r=>{const l=['wolf','whale','deer'];const m=modal(`<h2>選擇你的第一位夥伴</h2><p>牠會陪你走遍骰子大陸，答對題目就會成長、進化！</p><div class="starters">${l.map(k=>`<button data-k="${k}">${plate(k,1,0,'xl')}<b>${SP[k].names[0]}</b><small>${SKILL[SP[k].skill].i} ${SKILL[SP[k].skill].n}</small></button>`).join('')}</div>`,'stbox');m.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const k=b.dataset.k;S.mons[k]={lv:1,xp:0,n:1,sh:0};S.team=[k];snd('get');m.remove();r()})})}
function loginView(msg){
 document.body.className='login';$('#app').innerHTML=`<main class="lg"><div class="cast">${plate('fox',3)}${plate('king',3)}${plate('drag',3)}</div><form class="lbox"><h1>骰子大陸</h1><p>期末複習大冒險</p><label>座號<input id="seat" inputmode="numeric" maxlength="5" autocomplete="off" placeholder="例如 50101"></label><label>四位數密碼<input id="pin" type="password" inputmode="numeric" maxlength="4" autocomplete="off"></label><p class="err" role="alert">${msg||''}</p><div class="acts"><button class="btn">登入</button><button type="button" class="btn alt" id="first">第一次玩，設定密碼</button></div>${DB.demo?'<p class="dim">試玩模式：隨便輸入 50101～50122 和四位數密碼，按「第一次玩」。進度只存在這台電腦。</p>':''}</form></main>`;
 const go=async first=>{const s=$('#seat').value.trim(),p=$('#pin').value.trim(),e=$('.err');if(!/^501(0[1-9]|1\d|2[0-2])$/.test(s))return e.textContent='請輸入五位數座號，例如 50101。';if(!/^\d{4}$/.test(p))return e.textContent='密碼是四個數字。';
  if(first&&await choose(`<h2>確認密碼</h2><p class="big">座號 ${s}，密碼 <b>${p}</b></p><p>請記住密碼，換電腦玩的時候要用。</p>`,['沒問題','重新設定']))return;
  document.querySelectorAll('.lbox .btn').forEach(b=>b.disabled=true);e.textContent='連線中…';try{await enter(s,p,first)}catch(x){e.textContent=x.message;document.querySelectorAll('.lbox .btn').forEach(b=>b.disabled=false)}};
 $('.lbox').onsubmit=e=>{e.preventDefault();go(false)};$('#first').onclick=()=>go(true);
}
(async()=>{
 DB.onstale=()=>{modal('<h2>這個帳號在別的地方登入了</h2><p>為了不讓進度被舊畫面蓋掉，這一頁已經停止存檔。</p><p>如果不是你本人，請告訴老師。</p><div class="acts"><button class="btn" onclick="location.reload()">重新載入最新進度</button></div>')};
 DB.onstate=s=>{const e=$('#sync');if(e)e.textContent=s==='bad'?'⚠️ 存檔中斷，重試中':''};
 try{await DB.init('review')}catch(e){return loginView(e.message)}
 const l=JSON.parse(sessionStorage.getItem('dice-login')||'null');if(l)try{return await enter(l[0],l[1],false)}catch{}
 loginView();
})();
