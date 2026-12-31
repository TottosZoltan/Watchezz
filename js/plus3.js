/* plus3.js: kritikus-profil a bevezetőben, váz a fülekkel, animált érkezés, lebegő meghívó, alapértelmezett feed */
{
const tabs=()=>`<div class="seg ftabs">${[['all','Neked'],['fol','Követett']].map(([k,l])=>`<button class="${S.ftab===k?'on':''}">${l}</button>`).join('')}</div>`;
const sk=skel;skel=()=>(['feed',undefined].includes(S.tab)?tabs():'')+sk();
const feedV=V.feed;V.feed=()=>S.intro?skel():feedV();

/* előre elkészített profilstílusok: a borító színátmenet képként */
const THEMES={Mozi:['#7a1020','#14121c'],Éjfél:['#1b2a6b','#0b0d1f'],Neon:['#c0268f','#1e9bd7'],Erdő:['#1f6b4a','#0e1f18']};
const paintTheme=([a,b])=>{const c=document.createElement('canvas');c.width=960;c.height=400;const g=c.getContext('2d'),l=g.createLinearGradient(0,0,960,400);l.addColorStop(0,a);l.addColorStop(1,b);g.fillStyle=l;g.fillRect(0,0,960,400);return c.toDataURL('image/jpeg',.85)};

WZ_NEW.splice(WZ_NEW.indexOf('people'),0,'studio');
const go0=wzGo;wzGo=d=>{go0(d);if(S.wz.list[S.wz.i]==='studio'&&S.prof.type==='viewer')go0(d)};
const picks=()=>(S.prof.top4||[]).map(f=>`<button class="chip on" data-st="del" data-v="${E(key(f))}">${E(f.t)} ✕</button>`).join('');
WZ_STEP.studio=()=>{const cv=S.pf[S.user.uid]?.cover;return{body:`${wzH('Rendezd be a profilod','Bármikor átállíthatod.')}
<div id="st-cv" class="st-cv" ${cv?`style="background-image:url(${E(cssu(cv))})"`:''}></div>
<div>${Object.keys(THEMES).map(n=>`<button class="chip" data-st="theme" data-v="${n}">${n}</button>`).join('')}<label class="chip">Saját borító<input type="file" id="st-file" accept="image/*" hidden></label></div>
<label>A 4 kedvenc filmed</label><div id="st-top">${picks()}</div><input id="st-q" placeholder="Film keresése…" autocomplete="off"><div id="st-res"></div>`,next:'Tovább'}};
const setCover=async url=>{await putPf({cover:url});const el=$('st-cv');if(el)el.style.backgroundImage=`url(${url})`};
const redraw=()=>{$('st-top').innerHTML=picks()};
let found=[],tm;
addEventListener('input',e=>{if(e.target.id!=='st-q')return;clearTimeout(tm);const q=e.target.value.trim();tm=setTimeout(async()=>{if(q.length<2)return;
  found=(await api('search/movie','&query='+encodeURIComponent(q))).results.slice(0,5).map(m=>({tid:m.id,mt:'movie',t:m.title,y:(m.release_date||'').slice(0,4),p:m.poster_path?'https://image.tmdb.org/t/p/w500'+m.poster_path:''}));
  if($('st-res'))$('st-res').innerHTML=found.map((f,i)=>`<button class="chip" data-st="add" data-v="${i}">${E(f.t)} (${f.y})</button>`).join('')},350)});
addEventListener('change',async e=>{if(e.target.id==='st-file'&&e.target.files[0])try{await setCover(await shrink(e.target.files[0]))}catch{say('Nem sikerült a borító')}});
addEventListener('click',e=>{const t=e.target.closest('[data-st]');if(!t)return;const{st,v}=t.dataset,l=S.prof.top4||[];
  if(st==='theme')return setCover(paintTheme(THEMES[v])).catch(()=>say('Nem sikerült'));
  if(st==='del')S.prof.top4=l.filter(f=>key(f)!==v);
  if(st==='add'){const f=found[v];if(l.length>=4)return say('Már van 4');if(!l.some(x=>key(x)===key(f)))S.prof.top4=[...l,f]}
  redraw()});

/* a bevezető vége: váz, majd animálva a feed; kritikusnak felajánljuk az első bejegyzést */
let post=false;
addEventListener('click',e=>{const n=e.target.closest('[data-wz="next"],[data-first]');if(!n||S.wz?.list[S.wz.i]!=='done'||S.intro)return;
  post=n.hasAttribute('data-first');S.intro=true;S.tab='feed';S.sub='';
  if(post)setTimeout(()=>document.querySelector('[data-wz="next"]').click());
  if(!post||n.dataset.wz)setTimeout(()=>{S.intro=false;render();const a=$('app');a.classList.add('rise');setTimeout(()=>a.classList.remove('rise'),900);
    if(post){post=false;composer('post')}},1100)},true);

/* minden kirajzolás után */
let applied;
function deco(){
  const done=document.querySelector('.wz[data-step="done"] .wz-foot');
  if(done&&S.prof.type!=='viewer'&&!done.querySelector('[data-first]'))done.insertAdjacentHTML('beforeend','<button class="wz-link" data-first>Megírom az első bejegyzésem</button>');
  const ready=inApp();
  if(ready&&!applied){applied=1;if(S.prof.defTab&&S.prof.defTab!==S.ftab){S.ftab=S.prof.defTab;render()}}
  const show=ready&&!S.intro&&$('app').dataset.v==='feed'&&!ls('wz_noinv',0);let f=$('invf');
  if(show&&!f)document.body.insertAdjacentHTML('beforeend','<div id="invf"><button data-inv="1">Hívd meg a barátaidat</button><button data-invx="1" aria-label="Bezárás">✕</button></div>');
  if(!show&&f)f.remove();
  const set=document.querySelector('.px-set');
  if(set&&!set.querySelector('[data-def]'))set.insertAdjacentHTML('afterbegin',`<h3>Melyik feed nyíljon meg?</h3><div>${[['all','Neked'],['fol','Követett']].map(([k,l])=>`<button class="chip ${(S.prof.defTab||'all')===k?'on':''}" data-def="${k}">${l}</button>`).join('')}</div>`);
}
addEventListener('click',async e=>{const d=e.target.closest('[data-def]');if(!d)return;S.prof.defTab=S.ftab=d.dataset.def;put('wz_ftab',S.ftab);
  for(const c of d.parentElement.children)c.classList.toggle('on',c===d);await saveProf()});
let raf;new MutationObserver(()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;if(S.user&&S.prof)deco()})}).observe(document.body,{childList:true,subtree:true});
}
