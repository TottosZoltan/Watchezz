/* PNG-kivágó: háttér eltávolítása a fotóról. openCutout(gyökér, kép) → {blob, box} vagy null.
   Minden a telefonon történik, a kép nem megy fel sehova. */
window.openCutout=(root,img)=>new Promise(done=>{
const k=Math.min(1,1024/Math.max(img.width,img.height)),W=Math.max(1,Math.round(img.width*k)),H=Math.max(1,Math.round(img.height*k));
const cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0,W,H);
const src=x.getImageData(0,0,W,H).data,mask=new Uint8ClampedArray(W*H),out=x.createImageData(W,H);
for(let i=0;i<W*H;i++)mask[i]=src[i*4+3];
const first=mask.slice();let hist=[],tool='wand',tol=40,size=40,pts=null,last=null;
const el=document.createElement('div');el.className='cut';
el.innerHTML=`<style>.cut{position:absolute;inset:0;z-index:6;background:#111;display:flex;flex-direction:column;gap:6px;padding:calc(env(safe-area-inset-top,0px) + 8px) 0 calc(env(safe-area-inset-bottom,0px) + 8px)}
.cut .row{justify-content:center;flex-wrap:wrap;overflow:visible}.cut .row button{height:40px;padding:0 13px;font-size:14px}.cut header{display:flex;justify-content:space-between;align-items:center;padding:0 10px}
.cut .area{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;padding:0 10px}
.cut canvas{max-width:100%;max-height:100%;width:auto;height:auto;aspect-ratio:auto;border-radius:0;touch-action:none;background:repeating-conic-gradient(#666 0 25%,#999 0 50%) 0 0/20px 20px}
.cut label{display:flex;gap:10px;align-items:center;padding:0 16px;font-size:13px}.cut input[type=range]{flex:1}.cut p{text-align:center;font-size:13px;color:#bbb;padding:0 12px}</style>
<header><button data-x="no">Mégse</button><b>PNG-kivágó</b><button data-x="ok" class="on">Kész</button></header><p></p><div class="area"></div>
<label><span></span><input type="range"></label>
<div class="row"><button data-t="wand">🪄 Varázspálca</button><button data-t="lasso">➰ Körberajzolás</button><button data-t="erase">🧽 Radír</button><button data-t="back">🖌 Visszaállítás</button></div>
<div class="row"><button data-x="auto">✨ Háttér levétele</button><button data-x="undo">↩ Vissza</button><button data-x="reset">Eredeti</button><button data-x="save">⬇ PNG mentése</button></div>`;
el.querySelector('.area').append(cv);root.append(el);
const hint=el.querySelector('p'),range=el.querySelector('input'),lab=el.querySelector('label span');
const HINT={wand:'Koppints arra a színre, amit el szeretnél tüntetni.',lasso:'Rajzold körbe azt, amit meg szeretnél tartani.',erase:'Húzd az ujjad azon, amit törölni akarsz.',back:'Húzd az ujjad azon, amit vissza akarsz hozni.'};
function paint(){const d=out.data;d.set(src);for(let i=0;i<W*H;i++)d[i*4+3]=mask[i];x.putImageData(out,0,0);
  if(pts?.length>1){x.save();x.strokeStyle='#ffd43b';x.lineWidth=Math.max(2,W/200);x.setLineDash([10,8]);x.beginPath();pts.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.stroke();x.restore()}}
function pick(t){tool=t;hint.textContent=HINT[t];el.querySelectorAll('[data-t]').forEach(b=>b.classList.toggle('on',b.dataset.t===t));
  const br=t==='erase'||t==='back';lab.textContent=br?'Ecset mérete':'Érzékenység';range.min=br?8:5;range.max=br?150:140;range.value=br?size:tol;el.querySelector('label').style.visibility=t==='lasso'?'hidden':''}
range.oninput=()=>{if(tool==='erase'||tool==='back')size=+range.value;else tol=+range.value};
const snap=()=>{hist.push(mask.slice());if(hist.length>15)hist.shift()};
/* elárasztás: a szomszédos, a kiinduló színhez elég közeli képpontok átlátszók lesznek */
function flood(seeds){const from=new Int32Array(W*H).fill(-1),q=new Int32Array(W*H),max=tol*tol*3;let h=0,t=0;
  for(const s of seeds)if(from[s]<0&&mask[s]){from[s]=s;q[t++]=s}
  while(h<t){const i=q[h++],s=from[i]*4,cx=i%W;mask[i]=0;
    for(const n of [cx?i-1:-1,cx<W-1?i+1:-1,i-W,i+W]){if(n<0||n>=W*H||from[n]>=0||!mask[n])continue;const p=n*4,r=src[p]-src[s],g=src[p+1]-src[s+1],b=src[p+2]-src[s+2];if(r*r+g*g+b*b<=max){from[n]=from[i];q[t++]=n}}}}
function brush(a,b){const r=size/2*(W/cv.getBoundingClientRect().width),n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/(r/3)));
  for(let s=0;s<=n;s++){const cx=a[0]+(b[0]-a[0])*s/n,cy=a[1]+(b[1]-a[1])*s/n;for(let y=Math.max(0,cy-r|0);y<=Math.min(H-1,cy+r);y++)for(let i=Math.max(0,cx-r|0);i<=Math.min(W-1,cx+r);i++)if((i-cx)**2+(y-cy)**2<=r*r)mask[y*W+i]=tool==='erase'?0:255}}
