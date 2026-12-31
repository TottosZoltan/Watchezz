/* plus4.js: Extrák – követés, statisztika, játékok, kényelem. Minden saját adat a users/{uid}.x mezőben, új Firestore-szabály nem kell. */
{
const X=()=>S.prof.x||(S.prof.x={});
const sv=()=>saveProf();
const wlAll=()=>Object.entries(S.prof.wl||{});
const seenL=()=>wlAll().filter(([,w])=>w.st==='seen');
const b=(a,t,v='',c='chip')=>`<button class="${c}" data-x4="${a}" data-v="${E(v)}">${t}</button>`;
const open4=(k)=>b('go',k,k);
const day=d=>new Date(d).toLocaleDateString('hu-HU');
let box;
const show=h=>{if(!box){box=document.createElement('div');box.className='p2';document.body.append(box)}box.innerHTML=`${b('close','✕ Bezárás','','ghost')}${h}`};
const close=()=>{box?.remove();box=null};
const safe=p=>Promise.resolve(p).catch(e=>{console.error(e);say('Nem sikerült, próbáld újra')});
const bars=l=>{const m=Math.max(1,...l.map(x=>x[1]));return l.map(([t,n,s])=>`<div class="x4bar"><span>${E(t)}</span><i style="width:${n/m*100}%"></i><b>${E(s??n)}</b></div>`).join('')||'<p class="meta">Még nincs adat.</p>'};
const titleBtn=([k,w],extra='')=>`<div class="res">${b('title',E(w.t),k,'ghost')} <small>${extra}</small></div>`;
const parts=k=>({mt:k.startsWith('tv')?'tv':'movie',id:+k.replace(/\D/g,'')});
const det=k=>{const{mt,id}=parts(k);return api(`${mt}/${id}`,'&append_to_response=credits')};
async function many(list,fn){const out=[];let i=0;await Promise.all(Array.from({length:6},async()=>{while(i<list.length){const x=list[i++];try{out.push([x,await fn(x)])}catch(e){console.warn(e)}}}));return out}
const hrs=m=>m<60?`${Math.round(m)} perc`:`${Math.round(m/60)} óra`;
const runtime=d=>d.runtime||d.episode_run_time?.[0]||d.last_episode_to_air?.runtime||0;
const upto=(d,s,e)=>(d.seasons||[]).filter(x=>x.season_number>0&&x.season_number<s).reduce((a,x)=>a+x.episode_count,0)+e;
const minutes=(k,w,d)=>{if(k.startsWith('movie'))return w.st==='seen'?runtime(d):0;
  const n=w.st==='seen'?d.number_of_episodes||0:w.ep?upto(d,w.s||1,w.ep):0;return n*(runtime(d)||40)};
const myReviews=()=>rows('reviews','uid',S.user.uid);

/* ── menü ── */
const MENU={'Statisztika':['Idő és ízlés','Havi összegző','Naptár','Jelvények','Szigorúság'],'Lista':['Sorozataim','Félbehagyottak','Hangulat szerint','Premierek naptárba'],'Játék':['Filmbingó','Melyik a jobb?','Népszerűtlen vélemények'],'Beállítás':['Megjelenés és szűrés']};
const menu=()=>show(`<h2>✨ Extrák</h2>${Object.entries(MENU).map(([g,l])=>`<h3>${g}</h3><div>${l.map(open4).join('')}</div>`).join('')}`);
const page=(t,h)=>show(`${b('menu','‹ Extrák','','ghost')}<h2>${t}</h2>${h}`);
const wait=t=>page(t,'<p class="meta">Számolok…</p>');

const V4={
async 'Idő és ízlés'(t){wait(t);const l=wlAll().filter(([,w])=>w.st==='seen'||w.ep>0).slice(-200),r=await many(l,([k])=>det(k));
  let min=0;const g={},dec={},act={},dir={},add=(o,k)=>k&&(o[k]=(o[k]||0)+1);
  for(const[[k,w],d]of r){min+=minutes(k,w,d)+(X().rw?.[k]?.length||0)*(k.startsWith('movie')?runtime(d):0);
    (d.genres||[]).forEach(x=>add(g,x.name));const y=+String(w.y).slice(0,4);if(y)add(dec,Math.floor(y/10)*10+'-es évek');
    (d.credits?.cast||[]).slice(0,5).forEach(x=>add(act,x.name));(k.startsWith('tv')?d.created_by||[]:(d.credits?.crew||[]).filter(c=>c.job==='Director')).forEach(x=>add(dir,x.name))}
  const top=(o,n)=>Object.entries(o).sort((a,c)=>c[1]-a[1]).slice(0,n);
  page(t,`<p class="x4big">${hrs(min)}</p><p class="meta">képernyő előtt, ${r.length} cím alapján (becslés)</p><h3>Műfajok</h3>${bars(top(g,8))}<h3>Évtizedek</h3>${bars(top(dec,8).sort())}<h3>Legtöbbet látott színészek</h3>${bars(top(act,5))}<h3>Rendezők, alkotók</h3>${bars(top(dir,5))}`)},
async 'Havi összegző'(t){wait(t);const now=new Date(),same=d=>{const x=new Date(d);return x.getMonth()===now.getMonth()&&x.getFullYear()===now.getFullYear()};
  const s=seenL().filter(([,w])=>same(w.d)),r=await many(s,([k])=>det(k)),rv=(await myReviews()).filter(x=>same(sec(x)*1000)),best=[...rv].sort((a,c)=>c.s-a.s)[0];
  page(t,`<p class="x4big">${s.length} cím</p><p>${hrs(r.reduce((a,[[k,w],d])=>a+minutes(k,w,d),0))} · ${rv.length} kritika</p>${best?`<p>A hónap kedvence: <b>${E(best.t)}</b> (${+best.s} ★)</p>`:''}${s.map(x=>titleBtn(x,day(x[1].d))).join('')}`)},
async 'Naptár'(t,off=0){const d=new Date();d.setDate(1);d.setMonth(d.getMonth()+off);const y=d.getFullYear(),m=d.getMonth(),n=new Date(y,m+1,0).getDate(),first=(d.getDay()+6)%7;
  const by={};for(const e of seenL()){const x=new Date(e[1].d);if(x.getFullYear()===y&&x.getMonth()===m)(by[x.getDate()]||=[]).push(e)}
  page(t,`<div>${b('cal','‹',off-1)} <b>${d.toLocaleDateString('hu-HU',{year:'numeric',month:'long'})}</b> ${b('cal','›',off+1)}</div><div class="x4cal">${['H','K','Sz','Cs','P','Sz','V'].map(x=>`<small>${x}</small>`).join('')}${'<span></span>'.repeat(first)}${Array.from({length:n},(_,i)=>`<span class="${by[i+1]?'on':''}">${i+1}${by[i+1]?`<br>${by[i+1].length} 🎬`:''}</span>`).join('')}</div>${Object.entries(by).map(([k,l])=>l.map(e=>titleBtn(e,k+'.')).join('')).join('')}`)},
async 'Jelvények'(t){wait(t);const s=seenL().length,rv=(await myReviews()).length,rw=Object.values(X().rw||{}).reduce((a,l)=>a+l.length,0),tv=seenL().filter(([k])=>k.startsWith('tv')).length;
  const L=[['🎬 Első film',s,1],['🍿 Mozirajongó',s,25],['🏆 Százas klub',s,100],['✍️ Első kritika',rv,1],['📝 Törzskritikus',rv,25],['🔁 Visszanéző',rw,5],['📺 Sorozatfaló',tv,10]];
  page(t,L.map(([n,v,m])=>`<p>${v>=m?'🏅':'⬜'} ${n} <small>${Math.min(v,m)}/${m}</small></p>`).join(''))},
async 'Szigorúság'(t){wait(t);const rv=(await myReviews()).filter(r=>r.tid&&r.s).slice(0,100),r=await many(rv,x=>det(key(x)));
  const l=r.filter(([,d])=>d.vote_average).map(([x,d])=>x.s*2-d.vote_average),a=l.reduce((p,c)=>p+c,0)/(l.length||1);
  page(t,l.length?`<p class="x4big">${a>0?'+':''}${a.toFixed(1)} pont</p><p>${a<-.5?'Szigorúbb vagy, mint az átlagnéző.':a>.5?'Nagylelkűbb vagy, mint az átlagnéző.':'Nagyjából az átlaggal együtt értékelsz.'}</p><p class="meta">10-es skálán, ${l.length} kritika és a TMDB átlaga alapján.</p>`:'<p class="meta">Ehhez legalább egy értékelés kell.</p>')},
async 'Sorozataim'(t){wait(t);const r=await many(wlAll().filter(([k,w])=>k.startsWith('tv')&&w.st!=='seen'&&w.ep>0),([k])=>det(k));
  page(t,r.map(([[k,w],d])=>{const last=d.last_episode_to_air,all=last?upto(d,last.season_number,last.episode_number):0,done=Math.min(all,upto(d,w.s||1,w.ep||0)),left=all-done;
    return `${titleBtn([k,w],left?`még ${left} rész · kb. ${hrs(left*(runtime(d)||40))}`:'naprakész vagy')}<progress max="${all||1}" value="${done}"></progress>`}).join('')||'<p class="meta">Jelöld a listádon, hol tartasz egy sorozatnál.</p>')},
async 'Félbehagyottak'(t){page(t,wlAll().filter(([k])=>X().pause?.[k]).map(e=>titleBtn(e,E(X().pause[e[0]]))).join('')||'<p class="meta">Egy cím adatlapján tudod félbehagyottnak jelölni.</p>')},
async 'Hangulat szerint'(t){page(t,`<p class="meta">Mihez van kedved?</p><div>${Object.keys(MOODS).map(m=>b('mood',m,m)).join('')}</div>`)},
async 'Premierek naptárba'(t){wait(t);const today=new Date().toLocaleDateString('sv');
  const r=await many(wlAll().filter(([,w])=>w.st==='want').slice(0,60),([k])=>det(k));
  const l=r.map(([[,w],d])=>{const n=d.next_episode_to_air;return{t:n?`${w.t} ${n.season_number}×${n.episode_number}`:w.t,d:n?.air_date||d.release_date}}).filter(x=>/^\d{4}-\d\d-\d\d$/.test(x.d)&&x.d>=today).sort((a,c)=>a.d.localeCompare(c.d));
  V4.ics=l;page(t,l.map(x=>`<p><b>${E(x.t)}</b> · ${day(x.d)}</p>`).join('')+(l.length?b('ics','Hozzáadás a naptáramhoz','','cta'):'<p class="meta">Nincs közelgő premier a „Megnézném” listádon.</p>'))},
async 'Filmbingó'(t){const n=new Date(),week=n.getFullYear()+'-'+Math.ceil(((n-new Date(n.getFullYear(),0,1))/864e5+1)/7);
  let seed=[...week].reduce((a,c)=>a*31+c.charCodeAt(0)>>>0,7);const rnd=()=>(seed=(seed*1664525+1013904223)>>>0)/2**32;
  const cells=BINGO.map(x=>[rnd(),x]).sort((a,c)=>a[0]-c[0]).slice(0,16).map(x=>x[1]),m=X().bingo?.week===week?X().bingo.m:[];
  const line=[0,1,2,3].some(i=>[0,1,2,3].every(j=>m.includes(i*4+j))||[0,1,2,3].every(j=>m.includes(j*4+i)))||[0,5,10,15].every(i=>m.includes(i))||[3,6,9,12].every(i=>m.includes(i));
  V4.week=week;page(t,`<p class="meta">${line?'🎉 BINGÓ!':'Koppints arra, amit a héten láttál filmben. Négy egy sorban nyer.'}</p><div class="x4bingo">${cells.map((c,i)=>`<button class="${m.includes(i)?'on':''}" data-x4="bingo" data-v="${i}">${c}</button>`).join('')}</div>`)},
async 'Melyik a jobb?'(t){const l=seenL();if(l.length<4)return page(t,'<p class="meta">Legalább 4 „Láttam” cím kell hozzá.</p>');
  duel={l:l.map(e=>({e,n:0})).sort(()=>Math.random()-.5).slice(0,8),round:0,t};nextDuel()},
async 'Népszerűtlen vélemények'(t){wait(t);const rv=S.reviews.filter(r=>r.tid&&r.s&&!r.bot&&!hidden(r.uid)).slice(0,80),r=await many(rv,x=>det(key(x)));
  const l=r.filter(([x,d])=>d.vote_average&&Math.abs(x.s*2-d.vote_average)>=3).sort((a,c)=>Math.abs(c[0].s*2-c[1].vote_average)-Math.abs(a[0].s*2-a[1].vote_average)).slice(0,15);
  page(t,l.map(([x,d])=>`<div class="res" style="display:block">${b('title',E(x.t),key(x),'ghost')}<br><small>${E(x.a)}: ${+x.s} ★ · átlag: ${(d.vote_average/2).toFixed(1)} ★</small></div>`).join('')||'<p class="meta">Most nincs az átlagtól nagyon eltérő kritika.</p>')},
async 'Megjelenés és szűrés'(t){const x=X();page(t,`<div>${b('big',(x.big?'✓ ':'')+'Nagyobb betű')}${b('black',(x.black?'✓ ':'')+'Mélyfekete sötét mód')}</div><h3>Tiltott szavak a kommentekben</h3><p class="meta">Vesszővel elválasztva. Az ilyen kommenteket nálad elrejtjük.</p><input id="x4w" maxlength="300" value="${E(x.words||'')}">${b('words','Mentés','','cta')}`)}
};
const MOODS={'Könnyed':'&with_genres=35&vote_average.gte=6.5','Borzongós':'&with_genres=27|53&vote_average.gte=6.3','Csavaros':'&with_genres=9648|53&vote_average.gte=7','Megható':'&with_genres=18&vote_average.gte=7.5','Pörgős':'&with_genres=28&vote_average.gte=6.5','Családi':'&with_genres=10751','Elgondolkodtató':'&with_genres=878|99&vote_average.gte=7','Rövid':'&with_runtime.lte=95&vote_average.gte=7'};
const BINGO=['Autós üldözés','Lassított robbanás','„Ezt nem hiszem el”','Álomjelenet','Kutya a vásznon','Telefon térerő nélkül','Váratlan áruló','Esőben vallomás','Montázs zenére','Visszaemlékezés','Valaki kávét önt ki','Utolsó pillanatos mentés','Titkos ajtó','Tükörbe nézés','Hírek a tévében','Stáblista utáni jelenet','Hamis halál','Nagy beszéd','Repülőtéri rohanás','Főzés a konyhában'];
let duel;
function nextDuel(){const{l,round,t}=duel;
  if(round>=10)return page(t,'<h3>A toplistád</h3>'+[...l].sort((a,c)=>c.n-a.n).map((x,i)=>titleBtn(x.e,`${i+1}. hely`)).join(''));
  const s=[...l].sort((a,c)=>(a.seen||0)-(c.seen||0)||Math.random()-.5),x=s[0],y=s[1];duel.pair=[x,y];
  page(t,`<p class="meta">${round+1}/10</p><div class="x4duel">${[x,y].map((o,i)=>`<button data-x4="duel" data-v="${i}">${poster(o.e[1])}<b>${E(o.e[1].t)}</b></button>`).join('')}</div>`)}

/* ── műveletek ── */
const act={close,menu,
  go:k=>V4[k](k),cal:n=>V4['Naptár']('Naptár',+n),
  title:k=>{const{mt,id}=parts(k);close();openPg(titlePg(mt,id))},
  async mood(m){wait(m);const r=(await api('discover/movie',MOODS[m]+'&vote_count.gte=300&sort_by=popularity.desc&include_adult=false&page='+(1+Math.floor(Math.random()*4)))).results;
    page(m,r.filter(x=>S.prof.wl?.['movie'+x.id]?.st!=='seen').slice(0,8).map(x=>`<div class="res">${b('title',E(x.title),'movie'+x.id,'ghost')} <small>${(x.release_date||'').slice(0,4)}</small></div>`).join('')+b('mood','Mutass másikat',m,'cta'))},
  ics(){const esc=s=>String(s).replace(/[\\;,]/g,'\\$&').replace(/[\r\n]+/g,' ');
    const txt=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Watchezz//HU',...V4.ics.flatMap(x=>['BEGIN:VEVENT',`UID:${x.d}-${encodeURIComponent(x.t)}@watchezz`,`DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g,'')}`,`DTSTART;VALUE=DATE:${x.d.replace(/-/g,'')}`,`SUMMARY:${esc(x.t)}`,'END:VEVENT']),'END:VCALENDAR'].join('\r\n');
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'text/calendar'}));a.download='watchezz-premierek.ics';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)},
  async bingo(i){const o=X().bingo?.week===V4.week?[...X().bingo.m]:[],n=+i;X().bingo={week:V4.week,m:o.includes(n)?o.filter(x=>x!==n):[...o,n]};V4['Filmbingó']('Filmbingó');await sv()},
  duel(i){const[x,y]=duel.pair;(+i?y:x).n++;x.seen=(x.seen||0)+1;y.seen=(y.seen||0)+1;duel.round++;nextDuel()},
  async big(){X().big=!X().big;look();V4['Megjelenés és szűrés']('Megjelenés és szűrés');await sv()},
  async black(){X().black=!X().black;look();V4['Megjelenés és szűrés']('Megjelenés és szűrés');await sv()},
  async words(){X().words=$('x4w').value.trim();await sv();say('Mentve')},
  async rw(k){const o=X().rw||(X().rw={});o[k]=[...(o[k]||[]),Date.now()];redo();await sv()},
  async rwx(k){X().rw[k]=X().rw[k].slice(0,-1);redo();await sv()},
  async note(k){(X().note||(X().note={}))[k]=$('x4n').value.trim();await sv();say('Jegyzet mentve')},
  async pause(k){const why=(X().pause?.[k])?'':$('x4p').value;(X().pause||(X().pause={}))[k]=why;redo();await sv()}
};
addEventListener('click',e=>{const t=e.target.closest('[data-x4]');if(!t)return;e.stopPropagation();e.preventDefault();safe((async()=>act[t.dataset.x4](t.dataset.v))())},true);

