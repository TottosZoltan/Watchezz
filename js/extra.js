/* Mit nézzek ma, napi kvíz, heti összefoglaló, CSV import */
window.openExtra=(kind,A)=>{
const E=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const show=h=>A.menu(h),box=()=>document.querySelector('#qm>div');
const put=h=>{const b=box();if(b)b.innerHTML=h+'<button>Mégse</button>'};
const mix=a=>a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);
const on=(id,fn)=>{const x=document.getElementById(id);if(x)x.onclick=e=>{e.stopPropagation();fn(x)}};

if(kind==='pick'){
  const form=out=>{put(`<h3>Mit nézzek ma?</h3><select id="xmax"><option value="999">Bármilyen hosszú</option><option value="100">Legfeljebb 100 perc</option><option value="130">Legfeljebb 130 perc</option></select><label><input type="checkbox" id="xs"> Csak ami streamelhető (HU)</label>${out}<button id="xgo">🎲 Sorsolás</button>`);
    on('xgo',async b=>{const max=+document.getElementById('xmax').value,str=document.getElementById('xs').checked;b.disabled=true;b.textContent='Sorsolok…';
      const pool=mix(Object.values(A.wl()).filter(w=>w.st==='want')).slice(0,20);
      try{for(const w of pool){const m=await A.api(`${w.mt}/${+w.tid}`),len=m.runtime||m.episode_run_time?.[0]||0;if(len>max)continue;
        const p=(await A.api(`${w.mt}/${+w.tid}/watch/providers`)).results?.HU?.flatrate||[];if(str&&!p.length)continue;
        return form(`<p><b>${E(w.t)}</b> (${E(w.y)})${len?' · '+len+' perc':''}<br>${E(p.map(x=>x.provider_name).join(', '))}</p>`)}
        form(`<p>${pool.length?'Ilyen feltételekkel nincs találat.':'A „Megnézném” listád üres.'}</p>`)}catch(x){console.error(x);form('<p>Nem sikerült, próbáld újra.</p>')}})};
  show('');form('')}

if(kind==='quiz'){
  const day=new Date().toLocaleDateString('sv'),read=()=>{try{return JSON.parse(localStorage.getItem('wzquiz'))||{}}catch{return{}}};
  show('<h3>Napi képkocka</h3><p>Betöltés…</p>');
  (async()=>{const s=read();if(s.day===day)return put(`<h3>Napi képkocka</h3><p>Ma már játszottál. Sorozat: ${+s.n||0} 🔥</p>`);
    const seed=Math.floor(Date.parse(day)/864e5),l=(await A.api('movie/top_rated','&page='+(1+seed%15))).results.filter(m=>m.backdrop_path),i=seed%l.length,m=l[i];
    const opts=mix([m,...mix(l.filter(x=>x!==m)).slice(0,3)]);
    put(`<h3>Melyik film ez?</h3><img alt="Jelenet egy filmből" src="https://image.tmdb.org/t/p/w780${m.backdrop_path}" style="width:100%;border-radius:12px">${opts.map((o,n)=>`<button id="xo${n}">${E(o.title)}</button>`).join('')}`);
    opts.forEach((o,n)=>on('xo'+n,()=>{const ok=o.id===m.id,y=new Date(Date.now()-864e5).toLocaleDateString('sv'),streak=ok?(s.day===y?(s.n||0):0)+1:0;
      try{localStorage.setItem('wzquiz',JSON.stringify({day,n:streak}))}catch{}
      put(`<h3>${ok?'Talált! 🎉':'Nem talált'}</h3><p>${E(m.title)} · sorozat: ${streak} 🔥</p>`)}))})().catch(x=>{console.error(x);put('<p>A kvíz most nem érhető el.</p>')})}

if(kind==='week'){
  const by={};for(const r of A.reviews()){if(!r.tid||Date.now()/1000-A.sec(r)>604800)continue;(by[r.mt+r.tid]||=[]).push(r)}
  const g=Object.values(by),avg=l=>l.reduce((a,r)=>a+(+r.s||0),0)/l.length,gap=l=>Math.max(...l.map(r=>+r.s))-Math.min(...l.map(r=>+r.s));
  const top=[...g].sort((a,b)=>b.length-a.length).slice(0,5),fight=g.filter(l=>l.length>1&&gap(l)>0).sort((a,b)=>gap(b)-gap(a))[0];
  show(`<h3>Heti összefoglaló</h3>${top.map(l=>`<p><b>${E(l[0].t)}</b> · ${l.length} kritika · ${avg(l).toFixed(1)} ★</p>`).join('')||'<p>Ezen a héten még nem volt kritika.</p>'}${fight?`<p>Legvitatottabb: <b>${E(fight[0].t)}</b></p>`:''}`)}

