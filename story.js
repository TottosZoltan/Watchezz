/* Sztoriszerkesztő: önálló modul. Belépési pont: openStory({publish}) */
window.openStory=({publish})=>{
const W=720,H=1280,BGS=[['#2f6bff','#12062e'],['#e64980','#2b1d4a'],['#12b886','#06283d'],['#f59f00','#7a1f1f'],['#000000','#000000'],['#ffffff','#dfe6f5']],
FX={Eredeti:null,'Fekete-fehér':['saturation','#808080'],Meleg:['soft-light','#ff8a00'],Hideg:['soft-light','#0066ff'],Fakó:['screen','#333333'],Sötét:['multiply','#999999']},
FONT={Modern:'800 72px system-ui,sans-serif',Klasszikus:'700 72px Georgia,serif',Gépelt:'700 64px monospace',Kézírás:'700 80px cursive'};
let L=[],bg=0,fx='Eredeti',sel=null,draw=false,hist=[],pts=new Map(),start,stroke;
const el=document.createElement('div');el.id='sted';
el.innerHTML=`<style>#sted{position:fixed;inset:0;z-index:999;background:#000;color:#fff;display:flex;flex-direction:column;gap:6px;padding:calc(8px + env(safe-area-inset-top,0px)) 8px calc(8px + env(safe-area-inset-bottom,0px));font:14px system-ui,sans-serif}
#sted .bar{display:flex;gap:6px;overflow-x:auto;flex:none;align-items:center;justify-content:flex-start}#sted button,#sted select,#sted .f{flex:none;background:#222;color:#fff;border:0;border-radius:20px;padding:9px 13px}#sted .on{background:#2f6bff}
#sted .st{flex:1;min-height:0;display:flex;align-items:center;justify-content:center}#sted canvas{max-width:100%;max-height:100%;aspect-ratio:9/16;touch-action:none;border-radius:16px}#sted input[type=text]{background:#222;color:#fff;border:0;border-radius:10px;padding:8px;min-width:0;flex:1}</style>
<div class="bar"><button data-k="close">✕</button><button data-k="undo">↶ Vissza</button><label class="f">🖼 Fotó<input type="file" accept="image/*" multiple hidden></label><button data-k="text">Aa Szöveg</button><button data-k="emoji">😀 Matrica</button><button data-k="draw">✏️ Rajz</button><button data-k="bg">🎨 Háttér</button></div>
<div class="bar"><input type="color" value="#ffffff" aria-label="Szín"><select data-s="w"><option value="8">Vékony</option><option value="18" selected>Közepes</option><option value="40">Vastag</option></select><select data-s="font">${Object.keys(FONT).map(f=>`<option>${f}</option>`).join('')}</select><button data-k="box">Szöveg háttere</button><select data-s="fx">${Object.keys(FX).map(f=>`<option>${f}</option>`).join('')}</select><button data-k="front">Előre</button><button data-k="del">🗑 Törlés</button></div>
<div class="st"><canvas width="${W}" height="${H}"></canvas></div>
<div class="bar"><select data-s="stk"><option value="">Nincs szavazás</option><option value="poll">📊 Szavazás</option><option value="ask">❓ Kérdés</option></select><input type="text" data-s="q1" placeholder="Kérdés" hidden><label class="f"><input type="checkbox" data-s="close"> Közeli barátok</label><button class="on" data-k="send">Közzététel</button></div>`;
document.body.append(el);
const $=q=>el.querySelector(q),cv=$('canvas'),c=cv.getContext('2d'),val=k=>$(`[data-s=${k}]`).value,color=()=>$('[type=color]').value;
const save=()=>{hist.push({bg,L:L.map(l=>({...l,pts:l.pts&&[...l.pts]}))});if(hist.length>30)hist.shift()};
function measure(l){if(l.k==='img')return;c.font=l.font;const lines=l.t.split('\n');l.lh=parseInt(l.font.split(' ')[1])*1.25;l.w=Math.max(...lines.map(t=>c.measureText(t).width))+40;l.h=lines.length*l.lh+20}
function paint(out){
  const g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,BGS[bg][0]);g.addColorStop(1,BGS[bg][1]);c.fillStyle=g;c.fillRect(0,0,W,H);
  const one=l=>{if(l.k==='pen'){c.strokeStyle=l.color;c.lineWidth=l.width;c.lineCap=c.lineJoin='round';c.beginPath();l.pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.lineTo(...l.pts.at(-1));c.stroke();return}
    c.save();c.translate(l.x,l.y);c.rotate(l.r);c.scale(l.s,l.s);
    if(l.k==='img')c.drawImage(l.im,-l.w/2,-l.h/2,l.w,l.h);else{c.font=l.font;c.textAlign='center';c.textBaseline='middle';
      if(l.box){c.fillStyle=l.color;c.fillRect(-l.w/2,-l.h/2,l.w,l.h)}c.fillStyle=l.box?(parseInt(l.color.slice(3,5),16)>150?'#000':'#fff'):l.color;
      l.t.split('\n').forEach((t,i)=>c.fillText(t,0,-l.h/2+10+l.lh*(i+.5)))}
    if(l===sel&&!out){c.strokeStyle='#2f6bff';c.lineWidth=4/l.s;c.setLineDash([12/l.s,8/l.s]);c.strokeRect(-l.w/2,-l.h/2,l.w,l.h)}c.restore()};
  L.filter(l=>l.k==='img').forEach(one);
  if(FX[fx]){c.globalCompositeOperation=FX[fx][0];c.fillStyle=FX[fx][1];c.fillRect(0,0,W,H);c.globalCompositeOperation='source-over'}
  L.filter(l=>l.k!=='img').forEach(one)}
