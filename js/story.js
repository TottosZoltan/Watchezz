/* Sztoriszerkesztő, önálló modul: openStory({publish}) */
window.openStory=({publish})=>{
const W=720,H=1280,BG=[['#2f6bff','#12062e'],['#e64980','#2b1d4a'],['#12b886','#06283d'],['#f59f00','#7a1f1f'],['#000000','#000000'],['#ffffff','#dfe6f5']],
FX=[['Eredeti'],['Fekete-fehér','saturation','#808080'],['Meleg','soft-light','#ff8a00'],['Hideg','soft-light','#0066ff'],['Fakó','screen','#333333'],['Mozi','multiply','#b9a89a']],
FONT={Modern:'system-ui,sans-serif',Klasszikus:'Georgia,serif',Gépelt:'monospace',Kézírás:'cursive'},
COL=['#ffffff','#000000','#2f6bff','#12b886','#ffd43b','#ff8a00','#e5484d','#e64980','#7c5cff'];
let L=[],bg=0,fx=0,sel=null,draw=false,pen='pen',color='#ffffff',size=16,stk='',q1='',hist=[],pts=new Map(),start,line,edit,guide={};
const el=document.createElement('div');el.id='sted';
const btn=(k,t,label)=>`<button data-k="${k}" aria-label="${label||t}" title="${label||t}">${t}</button>`;
const sw=()=>`<div class="row">${COL.map(c=>`<button class="sw" data-c="${c}" style="background:${c}" aria-label="Szín"></button>`).join('')}<input type="color" aria-label="Egyéni szín"></div>`;
el.innerHTML=`<style>#sted{position:fixed;inset:0;z-index:999;background:#000;color:#fff;display:flex;flex-direction:column;font:15px system-ui,sans-serif;padding:env(safe-area-inset-top,0px) 0 env(safe-area-inset-bottom,0px);user-select:none;-webkit-user-select:none}
#sted [hidden]{display:none!important}#sted button{border:0;color:#fff;background:rgba(40,40,40,.85);border-radius:22px;min-width:42px;height:42px;padding:0 12px;flex:none}#sted .on{background:#2f6bff}
#sted .row{display:flex;gap:6px;align-items:center;overflow-x:auto;padding:6px 10px;flex:none}#sted .st{flex:1;min-height:0;display:flex;align-items:center;justify-content:center}#sted canvas{max-width:100%;max-height:100%;aspect-ratio:9/16;touch-action:none;border-radius:18px}
#sted .sw{min-width:30px;width:30px;height:30px;border:2px solid #fff;padding:0}#sted .sheet{position:absolute;inset:0;background:rgba(0,0,0,.82);display:flex;flex-direction:column;justify-content:center;gap:8px;padding:16px;z-index:2}
#sted textarea{background:none;border:0;outline:0;color:#fff;text-align:center;font-size:32px;font-weight:800;resize:none;user-select:text;-webkit-user-select:text}#sted .grid{display:grid;grid-template-columns:repeat(6,1fr);gap:8px}#sted .grid button{font-size:24px;padding:0}
#sted .top{flex-wrap:wrap;overflow:visible;gap:4px;justify-content:center}#sted .top button{min-width:36px;height:40px;padding:0 6px}#sted .fxname{position:absolute;top:80px;left:50%;transform:translateX(-50%);background:#000a;padding:6px 14px;border-radius:16px;pointer-events:none}
#sted .trash{position:absolute;bottom:90px;left:50%;transform:translateX(-50%);font-size:26px;background:#000a;border-radius:50%;padding:12px;pointer-events:none}#sted .trash.hot{background:#e5484d}</style>
<div class="row top">${btn('close','✕','Bezárás')}${btn('undo','↶','Visszavonás')}<span style="flex:1"></span><label><input type="file" accept="image/*" multiple hidden><button data-k="photo" aria-label="Fotó">🖼</button></label>${btn('text','Aa','Szöveg')}${btn('stick','😀','Matricák')}${btn('draw','✏️','Rajz')}${btn('fx','✨','Szűrő')}${btn('bg','🎨','Háttér')}</div>
<div class="st"><canvas width="${W}" height="${H}"></canvas></div><div class="fxname" hidden></div><div class="trash" hidden>🗑</div>
<div class="brush" hidden><div class="row">${btn('pen:pen','Toll')}${btn('pen:mark','Kiemelő')}${btn('pen:neon','Neon')}<input type="range" min="4" max="60" value="16" aria-label="Vastagság">${btn('draw','Kész')}</div>${sw()}</div>
<div class="row send"><button data-k="send" class="on" style="flex:1">Saját sztori</button><button data-k="close-friends" style="flex:1;background:#12a150">★ Közeli barátok</button></div>
<div class="sheet texted" hidden><textarea rows="4" placeholder="Írj valamit…"></textarea><div class="row">${Object.keys(FONT).map(f=>btn('font:'+f,f)).join('')}${btn('box','Háttér')}</div>${sw()}${btn('ok','Kész')}</div>
<div class="sheet tray" hidden><div class="row">${btn('time','🕒 Idő')}${btn('date','📅 Dátum')}${btn('pre:📍 ','📍 Helyszín')}${btn('pre:@','@ Említés')}${btn('pre:#','# Hashtag')}</div><div class="row">${btn('stk:poll','📊 Szavazás')}${btn('stk:ask','❓ Kérdés')}${btn('stk:','Nincs')}</div><div class="grid">${'🎬 🍿 ❤️ 🔥 😂 😍 😭 😱 🤯 👏 👀 ⭐ 💯 🎉 🥱 💀 🤡 👑 🎄 ✨ 👍 👎 🤔 😎'.split(' ').map(e=>btn('emo:'+e,e)).join('')}</div>${btn('shut','Mégse')}</div>`;
document.body.append(el);
const $=q=>el.querySelector(q),cv=$('canvas'),c=cv.getContext('2d'),ta=$('textarea'),trash=$('.trash');
const save=()=>{hist.push({bg,fx,stk,q1,L:L.map(l=>({...l,pts:l.pts&&[...l.pts]}))});if(hist.length>40)hist.shift()};
const fontOf=l=>`800 64px ${FONT[l.f]}`;
function measure(l){c.font=fontOf(l);const out=[];for(const p of l.t.split('\n')){let s='';for(const ch of p){if(c.measureText(s+ch).width>620){const i=s.lastIndexOf(' ');out.push(i>0?s.slice(0,i):s);s=i>0?s.slice(i+1):''}s+=ch}out.push(s)}l.lines=out;l.w=Math.max(40,...out.map(t=>c.measureText(t).width))+44;l.h=out.length*80+20}
function one(l,out){
  if(l.k==='pen'){c.save();c.strokeStyle=l.pen==='neon'?'#fff':l.color;c.lineWidth=l.width*(l.pen==='mark'?2:1);c.globalAlpha=l.pen==='mark'?.45:1;if(l.pen==='neon'){c.shadowColor=l.color;c.shadowBlur=28}c.lineCap=c.lineJoin='round';c.beginPath();l.pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.lineTo(...l.pts[l.pts.length-1]);c.stroke();c.restore();return}
  c.save();c.translate(l.x,l.y);c.rotate(l.r);c.scale(l.s,l.s);
  if(l.k==='img')c.drawImage(l.im,-l.w/2,-l.h/2,l.w,l.h);
  else{c.font=fontOf(l);c.textAlign='center';c.textBaseline='middle';if(l.box){c.fillStyle=l.color;c.beginPath();c.roundRect?c.roundRect(-l.w/2,-l.h/2,l.w,l.h,24):c.rect(-l.w/2,-l.h/2,l.w,l.h);c.fill()}else{c.shadowColor='rgba(0,0,0,.45)';c.shadowBlur=8}
    const n=parseInt(l.color.slice(1),16),light=(n>>16)*.3+(n>>8&255)*.6+(n&255)*.1>150;c.fillStyle=l.box?(light?'#000':'#fff'):l.color;l.lines.forEach((t,i)=>c.fillText(t,0,-l.h/2+50+80*i))}
  c.restore()}
function paint(){const g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,BG[bg][0]);g.addColorStop(1,BG[bg][1]);c.fillStyle=g;c.fillRect(0,0,W,H);
  L.filter(l=>l.k==='img').forEach(l=>one(l));if(FX[fx][1]){c.save();c.globalCompositeOperation=FX[fx][1];c.fillStyle=FX[fx][2];c.fillRect(0,0,W,H);c.restore()}
  L.filter(l=>l.k!=='img'&&l!==edit).forEach(l=>one(l));
  c.fillStyle='#ffd43b';if(guide.x)c.fillRect(W/2-1,0,2,H);if(guide.y)c.fillRect(0,H/2-1,W,2)}
