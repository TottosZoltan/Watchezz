/* Nyilvános profiloldal (u.html) adatai és a profil megosztása QR-kóddal.
   A public/{uid} dokumentumba csak az kerül, amit belépés nélkül is bárki láthat. */
let pubLast='',pubErr=false,pubBusy=null,pubStop=false;
const pubUrl=u=>new URL('u.html?u='+encodeURIComponent(u),location.origin+location.pathname).href;
const appUrl=u=>location.origin+location.pathname+'#u='+encodeURIComponent(u);
const isPub=()=>S.prof.type!=='viewer'&&S.prof.pubWeb!==false&&!S.banned;
const tmu=u=>/^https:\/\/image\.tmdb\.org\/t\/p\/w\d+\/[\w.-]+$/.test(u)?u:'';
const pimg=u=>typeof u==='string'&&/^(data:image\/(jpeg|png|webp);base64,|https:\/\/)/.test(u)?u:'';
function pubDoc(){const me=S.user.uid,p=S.pf[me]||{},pins=p.pins||[];
  const mini=m=>({t:String(m.t||''),y:m.y||'',p:tmu(m.p),tid:m.tid||0,mt:m.mt||'movie'});
  const o={name:p.name||'',tag:p.tag||'',photo:pimg(cur(p,'photo')),cover:pimg(cur(p,'cover')),bio:p.bio||'',mood:p.mood||'',link:p.link||'',quote:p.quote||'',genres:(p.showG??1)?p.genres||[]:[],
    top4:(p.top4||[]).slice(0,4).map(mini),
    lists:(p.lists||[]).map(l=>({n:l.n,d:l.d||'',cv:okCv(l.cv)?l.cv:'',col:lcol(l),num:!!l.num,items:l.items.map(mini)})),
    reviews:S.reviews.filter(r=>r.uid===me).sort((a,b)=>(pins.includes(b.id)?1:0)-(pins.includes(a.id)?1:0)||sec(b)-sec(a)).slice(0,30).map(r=>({t:r.t||'',y:r.y||'',p:tmu(r.p),s:r.s||0,x:r.x||'',spoil:!!r.spoil,ts:Math.round(sec(r)*1000)||0,...(r.se?{se:r.se,ep:r.ep}:{})}))};
  /* egy Firestore-dokumentum legfeljebb 1 MB */
  if(new Blob([JSON.stringify(o)]).size>9e5)o.lists.forEach(l=>{if(l.cv.startsWith('data:'))l.cv=''});
  return o}
async function syncPublic(){while(pubBusy)await pubBusy;
  if(pubStop||!S.ready||!S.user||!S.prof?.done||!S.pf[S.user.uid])return;
  const me=S.user.uid,on=isPub(),o=on?pubDoc():null,h=me+(on?JSON.stringify(o):'off');if(h===pubLast)return;
  pubBusy=(async()=>{try{if(on)await setDoc(doc(db,'public',me),o);else await deleteDoc(doc(db,'public',me));pubErr=false}catch(e){console.error(e);pubErr=true}pubLast=h})();
  await pubBusy;pubBusy=null}
/* saját fiók törlésekor a háttérszinkron se írja vissza */
const unpublish=async u=>{if(u===S.user?.uid){pubStop=true;await pubBusy}return deleteDoc(doc(db,'public',u)).catch(console.error)};
setInterval(()=>syncPublic().catch(console.error),5000);
function qrCanvas(url,uid){const q=qrcode(0,'M');q.addData(url);q.make();const n=q.getModuleCount(),p=S.pf[uid]||{},c=document.createElement('canvas'),x=c.getContext('2d');c.width=720;c.height=880;
  x.fillStyle='#fff';x.fillRect(0,0,720,880);const k=Math.floor(600/n),o=(720-k*n)/2;x.fillStyle='#15121b';
  for(let r=0;r<n;r++)for(let i=0;i<n;i++)if(q.isDark(r,i))x.fillRect(o+i*k,o+r*k,k,k);
  x.textAlign='center';x.font='800 44px system-ui,sans-serif';x.fillText(p.name||'Watchezz',360,740,640);x.fillStyle='#716b7a';x.font='28px system-ui,sans-serif';if(p.tag)x.fillText('@'+p.tag,360,786,640);x.fillStyle='#2f6bff';x.font='800 28px system-ui,sans-serif';x.fillText('Watchezz',360,842);return c}
async function showQR(uid){const own=uid===S.user.uid;await lazy('qr');await ensurePf([uid]);let web=false;
  if(own){await syncPublic();web=isPub()&&!pubErr}else if(!isPriv(uid))try{web=(await getDoc(doc(db,'public',uid))).exists()}catch(e){console.error(e)}
  const url=web?pubUrl(uid):appUrl(uid),c=qrCanvas(url,uid);$('qrm')?.remove();
  const why=web?'Beolvasva a profil belépés nélkül is megnézhető.':own&&S.prof.type==='viewer'?'Néző (privát) fiók: a kód az appban nyitja meg a profilodat, nyilvános weboldal nincs.':own&&S.prof.pubWeb===false?'A nyilvános weboldal ki van kapcsolva: a kód az appban nyitja meg a profilt.':own?'A nyilvános weboldal most nem érhető el, a kód az appban nyitja meg a profilt.':'A kód az appban nyitja meg a profilt.';
  const m=document.createElement('div');m.id='qrm';m.innerHTML=`<div class="in"><img alt="QR-kód a profilhoz" src="${c.toDataURL('image/png')}" data-url="${E(url)}"><p class="meta">${why}</p>${own&&S.prof.type!=='viewer'?`<button class="chip ${S.prof.pubWeb===false?'':'on'}" data-q="web">${S.prof.pubWeb===false?'Nyilvános weboldal: ki':'✓ Nyilvános weboldal: be'}</button>`:''}<button class="cta" data-q="save">QR-kód küldése képként</button><button class="cta alt" data-q="x">Bezárás</button></div>`;document.body.append(m);
  m.onclick=async e=>{if(e.target===m)return m.remove();const k=e.target.closest('[data-q]')?.dataset.q;if(!k)return;
    if(k==='x')return m.remove();
    if(k==='web'){S.prof.pubWeb=S.prof.pubWeb===false;await saveProf();return showQR(uid)}
    const blob=await new Promise(r=>c.toBlob(r,'image/png')),file=new File([blob],`watchezz-${S.pf[uid]?.tag||'qr'}.png`,{type:'image/png'});
    const dl=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)};
    if(navigator.canShare?.({files:[file]}))try{await navigator.share({files:[file]})}catch(x){if(x.name!=='AbortError')dl()}else dl()}}