const add=l=>{save();Object.assign(l,{x:W/2,y:H/2,s:l.s||1,r:0});measure(l);L.push(l);sel=l;paint()};
const pos=e=>{const b=cv.getBoundingClientRect();return[(e.clientX-b.left)*W/b.width,(e.clientY-b.top)*H/b.height]};
const hit=([x,y])=>[...L.filter(l=>l.k==='img'),...L.filter(l=>l.k!=='img'&&l.k!=='pen')].reverse().find(l=>{const dx=x-l.x,dy=y-l.y,co=Math.cos(-l.r),si=Math.sin(-l.r);return Math.abs(dx*co-dy*si)<=l.w*l.s/2&&Math.abs(dx*si+dy*co)<=l.h*l.s/2});
const grab=()=>{const p=[...pts.values()];start=sel&&{p,x:sel.x,y:sel.y,s:sel.s,r:sel.r}};
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);const p=pos(e);pts.set(e.pointerId,p);
  if(draw){if(pts.size===1){save();stroke={k:'pen',color:color(),width:+val('w'),pts:[p]};L.push(stroke)}return paint()}
  if(pts.size===1){sel=hit(p)||null;if(sel)save();start=null}grab();if(start)start.moved=false;paint()};
cv.onpointermove=e=>{if(!pts.has(e.pointerId))return;const p=pos(e);pts.set(e.pointerId,p);
  if(draw){stroke?.pts.push(p);return paint()}if(!sel||!start)return;const q=[...pts.values()],o=start.p;
  if(q.length>1&&o.length>1){const d=a=>Math.hypot(a[1][0]-a[0][0],a[1][1]-a[0][1]),an=a=>Math.atan2(a[1][1]-a[0][1],a[1][0]-a[0][0]);sel.s=start.s*d(q)/d(o);sel.r=start.r+an(q)-an(o)}
  sel.x=start.x+q[0][0]-o[0][0];sel.y=start.y+q[0][1]-o[0][1];if(Math.hypot(q[0][0]-o[0][0],q[0][1]-o[0][1])>8)start.moved=true;paint()};
cv.onpointerup=cv.onpointercancel=e=>{pts.delete(e.pointerId);if(!pts.size){stroke=null;
  if(!draw&&sel&&start&&!start.moved&&sel.k==='text'&&sel.tap){const t=prompt('Szöveg',sel.t);if(t){sel.t=t;measure(sel)}}if(sel)sel.tap=true;paint()}else grab()};
cv.onwheel=e=>{if(!sel)return;e.preventDefault();if(e.shiftKey)sel.r+=(e.deltaY||e.deltaX)/600;else sel.s*=Math.exp(-e.deltaY/600);paint()};
$('[type=file]').onchange=async e=>{for(const f of [...e.target.files]){const im=new Image(),u=URL.createObjectURL(f);im.src=u;try{await im.decode()}catch{alert('A képet nem sikerült megnyitni');continue}
  const k=L.some(l=>l.k==='img')?.6*Math.min(W/im.width,H/im.height):Math.max(W/im.width,H/im.height);add({k:'img',im,w:im.width*k,h:im.height*k})}e.target.value=''};
el.oninput=e=>{const k=e.target.dataset.s;if(k==='fx')fx=e.target.value;if(k==='stk')$('[data-s=q1]').hidden=!e.target.value;
  if(sel&&sel.k!=='img'){if(e.target.type==='color')sel.color=color();if(k==='font')sel.font=FONT[val('font')];measure(sel)}paint()};
el.onclick=async e=>{e.stopPropagation();const b=e.target.closest('[data-k]'),k=b?.dataset.k;if(!k)return;
  if(k==='close'){if(!L.length||confirm('Elveted a sztorit?'))el.remove();return}
  if(k==='undo'){const h=hist.pop();if(h){({L,bg}=h);sel=null}}
  if(k==='text'){const t=prompt('Szöveg');if(t)add({k:'text',t,font:FONT[val('font')],color:color()})}
  if(k==='emoji'){const t=prompt('Írj vagy illessz be emojit','🎬');if(t)add({k:'text',t,font:FONT.Modern,color:'#ffffff',s:2})}
  if(k==='draw'){draw=!draw;sel=null;b.classList.toggle('on',draw)}
  if(k==='bg'){save();bg=(bg+1)%BGS.length}
  if(k==='box'&&sel?.k==='text'){save();sel.box=!sel.box}
  if(k==='front'&&sel){save();L.push(...L.splice(L.indexOf(sel),1))}
  if(k==='del'&&sel){save();L.splice(L.indexOf(sel),1);sel=null}
  if(k==='send'){paint(true);let q=.85,img=cv.toDataURL('image/jpeg',q);while(img.length>900000&&q>.3)img=cv.toDataURL('image/jpeg',q-=.1);
    b.disabled=true;try{if(await publish({img,stk:val('stk'),q1:val('q1').trim(),close:$('[data-s=close]').checked}))return el.remove()}catch(x){console.error(x);alert('Nem sikerült közzétenni')}b.disabled=false}
  paint()};
paint()};