if(kind==='night'){
  show('<h3>Filmest</h3><p>Betöltés…</p>');
  A.friends().then(f=>{const l=Object.values(A.wl()).filter(w=>w.st==='want').slice(0,30);
    if(!f.length||!l.length)return put('<p>Ehhez kell legalább egy követett ismerős és egy film a „Megnézném” listán.</p>');
    put(`<h3>Filmest</h3><select id="xu">${f.map(([u,n])=>`<option value="${E(u)}">${E(n)}</option>`).join('')}</select>${l.map((w,i)=>`<label style="display:block"><input type="checkbox" value="${i}"> ${E(w.t)}</label>`).join('')}<button id="xsend">Meghívó küldése</button>`);
    on('xsend',async b=>{const pick=[...box().querySelectorAll('input:checked')].slice(0,5).map(c=>l[c.value]);if(!pick.length)return A.say('Jelölj ki filmet');
      b.disabled=true;const u=document.getElementById('xu').value;
      try{await A.send(u,{x:'🍿 Filmest! Amelyiket megnéznéd, arra reagálj 👍-gal:'});for(const w of pick)await A.send(u,{x:`🎬 ${w.t} (${w.y})`});put('<p>Elküldve a chatbe.</p>')}
      catch(x){console.error(x);put('<p>Nem sikerült elküldeni.</p>')}})})}

if(kind==='rem'){
  show('<h3>Premier-értesítés</h3><p>Dátumok keresése…</p>');
  (async()=>{const today=new Date().toLocaleDateString('sv'),items=[];
    for(const w of Object.values(A.wl()).filter(w=>w.st==='want').slice(0,40)){const m=await A.api(`${w.mt}/${+w.tid}`),n=m.next_episode_to_air,d=n?.air_date||m.release_date;
      if(d&&d>=today)items.push({t:n?`${w.t}: ${n.season_number}. évad ${n.episode_number}. rész`:w.t,d})}
    await A.remind(items);put(`<h3>Premier-értesítés</h3>${items.map(i=>`<p>${E(i.d)} · ${E(i.t)}</p>`).join('')||'<p>Nincs közelgő premier a listádon.</p>'}`)})().catch(x=>{console.error(x);put(`<p>${E(x.message)}</p>`)})}

if(kind==='key'){
  show('<h3>Azonosító kulcs</h3><p>A kulccsal jelszó és Google nélkül is be tudsz lépni erre a fiókra. Aki ismeri, az is, ezért őrizd meg titokban. Csak egyszer látod.</p><button id="xk">Kulcs létrehozása</button>');
  on('xk',async b=>{b.disabled=true;try{const k=await A.makeKey();put(`<h3>A kulcsod</h3><input readonly value="${k}" onfocus="this.select()" style="width:100%">`)}
    catch(x){console.error(x);put(`<p>${x.code==='auth/provider-already-linked'?'Ehhez a fiókhoz már tartozik jelszó vagy kulcs.':x.code==='auth/operation-not-allowed'?'Az Email/Password belépés nincs bekapcsolva a Firebase-ben.':'Nem sikerült. Lépj ki, lépj be újra, és próbáld meg még egyszer.'}</p>`)}})}

