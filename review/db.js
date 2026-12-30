'use strict';
/* 資料層。放在交換禮物的 Firebase（gift-exchange-501）的 review 區，不會碰到原本的資料。
   網址加 ?demo 是試玩模式：資料只存在這台電腦。 */
const FB={apiKey:"AIzaSyBfEgMcIfkfRBx1w0bKeMai4vXnu213AHQ",authDomain:"gift-exchange-501.firebaseapp.com",databaseURL:"https://gift-exchange-501-default-rtdb.asia-southeast1.firebasedatabase.app",projectId:"gift-exchange-501",appId:"1:1051931914342:web:1f383fc1cc55c13a9ffda7"};
const QS=new URLSearchParams(location.search);
const DEMO=QS.has('demo')||!/github\.io$/.test(location.hostname);
const LS={get(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const DB={demo:DEMO,app:null,db:null,auth:null,uid:null,rev:0,seat:null,
 async init(role){
  if(DEMO)return;
  for(const f of['app','auth','database'])await new Promise((ok,no)=>{const s=document.createElement('script');s.src=`../lib/firebase-${f}-compat.js`;s.onload=ok;s.onerror=()=>no(new Error('程式庫載入失敗，請重新整理'));document.head.append(s)});
  this.app=firebase.initializeApp(FB,role);this.auth=this.app.auth();this.db=this.app.database();
 },
 async anon(){if(DEMO)return;await new Promise(r=>{const u=this.auth.onAuthStateChanged(()=>{u();r()})});if(!this.auth.currentUser)await this.auth.signInAnonymously();this.uid=this.auth.currentUser.uid},
 /* first＝第一次玩，設定密碼 */
 async login(seat,pin,first){
  if(DEMO){const P=LS.get('dice-pins')||{};if(first){if(P[seat])throw new Error('這個座號已經設定過密碼了，請按「登入」。');P[seat]=pin;LS.set('dice-pins',P)}else if(!P[seat])throw new Error('這個座號還沒玩過，請按「第一次玩」。');else if(P[seat]!==pin)throw new Error('密碼不對，請再試一次。');
   this.seat=seat;return LS.get('dice-save-'+seat)}
  await this.anon();
  if(first)try{await this.db.ref('review/pins/'+seat).set(pin)}catch(e){throw new Error(denied(e)?'這個座號已經設定過密碼了，請按「登入」。忘記密碼請找老師重設。':'連線失敗，請檢查網路。')}
  try{await this.db.ref('review/sessions/'+this.uid).set({seat,pin})}catch(e){throw new Error(denied(e)?'座號或密碼不對。第一次玩請按「第一次玩」。':'連線失敗，請檢查網路。')}
  this.seat=seat;const v=(await this.db.ref('review/saves/'+seat).get()).val();
  this.rev=v?v.rev:0;return v?JSON.parse(v.data):null;
 },
 _busy:false,_next:null,onstale:null,onstate:null,
 save(S,sum){
  if(DEMO){LS.set('dice-save-'+this.seat,S);return}
  this._next=[JSON.stringify(S),sum];if(!this._busy)this._flush();
 },
 async _flush(){
  if(!this._next||this.dead)return;const[data,sum]=this._next;this._next=null;this._busy=true;this.onstate&&this.onstate('save');
  try{await this.db.ref('review/saves/'+this.seat).set({rev:this.rev+1,data,sum,at:firebase.database.ServerValue.TIMESTAMP});this.rev++;this.onstate&&this.onstate('ok')}
  catch(e){if(denied(e)){this.dead=true;this.onstale&&this.onstale()}else{this._next=this._next||[data,sum];setTimeout(()=>{this._busy=false;this._flush()},4000);this.onstate&&this.onstate('bad');return}}
  this._busy=false;if(this._next)this._flush();
 }};
const denied=e=>/permission/i.test((e&&(e.code||'')+e.message)||'');
