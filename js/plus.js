/* plus.js: moderáció, ízlésegyezés, követési lépés, értesítés-beállítások, végtelen görgetés, telepítés, adatletöltés, hibafigyelés, mérőszámok */
{
const uid=()=>S.user?.uid, ref=(...p)=>doc(db,...p);
const rows=async(c,f,v)=>(await getDocs(query(collection(db,c),where(f,'==',v)))).docs.map(d=>({id:d.id,...d.data()}));
const btn=(t,fn,cls='ghost')=>{const b=document.createElement('button');b.type='button';b.className=cls+' px';b.textContent=t;b.onclick=e=>{e.stopPropagation();fn(b)};return b};

/* posztolási limit (kényelmi fék; a robotok ellen az App Check véd) */
const add=window.addDoc,LIM={reviews:6,stories:10,comments:15},hit={};
window.addDoc=(c,d)=>{const m=LIM[c.id];if(m){const n=Date.now(),l=hit[c.id]=(hit[c.id]||[]).filter(t=>n-t<6e5);if(l.length>=m){say('Túl gyorsan posztolsz, várj pár percet');return Promise.reject(Error('limit'))}l.push(n)}return add(c,d)};

/* jelentés */
async function report(type,tid,owner,txt){if(!confirm('Jelented ezt a tartalmat?'))return;
  try{await setDoc(ref('reports',`${type}_${tid}_${uid()}`),{type,tid,owner:owner||'',txt:String(txt||'').slice(0,300),uid:uid(),ts:serverTimestamp()});say('Jelentve, köszönjük')}catch(e){console.error(e);say('Nem sikerült')}}

/* ízlésegyezés: közös címek csillagai */
async function taste(u,el){const [a,b]=await Promise.all([rows('reviews','uid',uid()),rows('reviews','uid',u)]);
  const mine=new Map(a.map(r=>[key(r),+r.s])),d=b.filter(r=>mine.has(key(r))&&r.s&&mine.get(key(r))).map(r=>Math.abs(r.s-mine.get(key(r))));
  el.textContent=d.length<2?'Ízlésegyezés: még kevés a közös cím':`🎯 ${Math.max(0,Math.round(100-d.reduce((x,y)=>x+y,0)/d.length*25))}% közös ízlés (${d.length} cím alapján)`}

/* „kövess 3 embert” lépés */
WZ_NEW.splice(WZ_NEW.indexOf('done'),0,'people');
WZ_STEP.people=()=>({body:`${wzH('Kövess 3 embert','Így nem lesz üres a feeded.')}<div>${people((S.sugg||[]).slice(0,8))}</div>`,next:'Tovább'});

/* minden kirajzolás után */
function decorate(){
  for(const b of document.querySelectorAll('.wz [data-a="follow"]'))b.onclick=()=>setTimeout(()=>{const on=S.following.has(b.dataset.u);b.textContent=on?'Követed':'Követés'},400);
  for(const f of document.querySelectorAll('[data-a="follow"][data-u]')){const p=f.parentElement,u=f.dataset.u;
    if(f.dataset.px||f.closest('.res,.wz')||u===uid()||p.querySelector('[data-a="user"]'))continue;f.dataset.px=1;
    const t=document.createElement('p');t.className='meta px';p.append(t,btn('⚑ Profil jelentése',()=>report('profile',u,u,S.pf[u]?.name),'del'));taste(u,t).catch(console.error)}
  for(const r of document.querySelectorAll('[data-a="creply"]')){if(r.dataset.px)continue;r.dataset.px=1;
    r.after(btn('Jelentés',()=>report('comment',r.dataset.id,'',r.closest('.cmeta').parentElement.textContent),'del'))}
  const sv=$('sv'),s=S.story?.list?.[S.story.i];
  if(sv?.firstElementChild&&s&&s.uid!==uid()&&!sv.querySelector('.px-st')){const b=btn('⚑',()=>report('story',s.id,s.uid,s.x),'ghost');b.classList.add('px-st');b.setAttribute('aria-label','Sztori jelentése');sv.firstElementChild.append(b)}
  for(const m of document.querySelectorAll('#app [data-a="more"]'))if(!m.dataset.px){m.dataset.px=1;io.observe(m)}
  for(const i of document.querySelectorAll('img:not([loading])')){i.loading='lazy';i.decoding='async'}
  const out=document.querySelector('[data-a="out"]');
  if(out&&!out.closest('.wz')&&!document.querySelector('.px-set'))out.before(settings());
}
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);e.target.click()}}),{rootMargin:'600px'});
let raf;new MutationObserver(()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;if(uid())decorate()})}).observe(document.body,{childList:true,subtree:true});

