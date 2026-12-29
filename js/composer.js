/* Lépésenkénti posztoló (bejegyzés és scroll), piszkozatokkal. openComposer(api, kind, film) */
window.openComposer=(A,kind='post',film,edit)=>{
const fresh=()=>({id:Date.now(),sel:film||null,gal:null,pos:{},vpos:null,vid:'',s:0,x:'',sp:false,music:'',track:null,co:'',target:kind,se:film?.se||'',ep:film?.ep||'',lay:0});
const first=film||edit?1:0;let view=edit?.target==='reel'?'reel':'post',d={...fresh(),...edit},step=first,res=[],tr=null,mq='',mt,drafts=[],sug=null,busy=false,timer,q='';
const el=document.createElement('div');el.id='cmp';document.body.append(el);
const E=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const poster=p=>p?`<img src="${E(p.startsWith('http')?p:'https://image.tmdb.org/t/p/w92'+p)}" alt="" width="46">`:'<span>🎬</span>';
const db=()=>new Promise((ok,no)=>{const r=indexedDB.open('wz-drafts',1);r.onupgradeneeded=()=>r.result.createObjectStore('d',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const tx=async(mode,fn)=>{const t=(await db()).transaction('d',mode),r=fn(t.objectStore('d'));return new Promise((ok,no)=>{t.oncomplete=()=>ok(r.result);t.onerror=t.onabort=()=>no(t.error)})};
const load=()=>tx('readonly',s=>s.getAll()).then(l=>{drafts=l.filter(x=>x.uid===A.uid).reverse();if(step===0)draw()}).catch(console.error);
const saveDraft=()=>tx('readwrite',s=>s.put({...d,uid:A.uid})).then(()=>A.say('Piszkozat mentve')).catch(()=>A.say('Nem sikerült menteni'));
const TITLES=['Melyik film vagy sorozat?','Képek és videó','Értékelés és kritika','Egyebek','Előnézet'];
const chip=(k,t,on)=>`<button class="c ${on?'on':''}" data-k="${k}">${t}</button>`;
/* képek: d.gal = a kiválasztott képek sorrendben; null = csak a film plakátja */
let pics=null,picsFor='',tab='b',more=false;
const big=p=>p&&p.startsWith('http')?p.replace('/w500/','/w780/'):'';
const gal=()=>d.gal??(big(d.sel?.p)?[big(d.sel.p)]:[]);
const own=u=>u.startsWith('data:');
const thumb=u=>own(u)?u:u.replace('#w','').replace('/w780/','/w300/');
const pickFilm=m=>{const keep=(d.gal||[]).filter(own);d.sel=m;d.pos={};d.gal=keep.length?[...(big(m.p)?[big(m.p)]:[]),...keep]:null};
function loadPics(){const m=d.sel,k=m?.tid?m.mt+m.tid:'';if(picsFor===k)return;picsFor=k;more=false;pics=k?null:{b:[],p:[]};if(!k)return;
  A.images(m).then(r=>{if(picsFor!==k)return;pics=r;if(!r.b.length)tab='p';if(step===1)draw()}).catch(x=>{console.error(x);if(picsFor===k){pics={b:[],p:[]};picsFor='';if(step===1){const n=el.querySelector('#pics');if(n)n.innerHTML='<small>A film képeit most nem sikerült betölteni.</small>'}}})}
function chosen(){const l=gal();if(!l.length)return '<p class="xhint">Nincs kiválasztott kép, a film plakátja jelenik meg.</p>';
  return `<p class="xhint">Hosszan nyomva húzd a képeket a kívánt sorrendbe.</p><div class="gsel" data-sort="gal">${l.map((u,i)=>`<figure data-si><div class="gim ${u.endsWith('#w')?'w':''}" style="background-image:url('${E(thumb(u))}')"><b>${i+1}</b>${i?'':'<em>Borító</em>'}<button data-k="gx:${i}" aria-label="Kép kivétele">✕</button></div><figcaption><button data-k="gl:${i}" aria-label="Előrébb" ${i?'':'disabled'}>‹</button><button data-k="gr:${i}" aria-label="Hátrébb" ${i<l.length-1?'':'disabled'}>›</button></figcaption></figure>`).join('')}</div>`}
function filmPics(){if(!d.sel?.tid)return '';if(!pics)return '<div id="pics"><small>A film képei töltődnek…</small></div>';
  const list=pics[tab],n=tab==='b'?8:9,sel=gal(),shown=more?list:list.slice(0,n);
  return `<div id="pics"><h3>A film képei</h3><div class="gtabs">${chip('tab:b',`Jelenetek (${pics.b.length})`,tab==='b')}${chip('tab:p',`Plakátok (${pics.p.length})`,tab==='p')}</div>
<div class="ggrid ${tab}">${shown.map((u,i)=>{const j=sel.indexOf(u);return `<button class="gpic ${j<0?'':'on'}" data-k="gt:${i}" aria-pressed="${j>=0}"><img src="${E(thumb(u))}" loading="lazy" alt="">${j<0?'':`<b>${j+1}</b>`}</button>`}).join('')||'<small>Ehhez nincs ilyen kép.</small>'}</div>
${list.length>n?chip('gmore',more?'Kevesebb':`Mind a ${list.length} megjelenítése`):''}</div>`}
const step2=()=>{loadPics();return `<h3>Kiválasztva (${gal().length}/10)</h3>${chosen()}${filmPics()}
<h3>Saját kép vagy videó</h3><div class="gown"><label class="c">🖼 Saját fotó<input type="file" id="ph" accept="image/*" multiple hidden></label><label class="c">🎥 Videó<input type="file" id="vd" accept="video/*" hidden></label></div>
${d.vid?`<video src="${E(d.vid)}" controls playsinline></video>${chip('vx','Videó törlése')}<p><small>A scrollban a videó látszik, a bejegyzésben a kiválasztott képek.</small></p>`:'<p><small>Legfeljebb 5 saját fotó, a videó max. 50 MB.</small></p>'}`};
/* zene */
const CATS=[['','🔥 Népszerű'],['cinematic','🎬 Filmzene'],['chill','🌙 Nyugodt'],['energetic','⚡ Pörgős'],['romantic','💞 Romantikus'],['suspense','🕯 Feszült'],['happy','☀️ Vidám']];
let playing='';
const dur=s=>s?` · ${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`:'';
const art=t=>`<i class="art" ${/^https:\/\/[\w.-]+\.jamendo\.com\/[^'"()\s]*$/.test(t.i||'')?`style="background-image:url('${E(t.i)}')"`:''}>${t.i?'':'♫'}</i>`;
const playBtn=(k,t)=>`<button class="pp ${playing===t.u?'on':''}" data-k="${k}" aria-label="${playing===t.u?'Megállítás':'Meghallgatás'}">${playing===t.u?'❚❚':'▶'}</button>`;
const picked=()=>d.track?`<div class="mrow sel">${art(d.track)}<span><small>Kiválasztott zene</small><b>${E(d.track.n)}</b><small>${E(d.track.a)}${dur(d.track.d)}</small></span>${playBtn('pl:sel',d.track)}<button class="pp" data-k="tr:x" aria-label="Zene eltávolítása">✕</button></div>`:'<p class="xhint">Nincs zene. Hallgass bele, és válassz egyet, vagy hagyd üresen.</p>';
const music=()=>`<h3>Zene</h3><div id="msel">${picked()}</div><input id="mq" type="search" placeholder="🔍 Dal vagy előadó keresése" value="${E(mq)}"><div class="mcats">${CATS.map(([k,l])=>chip('cat:'+k,l,mq===k)).join('')}</div><div id="mres">${songs()}</div><p class="meta">Zene: Jamendo</p>`;
/* Teljes nézet: a háttér húzással és nagyítással igazítható */
let ai=0,gridOn=true;
/* közzétett méret, külön a bejegyzésre és a scrollra */
const SIZES=[['','Alap'],['916','9:16'],['23','2:3'],['45','4:5'],['11','1:1'],['169','16:9']],RAT={916:9/16,23:2/3,45:4/5,11:1,169:16/9};
const posKey=()=>curView()==='reel'?'posR':'pos';
const adjList=v=>[...(v==='reel'&&d.vid?['vid']:gal())];
const canAdj=v=>(!!d.fmt?.[v]||d.lay===4||(!d.lay&&v==='reel'&&!!d.vid))&&adjList(v).length>0;
function adjust(v){el.querySelector('#adj')?.remove();const l=adjList(v),n=l.length;ai=Math.min(ai,n-1);const u=l[ai],vid=u==='vid';
  const sw=Math.min(innerWidth,560),R=RAT[d.fmt?.[v]],sh=R&&!vid?sw/R:v==='reel'?innerHeight:Math.min(sw*16/9,innerHeight*.82),k=Math.min((innerWidth-32)/sw,(innerHeight-230)/sh),fw=sw*k,fh=sh*k;
  const m=document.createElement('div');m.id='adj';m.classList.toggle('grid',gridOn);
  m.innerHTML=`<div class="ahead"><b>Húzd a képet a helyére</b>${chip('grid','▦ Rács',gridOn)}${chip('adjok','Kész',true)}</div><div class="aframe" style="width:${fw}px;height:${fh}px">${vid?`<video src="${E(d.vid)}" muted autoplay loop playsinline></video>`:'<i></i><i></i>'}<span class="azone">${v==='reel'?'ide kerül a szöveg':''}</span></div>
${vid?'':`<div class="anav">${chip('afit:0','Kitöltés')}${chip('afit:1','Egész kép, elmosott háttér')}</div>`}<label class="azoom">Nagyítás<input type="range" min="1" max="3" step="0.01"></label><div class="anav">${n>1?chip('adj:-1','‹')+`<b>${ai+1}/${n}</b>`+chip('adj:1','›'):''}${chip('adj0','Alaphelyzet')}</div>`;
  el.append(m);
  const fr=m.querySelector('.aframe'),node=vid?fr.firstChild:fr.children[1],range=m.querySelector('input'),pts=new Map();
  let p={...((vid?d.vpos:d[posKey()]?.[u]||(v==='reel'?d.pos?.[u]:null))||(vid?{x:50,y:50,z:1}:d.wide?.[u]||u.endsWith('#w')?{x:50,y:14,z:1,f:1}:{x:50,y:50,z:1}))},iw=0,ih=0,dist=0;
  const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
  const paint=()=>{range.value=p.z;if(!vid){node.style.backgroundSize=p.f?'contain':'cover';fr.firstChild.hidden=!p.f;m.querySelectorAll('[data-k^="afit:"]').forEach(b=>b.classList.toggle('on',+b.dataset.k.slice(5)===(p.f?1:0)))}const o=`${p.x}% ${p.y}%`;if(vid){node.style.objectPosition=o}else node.style.backgroundPosition=o;node.style.transformOrigin=o;node.style.transform=`scale(${p.z})`};
  const save=()=>{const v={x:+p.x.toFixed(1),y:+p.y.toFixed(1),z:+p.z.toFixed(2),...(p.f?{f:1}:{})};if(vid)d.vpos=v;else d[posKey()]={...d[posKey()],[u]:v}};
  if(vid)node.onloadedmetadata=()=>{iw=node.videoWidth;ih=node.videoHeight};
  else{const src=u.replace('#w','');node.style.backgroundImage=fr.firstChild.style.backgroundImage=`url("${src}")`;fr.firstChild.className='ablur';const im=new Image();im.onload=()=>{iw=im.width;ih=im.height};im.src=src}
  paint();
  range.oninput=()=>{p.z=+range.value;paint();save()};
  fr.onpointerdown=e=>{e.preventDefault();fr.setPointerCapture(e.pointerId);pts.set(e.pointerId,e);dist=0};
  fr.onpointermove=e=>{const o=pts.get(e.pointerId);if(!o||!iw)return;pts.set(e.pointerId,e);
    if(pts.size===1){const s=(p.f?Math.min:Math.max)(fw/iw,fh/ih)*p.z,sx=iw*s-fw,sy=ih*s-fh;if(Math.abs(sx)>1)p.x=clamp(p.x-(e.clientX-o.clientX)/sx*100,0,100);if(Math.abs(sy)>1)p.y=clamp(p.y-(e.clientY-o.clientY)/sy*100,0,100)}
    else{const [a,b]=[...pts.values()],h=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);if(dist)p.z=clamp(p.z*h/dist,1,3);dist=h}
    paint();save()};
  fr.onpointerup=fr.onpointercancel=e=>{pts.delete(e.pointerId);dist=0}}
const curView=()=>d.target==='both'?view:d.target==='reel'?'reel':'post';
const feat=()=>{const f=A.feat?.();return q.trim()?'':''+(f?`<div class="hero" data-nid="feat:${E(A.featKey())}"><button data-k="feat">${poster(f.p)}<span><small>👑 A HÉT AJÁNLATA</small><br><b>${E(f.t)}</b> ${E(f.y||'')}</span></button><button data-k="featx" aria-label="Bezárás">✕</button></div>`:'')};
const pages=[
 ()=>feat()+`<input id="q" type="search" placeholder="Film vagy sorozat keresése…" value="${E(q)}"><div id="res">${home()}</div>`,
 step2,
 ()=>`<div class="stars">${[1,2,3,4,5].map(n=>`<button data-k="s:${n}" class="${n<=d.s?'on':''}">★</button>`).join('')}</div>${d.sel?.mt==='tv'?`<input id="se" type="number" min="1" placeholder="Évad" value="${E(d.se)}"><input id="ep" type="number" min="1" placeholder="Rész" value="${E(d.ep)}">`:''}<textarea id="x" rows="8" maxlength="2000" placeholder="A kritikád (legalább 10 karakter)">${E(d.x)}</textarea><button type="button" class="chip" data-spw>🙈 Kijelölt rész spoiler</button>${chip('sp','Spoilert tartalmaz',d.sp)}`,
 ()=>`${music()}<h3>Közreműködő</h3><select id="co"><option value="">Nincs</option>${A.friends().map(([u,n])=>`<option value="${E(u)}" ${d.co===u?'selected':''}>${E(n)}</option>`).join('')}</select><h3>Hol jelenjen meg?</h3>${d.vid?'':chip('t:post','Bejegyzés',d.target==='post')}${chip('t:reel','Scroll',d.target==='reel')}${chip('t:both','Mindkettő',d.target==='both')}`,
 ()=>{const v=d.target==='both'?view:d.target==='reel'?'reel':'post';
  return `${d.target==='both'?`<div class="xtabs">${chip('v:post','Bejegyzés nézet',v==='post')}${chip('v:reel','Scroll nézet',v==='reel')}</div>`:''}<h3>${v==='reel'?'Scroll':'Bejegyzés'} mérete</h3><div class="sizes">${SIZES.map(([k,t])=>chip('fm:'+k,t,(d.fmt?.[v]||'')===k)).join('')}</div>${canAdj(v)?`<div class="xtabs">${chip('adjopen','✥ Háttér igazítása')}</div>`:''}${A.render(d,v)}`}];
function songs(){return tr===null?'<p class="xhint">Zenék betöltése…</p>':tr.length?tr.map((t,i)=>{const on=d.track?.u===t.u;return `<div class="mrow ${on?'sel':''}">${art(t)}<span><b>${E(t.n)}</b><small>${E(t.a)}${dur(t.d)}</small></span>${playBtn('pl:'+i,t)}<button class="use ${on?'on':''}" data-k="tr:${i}">${on?'✓':'Kiválaszt'}</button></div>`}).join(''):'<p class="xhint">Nincs találat, vagy a zenekereső most nem elérhető.</p>'}
const songsDraw=()=>{const r=el.querySelector('#mres'),s=el.querySelector('#msel');if(r)r.innerHTML=songs();if(s)s.innerHTML=picked();el.querySelectorAll('[data-k^="cat:"]').forEach(b=>b.classList.toggle('on',b.dataset.k==='cat:'+mq))};
let mn=0;const findSongs=async()=>{const n=++mn;let l=[];try{l=await A.music(mq)}catch(x){console.error(x)}if(n!==mn)return;tr=l;songsDraw()};
const cards=(l,k)=>`<div class="pg3">${l.map((m,i)=>`<button class="pc" data-k="${k}:${i}" style="${m.p?`background-image:url('${E(m.p)}')`:''}"><span>${E(m.t)}<small> ${E(m.y)}</small></span></button>`).join('')}</div>`;
function home(){if(q.trim())return cards(res,'m')+`<button class="c" data-k="own">➕ „${E(q)}” saját címként</button>`;
  return (drafts.length?`<h3>Piszkozatok</h3><div class="dr">${drafts.map((x,i)=>`<span><button data-k="open:${i}">${E(x.sel?.t||'Cím nélkül')} · ${x.target==='reel'?'scroll':'poszt'}</button><button data-k="rm:${i}" aria-label="Törlés">🗑</button></span>`).join('')}</div>`:'')
  +`<h3>Ajánlott most</h3>${sug?cards(sug,'g'):'<small>Betöltés…</small>'}`}
/* melyik kiválasztott kép fekvő (teljes nézetben egészben, elmosott háttérrel jelenik meg) */
function findWide(){d.wide||={};for(const u of gal())if(!(u in d.wide)){const w=d.wide,im=new Image();w[u]=u.endsWith('#w');im.onload=()=>{const v=im.width>im.height*1.2;if(v!==w[u]){w[u]=v;if(step===4&&el.isConnected)draw()}};im.src=u.replace('#w','')}}
function draw(){findWide();A.stopMus();playing='';const was=el.dataset.step===String(step)?el.querySelector('main')?.scrollTop:0,wx=was!==0?el.querySelector('.gsel')?.scrollLeft:0;el.dataset.step=step;el.innerHTML=`<header>${chip('back',step>first?'‹':'✕')}<b>${TITLES[step]}</b>${step&&!edit?chip('draft','Mentés piszkozatba'):'<span></span>'}</header><progress max="5" value="${step+1}"></progress><main>${pages[step]()}</main>${step===4?'<footer><button id="pub" data-k="hold"><i></i><span>Tartsd nyomva a közzétételhez</span></button></footer>':step?'<footer><button class="next" data-k="next">Tovább</button></footer>':''}`;if(step===4)A.hydrate(el);const mn_=el.querySelector('main'),gs=el.querySelector('.gsel');if(was)mn_.scrollTop=was;if(gs&&wx)gs.scrollLeft=wx}
const go=n=>{step=n;el.dataset.step='';draw();if(n===3&&tr===null)findSongs()};
const check=()=>step===2&&(!d.s?'Válassz értékelést':d.x.trim().length<10&&'Írj legalább 10 karaktert');
el.addEventListener('sorted',e=>{d.gal=moved(gal(),e.detail);draw()});
el.oninput=e=>{const{id,value}=e.target;if(id==='q'){q=value;clearTimeout(timer);timer=setTimeout(async()=>{try{res=await A.search(q)}catch(x){console.error(x);res=[]}const r=el.querySelector('#res');if(r)r.innerHTML=home()},350)}else if(id==='mq'){mq=value;clearTimeout(mt);mt=setTimeout(findSongs,400)}else if(['x','se','ep','co'].includes(id))d[id]=value};
el.onchange=async e=>{const t=e.target,files=[...t.files||[]];if(!files.length)return;if(busy)return;busy=true;
  try{if(t.id==='ph'){for(const f of files){const p=await A.shrink(f),l=gal(),o=l.filter(own);if(l.length>=10||o.length>=5||o.join('').length+p.length>900000){A.say('Nem fért be minden kép');break}d.gal=[...l,p]}}
    else{const u=await A.upload(files[0]);if(u){d.vid=u;d.vpos=null;if(d.target==='post')d.target=gal().length?'both':'reel'}}}catch(x){console.error(x);A.say('Nem sikerült feltölteni')}busy=false;if(el.isConnected)draw()};
el.onclick=async e=>{e.stopPropagation();const sp=e.target.closest('.xpv .spoil');if(sp)return sp.classList.remove('spoil');if(e.target.closest('.xpv'))return;const b=e.target.closest('[data-k]');if(!b)return;const[k,v]=b.dataset.k.split(/:(.*)/);
  if(k==='hold')return;
  if(k==='grid'){gridOn=!gridOn;el.querySelector('#adj')?.classList.toggle('grid',gridOn);return b.classList.toggle('on',gridOn)}
  if(k==='back'){if(step>first)return go(edit&&step===4?2:step-1);return el.remove()}
  if(k==='lay'){d.lay=+v;delete d.fmt?.[curView()]}if(k==='fm'){d.fmt={...d.fmt};v?d.fmt[curView()]=v:delete d.fmt[curView()]}if(k==='v')view=v;
  if(k==='draft')return saveDraft();
  if(k==='next'){if(busy)return A.say('Még töltődik…');const err=check();return err?A.say(err):go(edit&&step===2?4:step+1)}
  if(k==='m'){pickFilm(res[v]);return go(1)}
  if(k==='feat'){pickFilm({g:'',...A.feat()});return go(1)}
  if(k==='featx')A.dismissFeat();
  if(k==='g'){pickFilm(sug[v]);return go(1)}
  if(k==='own'){pickFilm({tid:0,t:q.trim(),y:'',p:''});return go(1)}
  if(k==='open'){d={lay:0,gal:null,pos:{},vpos:null,...drafts[v]};if(d.photos?.length&&!d.gal)d.gal=[...(big(d.sel?.p)?[big(d.sel.p)]:[]),...d.photos];delete d.photos;d.music='';return go(d.sel?1:0)}
  if(k==='rm'){await tx('readwrite',s=>s.delete(drafts[v].id));return load()}
  if(k==='vx'){d.vid='';d.vpos=null}
  if(k==='adjopen'){ai=0;return adjust(curView())}
  if(k==='adj'){const n=adjList(curView()).length;ai=(ai+ +v+n)%n;return adjust(curView())}
  if(k==='adj0'){const u=adjList(curView())[ai];if(u==='vid')d.vpos=null;else delete d[posKey()]?.[u];return adjust(curView())}
  if(k==='afit'){const u=adjList(curView())[ai];d[posKey()]={...d[posKey()],[u]:+v?{x:50,y:14,z:1,f:1}:{x:50,y:50,z:1}};return adjust(curView())}
  if(k==='adjok'){}
  if(k==='tab'){tab=v;more=false}
  if(k==='gmore')more=!more;
  if(k==='gt'){const u=pics[tab][v],l=[...gal()],i=l.indexOf(u);if(i>=0)l.splice(i,1);else{if(l.length>=10)return A.say('Legfeljebb 10 kép lehet');l.push(u)}d.gal=l}
  if(k==='gx'||k==='gl'||k==='gr'){const l=[...gal()],i=+v;if(k==='gx')l.splice(i,1);else{const j=k==='gl'?i-1:i+1;[l[i],l[j]]=[l[j],l[i]]}d.gal=l}
  if(k==='s')d.s=+v;if(k==='sp')d.sp=!d.sp;if(k==='t')d.target=v;
  if(k==='cat'){mq=v;const i=el.querySelector('#mq');if(i)i.value=v;tr=null;songsDraw();return findSongs()}
  if(k==='pl'){const t=v==='sel'?d.track:tr[v];if(playing===t.u){playing='';A.stopMus()}else{A.stopMus();playing=t.u;A.preview(t.u)}return songsDraw()}
  if(k==='tr'){d.track=v==='x'||d.track?.u===tr[v]?.u?null:tr[v];d.music='';if(d.track){if(playing!==d.track.u){A.stopMus();playing=d.track.u;A.preview(d.track.u)}}else{playing='';A.stopMus()}return songsDraw()}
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
