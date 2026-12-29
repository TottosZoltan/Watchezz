/* Húzd-és-ejtsd sorrendezés. Tároló: [data-sort], elemei: [data-si]. Érintésnél hosszan nyomva
   (vagy a [data-grip] fogantyúnál rögtön), egérrel húzva. A végén 'sorted' esemény: {from,to}. */
(()=>{
let d=null,eat=0;
const items=b=>[...b.children].filter(x=>x.hasAttribute('data-si'));
const scroller=n=>{for(;n;n=n.parentNode||n.host){if(n.nodeType!==1)continue;const s=getComputedStyle(n);
  if((/auto|scroll/.test(s.overflowX)&&n.scrollWidth>n.clientWidth+1)||(/auto|scroll/.test(s.overflowY)&&n.scrollHeight>n.clientHeight+1))return n}return document.scrollingElement};
function start(){if(!d||d.on)return;d.on=true;d.el.classList.add('dragging');d.sc=scroller(d.box);navigator.vibrate?.(10)}
/* az elem helye az elrendezésben (a saját eltolása nélkül) */
const slot=el=>{const t=el.style.translate;el.style.translate='';const r=el.getBoundingClientRect();el.style.translate=t;return r};
function move(x,y){const{el,box,sc}=d;
  if(sc){const r=sc===document.scrollingElement?{left:0,top:0,right:innerWidth,bottom:innerHeight}:sc.getBoundingClientRect(),ax=x<r.left+36?-9:x>r.right-36?9:0,ay=y<r.top+60?-9:y>r.bottom-60?9:0;
    if(ax||ay){const a=slot(el);sc.scrollBy(ax,ay);const b=slot(el);d.x+=b.left-a.left;d.y+=b.top-a.top}}
  const l=items(box),over=l.find(o=>{if(o===el)return false;const r=o.getBoundingClientRect();return x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom});
  if(over){const a=slot(el);if(l.indexOf(el)<l.indexOf(over))over.after(el);else over.before(el);const b=slot(el);d.x+=b.left-a.left;d.y+=b.top-a.top}
  el.style.translate=`${x-d.x}px ${y-d.y}px`}
function end(){if(!d)return;const{el,box,from,on}=d;clearTimeout(d.t);d=null;if(!on)return;
  eat=Date.now();el.classList.remove('dragging');el.style.translate='';const to=items(box).indexOf(el);
  if(el.isConnected&&to>=0&&to!==from)box.dispatchEvent(new CustomEvent('sorted',{bubbles:true,detail:{from,to}}))}
addEventListener('pointerdown',e=>{if(d||e.button>0)return;const path=e.composedPath(),i=path.findIndex(n=>n.nodeType===1&&n.hasAttribute('data-si'));if(i<0)return;
  const el=path[i],box=el.parentElement;if(!box?.hasAttribute('data-sort'))return;
  const inner=path.slice(0,i),grip=inner.concat(el).some(n=>n.nodeType===1&&n.hasAttribute('data-grip'));
  if(!grip&&(box.dataset.sort==='grip'||inner.some(n=>/^(BUTTON|INPUT|LABEL|TEXTAREA|SELECT|A)$/.test(n.nodeName))))return;
  d={el,box,from:items(box).indexOf(el),x:e.clientX,y:e.clientY,id:e.pointerId,touch:e.pointerType==='touch',grip,on:false};
  if(grip)start();else if(d.touch)d.t=setTimeout(start,260)},true);
addEventListener('pointermove',e=>{if(!d||e.pointerId!==d.id)return;if(!d.el.isConnected){clearTimeout(d.t);d=null;return}
  if(!d.on){if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<8)return;if(d.touch){clearTimeout(d.t);d=null;return}start()}
  move(e.clientX,e.clientY)},true);
addEventListener('pointerup',end,true);addEventListener('pointercancel',end,true);
addEventListener('touchmove',e=>{if(d?.on)e.preventDefault()},{passive:false,capture:true});
addEventListener('click',e=>{if(Date.now()-eat<350){eat=0;e.stopPropagation();e.preventDefault()}},true);
addEventListener('contextmenu',e=>{if(d)e.preventDefault()},true);
addEventListener('dragstart',e=>{if(e.composedPath().some(n=>n.nodeType===1&&n.hasAttribute('data-si')))e.preventDefault()},true);
/* tömb átrendezése: a from helyen lévő elem a to helyre */
window.moved=(l,{from,to})=>{const a=[...l];a.splice(to,0,...a.splice(from,1));return a};
})();