/* a szavazás/kérdés csak jelzés a szerkesztőben, a néző adja hozzá */
const hint=()=>{const b=$('[data-k=stick]');b.textContent=stk==='poll'?'📊':stk==='ask'?'❓':'😀';b.classList.toggle('on',!!stk)};
const add=l=>{save();Object.assign(l,{x:W/2,y:H/2,r:0,s:l.s||1});if(l.k==='text')measure(l);L.push(l);sel=l;paint()};
function openText(l,pre=''){edit=l||{k:'text',t:pre,f:'Modern',color:'#ffffff',box:false,fresh:true};ta.value=edit.t;styleTa();$('.texted').hidden=false;ta.focus();paint()}
function styleTa(){ta.style.fontFamily=FONT[edit.f];ta.style.color=edit.box?'#000':edit.color;ta.style.background=edit.box?(edit.color==='#000000'?'#fff':edit.color):'none'}
function closeText(){const l=edit;edit=null;$('.texted').hidden=true;l.t=ta.value.trim();
  if(l.fresh){delete l.fresh;if(l.t)add(l)}else if(l.t)measure(l);else L.splice(L.indexOf(l),1);paint()}
const pos=e=>{const b=cv.getBoundingClientRect();return[(e.clientX-b.left)*W/b.width,(e.clientY-b.top)*H/b.height]};
const hit=([x,y])=>[...L.filter(l=>l.k==='img'),...L.filter(l=>l.k==='text')].reverse().find(l=>{const dx=x-l.x,dy=y-l.y,co=Math.cos(l.r),si=Math.sin(l.r);return Math.abs(dx*co+dy*si)<=l.w*l.s/2&&Math.abs(dy*co-dx*si)<=l.h*l.s/2});
const grab=()=>{start=sel&&{p:[...pts.values()],x:sel.x,y:sel.y,s:sel.s,r:sel.r,moved:start?.moved}};
const overTrash=e=>{const b=trash.getBoundingClientRect();return Math.hypot(e.clientX-b.x-b.width/2,e.clientY-b.y-b.height/2)<50};
cv.onpointerdown=e=>{try{cv.setPointerCapture(e.pointerId)}catch{}const p=pos(e);pts.set(e.pointerId,p);
  if(draw){if(pts.size===1){save();line={k:'pen',pen,color,width:size,pts:[p]};L.push(line);paint()}return}
  if(pts.size===1){sel=hit(p)||null;start=null;if(sel)save()}grab()};
