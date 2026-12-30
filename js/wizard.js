/* regisztráció utáni bevezető: lépésenként, animálva; a meglévő fiókoknak csak a hiányzó adatok */
const WZ_NEW=['hi','name','feed','birth','sex','type','genres','extras','done'],WZ_OLD=['birth','sex','done'];
function wzState(){const u=S.user.uid;
  if(S.wz?.uid!==u){const mode=!S.prof.done||!S.prof.tag?'new':'demo',list=mode==='new'?WZ_NEW:WZ_OLD,at=list.indexOf(ls('wz_ob_'+u,''));
    S.wz={uid:u,mode,list,i:mode==='new'&&at>0&&list[at]!=='done'?at:0,dir:1,prev:0}}
  return S.wz}
/* ugyanazt a lépést nem rajzoljuk újra: így egy háttérfrissítés nem indítja újra az animációt */
const wzKeep=v=>(v==='ob'||v==='demo')&&!!document.querySelector(`#app .wz[data-step="${wzState().list[S.wz.i]}"][data-u="${S.user.uid}"]`);
const wzOpen=()=>S.wz?.uid===S.user?.uid&&S.wz?.mode==='demo'&&!S.wz.fin;

const wzH=(h,p)=>`<h1>${h}</h1>${p?`<p class="wz-p">${p}</p>`:''}`;
const wzCard=(ic,t,d,ex='',on=false,tag='div')=>`<${tag} class="wz-card ${on?'on':''}" ${ex}><i>${ico(ic,'b')}</i><span><b>${t}</b><small>${d}</small></span></${tag}>`;
const WZ_STEP={
hi:()=>({body:`<div class="wz-logo">Watch<i>ezz</i></div>${wzH('Jó, hogy itt vagy!','Filmek és sorozatok, ahogy a haverod mesélné. Egy perc, és kész a fiókod.')}`,next:'Kezdjük'}),
name:()=>({body:`${wzH('Hogy hívjunk?','Ezt látják majd a többiek.')}<label>Név</label><input id="nm" maxlength="24" autocomplete="nickname" value="${E(S.prof.name)}"><label>Egyedi tag</label><div class="wz-tag"><b>@</b><input id="tagin" maxlength="20" placeholder="filmes.zoli" autocapitalize="none" autocomplete="off" spellcheck="false" value="${E(S.tagDraft??S.prof.tag??'')}"></div>`,next:'Tovább'}),
feed:()=>({body:`<div class="wz-demo" aria-hidden="true"><div class="wz-tabs"><u></u><b>Neked</b><b>Követett</b></div>${[0,1,2].map(i=>`<div class="wz-post" style="--i:${i}"><i></i><span><em></em><em></em></span><s>★★★★${i===1?'★':'☆'}</s></div>`).join('')}</div>${wzH('Két feed, egy helyen','A <b>Neked</b> feedben a barátaid mellett új dolgokat is találsz, a <b>Követett</b> csak az övék.')}`,next:'Tovább'}),
birth:()=>({body:`${wzH('Mikor születtél?','Ebből jobban eltaláljuk, mit ajánljunk. Más nem látja.')}${demoBirth()}`,next:'Tovább'}),
sex:()=>({body:`${wzH('És a nemed?','Csak a feedhez használjuk, más nem látja.')}<div class="wz-list">${[['f','Nő'],['m','Férfi'],['x','Nem adom meg']].map(([v,t])=>`<button class="wz-pick ${demoState().sex===v?'on':''}" data-wz="sex" data-v="${v}">${t}${ico('tick')}</button>`).join('')}</div>`,next:'Tovább'}),
type:()=>({body:`${wzH('Hogyan használnád?','Később bármikor átállíthatod.')}<div class="wz-list">${[['critic','edit','Kritikus','Nyilvános profil, posztolsz kritikát és sztorit'],['viewer','eye','Néző','Privát fiók, olvasol, gyűjtesz és kedvelsz']].map(([v,ic,t,d])=>wzCard(ic,t,d,`data-wz="type" data-v="${v}" type="button"`,(S.prof.type||'critic')===v,'button')).join('')}</div>`,next:'Tovább'}),
genres:()=>({body:`${wzH('Mit nézel szívesen?','Koppints, ami tetszik. Ebből indul a feeded.')}<div class="wz-chips">${GEN.map((g,i)=>`<button class="chip ${S.prof.genres.includes(g)?'on':''}" style="--i:${i}" data-wz="genre" data-v="${g}">${g}</button>`).join('')}</div>`,next:S.prof.genres.length?'Tovább':'Kihagyom'}),
extras:()=>({body:`${wzH('Ezeket is tudja','')}<div class="wz-list">${wzCard('magic','Mit nézzek ma?','Ha nem tudsz dönteni, dob egy ötletet')}${wzCard('play','Sztori és Scroll','Pörgesd végig, vagy ossz meg egy pillanatot')}${wzCard('list','Saját listák','Borítóval, a te sorrendedben')}${wzCard('people','Közös és QR-kód','Találjatok közös filmet, oszd meg a profilod')}</div>`,next:'Tovább'}),
done:()=>({body:`<div class="wz-ok"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44"/><path d="M30 52l14 14 27-30"/></svg>${Array.from({length:18},(_,i)=>`<i style="--a:${i*20}deg;--d:${62+(i*37)%46}px;--h:${(i*67)%360}"></i>`).join('')}</div>${wzH('Kész is vagy!',S.wz.mode==='new'?'A feeded már vár.':'Köszönjük, mostantól pontosabbak az ajánlások.')}`,next:'Mehet a feed'})};

