/* listák: borítókép, leírás, szín, nézet; bármikor szerkeszthetők */
const LCOL=['#2f6bff','#e64980','#12b886','#f59f00','#7c5cff','#444a5a'];
const okCv=u=>typeof u==='string'&&/^(data:image\/(jpeg|png|webp);base64,[\w+/=]+|https:\/\/image\.tmdb\.org\/t\/p\/w\d+\/[\w.-]+)$/.test(u);
const lcol=l=>LCOL.includes(l.col)?l.col:LCOL[0];
const big780=p=>String(p||'').replace('/w500/','/w780/');
/* borító: a saját kép, ennek híján az első cím plakátja, végül a szín */
const lbg=l=>{const u=okCv(l.cv)?l.cv:big780(l.items.find(m=>m.p)?.p);return (okCv(u)?`background-image:url(${E(u)});`:'')+`background-color:${lcol(l)}`};
const myLists=()=>(S.pf[S.user.uid]?.lists||[]).map(l=>({...l,items:[...l.items]}));
const listCards=(uid,own)=>{const ls=S.pf[uid]?.lists||[];return ls.length?`<div class="lcards" ${own?'data-sort="lists"':''}>${ls.map((l,i)=>`<button class="lcard" ${own?'data-si':''} data-a="lst" data-u="${E(uid)}" data-v="${i}" style="${lbg(l)}"><span><b>${E(l.n)}</b><small>${l.items.length} cím</small></span></button>`).join('')}</div>`:''};
let led=null,lq='',lres=[],ltm;
const listPg=(u,i)=>async()=>{await ensurePf([u]);const l=S.pf[u]?.lists?.[i],own=u===S.user.uid;if(!l)return '<div class="empty">A lista már nem létezik.</div>';
  return own&&led===i?listEdit(l,i):`<div class="lhero" style="${lbg(l)}"><h2>${E(l.n)}</h2></div><p class="sub">${E(nameOf(u))} listája · ${l.items.length} cím</p>${l.d?`<p style="white-space:pre-wrap;margin-bottom:10px">${E(l.d)}</p>`:''}${own?`<button class="cta alt" data-a="lx-edit" data-v="${i}" style="margin:0 0 6px">${ico('edit')}Lista szerkesztése</button>`:''}${l.items.length?(l.view==='grid'?`<div class="lgrid">${l.items.map((m,n)=>`<button class="tile" style="${bg(m)}" data-a="title" data-v="${E(key(m))}" aria-label="${E(m.t)}">${l.num?`<span class="lnum">${n+1}</span>`:''}<span class="ov"><b>${E(m.t)}</b></span></button>`).join('')}</div>`:l.items.map((m,n)=>`<div class="res">${l.num?`<b class="lrank" style="color:${lcol(l)}">${n+1}</b>`:''}${poster(m)}<div style="flex:1" data-a="title" data-v="${E(key(m))}"><b>${E(m.t)}</b></div></div>`).join('')):`<div class="empty">${own?'Még üres. A szerkesztésnél vagy a film oldalán adhatsz hozzá címeket.':'Ez a lista még üres.'}</div>`}`};
const coverPick=(l,i)=>{const ps=[...new Set(l.items.map(m=>big780(m.p)).filter(okCv))].slice(0,20),own=okCv(l.cv)&&l.cv.startsWith('data:');
  return `<div class="lcv"><button class="${l.cv?'':'on'}" data-a="lx-cv" data-v="">Automatikus</button><label class="${own?'on':''}" ${own?`style="background-image:url(${E(cssu(l.cv))})"`:''}><span>📷 Saját kép</span><input class="fileh" type="file" accept="image/*" data-lf="cv"></label>${ps.map(p=>`<button class="${l.cv===p?'on':''}" style="background-image:url(${E(cssu(p))})" data-a="lx-cv" data-v="${E(p)}" aria-label="Borító ebből a plakátból"></button>`).join('')}</div>`};
