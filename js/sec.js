/* Belépés és biztonság: jelkulcs (passkey) és kétlépcsős megerősítés (hitelesítő alkalmazás).
   A jelkulcsot a telefon vagy a jelszókezelő őrzi, az app nem látja a titkos felét. */
const PKURL=()=>window.WZ?.PASSKEY||'';
const pkOk=()=>!!(PKURL()&&window.PublicKeyCredential);
const b64u=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const unb64u=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
async function pkCall(path,body={}){const r=await fetch(PKURL()+path,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});
  const o=await r.json().catch(()=>({}));if(!r.ok)throw Error(o.error||'A szolgáltatás nem elérhető');return o}
const tok=()=>S.user.getIdToken();
/* a belépőképernyőn előre lekérjük a kihívást, hogy a koppintásra azonnal nyíljon a jelszókezelő */
let pkNext=null,pkAt=0;
const pkPrepare=()=>{if(!pkOk()||Date.now()-pkAt<2e5)return pkNext;pkAt=Date.now();pkNext=pkCall('/login/options');pkNext.catch(()=>pkAt=0);return pkNext};
async function pkLogin(){try{const o=await pkPrepare();pkAt=0;
    const c=await navigator.credentials.get({publicKey:{challenge:unb64u(o.challenge),rpId:o.rpId,userVerification:'required'}}),r=c.response;
    const{token}=await pkCall('/login/verify',{id:c.id,clientDataJSON:b64u(r.clientDataJSON),authData:b64u(r.authenticatorData),signature:b64u(r.signature)});
    await signInWithCustomToken(auth,token)}catch(e){pkAt=0;if(e.name!=='NotAllowedError'){console.error(e);say(e.message||'Nem sikerült belépni')}}}
async function pkAdd(){const o=await pkCall('/reg/options',{token:await tok()});
  const c=await navigator.credentials.create({publicKey:{challenge:unb64u(o.challenge),rp:o.rp,user:{...o.user,id:unb64u(o.user.id)},pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],
    authenticatorSelection:{residentKey:'required',requireResidentKey:true,userVerification:'required'},excludeCredentials:o.exclude.map(id=>({type:'public-key',id:unb64u(id)}))}}),r=c.response;
  const ua=navigator.userAgent,label=(/iPhone|iPad/.test(ua)?'iPhone/iPad':/Android/.test(ua)?'Android':/Mac/.test(ua)?'Mac':/Windows/.test(ua)?'Windows':'Eszköz')+' · '+new Date().toLocaleDateString('hu-HU');
  await pkCall('/reg/verify',{token:await tok(),label,id:c.id,alg:r.getPublicKeyAlgorithm(),publicKey:b64u(r.getPublicKey()),authData:b64u(r.getAuthenticatorData()),clientDataJSON:b64u(r.clientDataJSON)})}
const pkForget=async()=>{if(PKURL())try{await pkCall('/del',{token:await tok(),id:'*'})}catch(e){console.error(e)}};

/* kis ablak a fentiekhez */
function secBox(html,onClick){$('sec')?.remove();const m=document.createElement('div');m.id='sec';m.innerHTML=`<div class="in">${html}</div>`;document.body.append(m);
  m.onclick=async e=>{e.stopPropagation();const b=e.target.closest('[data-s]');if(!b||b.disabled)return;b.disabled=true;try{await onClick(b.dataset.s,b)}catch(x){console.error(x);say(secErr(x))}b.disabled=false};return m}
const secErr=x=>({'auth/invalid-verification-code':'Rossz kód. Nézd meg a hitelesítő alkalmazásban.','auth/requires-recent-login':'Ehhez előbb lépj ki, majd lépj be újra.','auth/unsupported-first-factor':'Jelkulcsos belépés után ez nem állítható be. Lépj ki, és lépj be Google-lel vagy e-mail-jelszóval.','auth/unverified-email':'Előbb erősítsd meg az e-mail-címedet.','auth/operation-not-allowed':'A kétlépcsős belépés még nincs bekapcsolva.','auth/too-many-requests':'Túl sok próbálkozás, várj egy kicsit.'})[x.code]||(x.message==='recent'?'Ehhez előbb lépj ki, majd lépj be újra.':x.name==='NotAllowedError'?'Megszakítva':x.message||'Nem sikerült');
const codeInput='<input id="otp" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="6 számjegy" style="text-align:center;font-size:22px;letter-spacing:6px">';
const code=()=>$('otp').value.replace(/\D/g,'');