function wizHTML(){const w=wzState(),k=w.list[w.i],s=WZ_STEP[k](),pc=n=>Math.round((n+1)/w.list.length*100),from=pc(w.prev);w.prev=w.i;
  return `<div class="wz ${w.dir<0?'rev':''}" data-step="${k}" data-u="${E(w.uid)}">
<div class="wz-top">${w.i&&k!=='done'?`<button class="wz-back" data-wz="back" aria-label="Vissza">${ico('back')}</button>`:'<span></span>'}<div class="wz-bar" role="progressbar" aria-valuenow="${pc(w.i)}" aria-valuemin="0" aria-valuemax="100" aria-label="Haladás"><i style="--from:${from}%;--to:${pc(w.i)}%"></i></div><span></span></div>
<div class="wz-body"><div class="wz-c">${s.body}</div></div>
<div class="wz-foot"><button class="cta" data-wz="next">${s.next}</button>${k==='hi'||(k==='birth'&&w.mode==='demo')?'<button class="wz-link" data-a="out">Kilépés</button>':k==='feed'||k==='extras'?'<button class="wz-link" data-wz="skip">Bemutató kihagyása</button>':''}</div></div>`}

function wzGo(d){const w=S.wz;let i=w.i+d;w.i=Math.max(0,Math.min(w.list.length-1,i));w.dir=d<0?-1:1;put('wz_ob_'+w.uid,w.list[w.i]);
  try{navigator.vibrate?.(8)}catch(e){}render();scrollTo(0,0)}
let wzBusy=false;
async function wzNext(){const w=S.wz,k=w.list[w.i],P=S.prof;
  if(k==='name'){const n=$('nm').value.trim();if(!n)return say('Írd be a neved');P.name=n;const t=(S.tagDraft??P.tag??'').trim().toLowerCase().replace(/^@/,'');
    if(!t)return say('Válassz egy tagot');if(t!==P.tag){if(!await claimTag(t))return}else await saveProf()}
  if(k==='birth'&&!demoDate())return;
  if(k==='sex'){if(!demoState().sex)return say('Válassz egyet');if(!demoTake())return;await saveProf()}
  if(k==='type'&&!P.type){P.type='critic';await saveProf()}
  if(k==='genres')await saveProf();
  if(k==='done'){w.fin=true;if(w.mode==='new'){P.done=true}seed=seed0=Date.now();put('wz_ob_'+w.uid,'');await saveProf();render();scrollTo(0,0);
    const h=location.hash.match(/^#(movie|tv)(\d+)$/),u=location.hash.match(/^#u=([\w-]+)$/);if(h)openPg(titlePg(h[1],+h[2]));else if(u)openPg(userPg(u[1]));return}
  wzGo(1)}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-wz]');if(!b||!S.user||wzBusy)return;const a=b.dataset.wz,v=b.dataset.v,P=S.prof,
  pick=()=>b.parentNode.querySelectorAll('[data-wz]').forEach(x=>x.classList.toggle('on',x===b));
  wzBusy=true;
  try{
    if(a==='back')wzGo(-1);
    else if(a==='next')await wzNext();
    else if(a==='skip'){wzGo(1)}
    else if(a==='sex'){demoState().sex=v;pick();await new Promise(ok=>setTimeout(ok,380));if(S.wz.list[S.wz.i]==='sex')await wzNext()}
    else if(a==='type'){P.type=v;pick();await saveProf()}
    else if(a==='genre'){const i=P.genres.indexOf(v);i<0?P.genres.push(v):P.genres.splice(i,1);b.classList.toggle('on',i<0);const n=document.querySelector('.wz [data-wz=next]');if(n)n.textContent=P.genres.length?`Tovább (${P.genres.length})`:'Kihagyom'}
  }catch(x){console.error(x);say('Nem sikerült, próbáld újra')}
  wzBusy=false});
V.ob=V.demo=wizHTML;