const listEdit=(l,i)=>`<div class="lhero" style="${lbg(l)}"><h2>${E(l.n)}</h2></div>
<label>A lista neve</label><input data-lf="n" maxlength="30" value="${E(l.n)}">
<label>Leírás</label><textarea data-lf="d" maxlength="200" rows="2" placeholder="Miről szól ez a lista?">${E(l.d||'')}</textarea>
<label>Borítókép</label>${coverPick(l,i)}
<label>Szín</label><div class="chips">${LCOL.map(c=>`<button class="sw ${lcol(l)===c?'on':''}" style="background:${c}" data-a="lx-col" data-v="${c}" aria-label="Szín ${c}"></button>`).join('')}</div>
<label>Megjelenés</label><div class="chips"><button class="chip ${l.view!=='grid'?'on':''}" data-a="lx-view" data-v="">Sorok</button><button class="chip ${l.view==='grid'?'on':''}" data-a="lx-view" data-v="grid">Plakátrács</button><button class="chip ${l.num?'on':''}" data-a="lx-num">Sorszámozva</button></div>
<label>Címek (${l.items.length})</label><p class="meta">A ☰ jelnél fogva húzd őket a helyükre.</p>
<div data-sort="grip">${l.items.map((m,n)=>`<div class="res" data-si><span class="lgrip" data-grip aria-label="Áthelyezés">☰</span>${poster(m)}<div style="flex:1"><b>${E(m.t)}</b></div><button class="del" data-a="lx-rm" data-v="${n}" aria-label="Törlés">✕</button></div>`).join('')}</div>
<input id="lq" type="search" placeholder="Film vagy sorozat hozzáadása…" value="${E(lq)}" style="margin-top:12px"><div id="lres">${lresHTML()}</div>
<button class="cta" data-a="lx-done">Kész</button><button class="cta alt" data-a="lx-del">Lista törlése</button>`;
const lresHTML=()=>lres.map((m,n)=>`<button class="res" data-a="lx-add" data-v="${n}">${poster(m)}<div style="flex:1"><b>${E(m.t)}</b><br><small>${E(m.y)}</small></div><span>＋</span></button>`).join('');
/* egy lista módosítása és mentése */
async function lsave(i,fn,redraw=true){const l=myLists();if(!l[i])return;fn(l[i]);try{await putPf({lists:l})}catch(e){console.error(e);say('A mentés nem sikerült')}if(redraw&&PG.length)drawPg()}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-a^="lx-"]');if(!b||!S.user)return;const a=b.dataset.a.slice(3),v=b.dataset.v,i=led;
  if(a==='edit'){led=+v;lq='';lres=[];return drawPg(0)}
  if(i==null)return;
  if(a==='done'){led=null;return drawPg(0)}
  if(a==='cv')return lsave(i,l=>l.cv=v);
  if(a==='col')return lsave(i,l=>l.col=v);
  if(a==='view')return lsave(i,l=>l.view=v);
  if(a==='num')return lsave(i,l=>l.num=!l.num);
  if(a==='rm')return lsave(i,l=>l.items.splice(+v,1));
  if(a==='add'){const m=lres[+v],l=myLists()[i];if(!m||!l)return;if(l.items.some(x=>key(x)===key(m)))return say('Már a listában van');if(l.items.length>=50)return say('Egy listában legfeljebb 50 cím lehet');
    await lsave(i,x=>x.items.push({tid:m.tid,mt:m.mt,t:m.t,p:m.p,g:m.g||''}));return say('Hozzáadva')}
  if(a==='del'){if(!confirm('Törlöd a listát?'))return;const l=myLists();l.splice(i,1);led=null;await putPf({lists:l});return goBack()}});
document.addEventListener('change',async e=>{const f=e.target.dataset?.lf,i=led;if(!f||i==null)return;
  if(f==='n'){const n=e.target.value.trim().slice(0,30);if(!n)return say('A listának kell név');const h=document.querySelector('#pg .lhero h2');if(h)h.textContent=n;return lsave(i,l=>l.n=n,false)}
  if(f==='d')return lsave(i,l=>l.d=e.target.value.trim().slice(0,200),false);
  const file=e.target.files?.[0];if(!file)return;
  try{const img=await resize(file,640,360),used=myLists().reduce((a,l,n)=>a+(n!==i&&l.cv?.startsWith('data:')?l.cv.length:0),0);
    if(used+img.length>400000)return say('Túl sok saját borító van, valamelyik listán válassz plakátot');await lsave(i,l=>l.cv=img)}catch(x){console.error(x);say('A képet nem sikerült megnyitni')}});
document.addEventListener('input',e=>{if(e.target.id!=='lq')return;lq=e.target.value;clearTimeout(ltm);ltm=setTimeout(async()=>{const q=lq.trim();let r=[];
  if(q.length>1)try{r=((await api('search/multi','&query='+encodeURIComponent(q))).results||[]).filter(m=>m.media_type!=='person').slice(0,6).map(m=>item(m,m.media_type))}catch(x){console.error(x);say('A keresés nem elérhető')}
  if(q!==lq.trim())return;lres=r;const n=$('lres');if(n)n.innerHTML=lresHTML()},350)});
/* sorrend: listák a profilon, címek a listában, Top 4 */
document.addEventListener('sorted',async e=>{const k=e.target.dataset?.sort;if(!S.user)return;
  if(k==='lists'){await putPf({lists:moved(myLists(),e.detail)});if(!PG.length)render();else drawPg()}
  else if(k==='grip'&&led!=null&&e.target.closest('#pg'))await lsave(led,l=>l.items=moved(l.items,e.detail));
  else if(k==='rph'){keep();S.draft.photos=moved(S.draft.photos||[],e.detail);render()}
  else if(k==='top4'){S.prof.top4=moved(S.prof.top4||[],e.detail);await saveProf();if(PG.length)drawPg();else render()}});