const pos=e=>{const b=cv.getBoundingClientRect();return[(e.clientX-b.left)*W/b.width,(e.clientY-b.top)*H/b.height]};
cv.onpointerdown=e=>{e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch{}const p=pos(e);
  if(tool==='wand'){const i=Math.min(W-1,Math.max(0,p[0]|0)),j=Math.min(H-1,Math.max(0,p[1]|0));snap();flood([j*W+i]);return paint()}
  if(tool==='lasso')pts=[p];else{snap();last=p;brush(p,p)}paint()};
cv.onpointermove=e=>{if(pts){pts.push(pos(e));paint()}else if(last){const p=pos(e);brush(last,p);last=p;paint()}};
cv.onpointerup=cv.onpointercancel=()=>{last=null;if(!pts)return;const l=pts;pts=null;if(l.length>5){snap();const t=document.createElement('canvas');t.width=W;t.height=H;const c=t.getContext('2d');c.beginPath();l.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.closePath();c.fill();const d=c.getImageData(0,0,W,H).data;for(let i=0;i<W*H;i++)mask[i]=Math.min(mask[i],d[i*4+3])}paint()};
/* kivágás a látható rész köré, enyhén lágyított széllel */
function result(){let x0=W,y0=H,x1=-1,y1=-1;for(let y=0;y<H;y++)for(let i=0;i<W;i++)if(mask[y*W+i]>8){if(i<x0)x0=i;if(i>x1)x1=i;if(y<y0)y0=y;if(y>y1)y1=y}
  if(x1<0)return null;const soft=mask.slice();for(let y=1;y<H-1;y++)for(let i=1;i<W-1;i++){const p=y*W+i,a=mask[p];if(a!==mask[p-1]||a!==mask[p+1]||a!==mask[p-W]||a!==mask[p+W])soft[p]=(a*4+mask[p-1]+mask[p+1]+mask[p-W]+mask[p+W])/8}
  const d=out.data;d.set(src);for(let i=0;i<W*H;i++)d[i*4+3]=soft[i];const full=document.createElement('canvas');full.width=W;full.height=H;full.getContext('2d').putImageData(out,0,0);paint();
  const w=x1-x0+1,h=y1-y0+1,c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(full,x0,y0,w,h,0,0,w,h);return{c,box:{x:x0/W,y:y0/H,w:w/W,h:h/H}}}
const png=c=>new Promise(r=>c.toBlob(r,'image/png'));
const end=v=>{el.remove();done(v)};el.cancel=()=>end(null);
el.onclick=async e=>{e.stopPropagation();const b=e.target.closest('button');if(!b)return;const{t,x:a}=b.dataset;
  if(t)return pick(t);
  if(a==='no')return end(null);
  if(a==='auto'){snap();const s=[];for(let i=0;i<W;i++)s.push(i,(H-1)*W+i);for(let y=0;y<H;y++)s.push(y*W,y*W+W-1);flood(s);return paint()}
  if(a==='undo'){const m=hist.pop();if(m)mask.set(m);return paint()}
  if(a==='reset'){snap();mask.set(first);return paint()}
  const r=result();if(!r)return alert('Semmi nem maradt a képből, vonj vissza egy lépést.');const blob=await png(r.c);
  if(a==='ok')return end({blob,box:r.box});
  const file=new File([blob],'watchezz-matrica.png',{type:'image/png'}),dl=()=>{const l=document.createElement('a');l.href=URL.createObjectURL(file);l.download=file.name;l.click();setTimeout(()=>URL.revokeObjectURL(l.href),4000)};
  if(navigator.canShare?.({files:[file]}))try{await navigator.share({files:[file]})}catch(x){if(x.name!=='AbortError')dl()}else dl()};
pick('wand');paint()});
