/* plus2.js: szobák (filmest, klub, közös lista, kérdés, spoilerszoba, tippjáték), évösszegző, kártyák, premierek, kihívások */
{
const me=()=>S.user.uid, D=(...p)=>doc(db,...p), list=async q=>(await getDocs(q)).docs.map(d=>({id:d.id,...d.data()}));
const TYPES={night:'🍿 Filmest',club:'🎭 Klub',list:'📝 Közös lista',ask:'❓ Mit nézzek?',tip:'🏆 Tippjáték'};
const wl=()=>Object.entries(S.prof.wl||{});
let box;
const h=(html)=>{if(!box){box=document.createElement('div');box.className='p2';document.body.append(box)}box.innerHTML=`<button class="ghost" data-p="close">✕ Bezárás</button>${html}`;box.scrollTop=0};
const b=(p,t,v='',c='chip')=>`<button class="${c}" data-p="${p}" data-v="${E(v)}">${t}</button>`;
const safe=f=>(...a)=>f(...a).catch(e=>{console.error(e);say(e.code==='permission-denied'?'Nincs jogosultság (frissítsd a rules fájlt)':'Nem sikerült')});

function hub(){h(`<h2>Közösség</h2><div>${b('rooms','Szobáim')}${b('open','Klubok felfedezése')}${b('eps','Spoilerzáras szobák')}${b('year','Évösszegző')}${b('prem','Premierek')}${b('chal','Heti kihívások')}</div>`)}
const rows=l=>l.map(r=>`<div class="res">${b('room',`${(TYPES[r.type]||'📺').split(' ')[0]} ${E(r.name)}`,r.id,'ghost')}</div>`).join('');
async function mine(){const l=await list(query(collection(db,'rooms'),where('m','array-contains',me())));
  h(`<h2>Szobáim</h2>${rows(l)||'<p class="meta">Még nincs szobád.</p>'}<h3>Új szoba</h3><input id="p2n" maxlength="60" placeholder="Név, pl. Pénteki filmest"><div>${Object.entries(TYPES).map(([k,v])=>b('new',v,k)).join('')}</div>`)}
async function open(){const l=await list(query(collection(db,'rooms'),where('open','==',true),limit(50)));h(`<h2>Klubok</h2>${rows(l)||'<p class="meta">Még nincs klub. Hozz létre egyet a Szobáim alatt.</p>'}`)}

async function room(id){const r=(await getDoc(D('rooms',id))).data(),u=me();
  if(!r.m.includes(u)&&r.open){await updateDoc(D('rooms',id),{m:[...r.m,u]});r.m.push(u)}
  const it=await list(collection(db,'rooms',id,'items')),yes=x=>Object.values(x.v||{}).filter(Boolean).length;
  await ensurePf([...it.map(x=>x.uid),...r.m]);
  const win=it.filter(x=>x.win),score=r.m.map(m=>[m,win.filter(x=>x.v?.[m]).length]).sort((a,c)=>c[1]-a[1]);
  if(r.type!=='ep'&&r.type!=='club')it.sort((a,c)=>yes(c)-yes(a));else it.sort((a,c)=>(a.ts?.seconds||0)-(c.ts?.seconds||0));
  const inv=r.uid===u&&!r.open?[...S.following].filter(x=>!r.m.includes(x)):[];await ensurePf(inv);
  h(`<h2>${E(r.name)}</h2><p class="meta">${r.m.map(m=>E(S.pf[m]?.name||'?')).join(', ')}</p>
${it.map(x=>`<div class="res"><div style="flex:1"><b>${E(x.x)}</b><br><small>${E(S.pf[x.uid]?.name||'?')}${x.win?' · ✅ nyert':''}${r.type==='night'&&r.m.length>1&&yes(x)===r.m.length?' · 🎉 mindenki benne van':''}</small></div>${r.type==='ep'?'':b('vote',`${x.v?.[u]?'♥':'♡'} ${yes(x)}`,x.id)}${r.type==='tip'&&r.uid===u?b('win','Nyertes',x.id):''}</div>`).join('')||'<p class="meta">Még üres.</p>'}
<input id="p2x" maxlength="200" placeholder="${r.type==='tip'?'Kategória: jelölt':r.type==='ep'||r.type==='club'?'Írj valamit…':'Film vagy sorozat címe'}">${b('add','Hozzáadás',id,'cta')}
${r.type==='tip'&&win.length?`<h3>Ranglista</h3>${score.map(([m,n])=>`<p>${E(S.pf[m]?.name||'?')}: ${n}</p>`).join('')}`:''}
${inv.length?`<h3>Meghívás</h3>${inv.map(x=>b('inv','+ '+E(S.pf[x]?.name||'?'),x)).join('')}`:''}`);
  box.dataset.room=id}

/* spoilerzár: csak az a rész nyílik meg, ameddig a listád szerint eljutottál */
function eps(){const l=wl().filter(([,w])=>w.mt==='tv'&&w.ep>0);
  h(`<h2>Spoilerzáras szobák</h2>${l.map(([k,w])=>`<h3>${E(w.t)} · ${w.s||1}. évad</h3><div>${Array.from({length:w.ep},(_,i)=>b('ep',`${i+1}. rész`,`${k}|${w.s||1}|${i+1}`)).join('')}</div>`).join('')||'<p class="meta">Jelöld a listádon egy sorozatnál, hol tartasz.</p>'}`)}
async function ep(v){const [k,s,e]=v.split('|'),id=`ep_${k}_${s}_${e}`,d=await getDoc(D('rooms',id));
  if(!d.exists())await setDoc(D('rooms',id),{type:'ep',name:`${S.prof.wl[k].t} – ${s}. évad ${e}. rész`,uid:me(),m:[me()],open:true});
  await room(id)}

/* kép kártya */
async function card(title,lines,poster){const c=document.createElement('canvas');c.width=1080;c.height=1920;const g=c.getContext('2d');
  g.fillStyle='#14121c';g.fillRect(0,0,1080,1920);g.textAlign='center';g.fillStyle='#fff';let y=200;
  if(poster){try{const i=new Image();i.crossOrigin='anonymous';i.src=poster.replace('/w500/','/w780/');await i.decode();g.drawImage(i,190,150,700,1050);y=1330}catch{}}
  const text=(t,size)=>{g.font=`700 ${size}px system-ui`;let l='';for(const w of String(t).split(' ')){if(l&&g.measureText(l+' '+w).width>940){g.fillText(l,540,y);y+=size*1.3;l=w}else l=l?l+' '+w:w}g.fillText(l,540,y);y+=size*1.6};
  text(title,72);lines.forEach(t=>text(t,46));g.font='700 40px system-ui';g.fillStyle='#aaa';g.fillText('Watchezz',540,1860);
  const f=new File([await new Promise(r=>c.toBlob(r,'image/png'))],'watchezz.png',{type:'image/png'});
  if(navigator.canShare?.({files:[f]}))return navigator.share({files:[f]}).catch(()=>{});
  const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click()}

let yd;
async function year(){const Y=new Date().getFullYear(),seen=wl().filter(([,w])=>w.st==='seen'&&new Date(w.d).getFullYear()===Y);
  const rv=(await list(query(collection(db,'reviews'),where('uid','==',me())))).filter(r=>new Date((r.ts?.seconds||0)*1000).getFullYear()===Y);
  const n={};rv.forEach(r=>r.g&&(n[r.g]=(n[r.g]||0)+1));const top=Object.keys(n).sort((a,c)=>n[c]-n[a])[0],best=[...rv].sort((a,c)=>c.s-a.s)[0];
  yd=[`Az én ${Y}-os évem`,[`${seen.length} megnézett cím`,`${rv.length} kritika`,top?`Kedvenc műfaj: ${top}`:'',best?`Kedvenc: ${best.t}`:''].filter(Boolean),best?.p];
  h(`<h2>${yd[0]}</h2>${yd[1].map(t=>`<p>${E(t)}</p>`).join('')}${b('yshare','Kártya megosztása','','cta')}`)}

async function premieres(){const now=Date.now(),out=[];
  await Promise.all(wl().filter(([,w])=>w.st==='want'||w.mt==='tv').slice(0,30).map(async([k,w])=>{try{const tv=k.startsWith('tv'),d=await api(`${tv?'tv':'movie'}/${k.replace(/\D/g,'')}`),x=tv?d.next_episode_to_air?.air_date:d.release_date;
    const diff=(Date.parse(x)-now)/864e5;if(diff>-7&&diff<60)out.push([x,w.t,tv?'új rész':'premier'])}catch{}}));
  return out.sort()}
const premHTML=l=>l.map(([d,t,k])=>`<p><b>${E(t)}</b> · ${k}: ${new Date(d).toLocaleDateString('hu-HU')}</p>`).join('');

function chal(){const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-(d.getDay()+6)%7);
  const s=wl().map(x=>x[1]).filter(w=>w.st==='seen'&&w.d>=+d);
  h(`<h2>Heti kihívások</h2>${[['Nézz meg 2 címet',s.length>=2],['Nézz meg egy 2000 előttit',s.some(w=>+String(w.y).slice(0,4)<2000)],['Nézz meg egy sorozatot',s.some(w=>w.mt==='tv')]].map(([t,ok])=>`<p>${ok?'🏅':'⬜'} ${t}</p>`).join('')}<p class="meta">A listádon „Megnéztem”-nek jelölt címek számítanak, hétfőtől.</p>`)}