if(kind==='groups'){
  const F=A.fs,el=document.createElement('div');el.id='grp';let offA,offB,groups=[],cur=null,msgs=[],tick;const open_=new Set();
  const shows=()=>Object.entries(A.wl()).filter(([,w])=>w.mt==='tv');
  const locked=m=>{if(!m.k||m.uid===A.uid||open_.has(m.id))return false;const w=A.wl()[m.k];return !w||w.st!=='seen'&&((w.s||1)<m.s||(w.s||1)===m.s&&(w.ep||0)<m.e)};
  const ms=m=>m.ts?.toMillis?.()??Date.now();
  const draw=()=>{const l=el.querySelector('.gl');if(!l)return;const go=[...msgs].reverse().find(m=>m.go&&Date.now()-ms(m)<144e5),t0=go&&ms(go)+1e4;
    l.innerHTML=msgs.map(m=>`<div class="gm"><b>${E(m.a)}</b>${t0&&!m.go&&ms(m)>=t0?` <small>${Math.floor((ms(m)-t0)/6e4)}. perc</small>`:''}${m.k?` <small>📺 ${E(m.t)} ${+m.s}×${+m.e}</small>`:''}: ${locked(m)?`<button class="chip" data-g="r${E(m.id)}">🔒 Még nem tartasz itt, koppints a felfedéshez</button>`:E(m.x)}</div>`).join('');l.scrollTop=l.scrollHeight};
  const stop=()=>{offB?.();offB=null;clearInterval(tick);msgs=[]},fail=x=>{console.error(x);A.say('Nem sikerült (frissítetted a Firestore szabályokat?)')};
  el.back=()=>{if(cur){stop();cur=null;list()}else{stop();offA?.();el.remove()}};
  const head=t=>`<div class="gr"><button data-g="back">‹</button><b>${E(t)}</b></div>`;
  const list=()=>{el.innerHTML=head('Csoportok')+`<div class="gl">${groups.map((g,i)=>`<button class="cta alt" data-g="o${i}">${E(g.n)} · ${g.m.length} tag</button>`).join('')||'<p>Még nincs csoportod.</p>'}</div><button class="cta" data-g="new">+ Új csoport</button>`};
  const open=g=>{cur=g;el.innerHTML=head(g.n)+'<div id="gt"></div><div class="gl"></div><div class="gr"><button class="chip" data-g="go">▶️ Együttnézés</button><select id="gk"><option value="">📺 Nincs rész megjelölve</option>'+shows().map(([k,w])=>`<option value="${E(k)}">${E(w.t)}</option>`).join('')+'</select><input id="ge" placeholder="évad.rész" size="5"></div><form class="gr"><input id="gx" maxlength="1000" placeholder="Üzenet…" autocomplete="off"><button>Küldés</button></form>';
    el.querySelector('form').onsubmit=async e=>{e.preventDefault();const i=el.querySelector('#gx'),x=i.value.trim();if(!x)return;const k=el.querySelector('#gk').value,p=el.querySelector('#ge').value.match(/^(\d+)\D+(\d+)$/);if(k&&!p)return A.say('Írd be így: 2.5 (évad.rész)');i.value='';try{await F.addDoc(F.collection(F.db,'groups',g.id,'msgs'),{uid:A.uid,a:A.name,x,...(k&&{k,s:+p[1],e:+p[2],t:A.wl()[k].t}),ts:F.serverTimestamp()})}catch(err){i.value=x;fail(err)}};
    offB=F.onSnapshot(F.query(F.collection(F.db,'groups',g.id,'msgs'),F.orderBy('ts','desc'),F.limit(100)),q=>{msgs=q.docs.map(d=>({id:d.id,...d.data()})).reverse();draw()},fail);
    tick=setInterval(()=>{const go=[...msgs].reverse().find(m=>m.go&&Date.now()-ms(m)<144e5),b=el.querySelector('#gt');if(!b)return;if(!go){b.textContent='';return}const s=Math.floor((Date.now()-ms(go))/1000)-10;b.textContent=s<0?`Indul ${-s} mp múlva…`:`▶️ ${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`},1000)};
  el.onclick=async e=>{e.stopPropagation();const k=e.target.closest('[data-g]')?.dataset.g;if(!k)return;
    if(k==='back')return el.back();
    if(k[0]==='r'){open_.add(k.slice(1));return draw()}
    if(k==='go')return F.addDoc(F.collection(F.db,'groups',cur.id,'msgs'),{uid:A.uid,a:A.name,x:'▶️ Együttnézés: 10 másodperc múlva nyomjátok meg a lejátszást!',go:true,ts:F.serverTimestamp()}).catch(fail);if(k[0]==='o')return open(groups[+k.slice(1)]);
    if(k==='new'){const f=await A.friends();el.innerHTML=head('Új csoport')+`<div class="gr"><input id="gn" maxlength="40" placeholder="Csoport neve"></div><div class="gl">${f.map(([u,n])=>`<label style="display:block"><input type="checkbox" value="${E(u)}"> ${E(n)}</label>`).join('')}</div><button class="cta" data-g="make">Létrehozás</button>`;cur={}}
    if(k==='make'){const n=el.querySelector('#gn').value.trim(),m=[...el.querySelectorAll('input:checked')].map(c=>c.value);if(!n||!m.length||m.length>19)return A.say('Adj nevet, és válassz 1–19 tagot');
      try{await F.addDoc(F.collection(F.db,'groups'),{n,m:[A.uid,...m],o:A.uid});cur=null;list()}catch(x){fail(x)}}};
  document.body.append(el);list();
  offA=F.onSnapshot(F.query(F.collection(F.db,'groups'),F.where('m','array-contains',A.uid)),q=>{groups=q.docs.map(d=>({id:d.id,...d.data()}));if(!cur)list()},fail)}