cv.onpointermove=e=>{if(!pts.has(e.pointerId))return;const p=pos(e);pts.set(e.pointerId,p);
  if(draw){line?.pts.push(p);return paint()}if(!sel||!start)return;const q=[...pts.values()],o=start.p;
  if(!start.moved&&Math.hypot(q[0][0]-o[0][0],q[0][1]-o[0][1])<10&&q.length<2)return;start.moved=true;
  let x=start.x+q[0][0]-o[0][0],y=start.y+q[0][1]-o[0][1];
  if(q.length>1&&o.length>1){const d=a=>Math.hypot(a[1][0]-a[0][0],a[1][1]-a[0][1]),an=a=>Math.atan2(a[1][1]-a[0][1],a[1][0]-a[0][0]);sel.s=Math.max(.15,start.s*d(q)/d(o));const r=start.r+an(q)-an(o);sel.r=Math.abs(r)<.07?0:r;x=start.x+(q[0][0]+q[1][0]-o[0][0]-o[1][0])/2;y=start.y+(q[0][1]+q[1][1]-o[0][1]-o[1][1])/2}
  guide={x:Math.abs(x-W/2)<18,y:Math.abs(y-H/2)<18};sel.x=guide.x?W/2:x;sel.y=guide.y?H/2:y;trash.hidden=false;trash.classList.toggle('hot',overTrash(e));paint()};