const act={close:async()=>{box.remove();box=null},rooms:mine,open,eps:async()=>eps(),ep,room,year,yshare:async()=>card(...yd),chal:async()=>chal(),
  prem:async()=>{say('Keresem…');h(`<h2>Premierek</h2>${premHTML(await premieres())||'<p class="meta">Nincs közelgő premier a listádon.</p>'}`)},
  new:async type=>{const name=$('p2n').value.trim();if(!name)return say('Adj nevet');const r=await addDoc(collection(db,'rooms'),{type,name,uid:me(),m:[me()],open:type==='club',ts:serverTimestamp()});await room(r.id)},
  add:async id=>{const x=$('p2x').value.trim();if(!x)return;await addDoc(collection(db,'rooms',id,'items'),{uid:me(),x,v:{},ts:serverTimestamp()});await room(id)},
  inv:async u=>{const id=box.dataset.room,m=(await getDoc(D('rooms',id))).data().m;await updateDoc(D('rooms',id),{m:[...m,u]});await room(id)},
  vote:async i=>{const id=box.dataset.room,ref=D('rooms',id,'items',i),x=(await getDoc(ref)).data();await updateDoc(ref,{['v.'+me()]:!x.v?.[me()]});await room(id)},
  win:async i=>{const id=box.dataset.room,ref=D('rooms',id,'items',i);await updateDoc(ref,{win:!(await getDoc(ref)).data().win});await room(id)}};

