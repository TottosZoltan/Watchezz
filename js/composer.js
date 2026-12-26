/* Lépésenkénti posztoló (bejegyzés és scroll), piszkozatokkal. openComposer(api, kind, film) */
window.openComposer=(A,kind='post',film)=>{
const fresh=()=>({id:Date.now(),sel:film||null,photos:[],vid:'',s:0,x:'',sp:false,music:'',track:null,co:'',target:kind,se:film?.se||'',ep:film?.ep||'',lay:0});
const first=film?1:0;let view='post',d=fresh(),step=first,res=[],tr=null,mq='',mt,drafts=[],sug=null,busy=false,timer,q='';
const el=document.createElement('div');el.id='cmp';document.body.append(el);
const E=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const poster=p=>p?`<img src="${E(p.startsWith('http')?p:'https://image.tmdb.org/t/p/w92'+p)}" alt="" width="46">`:'<span>🎬</span>';
const db=()=>new Promise((ok,no)=>{const r=indexedDB.open('wz-drafts',1);r.onupgradeneeded=()=>r.result.createObjectStore('d',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const tx=async(mode,fn)=>{const t=(await db()).transaction('d',mode),r=fn(t.objectStore('d'));return new Promise((ok,no)=>{t.oncomplete=()=>ok(r.result);t.onerror=t.onabort=()=>no(t.error)})};
const load=()=>tx('readonly',s=>s.getAll()).then(l=>{drafts=l.filter(x=>x.uid===A.uid).reverse();if(step===0)draw()}).catch(console.error);
const saveDraft=()=>tx('readwrite',s=>s.put({...d,uid:A.uid})).then(()=>A.say('Piszkozat mentve')).catch(()=>A.say('Nem sikerült menteni'));
const TITLES=['Melyik film vagy sorozat?','Kép vagy videó','Értékelés és kritika','Egyebek','Előnézet'];
const chip=(k,t,on)=>`<button class="c ${on?'on':''}" data-k="${k}">${t}</button>`;
const media=()=>d.vid?`<video src="${E(d.vid)}" controls playsinline></video>`:d.photos.length?`<div class="car">${d.photos.map(p=>`<img src="${p}" alt="">`).join('')}</div>${d.photos.length>1?`<small>${d.photos.length} kép, lapozható</small>`:''}`:'';
const pages=[
 ()=>`<input id="q" type="search" placeholder="Film vagy sorozat keresése…" value="${E(q)}"><div id="res">${home()}</div>`,
 ()=>`${media()}<label class="c">🖼 Fotók (max. 5)<input type="file" id="ph" accept="image/*" multiple hidden></label> <label class="c">🎥 Videó<input type="file" id="vd" accept="video/*" hidden></label> ${d.photos.length||d.vid?chip('clear','Törlés'):''}<p><small>Ki is hagyhatod, ekkor a film plakátja jelenik meg.</small></p>`,
 ()=>`<div class="stars">${[1,2,3,4,5].map(n=>`<button data-k="s:${n}" class="${n<=d.s?'on':''}">★</button>`).join('')}</div>${d.sel?.mt==='tv'?`<input id="se" type="number" min="1" placeholder="Évad" value="${E(d.se)}"><input id="ep" type="number" min="1" placeholder="Rész" value="${E(d.ep)}">`:''}<textarea id="x" rows="8" maxlength="2000" placeholder="A kritikád (legalább 10 karakter)">${E(d.x)}</textarea>${chip('sp','Spoilert tartalmaz',d.sp)}`,
 ()=>`<h3>Zene</h3><input id="mq" placeholder="Dal vagy előadó (Jamendo)" value="${E(mq)}"><div id="mres">${songs()}</div><h3>Saját dallamok</h3>${chip('mu:','Nincs',!d.music&&!d.track)}${Object.entries(A.tunes).map(([k,v])=>chip('mu:'+k,'♫ '+v[0],d.music===k)).join('')}<h3>Közreműködő</h3><select id="co"><option value="">Nincs</option>${A.friends().map(([u,n])=>`<option value="${E(u)}" ${d.co===u?'selected':''}>${E(n)}</option>`).join('')}</select><h3>Hol jelenjen meg?</h3>${d.vid?'':chip('t:post','Bejegyzés',d.target==='post')}${chip('t:reel','Scroll',d.target==='reel')}${chip('t:both','Mindkettő',d.target==='both')}`,
 ()=>{const v=d.target==='both'?view:d.target==='reel'?'reel':'post';
  return `<p class="xinfo">Ezt látja, aki megnézi</p>${d.target==='both'?`<div class="xtabs">${chip('v:post','Bejegyzés nézet',v==='post')}${chip('v:reel','Scroll nézet',v==='reel')}</div>`:''}${A.render(d,v)}`}];
function songs(){return (d.track?`<p>✅ ${E(d.track.n)} · ${E(d.track.a)} ${chip('tr:x','Eltávolítás')}</p>`:'')+(tr===null?'<small>Betöltés…</small>':tr.length?tr.map((t,i)=>`<div class="r"><button data-k="tr:${i}"><span>▶ ${E(t.n)}<br><small>${E(t.a)}</small></span></button></div>`).join(''):'<small>Nincs találat vagy a zenekereső nincs beállítva.</small>')}
const songsDraw=()=>{const r=el.querySelector('#mres');if(r)r.innerHTML=songs()};
const findSongs=async()=>{try{tr=await A.music(mq)}catch(x){console.error(x);tr=[]}songsDraw()};
const cards=(l,k)=>`<div class="pg3">${l.map((m,i)=>`<button class="pc" data-k="${k}:${i}" style="${m.p?`background-image:url('${E(m.p)}')`:''}"><span>${E(m.t)}<small> ${E(m.y)}</small></span></button>`).join('')}</div>`;
function home(){if(q.trim())return cards(res,'m')+`<button class="c" data-k="own">➕ „${E(q)}” saját címként</button>`;const f=A.feat?.();
  return (drafts.length?`<h3>Piszkozatok</h3><div class="dr">${drafts.map((x,i)=>`<span><button data-k="open:${i}">${E(x.sel?.t||'Cím nélkül')} · ${x.target==='reel'?'scroll':'poszt'}</button><button data-k="rm:${i}" aria-label="Törlés">🗑</button></span>`).join('')}</div>`:'')
  +(f?`<div class="hero" data-nid="feat:${E(A.featKey())}"><button data-k="feat">${poster(f.p)}<span><small>👑 A HÉT AJÁNLATA</small><br><b>${E(f.t)}</b> ${E(f.y||'')}</span></button><button data-k="featx" aria-label="Bezárás">✕</button></div>`:'')
  +`<h3>Ajánlott most</h3>${sug?cards(sug,'g'):'<small>Betöltés…</small>'}`}
function draw(){A.stopMus();el.innerHTML=`<header>${chip('back',step>first?'‹':'✕')}<b>${TITLES[step]}</b>${step?chip('draft','Mentés piszkozatba'):'<span></span>'}</header><progress max="5" value="${step+1}"></progress><main>${pages[step]()}</main>${step===4?'<footer><button id="pub" data-k="hold"><i></i><span>Tartsd nyomva a közzétételhez</span></button></footer>':step?'<footer><button class="next" data-k="next">Tovább</button></footer>':''}`;if(step===4)A.hydrate(el)}
const go=n=>{step=n;draw();if(n===3&&tr===null)findSongs()};
const check=()=>step===2&&(!d.s?'Válassz értékelést':d.x.trim().length<10&&'Írj legalább 10 karaktert');
el.oninput=e=>{const{id,value}=e.target;if(id==='q'){q=value;clearTimeout(timer);timer=setTimeout(async()=>{try{res=await A.search(q)}catch(x){console.error(x);res=[]}const r=el.querySelector('#res');if(r)r.innerHTML=home()},350)}else if(id==='mq'){mq=value;clearTimeout(mt);mt=setTimeout(findSongs,400)}else if(['x','se','ep','co'].includes(id))d[id]=value};
el.onchange=async e=>{const t=e.target,files=[...t.files||[]];if(!files.length)return;if(busy)return;busy=true;
  try{if(t.id==='ph'){for(const f of files){const p=await A.shrink(f);if(d.photos.length>=5||d.photos.join('').length+p.length>900000){A.say('Nem fért be minden kép');break}d.photos.push(p)}d.vid=''}
    else{const u=await A.upload(files[0]);if(u){d.vid=u;d.photos=[];if(d.target==='post')d.target='reel'}}}catch(x){console.error(x);A.say('Nem sikerült feltölteni')}busy=false;if(el.isConnected)draw()};
el.onclick=async e=>{e.stopPropagation();const sp=e.target.closest('.xpv .spoil');if(sp)return sp.classList.remove('spoil');if(e.target.closest('.xpv'))return;const b=e.target.closest('[data-k]');if(!b)return;const[k,v]=b.dataset.k.split(/:(.*)/);
  if(k==='hold')return;
  if(k==='back'){if(step>first)return go(step-1);return el.remove()}
  if(k==='lay')d.lay=+v;if(k==='v')view=v;
  if(k==='draft')return saveDraft();
  if(k==='next'){if(busy)return A.say('Még töltődik…');const err=check();return err?A.say(err):go(step+1)}
  if(k==='m'){d.sel=res[v];return go(1)}
  if(k==='feat'){d.sel={g:'',...A.feat()};return go(1)}
  if(k==='featx')A.dismissFeat();
  if(k==='g'){d.sel=sug[v];return go(1)}
  if(k==='own'){d.sel={tid:0,t:q.trim(),y:'',p:''};return go(1)}
  if(k==='open'){d={lay:0,...drafts[v]};return go(d.sel?1:0)}
  if(k==='rm'){await tx('readwrite',s=>s.delete(drafts[v].id));return load()}
  if(k==='clear'){d.photos=[];d.vid=''}
  if(k==='s')d.s=+v;if(k==='sp')d.sp=!d.sp;if(k==='t')d.target=v;
  if(k==='tr'){A.stopMus();d.track=v==='x'?null:tr[v];d.music='';if(d.track)A.preview(d.track.u);return songsDraw()}
  if(k==='mu'){d.track=null;d.music=v;draw();if(v)A.play(v,el.querySelector(`[data-k="mu:${v}"]`));return}
  draw()};
/* hosszú nyomás a közzétételhez */
let hold;const stop=()=>{clearTimeout(hold);el.querySelector('#pub')?.classList.remove('go')};
el.onpointerdown=e=>{const b=e.target.closest('#pub');if(!b||busy)return;b.classList.add('go');hold=setTimeout(async()=>{busy=true;try{if(await A.publish(d)){await tx('readwrite',s=>s.delete(d.id)).catch(console.error);el.remove()}}catch(x){console.error(x);A.say('Nem sikerült közzétenni')}busy=false;stop()},1500)};
el.onpointerup=el.onpointercancel=el.onpointerout=stop;el.oncontextmenu=e=>e.target.closest('#pub')&&e.preventDefault();
el.innerHTML='';draw();load();A.suggest?.().then(l=>{sug=l}).catch(()=>{sug=[]}).then(()=>{const r=el.querySelector('#res');if(r&&!q.trim())r.innerHTML=home()})};
document.head.insertAdjacentHTML('beforeend',`<style>#cmp{position:fixed;inset:0;z-index:998;background:var(--bg,#111);color:var(--ink,#fff);display:flex;flex-direction:column;padding:env(safe-area-inset-top,0px) 0 env(safe-area-inset-bottom,0px)}
#cmp header{display:flex;justify-content:space-between;align-items:center;padding:8px 12px}#cmp progress{width:100%;height:4px;accent-color:var(--ac,#2f6bff)}#cmp main{flex:1;overflow-y:auto;padding:14px}#cmp footer{padding:10px 14px}
#cmp button:not(:where(.xpv *)),#cmp input,#cmp textarea,#cmp select,#cmp .c{font:inherit;color:inherit;background:var(--card,#222);border:1px solid var(--line,#444);border-radius:14px;padding:10px 14px}#cmp input:not([type=file]),#cmp textarea,#cmp select{width:100%;box-sizing:border-box;margin-bottom:10px}
#cmp .c{display:inline-block;margin:0 6px 8px 0}#cmp .on:not(:where(.xpv *)),#cmp .next,#cmp #pub{background:var(--ac,#2f6bff);color:#fff}#cmp .next,#cmp #pub{width:100%}
#cmp .r{display:flex;gap:6px;margin-bottom:6px}#cmp .r>button:first-child{flex:1;display:flex;gap:10px;align-items:center;text-align:left}#cmp .stars button{font-size:30px;margin:0 4px 10px 0}
#cmp .car{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;gap:6px}#cmp .car img{flex:0 0 100%;width:100%;max-height:55vh;object-fit:contain;scroll-snap-align:center}#cmp video:not(:where(.xpv *)){width:100%;max-height:55vh}
#cmp #pub{position:relative;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none}#cmp #pub i{position:absolute;inset:0;width:0;background:#0006}#cmp #pub.go i{width:100%;transition:width 1.5s linear}#cmp #pub span{position:relative}</style>`);