if(kind==='rec'||kind==='cine'){const cine=kind==='cine',title=cine?'Mozipartner':'Ezt neked ajánlom';
  show(`<h3>${title}</h3><p>Betöltés…</p>`);
  (async()=>{const f=await A.friends(),l=cine?(await A.api('movie/now_playing','&region=HU')).results.map(m=>m.title):Object.values(A.wl()).map(w=>w.t);
    if(!f.length||!l.length)return put(`<p>Ehhez kell egy követett ismerős${cine?'':' és egy film a listádon'}.</p>`);
    put(`<h3>${title}</h3><select id="xu">${f.map(([u,n])=>`<option value="${E(u)}">${E(n)}</option>`).join('')}</select><select id="xm">${l.map(t=>`<option>${E(t)}</option>`).join('')}</select><button id="xsend">Küldés</button>`);
    on('xsend',async b=>{b.disabled=true;const t=document.getElementById('xm').value;
      try{await A.send(document.getElementById('xu').value,{x:cine?`🎟️ Megnéznéd velem moziban: ${t}? 👍 vagy 👎`:`🎯 Neked ajánlom: ${t}. Ha megnézted, írd meg, betalált-e!`});put('<p>Elküldve a chatbe.</p>')}
      catch(x){console.error(x);put('<p>Nem sikerült elküldeni.</p>')}})})().catch(x=>{console.error(x);put('<p>Most nem sikerült betölteni.</p>')})}

if(kind==='imp'){
  show('<h3>Letterboxd / IMDb import</h3><select id="xst"><option value="seen">Láttam</option><option value="want">Megnézném</option></select><input type="file" id="xf" accept=".csv"><p id="xn">CSV fájl, egyszerre legfeljebb 200 cím.</p>');
  const csv=t=>{const rows=[[]];let c='',q=false;for(let i=0;i<t.length;i++){const h=t[i];if(q){if(h==='"'){if(t[i+1]==='"'){c+='"';i++}else q=false}else c+=h}else if(h==='"')q=true;else if(h===','){rows.at(-1).push(c);c=''}else if(h==='\n'){rows.at(-1).push(c.replace(/\r$/,''));c='';rows.push([])}else c+=h}rows.at(-1).push(c);return rows};
  document.getElementById('xf').onchange=async e=>{const note=document.getElementById('xn'),st=document.getElementById('xst').value;
    try{const[head,...rows]=csv((await e.target.files[0].text()).replace(/^\uFEFF/,'')),col=(...n)=>head.findIndex(h=>n.includes(h));
      const ti=col('Name','Title'),yi=col('Year');if(ti<0)throw Error('Nem Letterboxd vagy IMDb fájl');
      const list=rows.filter(r=>r[ti]).slice(0,200),wl=A.wl();let n=0,done=0;
      for(const r of list){if(!note.isConnected)break;note.textContent=`${++done}/${list.length}…`;
        const res=(await A.api('search/movie',`&query=${encodeURIComponent(r[ti])}${yi<0?'':'&year='+encodeURIComponent(r[yi])}`)).results[0];if(!res)continue;
        const k=A.key({tid:res.id,mt:'movie'});if(wl[k])continue;
        wl[k]={tid:res.id,mt:'movie',t:res.title,y:(res.release_date||'').slice(0,4),p:res.poster_path?'https://image.tmdb.org/t/p/w500'+res.poster_path:'',g:'',st,d:Date.now()};n++}
      if(n)await A.save();note.textContent=`${n} cím került a listádra.`}catch(x){console.error(x);note.textContent=x.message}}}
};
