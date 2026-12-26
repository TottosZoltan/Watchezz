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
