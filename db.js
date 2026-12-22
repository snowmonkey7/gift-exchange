'use strict';
// 資料層：有 Firebase 設定就連線，沒有設定（或網址加 ?demo）就用瀏覽器本機資料試用。
const DB=(()=>{
 const demo=!window.FIREBASE_CONFIG||!FIREBASE_CONFIG.apiKey||new URLSearchParams(location.search).has('demo');
 const DEF={state:{phase:'prep',round:1},config:{seats:Object.fromEntries(Array.from({length:21},(_,i)=>[String(50101+i),true]))}};
 if(demo){
  const K='gx-demo';let subs=[];
  const load=()=>{try{return JSON.parse(localStorage.getItem(K))||structuredClone(DEF)}catch{return structuredClone(DEF)}};
  const get=p=>p.split('/').reduce((o,k)=>o==null?null:o[k]??null,load());
  const put=(o,p,v)=>{const ks=p.split('/'),l=ks.pop();for(const k of ks)o=o[k]??={};if(v===null)delete o[l];else o[l]=v};
  const fire=()=>subs.forEach(s=>{const v=get(s.p),j=JSON.stringify(v);if(j!==s.j){s.j=j;s.cb(v)}});
  addEventListener('storage',e=>{if(e.key===K)fire()});
  const update=async m=>{const o=load();for(const p in m)put(o,p,m[p]);localStorage.setItem(K,JSON.stringify(o));fire()};
  let uid=null;
  return{demo,DEF,now:()=>Date.now(),get:async p=>get(p),update,
   on(p,cb){const s={p,cb,j:undefined};subs.push(s);queueMicrotask(()=>{if(s.j===undefined){const v=get(p);s.j=JSON.stringify(v);cb(v)}});return()=>{subs=subs.filter(x=>x!==s)}},
   online(cb){cb(true)},
   student:async()=>{try{uid=sessionStorage.getItem('gx-uid')||'u'+Math.random().toString(36).slice(2);sessionStorage.setItem('gx-uid',uid)}catch{uid='u1'}return uid},
   teacherWatch(cb){cb({email:'試用模式'})},teacherLogin:async()=>{},teacherLogout:async()=>{}};
 }
 // 老師與學生用不同的 app 實例，同一台電腦可以同時開兩種頁面
 const app=firebase.initializeApp(FIREBASE_CONFIG,window.GX_ROLE||'student'),auth=app.auth(),db=app.database();
 let off=0;db.ref('.info/serverTimeOffset').on('value',s=>off=s.val()||0);
 return{demo,DEF,now:()=>Date.now()+off,
  get:async p=>(await db.ref(p).get()).val(),update:m=>db.ref().update(m),
  on(p,cb,err){const r=db.ref(p),f=s=>cb(s.val());r.on('value',f,e=>err&&err(e));return()=>r.off('value',f)},
  online(cb){db.ref('.info/connected').on('value',s=>cb(!!s.val()))},
  student:async()=>{await new Promise(r=>{const u=auth.onAuthStateChanged(()=>{u();r()})});if(!auth.currentUser)await auth.signInAnonymously();return auth.currentUser.uid},
  teacherWatch(cb){auth.onAuthStateChanged(cb)},
  teacherLogin:()=>auth.signInWithPopup(new firebase.auth.GoogleAuthProvider().setCustomParameters({prompt:'select_account'})),teacherLogout:()=>auth.signOut()};
})();