/* beállítások blokk */
let prompt_;addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt_=e});
function settings(){const box=document.createElement('div');box.className='box px-set';box.innerHTML='<h3>Értesítések a listában</h3>';
  for(const [k,n] of [['like','Kedvelések'],['follow','Új követők'],['repost','Újraosztások'],['react','Sztorireakciók']]){
    const off=()=>(S.prof.noff||[]).includes(k),label=()=>`${off()?'○':'●'} ${n}`;
    box.append(btn(label(),async b=>{const l=off()?S.prof.noff.filter(x=>x!==k):[...(S.prof.noff||[]),k];S.prof.noff=l;b.textContent=label();await setDoc(ref('users',uid()),{noff:l},{merge:true})},'chip'))}
  box.append(btn('Adataim letöltése',download,'cta alt'));
  if(prompt_)box.append(btn('Watchezz telepítése a telefonra',()=>{prompt_.prompt();prompt_=null},'cta'));
  if(S.admin)box.append(btn('Admin: látogatottság és hibák',stats,'cta alt'));
  return box}

async function download(){const me=uid(),out={};say('Összegyűjtöm…');
  try{for(const c of ['users','profiles'])out[c]=(await getDoc(ref(c,me))).data();
    for(const [c,f] of [['reviews','uid'],['comments','uid'],['stories','uid'],['likes','uid'],['follows','from']])out[c]=await rows(c,f,me);
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(out,null,2)],{type:'application/json'}));a.download='watchezz-adataim.json';a.click()}catch(e){console.error(e);say('Nem sikerült a letöltés')}}

async function stats(b){try{const day=n=>new Date(Date.now()-n*864e5).toISOString().slice(0,10),v=collection(db,'visits');
  const [d,w]=await Promise.all([0,6].map(async n=>(await getDocs(query(v,where('day','>=',day(n))))).docs.map(x=>x.data().uid)));
  const er=(await getDocs(query(collection(db,'errors'),orderBy('ts','desc'),limit(20)))).docs.map(x=>x.data());
  const p=document.createElement('pre');p.style.whiteSpace='pre-wrap';p.textContent=`Ma: ${d.length} felhasználó\n7 nap alatt: ${new Set(w).size}\n\nUtolsó hibák:\n${er.map(e=>e.v+' · '+e.msg).join('\n')||'nincs'}`;b.after(p)}catch(e){console.error(e);say('Nem sikerült (közzétetted az új rules fájlt?)')}}

/* hibafigyelés (munkamenetenként legfeljebb 5) + napi látogatás */
let sent=0;const err=m=>{if(uid()&&sent++<5)add(collection(db,'errors'),{uid:uid(),msg:String(m).slice(0,300),v:navigator.userAgent.slice(0,80),ts:serverTimestamp()}).catch(()=>{})};
addEventListener('error',e=>e.message&&err(e.message+' @'+(e.filename||'').split('/').pop()+':'+e.lineno));
addEventListener('unhandledrejection',e=>e.reason?.message!=='limit'&&err(e.reason?.message||e.reason));

/* indulás belépés után: látogatás, ikon-parancs, más appból megosztás */
const q=new URLSearchParams(location.search);
const t=setInterval(()=>{if(!uid()||!S.ready)return;clearInterval(t);const day=new Date().toISOString().slice(0,10);
  setDoc(ref('visits',day+'_'+uid()),{day,uid:uid()}).catch(()=>{});
  if(q.has('new')||q.has('text')){S.tab='up';const x=[q.get('text'),q.get('url')].filter(Boolean).join(' ');if(x)S.draft.x=x;history.replaceState(history.state,'',location.pathname);render()}},700);
}
addEventListener('click',async e=>{const b=e.target.closest('[data-a="modx"]');if(!b||!S.admin||!confirm('Törlöd a tartalmat?'))return;const x=S.reports.find(r=>r.id===b.dataset.id);
  await deleteDoc(doc(db,x.type==='comment'?'comments':'stories',x.tid));await deleteDoc(doc(db,'reports',x.id));S.reports=S.reports.filter(r=>r!==x);b.closest('.urow').remove()});

/* Google-belépés felugró ablak nélkül (teljes oldalas átirányítás) */
function googleRedirect(){const r=()=>crypto.randomUUID(),st=r(),nonce=r();sessionStorage.setItem('wz_g',st+'|'+nonce);
  location.assign('https://accounts.google.com/o/oauth2/v2/auth?'+new URLSearchParams({client_id:window.WZ.GCID,redirect_uri:location.origin+location.pathname,response_type:'id_token',scope:'openid email profile',state:st,nonce,prompt:'select_account'}))}
window.googleRedirect=googleRedirect;
if(window.wzToken){const t=window.wzToken;delete window.wzToken;mfaTry(()=>signInWithCredential(auth,GoogleAuthProvider.credential(t))).catch(e=>{console.error(e);say('A Google-belépés nem sikerült')})}