/* ── adatlap: saját doboz, epizódgrafikon, ismerősök; profil: ízlésegyezés ── */
function titleBox(k){const x=X(),rw=x.rw?.[k]||[],p=x.pause?.[k]||'';
  const rv=S.reviews.filter(r=>r.tid&&key(r)===k&&!hidden(r.uid)),ep={};
  for(const r of rv)if(r.se&&r.ep&&r.s)(ep[`${+r.se}×${+r.ep}`]||=[]).push(+r.s);
  const eps=Object.entries(ep).sort((a,c)=>a[0].localeCompare(c[0],'hu',{numeric:true})).map(([n,l])=>{const a=l.reduce((p,c)=>p+c,0)/l.length;return[n,a,a.toFixed(1)+' ★']});
  const more=window.X4.boxes.map(f=>f(k)).join('');
  const fr=rv.filter(r=>S.following.has(r.uid)).sort((a,c)=>sec(c)-sec(a)).slice(0,5);
  return `<div class="box" id="x4t" data-k="${k}"><h3>Saját</h3><p class="meta" id="x4b"></p>
<div>${b('rw','🔁 Újranéztem',k)}${rw.length?b('rwx','↩︎',k):''} <small>${rw.length?`${rw.length}× újranézve, utoljára ${day(rw.at(-1))}`:''}</small></div>
<textarea id="x4n" maxlength="500" placeholder="Privát jegyzet (csak te látod)">${E(x.note?.[k]||'')}</textarea>${b('note','Jegyzet mentése',k)}
<div>${p?`<small>⏸ Félbehagyva: ${E(p)}</small> ${b('pause','Folytatom',k)}`:`<select id="x4p" aria-label="Miért hagytad félbe?">${['Unalmas lett','Nincs rá időm','Majd később','Nem az én stílusom'].map(o=>`<option>${o}</option>`).join('')}</select>${b('pause','⏸ Félbehagytam',k)}`}</div>
${more}${eps.length?`<h3>Epizódok értékelése</h3>${bars(eps)}`:''}${fr.length?`<h3>Ismerőseid</h3>${fr.map(r=>`<p><b>${E(r.a)}</b> · ${+r.s} ★ · ${day(sec(r)*1000)}</p>`).join('')}`:''}</div>`}
async function binge(el,k){if(!k.startsWith('tv'))return;const d=await det(k),n=d.number_of_episodes;if(n&&el.isConnected)el.querySelector('#x4b').textContent=`Az egész sorozat: ${n} rész, kb. ${hrs(n*(runtime(d)||40))}.`}
const topPg=()=>PG.at(-1)?.k;
function redo(){const el=$('x4t');if(!el)return;const k=el.dataset.k;el.outerHTML=titleBox(k);safe(binge($('x4t'),k))}
const match={};
async function taste(u,el){const me=S.user.uid;match[u]||=Promise.all([rows('reviews','uid',me),rows('reviews','uid',u)]).then(([a,c])=>{const m=new Map(a.filter(r=>r.tid&&r.s).map(r=>[key(r),+r.s]));const d=c.filter(r=>r.s&&m.has(key(r))).map(r=>Math.abs(m.get(key(r))-r.s));
    return d.length?`🎯 Ízlésegyezés: ${Math.round(100-d.reduce((p,q)=>p+q,0)/d.length/4.5*100)}% (${d.length} közös cím)`:'🎯 Még nincs közösen értékelt címetek'});
  const t=await match[u];if(el.isConnected)el.textContent=t}