addEventListener('click',e=>{const t=e.target.closest('[data-p]');if(!t)return;e.stopPropagation();
  if(t.dataset.p==='hub')return hub();
  if(t.dataset.p==='rcard'){const r=R(t.dataset.v);return r&&safe(card)(r.t,['★'.repeat(Math.round(r.s||0)),r.spoil?'':(r.x||'').slice(0,120),'— '+r.a],r.p)}
  safe(act[t.dataset.p])(t.dataset.v)},true);

let done;new MutationObserver(()=>{if(!inApp())return;
  const top=document.querySelector('#app .chips.top2');if(top&&!top.querySelector('[data-p]'))top.insertAdjacentHTML('afterbegin',b('hub','👥 Közösség'));
  for(const s of document.querySelectorAll('[data-a="share"][data-id]:not([data-pc])')){s.dataset.pc=1;s.insertAdjacentHTML('afterend',`<button class="ghost" data-p="rcard" data-v="${E(s.dataset.id)}" aria-label="Értékeléskártya">🖼️</button>`)}
  if(!done&&S.ready&&S.prof.wl){done=1;premieres().then(l=>{const soon=l.filter(x=>Date.parse(x[0])-Date.now()<2*864e5&&Date.parse(x[0])>Date.now()-864e5);if(soon.length)say('🎬 Most jön: '+soon.map(x=>x[1]).join(', '))}).catch(console.error)}
}).observe(document.body,{childList:true,subtree:true});
}