cv.onpointerup=cv.onpointercancel=e=>{if(!pts.delete(e.pointerId))return;if(pts.size)return grab();line=null;guide={};
  if(!draw&&sel&&start){if(!trash.hidden&&overTrash(e))L.splice(L.indexOf(sel),1);else if(!start.moved){hist.pop();if(sel.k==='text')openText(sel);else{L.push(...L.splice(L.indexOf(sel),1))}}}
  trash.hidden=true;start=null;paint()};
cv.onwheel=e=>{e.preventDefault();if(!sel)return;if(e.shiftKey)sel.r+=(e.deltaY||e.deltaX)/600;else sel.s=Math.max(.15,sel.s*Math.exp(-e.deltaY/600));paint()};
$('[type=file]').onchange=async e=>{for(const f of [...e.target.files]){const im=new Image();im.src=URL.createObjectURL(f);try{await im.decode()}catch{alert('A képet nem sikerült megnyitni');continue}
  const k=L.some(l=>l.k==='img')?.6*Math.min(W/im.width,H/im.height):Math.max(W/im.width,H/im.height);add({k:'img',im,w:im.width*k,h:im.height*k})}e.target.value=''};
const setColor=v=>{if(edit){edit.color=v;styleTa()}else color=v};
el.oninput=e=>{if(e.target.type==='color')setColor(e.target.value);if(e.target.type==='range')size=+e.target.value};
el.onclick=async e=>{e.stopPropagation();const b=e.target.closest('button');if(!b)return;if(b.dataset.c)return setColor(b.dataset.c);
  const[k,v]=(b.dataset.k||'').split(/:(.*)/s),tray=$('.tray');
  if(k==='close'){if(!L.length||confirm('Elveted a sztorit?'))el.remove();return}
  if(k==='photo')return $('[type=file]').click();
  if(k==='undo'){const h=hist.pop();if(h){({L,bg,fx,stk,q1}=h);sel=null;hint()}}
  if(k==='text')return openText();
  if(k==='ok')return closeText();
  if(k==='font'){edit.f=v;return styleTa()}
  if(k==='box'){edit.box=!edit.box;return styleTa()}
  if(k==='stick'){tray.hidden=false;return}
  if(k==='shut')tray.hidden=true;
  if(k==='emo'){tray.hidden=true;add({k:'text',t:v,f:'Modern',color:'#ffffff',s:2.2})}
  if(k==='time'||k==='date'){tray.hidden=true;const d=new Date();add({k:'text',t:k==='time'?d.toLocaleTimeString('hu-HU',{hour:'2-digit',minute:'2-digit'}):d.toLocaleDateString('hu-HU'),f:'Modern',color:'#ffffff',box:true})}
  if(k==='pre'){tray.hidden=true;return openText(null,v)}
  if(k==='stk'){const q=v?prompt(v==='poll'?'Mi legyen a szavazás kérdése?':'Mit kérdezel?',q1):'';if(q===null)return;save();stk=q.trim()?v:'';q1=q.trim();tray.hidden=true;hint()}
  if(k==='draw'){draw=!draw;sel=null;$('.brush').hidden=!draw;$('.send').hidden=draw}
  if(k==='pen'){pen=v;el.querySelectorAll('[data-k^="pen:"]').forEach(x=>x.classList.toggle('on',x===b))}
  if(k==='fx'){save();fx=(fx+1)%FX.length;b.title=FX[fx][0];b.classList.toggle('on',fx>0);const n=$('.fxname');n.textContent=FX[fx][0];n.hidden=false;clearTimeout(n.t);n.t=setTimeout(()=>n.hidden=true,1200)}
  if(k==='bg'){save();bg=(bg+1)%BG.length}
  if(k==='send'||k==='close-friends'){paint();let q=.9,img=cv.toDataURL('image/jpeg',q);while(img.length>900000&&q>.3)img=cv.toDataURL('image/jpeg',q-=.1);
    b.disabled=true;try{if(await publish({img,stk,q1,close:k==='close-friends'}))return el.remove()}catch(x){console.error(x);alert('Nem sikerült közzétenni')}b.disabled=false}
  paint()};
paint()};