/* belépéskor: a fiók második lépést kér */
function mfaSignIn(err){const res=getMultiFactorResolver(auth,err),hint=res.hints.find(h=>h.factorId===TotpMultiFactorGenerator.FACTOR_ID);
  if(!hint){say('Ehhez a fiókhoz más fajta második lépés tartozik');return}
  secBox(`<h3>Kétlépcsős belépés</h3><p class="meta">Írd be a hitelesítő alkalmazás 6 számjegyű kódját.</p>${codeInput}<button class="cta" data-s="ok">Belépés</button><button class="cta alt" data-s="x">Mégse</button>`,async s=>{
    if(s==='x')return $('sec').remove();if(code().length!==6)return say('6 számjegy kell');
    await res.resolveSignIn(TotpMultiFactorGenerator.assertionForSignIn(hint.uid,code()));$('sec')?.remove()});$('otp').focus()}
const mfaTry=async fn=>{try{await fn()}catch(e){if(e.code==='auth/multi-factor-auth-required')return mfaSignIn(e);throw e}};

/* kinek és mikor: a kritikusnak 2 és 5 bejegyzésnél ajánljuk, 10-től kötelező */
const factors=()=>auth.currentUser?multiFactor(auth.currentUser).enrolledFactors:[];
const critCount=()=>S.reviews.filter(r=>r.uid===S.user.uid).length;
const mfaWanted=()=>!!(S.cfg?.mfa&&S.user&&S.prof?.type!=='viewer'&&!factors().length);
const mfaBlocked=()=>mfaWanted()&&critCount()>=10;
const mfaStage=n=>n>=10?10:n>=5?5:n>=2?2:0;
setInterval(async()=>{if(!S.ready||!S.prof?.done||!mfaWanted()||$('sec')||$('cmp')||$('sted'))return;
  const st=mfaStage(critCount());if(!st||st<=(S.prof.mfaAsk||0))return;S.prof.mfaAsk=st;try{await saveProf()}catch(e){console.error(e)}mfaDialog(st)},4000);
function mfaDialog(st=mfaStage(critCount())){const must=st>=10;
  secBox(`<h3>${must?'Kétlépcsős belépés szükséges':'Védd meg a fiókodat'}</h3><p class="meta">${must?'10 bejegyzés fölött a kritikus fiókoknál kötelező. Amíg nincs bekapcsolva, nem tehetsz közzé új kritikát, reelt és sztorit. Olvasni, kedvelni és kommentelni továbbra is tudsz.':`Már ${critCount()} bejegyzésed van. A kétlépcsős belépéssel akkor sem férnek hozzá a fiókodhoz, ha valaki megszerzi a jelszavadat. ${st===5?'10 bejegyzéstől kötelező lesz.':''}`}</p><button class="cta" data-s="on">Beállítom most</button><button class="cta alt" data-s="x">${must?'Bezárás':'Később'}</button>`,async s=>{if(s==='x')return $('sec').remove();await mfaSetup()})}