const look=()=>{const x=S.prof?.x||{},r=document.documentElement;r.toggleAttribute('data-big',!!x.big);r.toggleAttribute('data-black',!!x.black)};
function deco(){look();
  const top=document.querySelector('#app .chips.top2');if(top&&!top.querySelector('[data-x4]'))top.insertAdjacentHTML('afterbegin',b('menu','✨ Extrák'));
  const words=(S.prof.x?.words||'').toLowerCase().split(',').map(s=>s.trim()).filter(s=>s.length>1);
  for(const c of document.querySelectorAll('.cm')){const bad=words.some(w=>c.firstElementChild.textContent.toLowerCase().includes(w));if(c.hidden!==bad)c.hidden=bad}
  const k=topPg(),pg=$('pg');if(!k||!pg)return;
  if(k[0]==='t'){const bar=pg.querySelector('[data-a="twl"]')?.closest('.bar'),id=k[1]+(+k[2]),old=$('x4t');
    if(bar&&old?.dataset.k!==id){old?.remove();const a=pg.querySelector('.scores')&&bar;a.insertAdjacentHTML('afterend',titleBox(id));safe(binge($('x4t'),id))}}
  if(k[0]==='u'&&k[1]!==S.user.uid){const f=pg.querySelector('[data-a="follow"]');if(f&&!$('x4m')){f.parentElement.insertAdjacentHTML('afterend','<p class="meta" id="x4m">…</p>');safe(taste(k[1],$('x4m')))}}}
window.X4={V4,MENU,act,b,page,wait,many,det,parts,X,sv,titleBtn,bars,redo,day,boxes:[]};
let raf;new MutationObserver(()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;if(S.user&&S.prof&&inApp())deco()})}).observe(document.body,{childList:true,subtree:true});
}
