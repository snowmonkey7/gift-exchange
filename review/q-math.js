'use strict';
/* 數學題庫（第六～十單元）：每一種題型都會自動換數字，重玩不會一樣。
   gen() 回傳 {q, svg, t, …}；t：mc 選擇、tf 是非、num 填整數、frac 填分數、grid 塗格子 */
const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),P=a=>a[Math.floor(Math.random()*a.length)];
const gcd=(a,b)=>b?gcd(b,a%b):a,lcm=(a,b)=>a*b/gcd(a,b);
const SH=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=R(0,i);[a[i],a[j]]=[a[j],a[i]]}return a};
/* 分數：{n,d} 假分數；F() 顯示帶分數 */
const fr=(n,d)=>{const g=gcd(Math.abs(n),d)||1;return{n:n/g,d:d/g}};
const add=(a,b)=>fr(a.n*b.d+b.n*a.d,a.d*b.d),subf=(a,b)=>fr(a.n*b.d-b.n*a.d,a.d*b.d);
const raw=(w,n,d)=>`<span class="fr">${w?`<i>${w}</i>`:''}<span class="fd"><b>${n}</b><b>${d}</b></span></span>`;
const F=f=>{const w=Math.floor(f.n/f.d),r=f.n%f.d;return r?raw(w,r,f.d):`<span class="fr"><i>${w}</i></span>`};
/* 分母不超過 25、公分母在較大分母的 4 倍以內、整數部分不超過 9 */
const PAIRS=[];for(let a=2;a<=25;a++)for(let b=2;b<=25;b++)if(a!==b&&lcm(a,b)<=4*Math.max(a,b)&&lcm(a,b)<=75&&a%b&&b%a||a!==b&&(a%b===0||b%a===0)&&Math.max(a,b)<=24&&Math.min(a,b)>2)PAIRS.push([a,b]);
const prop=d=>{let n;do n=R(1,d-1);while(gcd(n,d)>1);return n};
const mix=(w,d)=>{const n=prop(d);return{w,n0:n,d0:d,n:w*d+n,d,h:raw(w,n,d)}};
const two=(w1,w2)=>{const[a,b]=P(PAIRS);return[mix(w1,a),mix(w2,b)]};
const bigger=(x,y)=>x.n*y.d>=y.n*x.d?[x,y]:[y,x];
const same=(x,y)=>x.n*y.d===y.n*x.d;
const fmc=(ans,wr)=>{const o=[F(ans)],s=new Set(o);for(const w of wr.concat([add(ans,{n:1,d:ans.d}),add(ans,{n:1,d:2}),add(ans,{n:1,d:3}),add(ans,{n:1,d:5})])){if(o.length>3)break;if(w.n>0){const h=F(fr(w.n,w.d));if(!s.has(h)){s.add(h);o.push(h)}}}return o};
const nmc=(a,wr)=>{const o=[a];for(const w of wr.concat([a+10,a+1,a+2,a*2,a+5]))if(o.length<4&&w>0&&Number.isInteger(w)&&!o.includes(w))o.push(w);return o.map(String)};
const comm=(x,y)=>{const m=lcm(x.d0,y.d0);return`通分成分母 ${m}：${raw(x.w,x.n0*m/x.d0,m)} 和 ${raw(y.w,y.n0*m/y.d0,m)}`};
const N=['小安','小晴','阿哲','佳佳','小宇','婷婷','阿凱','小真'];
/* ── SVG ── */
const sv=(w,h,b)=>`<svg viewBox="0 0 ${w} ${h}" class="fig">${b}</svg>`;
const pg=(p,c='#bfe3ff',x='')=>`<polygon points="${p.map(q=>q.join()).join(' ')}" fill="${c}" stroke="#27496d" stroke-width="2.5" stroke-linejoin="round" ${x}/>`;
const ln=(x1,y1,x2,y2,d='',c='#27496d')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="2.2" ${d?`stroke-dasharray="${d}"`:''}/>`;
const tx=(x,y,s,c='#16324f',z=17)=>`<text x="${x}" y="${y}" font-size="${z}" font-weight="700" fill="${c}" text-anchor="middle" dominant-baseline="middle">${s}</text>`;
const reg=(n,cx,cy,r,rot=-90)=>Array.from({length:n},(_,i)=>{const t=(rot+360*i/n)*Math.PI/180;return[+(cx+r*Math.cos(t)).toFixed(1),+(cy+r*Math.sin(t)).toFixed(1)]});
const sq=(x,y,dx,dy,s=9)=>`<path d="M${x+dx*s} ${y}v${dy*s}h${-dx*s}" fill="none" stroke="#c0392b" stroke-width="2"/>`;
/* ── 展開圖：六格圖摺成正方體 ── */
function foldCube(cells){
 const K=(x,y)=>x+','+y,S=new Map(cells.map(c=>[K(...c),c]));const seen={},face={};
 const go=(c,n,u,r)=>{const k=K(...c);if(seen[k])return;seen[k]=1;const f=n.join();if(face[f]){face.dup=1}face[f]=c;c.f=f;
  const neg=v=>v.map(a=>-a||0);const nb=[[1,0,r,u,neg(n)],[-1,0,neg(r),u,n],[0,-1,u,neg(n),r],[0,1,neg(u),n,r]];
  for(const[dx,dy,nn,uu,rr]of nb){const q=S.get(K(c[0]+dx,c[1]+dy));if(q)go(q,nn,uu,rr)}};
 go(cells[0],[0,0,1],[0,1,0],[1,0,0]);
 return{ok:!face.dup&&Object.keys(seen).length===6&&Object.keys(face).length===6,opp:c=>face[c.f.split(',').map(v=>-v||0).join()]};
}
const NETS=['0,0 1,0 2,0 3,0 0,1 0,-1','0,0 1,0 2,0 3,0 1,1 1,-1','0,0 1,0 2,0 3,0 0,1 2,-1','0,0 1,0 2,0 3,0 0,1 3,-1','0,0 1,0 2,0 3,0 1,1 2,-1','0,0 1,0 2,0 3,0 0,1 1,-1','0,0 1,0 2,0 2,1 3,1 4,1','0,0 1,0 1,1 2,1 2,2 3,2','0,0 1,0 1,1 2,1 3,1 1,2','0,0 1,0 1,1 2,1 3,1 2,2','0,0 1,0 1,1 2,1 3,1 3,2'];
const BADN=['0,0 1,0 2,0 3,0 4,0 5,0','0,0 1,0 2,0 0,1 1,1 2,1','0,0 1,0 2,0 3,0 4,0 1,1','0,0 1,0 0,1 1,1 2,1 3,1','0,0 1,0 2,0 3,0 0,1 1,1','0,0 1,0 2,0 3,0 1,1 1,2','0,0 0,1 1,1 2,1 2,0 1,2','0,0 1,0 2,0 3,0 0,1 3,1','0,0 1,0 2,0 3,0 0,1 2,1'];
const cellsOf=s=>{let c=s.split(' ').map(p=>p.split(',').map(Number));const k=R(0,3);for(let i=0;i<k;i++)c=c.map(([x,y])=>[-y,x]);if(R(0,1))c=c.map(([x,y])=>[-x,y]);const mx=Math.min(...c.map(a=>a[0])),my=Math.min(...c.map(a=>a[1]));return c.map(([x,y])=>[x-mx,y-my])};
const netSvg=(c,lab,s=34,hl)=>{const W=Math.max(...c.map(a=>a[0]))+1,H=Math.max(...c.map(a=>a[1]))+1;return sv(W*s+8,H*s+8,c.map(([x,y],i)=>`<rect x="${x*s+4}" y="${y*s+4}" width="${s}" height="${s}" fill="${hl===i?'#ffd166':'#d8ecff'}" stroke="#27496d" stroke-width="2.2"/>`+(lab?tx(x*s+4+s/2,y*s+5+s/2,lab[i]):'')).join(''))};
/* ── 立體圖 ── */
const CN9=['','','','三','四','五','六','七','八'];
function solid(kind,n){
 if(kind==='圓柱')return sv(150,170,`<path d="M30 35v95a45 14 0 0 0 90 0v-95" fill="#bfe3ff" stroke="#27496d" stroke-width="2.5"/><ellipse cx="75" cy="35" rx="45" ry="14" fill="#e3f3ff" stroke="#27496d" stroke-width="2.5"/><path d="M30 130a45 14 0 0 1 90 0" fill="none" stroke="#27496d" stroke-width="2" stroke-dasharray="5 5"/>`);
 if(kind==='圓錐')return sv(150,170,`<path d="M75 12L28 135a47 15 0 0 0 94 0Z" fill="#bfe3ff" stroke="#27496d" stroke-width="2.5" stroke-linejoin="round"/><path d="M28 135a47 15 0 0 1 94 0" fill="none" stroke="#27496d" stroke-width="2" stroke-dasharray="5 5"/>`);
 if(kind==='球')return sv(150,150,`<defs><radialGradient id="ball" cx=".35" cy=".3"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#8cc4f0"/></radialGradient></defs><circle cx="75" cy="75" r="58" fill="url(#ball)" stroke="#27496d" stroke-width="2.5"/><ellipse cx="75" cy="75" rx="58" ry="15" fill="none" stroke="#27496d" stroke-width="1.8" stroke-dasharray="5 5"/>`);
 const rot={3:-20,4:-28,5:-72,6:-15,8:-10}[n],b=Array.from({length:n},(_,i)=>{const t=(rot+360*i/n)*Math.PI/180;return[80+54*Math.cos(t),17*Math.sin(t),Math.sin(t)]});
 const at=(i,y)=>[+b[i][0].toFixed(1),+(y+b[i][1]).toFixed(1)];let o='';
 if(kind==='柱'){const T=38,B=138;
  /* 後面看不到的邊畫虛線 */
  const front=i=>{const j=(i+1)%n;return b[j][0]<b[i][0]};
  for(let i=0;i<n;i++)if(front(i))o+=pg([at(i,T),at((i+1)%n,T),at((i+1)%n,B),at(i,B)]);
  for(let i=0;i<n;i++){const j=(i+1)%n;if(!front(i)){o+=ln(...at(i,B),...at(j,B),'5 5');}if(!front(i)&&!front((i+n-1)%n))o+=ln(...at(i,T),...at(i,B),'5 5');}
  o+=pg(b.map((_,i)=>at(i,T)),'#e3f3ff');return sv(160,175,o)}
 const A=[80,12],B=140;const vis=i=>{const j=(i+1)%n,p=at(i,B),q=at(j,B);return(q[0]-p[0])*(A[1]-p[1])-(q[1]-p[1])*(A[0]-p[0])>0};
 for(let i=0;i<n;i++)if(vis(i))o+=pg([A,at(i,B),at((i+1)%n,B)]);
 for(let i=0;i<n;i++){const j=(i+1)%n;if(!vis(i))o+=ln(...at(i,B),...at(j,B),'5 5');if(!vis(i)&&!vis((i+n-1)%n))o+=ln(...A,...at(i,B),'5 5');}
 return sv(160,170,o);
}
/* ── 第六單元：異分母分數的加減 ── */
const M6=[
 ['分數加法',()=>{const[x,y]=two(0,0),a=add(x,y);return{t:'frac',q:`${x.h} ＋ ${y.h} ＝ ？`,a,e:`${comm(x,y)}，相加得 ${F(a)}。`}}],
 ['分數減法',()=>{let x,y;do[x,y]=bigger(...two(0,0));while(same(x,y));const a=subf(x,y);return{t:'frac',q:`${x.h} － ${y.h} ＝ ？`,a,e:`${comm(x,y)}，相減得 ${F(a)}。`}}],
 ['帶分數加法',()=>{const[x,y]=two(R(1,4),R(1,4)),a=add(x,y);return{t:'frac',q:`${x.h} ＋ ${y.h} ＝ ？`,a,e:`${comm(x,y)}，整數加整數、分數加分數，得 ${F(a)}。`}}],
 ['帶分數減法（要借位）',()=>{let x,y;do[x,y]=two(R(4,8),R(1,3));while(x.n0*y.d0>=y.n0*x.d0);const a=subf(x,y);return{t:'frac',q:`${x.h} － ${y.h} ＝ ？`,a,e:`${comm(x,y)}。分數部分不夠減，要從整數借 1，得 ${F(a)}。`}}],
 ['找出通分後的分母',()=>{const[a,b]=P(PAIRS),m=lcm(a,b);return{t:'mc',q:`計算 ${raw(0,prop(a),a)} ＋ ${raw(0,prop(b),b)} 時，用「最小公倍數」當公分母，公分母是多少？`,o:nmc(m,[a+b,a*b===m?m*2:a*b,Math.max(a,b)===m?m*3:Math.max(a,b),m+a]),e:`${a} 和 ${b} 的最小公倍數是 ${m}。`}}],
 ['合起來的應用題',()=>{const[x,y]=two(R(0,2),R(1,3)),a=add(x,y),n=P(N),[s,u]=P([['喝了一些綠茶','公升'],['撿了一些寶特瓶','公斤'],['跑了一段路','公里']]);return{t:'mc',q:`${n}上午${s}，共 ${x.h} ${u}；下午又多了 ${y.h} ${u}。上午和下午合起來是幾${u}？`,o:fmc(a,[fr(x.n+y.n,x.d+y.d),subf(...bigger(x,y)),add(a,{n:1,d:1})]),e:`合起來用加法：${x.h} ＋ ${y.h} ＝ ${F(a)}。`}}],
 ['剩下多少的應用題',()=>{let x,y;do[x,y]=two(R(3,7),R(1,2));while(0);const a=subf(x,y);return{t:'mc',q:`一桶果汁有 ${x.h} 公升，倒出 ${y.h} 公升招待客人，還剩下幾公升？`,o:fmc(a,[add(x,y),add(a,{n:1,d:1}),subf(a,{n:1,d:lcm(x.d,y.d)})]),e:`剩下用減法：${x.h} － ${y.h} ＝ ${F(a)}。`}}],
 ['相差多少的應用題',()=>{let x,y;do[x,y]=bigger(...two(R(1,3),R(1,3)));while(same(x,y));const a=subf(x,y);return{t:'frac',q:`紅緞帶長 ${x.h} 公尺，藍緞帶長 ${y.h} 公尺，紅緞帶比藍緞帶長幾公尺？`,a,e:`${x.h} － ${y.h} ＝ ${F(a)}（公尺）。`}}],
 ['反推原來的量',()=>{const[x,y]=two(R(1,3),R(1,3)),a=add(x,y);return{t:'frac',q:`一條繩子剪掉 ${x.h} 公尺後，還剩下 ${y.h} 公尺。這條繩子原來長幾公尺？`,a,e:`原來的長度＝剪掉的＋剩下的＝${F(a)}（公尺）。`}}],
 ['被比的數是多少',()=>{let x,y;do[x,y]=two(R(3,6),R(1,2));while(0);const a=subf(x,y);return{t:'mc',q:`甲數是 ${x.h}，甲數比乙數多 ${y.h}，乙數是多少？`,o:fmc(a,[add(x,y),add(a,{n:1,d:1})]),e:`甲比較大，乙＝甲－${y.h}＝${F(a)}。看到「多」不一定用加法喔！`}}],
 ['□裡的數',()=>{const[x,y]=two(R(0,2),R(1,3)),s=add(x,y);return{t:'frac',q:`□ ＋ ${x.h} ＝ ${F(s)}，□ 是多少？`,a:fr(y.n,y.d),e:`□ ＝ ${F(s)} － ${x.h} ＝ ${F(y)}。`}}],
 ['整數相除再相加',()=>{let a,b,c,d;do{[b,d]=P(PAIRS)}while(b>15||d>15||b<4||d<4);a=prop(b);c=prop(d);const x={n:a,d:b},y={n:c,d},s=add(x,y);return{t:'mc',q:`把 ${a} 公升的紅茶平分成 ${b} 杯，${c} 公升的牛奶平分成 ${d} 杯。各拿一杯混合成奶茶，共有幾公升？`,o:fmc(s,[fr(a+c,b+d),subf(...bigger(x,y))]),e:`一杯紅茶 ${raw(0,a,b)} 公升，一杯牛奶 ${raw(0,c,d)} 公升，合起來是 ${F(s)} 公升。`}}],
 ['判斷算法對不對',()=>{const[a,b]=P(PAIRS),x=prop(a),y=prop(b);return{t:'tf',q:`${raw(0,x,a)} ＋ ${raw(0,y,b)} ＝ ${raw(0,x+y,a+b)}，這樣算是正確的。`,a:false,e:`異分母分數要先通分，不能把分母和分母、分子和分子直接相加。`}}],
 ['比大小',()=>{let x,y;do[x,y]=two(1,1);while(same(x,y));const[g,l]=bigger(x,y);return{t:'mc',q:`${x.h} 和 ${y.h}，哪一個比較大？大多少？`,o:SH([0]).length&&(()=>{const d=subf(g,l),w=add(d,{n:1,d:lcm(x.d,y.d)});return[`${g.h} 大，多 ${F(d)}`,`${l.h} 大，多 ${F(d)}`,`${g.h} 大，多 ${F(w)}`,'一樣大']})(),e:`${comm(x,y)}，所以 ${g.h} 比較大，多 ${F(subf(g,l))}。`}}]
];
/* ── 第七單元：線對稱圖形 ── */
const LET={A:1,B:1,C:1,D:1,E:1,H:1,I:1,K:1,M:1,O:1,T:1,U:1,V:1,W:1,X:1,Y:1,F:0,G:0,J:0,L:0,N:0,P:0,Q:0,R:0,S:0,Z:0};
const LY=Object.keys(LET).filter(k=>LET[k]&&k!=='K'),LN=Object.keys(LET).filter(k=>!LET[k]);
const big=s=>`<b class="biglet">${s}</b>`;
const AX=[['正三角形',3,()=>pg(reg(3,80,85,65))],['正方形',4,()=>pg([[25,25],[135,25],[135,135],[25,135]])],['長方形',2,()=>pg([[15,40],[145,40],[145,120],[15,120]])],['正五邊形',5,()=>pg(reg(5,80,82,65))],['正六邊形',6,()=>pg(reg(6,80,80,65,0))],['菱形',2,()=>pg([[80,10],[128,80],[80,150],[32,80]])],['平行四邊形',0,()=>pg([[45,40],[150,40],[115,120],[10,120]])],['等腰三角形',1,()=>pg([[80,10],[125,145],[35,145]])],['等腰梯形',1,()=>pg([[50,35],[110,35],[145,125],[15,125]])],['箏形',1,()=>pg([[80,10],[125,55],[80,150],[35,55]])]];
/* 有標示頂點的左右對稱圖 */
function symFig(){
 const pts=[[80,18],[R(112,122),R(38,48)],[R(136,148),R(78,90)],[R(104,114),R(112,122)],[R(122,134),158]],all=pts.concat(pts.slice(1).reverse().map(([x,y])=>[160-x,y])),nm='ABCDEFGHI'.split('');
 const cy=88;return{nm,mir:i=>i===0?0:9-i,all,svg:(ex='')=>sv(190,190,`<g transform="translate(15 6)">${pg(all,'#ffe3b3')}${ln(80,-2,80,176,'7 5','#c0392b')}${all.map(([x,y],i)=>tx(i?x+(x>80?12:-12):92,i?(y>140?y+9:y+(y<60?-6:3)):6,nm[i])).join('')}${ex}</g>`)};
}
function gridQ(){
 const v=R(0,1),n=8,h=[];const W=4,H=n;let c=new Set();
 const target=R(7,11);while(c.size<target){const x=Math.random()<.45?W-1:R(0,W-1);c.add(x+','+R(1,H-2))}
 const half=[...c].map(s=>s.split(',').map(Number)),given=half.map(([x,y])=>v?[x,y]:[y,x]),ans=half.map(([x,y])=>v?[n-1-x,y]:[y,n-1-x]);
 return{t:'grid',q:'紅色虛線是對稱軸，請塗出線對稱圖形的另一半。',n,v,given:given.map(a=>a.join()),a:ans.map(a=>a.join()).sort(),e:'每一格到對稱軸的距離，兩邊都要一樣。數格子時從對稱軸開始數。'};
}
const M7=[
 ['塗出另一半',gridQ],['塗出另一半（二）',gridQ],
 ['字母是不是線對稱',()=>{const y=P(LY),n=SH(LN).slice(0,3);return{t:'mc',big:1,q:'下面哪一個英文字母是線對稱圖形？',o:[y,...n],e:`「${y}」對摺後兩邊能完全疊合。`}}],
 ['字母不是線對稱',()=>{const n=P(LN),y=SH(LY).slice(0,3);return{t:'mc',big:1,q:'下面哪一個英文字母「不是」線對稱圖形？',o:[n,...y],e:`「${n}」怎麼對摺都沒辦法完全疊合。`}}],
 ['有幾條對稱軸',()=>{const[a,b,f]=P(AX);return{t:'mc',q:`${a}有幾條對稱軸？`,svg:sv(160,160,f()),o:nmc(b,[b+1,b-1,b+2,b*2]).concat(b===0?[]:[]).slice(0,4),e:b?`${a}有 ${b} 條對稱軸。`:'平行四邊形對摺後不能完全疊合，沒有對稱軸，不是線對稱圖形。'}}],
 ['比較對稱軸數量',()=>{let s;do s=SH(AX).slice(0,4);while(new Set(s.map(a=>a[1])).size<4);const m=s.slice().sort((a,b)=>b[1]-a[1]);return{t:'mc',q:'下面哪一種圖形的對稱軸最多？',o:m.map(a=>a[0]),e:m.map(a=>`${a[0]} ${a[1]} 條`).join('、')+'。'}}],
 ['找對稱點',()=>{const f=symFig(),i=R(1,8),m=f.mir(i);return{t:'mc',q:`紅色虛線是對稱軸，點 ${f.nm[i]} 的對稱點是哪一點？`,svg:f.svg(),o:[f.nm[m],...SH(f.nm.filter((_,k)=>k!==m&&k!==i)).slice(0,3)],e:`沿對稱軸對摺，點 ${f.nm[i]} 會和點 ${f.nm[m]} 疊在一起。`}}],
 ['找對稱邊',()=>{const f=symFig(),i=R(1,3),a=f.nm[i]+f.nm[i+1],b=f.nm[f.mir(i)]+f.nm[f.mir(i+1)],w=[[2,3],[1,2],[3,4]].filter(p=>p[0]!==i).map(p=>f.nm[f.mir(p[0])]+f.nm[f.mir(p[1])]);return{t:'mc',q:`紅色虛線是對稱軸，邊 ${a} 的對稱邊是哪一條？（依對稱點的順序寫）`,svg:f.svg(),o:['邊 '+b,...w.map(x=>'邊 '+x),'邊 '+f.nm[4]+f.nm[5]],e:`${f.nm[i]} 對 ${f.nm[f.mir(i)]}、${f.nm[i+1]} 對 ${f.nm[f.mir(i+1)]}，所以邊 ${a} 的對稱邊是邊 ${b}。`}}],
 ['找對稱角',()=>{const f=symFig(),i=R(1,4),g=R(60,150),m=f.mir(i);return{t:'num',q:`紅色虛線是對稱軸，角 ${f.nm[i]} 是 ${g} 度，角 ${f.nm[m]} 是幾度？`,svg:f.svg(),a:g,u:'度',e:`角 ${f.nm[i]} 和角 ${f.nm[m]} 是對稱角，對稱角一樣大。`}}],
 ['用對稱邊算周長',()=>{const a=R(3,9),b=R(4,9),c=R(5,12),p=[[80,15],[145,60],[125,150],[35,150],[15,60]];return{t:'num',q:`這個五邊形是線對稱圖形，紅色虛線是對稱軸。它的周長是多少公分？`,svg:sv(190,180,`<g transform="translate(15 4)">${pg(p,'#ffe3b3')}${ln(80,0,80,168,'7 5','#c0392b')}${tx(126,30,a+'')}${tx(149,108,b+'')}${tx(103,163,c/1+'')}${ln(80,150,125,150)}</g>`),a:2*(a+b+c),u:'公分',e:`對稱邊一樣長，所以周長＝（${a}＋${b}＋${c}）×2＝${2*(a+b+c)}（公分）。底邊的 ${c} 只標了一半。`}}],
 ['對稱軸與連線',()=>P([{t:'tf',q:'線對稱圖形中，兩個對稱點的連線和對稱軸互相垂直。',a:true,e:'對稱點連線會被對稱軸垂直平分。'},{t:'tf',q:'線對稱圖形的對稱邊一定一樣長，對稱角一定一樣大。',a:true,e:'對摺後能完全疊合，所以一樣長、一樣大。'},{t:'tf',q:'每一個平行四邊形都是線對稱圖形。',a:false,e:'一般的平行四邊形對摺後不能疊合。只有像長方形、菱形、正方形這種特別的才是。'},{t:'tf',q:'圓形有無限多條對稱軸。',a:true,e:'只要通過圓心的直線，都是圓的對稱軸。'},{t:'tf',q:'線對稱圖形一定只有一條對稱軸。',a:false,e:'例如正方形有 4 條對稱軸。'},{t:'tf',q:'長方形的對角線是它的對稱軸。',a:false,e:'沿對角線對摺，長方形的兩邊無法完全疊合。'}])],
 ['對稱點到對稱軸',()=>{const d=R(3,15);return{t:'num',q:`線對稱圖形中，點 P 和點 Q 是對稱點。點 P 到對稱軸的距離是 ${d} 公分，點 P 和點 Q 相距幾公分？`,a:2*d,u:'公分',e:`兩個對稱點到對稱軸一樣遠，${d}×2＝${2*d}（公分）。`}}]
];
/* ── 第八單元：整數四則運算 ── */
const M8=[
 ['先乘除後加減',()=>{const c=R(3,9),d=R(4,12),a=c*d+R(20,200);return{t:'num',q:`${a} － ${c} × ${d} ＝ ？`,a:a-c*d,e:`先算乘法 ${c}×${d}＝${c*d}，再算 ${a}－${c*d}＝${a-c*d}。`}}],
 ['乘除混合加減',()=>{const b=R(4,12),q=R(11,40),d=R(3,9),k=R(3,12);const x=b*q,y=d*k;return q>k?{t:'num',q:`${x} ÷ ${b} － ${y} ÷ ${d} ＝ ？`,a:q-k,e:`先算兩個除法：${q}－${k}＝${q-k}。`}:{t:'num',q:`${x} ÷ ${b} ＋ ${y} ÷ ${d} ＝ ？`,a:q+k,e:`先算兩個除法：${q}＋${k}＝${q+k}。`}}],
 ['有括號先算',()=>{const s=P([20,25,30,40,50]),a=R(3,s-3),k=R(3,9);return{t:'num',q:`（${a} ＋ ${s-a}）× ${k} ＝ ？`,a:s*k,e:`括號先算：${a}＋${s-a}＝${s}，再乘 ${k} 得 ${s*k}。`}}],
 ['連除等於除以積',()=>{const b=P([4,5,8,25,20]),c={4:25,5:20,8:125,25:4,20:5}[b],m=R(3,19),a=m*b*c;return{t:'mc',q:`${a} ÷ ${b} ÷ ${c} 和下面哪一個算式的答案一樣？`,o:[`${a} ÷（${b} × ${c}）`,`${a} ÷（${b} ÷ ${c}）`,`${a} ×（${b} ÷ ${c}）`,`${a} ÷（${b} ＋ ${c}）`],e:`連除兩個數，等於除以這兩個數的積：${a}÷${b*c}＝${m}。`}}],
 ['連除的簡便算法',()=>{const[b,c]=P([[4,25],[25,4],[8,125],[125,8],[5,20],[50,2]]),m=R(3,98),a=m*b*c;return{t:'num',q:`用簡便方法算：${a} ÷ ${b} ÷ ${c} ＝ ？`,a:m,e:`${b}×${c}＝${b*c}，${a}÷${b*c}＝${m}。`}}],
 ['湊整的加法',()=>{const h=P([400,500,600,800,1000]),a=R(101,h-101),g=P([200,300,500]),b=R(51,g-51);return{t:'num',q:`用簡便方法算：${a} ＋ ${b} ＋ ${h-a} ＋ ${g-b} ＝ ？`,a:h+g,e:`${a}＋${h-a}＝${h}，${b}＋${g-b}＝${g}，合起來 ${h+g}。`}}],
 ['連減的簡便算法',()=>{const s=P([200,300,400,500]),b=R(51,s-51),a=s+R(50,480);return{t:'num',q:`用簡便方法算：${a} － ${b} － ${s-b} ＝ ？`,a:a-s,e:`連減兩個數等於減掉它們的和：${a}－${s}＝${a-s}。`}}],
 ['分配律（提出相同的數）',()=>{const s=P([10,20,50,100]),a=R(1,s-1)||1,k=R(12,99);return{t:'num',q:`用簡便方法算：${k} × ${a} ＋ ${k} × ${s-a} ＝ ？`,a:k*s,e:`${k}×（${a}＋${s-a}）＝${k}×${s}＝${k*s}。`}}],
 ['分配律（接近整百）',()=>{const h=P([100,200,300,400,500]),up=R(0,1),k=R(6,25),a=up?h+1:h-1;return{t:'mc',q:`${a} × ${k} 怎麼算最快又正確？`,o:up?[`${h} × ${k} ＋ ${k}`,`${h} × ${k} ＋ 1`,`${h} × ${k} － ${k}`,`${h} ＋ ${k}`]:[`${h} × ${k} － ${k}`,`${h} × ${k} － 1`,`${h} × ${k} ＋ ${k}`,`${h} － ${k}`],e:`${a}＝${h}${up?'＋':'－'}1，所以是（${h}${up?'＋':'－'}1）×${k}＝${h}×${k}${up?'＋':'－'}${k}＝${a*k}。`}}],
 ['平均問題',()=>{const n=R(3,5),m=R(80,95);let v;do{v=Array.from({length:n-1},()=>m+R(-7,5));v.push(m*n-v.reduce((a,b)=>a+b,0))}while(v[n-1]>100||v[n-1]<70);return{t:'num',q:`${P(N)}${n} 次數學小考的分數是 ${v.join('、')} 分，平均是幾分？`,a:m,u:'分',e:`總分 ${m*n}÷${n}＝${m}（分）。`}}],
 ['分攤費用',()=>{const m=R(20,60)*10,a=m+R(5,20)*10,b=m-R(1,15)*10,c=3*m-a-b;if(c<=0||c===m)return{t:'num',q:`三人共花了 ${3*m} 元，平均每人要付多少元？`,a:m,u:'元',e:`${3*m}÷3＝${m}（元）。`};return{t:'num',q:`三個好朋友去遊樂園，甲付了 ${a} 元，乙付了 ${b} 元，丙付了 ${c} 元。平均分攤後，每人應該付多少元？`,a:m,u:'元',e:`（${a}＋${b}＋${c}）÷3＝${m}（元）。`}}],
 ['列成一個算式',()=>{const p=R(3,9)*5,q=R(2,5),r=R(4,9)*10,s=R(2,4),t=p*q+r*s,b=Math.ceil((t+1)/100)*100;return{t:'mc',q:`一枝筆 ${p} 元，一本筆記本 ${r} 元。買 ${q} 枝筆和 ${s} 本筆記本，付 ${b} 元，應找回多少元？哪一個算式正確？`,o:[`${b} －（${p} × ${q} ＋ ${r} × ${s}）`,`${b} － ${p} × ${q} ＋ ${r} × ${s}`,`（${b} － ${p}）× ${q} ＋ ${r} × ${s}`,`${b} －（${p} ＋ ${r}）×（${q} ＋ ${s}）`],e:`先算花掉的總錢數，要用括號括起來，再從 ${b} 元扣掉，找回 ${b-t} 元。`}}],
 ['兩步驟裝盒',()=>{const a=P([6,8,12,20,25]),b=P([4,5,3]),m=R(6,30);return{t:'num',q:`工廠做了 ${a*b*m} 個餅乾，每 ${a} 個裝一盒，每 ${b} 盒裝一箱，一共可以裝成幾箱？`,a:m,u:'箱',e:`${a*b*m}÷${a}÷${b}＝${a*b*m}÷（${a}×${b}）＝${m}（箱）。`}}],
 ['找出算錯的地方',()=>{const a=R(20,90),b=R(6,15),c=R(3,8);return{t:'mc',q:`小華算「${a} ＋ ${b} × ${c}」，先算 ${a} ＋ ${b} ＝ ${a+b}，再算 ${a+b} × ${c} ＝ ${(a+b)*c}。他哪裡錯了？`,o:['應該先算乘法','應該先算加法','乘法算錯了','沒有錯'],e:`沒有括號時要先乘除、後加減，答案是 ${a}＋${b*c}＝${a+b*c}。`}}],
 ['判斷兩式是否相等',()=>{const a=R(12,49),b=R(5,30),c=R(5,30),ok=R(0,1);return{t:'tf',q:ok?`不用計算，${a} × ${b} ＋ ${a} × ${c} 和 ${a} ×（${b} ＋ ${c}）的答案一樣。`:`不用計算，${a} × ${b} ＋ ${c} 和 ${a} ×（${b} ＋ ${c}）的答案一樣。`,a:!!ok,e:ok?'這是乘法對加法的分配律。':`右邊的 ${c} 也要乘以 ${a}，兩邊不一樣。`}}]
];
/* ── 第九單元：面積 ── */
const par=(b,h,o={})=>sv(210,150,pg([[55,25],[190,25],[150,120],[15,120]])+ln(55,25,55,120,'6 5','#c0392b')+sq(55,120,1,-1)+tx(82,136,b)+tx(68,76,h,'#c0392b')+(o.s!=null?tx(20,66,o.s):''));
const tri=(b,h,s)=>sv(210,155,pg([[80,18],[185,125],[20,125]],'#c9f2d0')+ln(80,18,80,125,'6 5','#c0392b')+sq(80,125,1,-1)+tx(103,142,b)+tx(94,82,h,'#c0392b')+(s!=null?tx(150,66,s):''));
const trap=(a,b,h)=>sv(210,165,pg([[70,32],[140,32],[190,128],[25,128]],'#ffe3b3')+ln(70,32,70,128,'6 5','#c0392b')+sq(70,128,1,-1)+tx(105,18,a)+tx(107,146,b)+tx(83,84,h,'#c0392b'));
const M9=[
 ['平行四邊形面積',()=>{const b=R(6,25),h=R(4,18),s=h+R(1,4);return{t:'num',q:'這個平行四邊形的面積是多少平方公分？（單位：公分）',svg:par(b,h,{s}),a:b*h,u:'平方公分',e:`底×高＝${b}×${h}＝${b*h}。斜邊 ${s} 不是高，用不到。`}}],
 ['三角形面積',()=>{const b=R(3,14)*2,h=R(5,20);return{t:'num',q:'這個三角形的面積是多少平方公分？（單位：公分）',svg:tri(b,h),a:b*h/2,u:'平方公分',e:`底×高÷2＝${b}×${h}÷2＝${b*h/2}。`}}],
 ['梯形面積',()=>{let a,b,h;do{a=R(4,14);b=a+R(3,12);h=R(4,16)}while((a+b)*h%2);return{t:'num',q:'這個梯形的面積是多少平方公分？（單位：公分）',svg:trap(a,b,h),a:(a+b)*h/2,u:'平方公分',e:`（上底＋下底）×高÷2＝（${a}＋${b}）×${h}÷2＝${(a+b)*h/2}。`}}],
 ['三角形常見錯誤',()=>{const b=R(3,12)*2,h=R(5,15);return{t:'mc',q:`三角形的底是 ${b} 公分，高是 ${h} 公分，面積怎麼算？`,o:[`${b} × ${h} ÷ 2`,`${b} × ${h}`,`（${b} ＋ ${h}）÷ 2`,`（${b} ＋ ${h}）× 2`],e:`三角形是同底等高平行四邊形的一半，要記得 ÷2。`}}],
 ['由面積求高',()=>{const b=R(5,18),h=R(4,15);return{t:'num',q:`平行四邊形的面積是 ${b*h} 平方公分，底是 ${b} 公分，高是幾公分？`,a:h,u:'公分',e:`高＝面積÷底＝${b*h}÷${b}＝${h}。`}}],
 ['三角形由面積求高',()=>{const b=R(3,10)*2,h=R(4,15);return{t:'num',q:`三角形的面積是 ${b*h/2} 平方公分，底是 ${b} 公分，高是幾公分？`,a:h,u:'公分',e:`高＝面積×2÷底＝${b*h}÷${b}＝${h}。`}}],
 ['底和高的倍數關係',()=>{const k=R(2,5),h=P(['平行四邊形','三角形']);return{t:'mc',q:`甲、乙兩個${h}的高一樣，甲的底是乙的 ${k} 倍，甲的面積是乙的幾倍？`,o:nmc(k,[k*2,k+1,k*k]).map(x=>x+' 倍'),e:`高一樣時，底是 ${k} 倍，面積也是 ${k} 倍。`}}],
 ['同底等高',()=>{const a=R(12,60);return{t:'num',q:`三角形和平行四邊形的底一樣長，高也一樣。平行四邊形的面積是 ${2*a} 平方公分，三角形的面積是多少平方公分？`,a,u:'平方公分',e:`同底等高時，三角形是平行四邊形的一半：${2*a}÷2＝${a}。`}}],
 ['複合圖形（相加）',()=>{const b=R(4,12)*2,h=R(5,12),t=R(4,10);return{t:'num',q:'房子形狀的圖形，下面是長方形，上面是三角形，總面積是多少平方公分？（單位：公分）',svg:sv(200,185,pg([[35,80],[165,80],[165,155],[35,155]])+pg([[100,20],[165,80],[35,80]],'#ffd9d0')+ln(100,20,100,80,'6 5','#c0392b')+tx(112,56,t,'#c0392b')+tx(100,171,b)+tx(180,118,h)),a:b*h+b*t/2,u:'平方公分',e:`長方形 ${b}×${h}＝${b*h}，三角形 ${b}×${t}÷2＝${b*t/2}，合起來 ${b*h+b*t/2}。`}}],
 ['複合圖形（挖掉）',()=>{const W=R(14,24),H=R(10,16),w=R(3,5)*2,h=R(3,H-4);return{t:'num',q:'長方形裡挖掉一個白色三角形，塗色部分的面積是多少平方公分？（單位：公分）',svg:sv(220,165,pg([[20,20],[180,20],[180,135],[20,135]])+pg([[60,135],[120,135],[95,65]],'#fff')+ln(95,65,95,135,'6 5','#c0392b')+tx(106,108,h,'#c0392b',15)+tx(90,150,w)+tx(100,9,W)+tx(197,78,H)),a:W*H-w*h/2,u:'平方公分',e:`長方形 ${W}×${H}＝${W*H}，白色三角形 ${w}×${h}÷2＝${w*h/2}，相減得 ${W*H-w*h/2}。`}}],
 ['中間有小路的花園',()=>{const b=R(15,30),h=R(8,18),r=R(2,4);return{t:'num',q:`平行四邊形的花園，底 ${b} 公尺，高 ${h} 公尺，中間有一條平行四邊形的小路，小路的底是 ${r} 公尺。扣掉小路後，種花的面積是多少平方公尺？`,svg:sv(220,130,pg([[50,15],[205,15],[170,110],[15,110]],'#c9f2d0')+pg([[115,15],[135,15],[100,110],[80,110]],'#fff')+tx(90,122,r,'#c0392b',14)),a:(b-r)*h,u:'平方公尺',e:`把兩塊花園拼起來，底是 ${b}－${r}＝${b-r}，面積 ${b-r}×${h}＝${(b-r)*h}。`}}],
 ['兩個一樣的梯形',()=>{const a=R(4,10),b=a+R(2,8),h=R(4,12);return{t:'num',q:`兩個一樣的梯形可以拼成一個平行四邊形。梯形的上底 ${a} 公分、下底 ${b} 公分，拼成的平行四邊形底是幾公分？`,a:a+b,u:'公分',e:`平行四邊形的底＝上底＋下底＝${a}＋${b}＝${a+b}。所以梯形面積要再 ÷2。`}}],
 ['高的觀念',()=>P([{t:'tf',q:'平行四邊形的高，一定要和底互相垂直。',a:true,e:'高是底到對邊的垂直距離。'},{t:'tf',q:'鈍角三角形的高有可能在三角形的外面。',a:true,e:'以鈍角旁邊的邊當底時，高會落在三角形外面。'},{t:'tf',q:'平行四邊形的面積＝底×斜邊。',a:false,e:'要用「高」，不是斜邊。'},{t:'tf',q:'兩個三角形的面積一樣大，形狀就一定一樣。',a:false,e:'例如底 4 高 6 和底 8 高 3，面積都是 12，形狀不同。'},{t:'tf',q:'三角形的三個邊都可以當作底。',a:true,e:'選不同的邊當底，就會有不同的高。'}])]
];
/* ── 第十單元：柱體、錐體和球 ── */
const NS=[3,4,5,6,8];
const M10=[
 ['看圖說名稱',()=>{const k=P(['柱','錐']),n=P(NS),a=CN9[n]+'角'+k,m=P(NS.filter(x=>x!==n));return{t:'mc',q:'這個形體的名稱是什麼？',svg:solid(k,n),o:[a,CN9[n]+'角'+(k==='柱'?'錐':'柱'),CN9[m]+'角'+k,k==='柱'?'圓柱':'圓錐'],e:`底面是${CN9[n]}邊形，${k==='柱'?'有兩個全等的底面，是柱體':'有一個尖尖的頂點，是錐體'}，所以是${a}。`}}],
 ['分辨圓柱、圓錐和球',()=>{const a=P(['圓柱','圓錐','球']);return{t:'mc',q:'這個形體的名稱是什麼？',svg:solid(a),o:[a,...['圓柱','圓錐','球','三角柱'].filter(x=>x!==a)],e:{圓柱:'兩個底面是一樣大的圓，側面是曲面。',圓錐:'只有一個圓形底面和一個尖頂點。',球:'從任何方向看都是圓形。'}[a]}}],
 ['角柱的頂點、面、邊',()=>{const n=P(NS),[w,v,x]=P([['頂點',2*n,`底面頂點數×2＝${n}×2`],['面',n+2,`底面邊數＋2＝${n}＋2`],['邊',3*n,`底面邊數×3＝${n}×3`]]);return{t:'num',q:`${CN9[n]}角柱有幾${w==='邊'?'條':'個'}${w}？`,svg:solid('柱',n),a:v,u:w==='邊'?'條':'個',e:`${x}＝${v}。`}}],
 ['角錐的頂點、面、邊',()=>{const n=P(NS),[w,v,x]=P([['頂點',n+1,`底面頂點數＋1＝${n}＋1`],['面',n+1,`底面邊數＋1＝${n}＋1`],['邊',2*n,`底面邊數×2＝${n}×2`]]);return{t:'num',q:`${CN9[n]}角錐有幾${w==='邊'?'條':'個'}${w}？`,svg:solid('錐',n),a:v,u:w==='邊'?'條':'個',e:`${x}＝${v}。`}}],
 ['由數量猜形體',()=>{const n=P(NS),k=P(['柱','錐']),z=k==='柱'?[2*n,3*n,n+2]:[n+1,2*n,n+1],a=CN9[n]+'角'+k,o=[a,CN9[n]+'角'+(k==='柱'?'錐':'柱')];for(const m of SH(NS))if(o.length<4&&m!==n)o.push(CN9[m]+'角'+k);return{t:'mc',q:`有一個形體，有 ${z[0]} 個頂點、${z[1]} 條邊、${z[2]} 個面，它是什麼形體？`,o,e:k==='柱'?`角柱的邊數是底面邊數的 3 倍，${z[1]}÷3＝${n}，是${a}。`:`角錐的邊數是底面邊數的 2 倍，${z[1]}÷2＝${n}，是${a}。`}}],
 ['哪個是正方體展開圖',()=>{const g=cellsOf(P(NETS)),b=SH(BADN).slice(0,3).map(cellsOf);return{t:'mc',pic:1,q:'下面哪一個是正方體的展開圖？',o:[g,...b].map(c=>netSvg(c,null,22)),e:'正確的展開圖摺起來後，六個面不會重疊，也不會缺一面。'}}],
 ['哪個不是展開圖',()=>{const g=SH(NETS).slice(0,3).map(cellsOf),b=cellsOf(P(BADN));return{t:'mc',pic:1,q:'下面哪一個「不能」摺成正方體？',o:[b,...g].map(c=>netSvg(c,null,22)),e:'這個圖摺起來會有面重疊，就會缺一面。常見的有「田」字形、五格連成一排。'}}],
 ['展開圖的相對面',()=>{const c=cellsOf(P(NETS)),l=SH(['甲','乙','丙','丁','戊','己']),f=foldCube(c),i=R(0,5),o=c.indexOf(f.opp(c[i]));return{t:'mc',q:`把展開圖摺成正方體後，「${l[i]}」的相對面是哪一面？`,svg:netSvg(c,l,42,i),o:[l[o],...SH(l.filter((_,k)=>k!==i&&k!==o)).slice(0,3)],e:`摺起來後，「${l[i]}」和「${l[o]}」互相平行。同一排時，隔一格的就是相對面。`}}],
 ['面與面的關係',()=>P([{t:'tf',q:'長方體相對的兩個面互相平行。',a:true,e:'相對的面平行，相鄰的面垂直。'},{t:'tf',q:'角柱的側面和底面互相垂直。',a:true,e:'角柱的側面都是長方形，和底面垂直。'},{t:'tf',q:'角錐的側面和底面互相垂直。',a:false,e:'角錐的側面是傾斜的三角形，都斜向頂點。'},{t:'num',q:'長方體中，和其中一個面互相垂直的面有幾個？',a:4,u:'個',e:'除了自己和相對的面，其他 4 個面都和它垂直。'},{t:'num',q:'正方體中，和其中一個面互相平行的面有幾個？',a:1,u:'個',e:'只有相對的那一個面。'},{t:'tf',q:'圓柱的兩個底面互相平行。',a:true,e:'柱體的兩個底面都互相平行。'}])],
 ['側面形狀',()=>{const n=P(NS),k=P(['柱','錐']);return{t:'mc',q:`${CN9[n]}角${k}的側面是什麼形狀？有幾個側面？`,o:[`${k==='柱'?'長方形':'三角形'}，${n} 個`,`${k==='柱'?'三角形':'長方形'}，${n} 個`,`${k==='柱'?'長方形':'三角形'}，${n+1} 個`,`${CN9[n]==='三'?'五':CN9[n]}邊形，2 個`],e:`角${k}的側面是${k==='柱'?'長方形':'三角形'}，數量和底面的邊數一樣，有 ${n} 個。`}}],
 ['球的特性',()=>P([{t:'mc',q:'把球用刀切開，切開的面是什麼形狀？',o:['圓形','三角形','長方形','正方形'],e:'不管從哪裡切，球的切面都是圓形。'},{t:'mc',q:'怎麼切一顆球，切面的圓會最大？',o:['通過球心切','靠近邊緣切','切越薄越大','怎麼切都一樣大'],e:'通過球心切出來的圓最大，它的半徑就是球的半徑。'},(()=>{const r=R(3,20);return{t:'num',q:`一顆球的半徑是 ${r} 公分，這顆球的直徑是幾公分？`,a:2*r,u:'公分',e:`直徑＝半徑×2＝${2*r}（公分）。`}})(),{t:'tf',q:'球沒有頂點，也沒有邊。',a:true,e:'球的表面是一個曲面。'}])],
 ['柱體和錐體的底面',()=>P([{t:'mc',q:'下面哪一種形體只有一個底面？',o:['圓錐','圓柱','三角柱','長方體'],e:'錐體只有一個底面，柱體有兩個。'},{t:'mc',q:'圓柱的側面展開後（沿高剪開）是什麼形狀？',o:['長方形','圓形','三角形','扇形'],e:'沿著高剪開攤平，是長方形。'},{t:'mc',q:'圓錐的側面展開後是什麼形狀？',o:['扇形','長方形','圓形','三角形'],e:'圓錐的側面攤平後是扇形。'},{t:'tf',q:'長方體和正方體都是四角柱。',a:true,e:'它們的底面都是四邊形，有兩個全等的底面。'},{t:'tf',q:'圓錐有 2 個頂點。',a:false,e:'圓錐只有 1 個頂點。'}])]
];
const MQ={m6:M6,m7:M7,m8:M8,m9:M9,m10:M10};
const MATHQ={};for(const k in MQ)MATHQ[k]=MQ[k].map(([name,gen],i)=>({id:`${k}-${name}`,name,cat:'算',gen}));
if(typeof module!=='undefined')module.exports={MATHQ,foldCube,NETS,BADN,cellsOf,solid,netSvg,PAIRS};