/* bekapcsolás: e-mail megerősítése, QR-kód, ellenőrző kód */
async function mfaSetup(){const u=auth.currentUser;await u.reload();
  if(!u.emailVerified)return secBox(`<h3>Előbb erősítsd meg az e-mailed</h3><p class="meta">Küldünk egy levelet ide: ${E(u.email||'')}. Kattints a benne lévő linkre, aztán gyere vissza.</p><button class="cta" data-s="send">Levél küldése</button><button class="cta alt" data-s="done">Megerősítettem</button><button class="cta alt" data-s="x">Mégse</button>`,async s=>{
    if(s==='x')return $('sec').remove();if(s==='send'){await sendEmailVerification(u);return say('Elküldtük, nézd meg a spam mappát is')}
    await u.reload();if(!u.emailVerified)return say('Még nincs megerősítve');await u.getIdToken(true);await mfaSetup()});
  const secret=await TotpMultiFactorGenerator.generateSecret(await multiFactor(u).getSession()),url=secret.generateQrCodeUrl(u.email,'Watchezz');
  await lazy('qr');const q=qrcode(0,'M');q.addData(url);q.make();
  secBox(`<h3>Kétlépcsős belépés</h3><p class="meta">1. Vedd fel a hitelesítő alkalmazásba vagy a jelszókezelődbe.</p><a class="cta" href="${E(url)}" style="display:block;text-decoration:none">Megnyitás ezen az eszközön</a><p class="meta">vagy olvasd be egy másikkal:</p><img alt="QR-kód a hitelesítő alkalmazáshoz" src="${q.createDataURL(5,8)}" style="width:200px"><p class="meta" style="overflow-wrap:anywhere">Kézi kulcs: ${E(secret.secretKey)}</p><p class="meta">2. Írd be a kapott kódot.</p>${codeInput}<button class="cta" data-s="ok">Bekapcsolás</button><button class="cta alt" data-s="x">Mégse</button>`,async s=>{
    if(s==='x')return $('sec').remove();if(code().length!==6)return say('6 számjegy kell');
    await multiFactor(u).enroll(TotpMultiFactorGenerator.assertionForEnrollment(secret,code()),'Hitelesítő alkalmazás');$('sec').remove();say('A kétlépcsős belépés bekapcsolva')})}

/* a beállításokból nyíló ablak */
async function secMenu(){let keys=[],err='';if(PKURL())try{keys=(await pkCall('/list',{token:await tok()})).keys}catch(e){err=e.message}
  const f=factors(),two=S.cfg?.mfa,adm=S.admin&&PKURL();
  secBox(`<h3>Belépés és biztonság</h3><label>Jelkulcs (egy érintéses belépés)</label>${pkOk()?`${keys.map(k=>`<div class="res"><div style="flex:1;text-align:left">🔑 ${E(k.label)}</div><button class="del" data-s="del:${E(k.id)}" aria-label="Törlés">✕</button></div>`).join('')}${err?`<p class="meta">${E(err)}</p>`:''}<button class="cta" data-s="add">Jelkulcs mentése</button><p class="meta">A telefonod vagy jelszókezelőd őrzi, neked semmit nem kell megjegyezni.</p>`:'<p class="meta">Itt még nem elérhető.</p>'}
    ${f.length||two||adm?'<label>Kétlépcsős megerősítés</label>':''}${f.length?'<p class="meta">✓ Bekapcsolva</p><button class="cta alt" data-s="off">Kikapcsolás</button>':two?'<button class="cta alt" data-s="on">Bekapcsolás</button>':adm?'<p class="meta">Félretéve (lásd egyeb/KESOBB.txt).</p>':''}
    ${adm?`<button class="cta alt" data-s="adm">${two?'Admin: kétlépcsős követelmény leállítása':'Admin: kétlépcsős bevezetése mindenkinek'}</button>`:''}<button class="cta alt" data-s="x">Bezárás</button>`,async s=>{
    if(s==='x')return $('sec').remove();
    if(s==='add'){await pkAdd();say('Jelkulcs elmentve');return secMenu()}
    if(s.startsWith('del:')){if(!confirm('Törlöd ezt a jelkulcsot?'))return;await pkCall('/del',{token:await tok(),id:s.slice(4)});return secMenu()}
    if(s==='on')return mfaSetup();
    if(s==='off'){if(!confirm('Kikapcsolod a kétlépcsős belépést?'))return;await multiFactor(auth.currentUser).unenroll(factors()[0]);return secMenu()}
    if(s==='adm'){if(!two)await pkCall('/enable-totp',{token:await tok()});await setDoc(doc(db,'config','app'),{mfa:!two},{merge:true});S.cfg={...S.cfg,mfa:!two};say(two?'Leállítva':'Bevezetve');return secMenu()}})}
/* admin: elveszett hitelesítő alkalmazás */
async function mfaReset(uid){if(!confirm('Törlöd ennek a felhasználónak a kétlépcsős beállítását? Csak akkor tedd, ha biztosan ő kérte.'))return;
  try{await pkCall('/reset-mfa',{token:await tok(),uid});say('Törölve')}catch(e){say(e.message)}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-sec]');if(!b)return;const a=b.dataset.sec;if(a==='menu')secMenu();else if(a==='pk')pkLogin();else if(a==='reset')mfaReset(b.dataset.u)});
