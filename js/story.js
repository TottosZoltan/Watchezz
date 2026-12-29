/* Sztoriszerkesztő, önálló modul: openStory({publish}) */
/* ikonok: Iconsax (https://iconsax.io) ingyenes készlet, © Iconsax. Csak az app részeként használhatók, külön ikoncsomagként nem adhatók tovább. */
(()=>{
const IC={"layers":"<path d=\"m12 3 9 5-9 5-9-5 9-5ZM3 12l9 5 9-5M3 16l9 5 9-5\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path>","up":"<path d=\"m6 14 6-6 6 6\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path>","down":"<path d=\"m6 10 6 6 6-6\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path>","cut":"<path d=\"M8.5 8.5 20 18M8.5 15.5 20 6M6 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path>","close":"<path d=\"M6 12h12M12 18V6\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path>","undo":"<path stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.5\" d=\"M9.11 5.08c.87-.26 1.83-.43 2.89-.43 4.79 0 8.67 3.88 8.67 8.67s-3.88 8.67-8.67 8.67-8.67-3.88-8.67-8.67c0-1.78.54-3.44 1.46-4.82M7.87 5.32L10.76 2M7.87 5.32l3.37 2.46\"></path>","photo":"<path d=\"M9 22h6c5 0 7-2 7-7V9c0-5-2-7-7-7H9C4 2 2 4 2 9v6c0 5 2 7 7 7Z\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M9 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM2.67 18.95l4.93-3.31c.79-.53 1.93-.47 2.64.14l.33.29c.78.67 2.04.67 2.82 0l4.16-3.57c.78-.67 2.04-.67 2.82 0L22 13.9\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path>","text":"<path d=\"M2.67 7.17V5.35c0-1.15.93-2.07 2.07-2.07h14.52c1.15 0 2.07.93 2.07 2.07v1.82M12 20.72V4.11M8.06 20.72h7.88\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path>","stick":"<path d=\"M21.93 12.86c-.02.19-.05.37-.1.55A5.96 5.96 0 0 0 17.97 12c-3.31 0-6 2.69-6 6 0 1.47.53 2.82 1.41 3.86-.18.05-.36.08-.55.1-.85.08-1.72.04-2.62-.11-4.11-.7-7.42-4.03-8.1-8.15A10.01 10.01 0 0 1 13.67 2.14c4.12.68 7.45 3.99 8.15 8.1.15.9.19 1.77.11 2.62Z\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M21.83 13.41c-.14.49-.4.93-.77 1.3l-6.38 6.38c-.37.37-.81.63-1.3.77A5.96 5.96 0 0 1 11.97 18c0-3.31 2.69-6 6-6 1.47 0 2.82.53 3.86 1.41Z\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path>","draw":"<path stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.5\" d=\"M21.81 3.94c-1.54 3.84-5.4 9.06-8.63 11.65l-1.97 1.58c-.25.18-.5.34-.78.45 0-.18-.01-.38-.04-.57-.11-.84-.49-1.62-1.16-2.29-.68-.68-1.51-1.08-2.36-1.19-.2-.01-.4-.03-.6-.01.11-.31.28-.6.49-.84l1.56-1.97c2.58-3.23 7.82-7.11 11.65-8.64.59-.22 1.16-.06 1.52.31.38.37.56.94.32 1.52z\"></path><path stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.5\" d=\"M10.43 17.62c0 1.1-.42 2.15-1.21 2.95-.61.61-1.44 1.03-2.43 1.16L4.33 22c-1.34.15-2.49-.99-2.33-2.35l.27-2.46c.24-2.19 2.07-3.59 4.01-3.63.2-.01.41 0 .6.01.85.11 1.68.5 2.36 1.19.67.67 1.05 1.45 1.16 2.29.01.19.03.38.03.57zM14.24 14.47c0-2.61-2.12-4.73-4.73-4.73\"></path>","fx":"<path d=\"m17.29 4.14-.07 3.79c-.01.52.32 1.21.74 1.52l2.48 1.88c1.59 1.2 1.33 2.67-.57 3.27l-3.23 1.01c-.54.17-1.11.76-1.25 1.31l-.77 2.94c-.61 2.32-2.13 2.55-3.39.51l-1.76-2.85c-.32-.52-1.08-.91-1.68-.88l-3.34.17c-2.39.12-3.07-1.26-1.51-3.08l1.98-2.3c.37-.43.54-1.23.37-1.77L4.28 6.43c-.59-1.9.47-2.95 2.36-2.33l2.95.97c.5.16 1.25.05 1.67-.26l3.08-2.22c1.66-1.2 2.99-.5 2.95 1.55ZM21.91 22l-3.03-3.03\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path>","bg":"<path stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.5\" d=\"M14 16c0 1.77-.77 3.37-2 4.46A5.93 5.93 0 018 22c-3.31 0-6-2.69-6-6 0-2.76 1.88-5.1 4.42-5.79a6.019 6.019 0 004 3.58c.5.14 1.03.21 1.58.21s1.08-.07 1.58-.21c.27.68.42 1.43.42 2.21z\"></path><path stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.5\" d=\"M18 8a5.993 5.993 0 01-4.42 5.79c-.5.14-1.03.21-1.58.21s-1.08-.07-1.58-.21A5.993 5.993 0 016 8c0-3.31 2.69-6 6-6s6 2.69 6 6z\"></path><path stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.5\" d=\"M22 16c0 3.31-2.69 6-6 6a5.93 5.93 0 01-4-1.54c1.23-1.09 2-2.69 2-4.46 0-.78-.15-1.53-.42-2.21 1.83-.5 3.31-1.84 4-3.58C20.12 10.9 22 13.24 22 16z\"></path>","al":"<path d=\"M3 4.5h18M3 9.5h9.47M3 14.5h18M3 19.5h9.47\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path>","ac":"<path d=\"M3 4.5h18M7.26 9.5h9.48M3 14.5h18M7.26 19.5h9.48\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path>","ar":"<path d=\"M3 4.5h18M11.53 9.5H21M3 14.5h18M11.53 19.5H21\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path>","trash":"<path d=\"M21 5.98c-3.33-.33-6.68-.5-10.02-.5-1.98 0-3.96.1-5.94.3L3 5.98M8.5 4.97l.22-1.31C8.88 2.71 9 2 10.69 2h2.62c1.69 0 1.82.75 1.97 1.67l.22 1.3M18.85 9.14l-.65 10.07C18.09 20.78 18 22 15.21 22H8.79C6 22 5.91 20.78 5.8 19.21L5.15 9.14M10.33 16.5h3.33M9.5 12.5h5\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path>","star":"<path d=\"m13.73 3.51 1.76 3.52c.24.49.88.96 1.42 1.05l3.19.53c2.04.34 2.52 1.82 1.05 3.28l-2.48 2.48c-.42.42-.65 1.23-.52 1.81l.71 3.07c.56 2.43-.73 3.37-2.88 2.1l-2.99-1.77c-.54-.32-1.43-.32-1.98 0l-2.99 1.77c-2.14 1.27-3.44.32-2.88-2.1l.71-3.07c.13-.58-.1-1.39-.52-1.81l-2.48-2.48c-1.46-1.46-.99-2.94 1.05-3.28l3.19-.53c.53-.09 1.17-.56 1.41-1.05l1.76-3.52c.96-1.91 2.52-1.91 3.47 0Z\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path>","send":"<path stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-miterlimit=\"10\" stroke-width=\"1.5\" d=\"M14.43 5.93L20.5 12l-6.07 6.07M3.5 12h16.83\"></path>","tick":"<path d=\"M12 22c5.5 0 10-4.5 10-10S17.5 2 12 2 2 6.5 2 12s4.5 10 10 10Z\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"m7.75 12 2.83 2.83 5.67-5.66\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path>","search":"<path d=\"M11.5 21a9.5 9.5 0 1 0 0-19 9.5 9.5 0 0 0 0 19ZM22 22l-2-2\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path>","time":"<path d=\"M22 12c0 5.52-4.48 10-10 10S2 17.52 2 12 6.48 2 12 2s10 4.48 10 10Z\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"m15.71 15.18-3.1-1.85c-.54-.32-.98-1.09-.98-1.72v-4.1\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path>","date":"<path d=\"M8 2v3M16 2v3M3.5 9.09h17M21 8.5V17c0 3-1.5 5-5 5H8c-3.5 0-5-2-5-5V8.5c0-3 1.5-5 5-5h8c3.5 0 5 2 5 5Z\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-miterlimit=\"10\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M15.695 13.7h.009M15.695 16.7h.009M11.995 13.7h.01M11.995 16.7h.01M8.294 13.7h.01M8.294 16.7h.01\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path>","loc":"<path d=\"M12 13.43a3.12 3.12 0 1 0 0-6.24 3.12 3.12 0 0 0 0 6.24Z\" stroke=\"currentColor\" stroke-width=\"1.5\"></path><path d=\"M3.62 8.49c1.97-8.66 14.8-8.65 16.76.01 1.15 5.08-2.01 9.38-4.78 12.04a5.193 5.193 0 0 1-7.21 0c-2.76-2.66-5.92-6.97-4.77-12.05Z\" stroke=\"currentColor\" stroke-width=\"1.5\"></path>","poll":"<path d=\"M3 22h18M5.6 8.38H4c-.55 0-1 .45-1 1V18c0 .55.45 1 1 1h1.6c.55 0 1-.45 1-1V9.38c0-.55-.45-1-1-1ZM12.8 5.19h-1.6c-.55 0-1 .45-1 1V18c0 .55.45 1 1 1h1.6c.55 0 1-.45 1-1V6.19c0-.55-.45-1-1-1ZM20 2h-1.6c-.55 0-1 .45-1 1v15c0 .55.45 1 1 1H20c.55 0 1-.45 1-1V3c0-.55-.45-1-1-1Z\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path>","ask":"<path d=\"M17 18.43h-4l-4.45 2.96A.997.997 0 0 1 7 20.56v-2.13c-3 0-5-2-5-5v-6c0-3 2-5 5-5h10c3 0 5 2 5 5v6c0 3-2 5-5 5Z\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-miterlimit=\"10\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M12 11.36v-.21c0-.68.42-1.04.84-1.33.41-.28.82-.64.82-1.3 0-.92-.74-1.66-1.66-1.66-.92 0-1.66.74-1.66 1.66M11.995 13.75h.01\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path>","box":"<path d=\"M9 22h6c5 0 7-2 7-7V9c0-5-2-7-7-7H9C4 2 2 4 2 9v6c0 5 2 7 7 7Z\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M7 8.89c3.15-1.57 6.85-1.57 10 0M12 16.3V7.93\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path>"};
const W=720,H=1280,BG=[['#2f6bff','#12062e'],['#e64980','#2b1d4a'],['#12b886','#06283d'],['#f59f00','#7a1f1f'],['#000000','#000000'],['#ffffff','#dfe6f5']],
/* a szűrő: rétegek (keverési mód, szín); ctx.filter helyett, mert az Safariban nem működik */
FX=[['Eredeti'],['Fekete-fehér',['saturation','#808080']],['Noir',['saturation','#808080'],['multiply','#9a9a9a'],['overlay','#444444']],['Meleg',['soft-light','#ff8a00']],['Hideg',['soft-light','#0066ff']],['Fakó',['screen','#333333']],['Mozi',['multiply','#b9a89a']],['Vintage',['multiply','#f2d9a6'],['screen','#2a1a30']],['Rózsa',['soft-light','#ff4f9a']],['Smaragd',['soft-light','#00c48c']],['Élénk',['overlay','#555555'],['soft-light','#ffffff']]],
FONT={Modern:'system-ui,sans-serif',Klasszikus:'Georgia,serif',Gépelt:'monospace',Kézírás:'cursive'},
COL=['#ffffff','#000000','#2f6bff','#12b886','#ffd43b','#ff8a00','#e5484d','#e64980','#7c5cff'],
AL={center:'ac',left:'al',right:'ar'},
ico=n=>`<svg viewBox="0 0 24 24" fill="none" aria-hidden="true" class="i-${n}">${IC[n]}</svg>`;

/* vázlat: IndexedDB-ben, hogy újratöltés után is megmaradjon (a fotók is) */
const idb=(mode,fn)=>new Promise((ok,no)=>{const o=indexedDB.open('wz-story',1);o.onupgradeneeded=()=>o.result.createObjectStore('d');o.onerror=()=>no(o.error);o.onsuccess=()=>{const t=o.result.transaction('d',mode),r=fn(t.objectStore('d'));t.oncomplete=()=>{o.result.close();ok(r.result)};t.onerror=()=>no(t.error)}});

window.openStory=({publish,user='anon'})=>{
let ready=false,done=false,dt,drawId=null;
const KEY=window.WZ?.KLIPY||'';
let L=[],bg=0,fx=0,sel=null,draw=false,pen='pen',color='#ffffff',width=16,stk='',q1='',hist=[],pts=new Map(),start,line,edit,guide={},swipe=null,uid=0;
const el=document.createElement('div');el.id='sted';const root=el.attachShadow({mode:'open'});
const btn=(k,t,label)=>`<button data-k="${k}" aria-label="${label||t}" title="${label||t}">${t}</button>`;
const ib=(k,n,label,cls='')=>`<button data-k="${k}" class="rnd ${cls}" aria-label="${label}" title="${label}">${ico(n)}</button>`;
const sw=()=>`<div class="row">${COL.map(c=>`<button class="sw" data-c="${c}" style="background:${c}" aria-label="Szín ${c}"></button>`).join('')}<input type="color" aria-label="Egyéni szín"></div>`;
const vs=(k,label)=>`<div class="vs" data-vs="${k}" role="slider" tabindex="0" aria-label="${label}" aria-orientation="vertical"><i></i></div>`;
root.innerHTML=`<style>*{box-sizing:border-box;margin:0;padding:0}button{font:inherit;cursor:pointer}textarea,input{font-family:inherit}
:host{position:fixed;inset:0;z-index:999;background:#000;color:#fff;display:flex;flex-direction:column;font:15px system-ui,sans-serif;padding:env(safe-area-inset-top,0px) 0 env(safe-area-inset-bottom,0px);user-select:none;-webkit-user-select:none}
[hidden]{display:none!important}button{border:0;color:#fff;background:rgba(40,40,40,.85);border-radius:22px;min-width:42px;height:42px;padding:0 12px;flex:none;display:inline-flex;align-items:center;justify-content:center;gap:6px}button.on{background:#2f6bff}
button svg{width:23px;height:23px;flex:none;pointer-events:none}.rnd{width:42px;padding:0}button:active svg{transform:scale(.8)}button svg{transition:transform .15s}
.pop svg{animation:sted-boing .5s cubic-bezier(.3,1.7,.5,1)}.pop .i-undo{animation:sted-spin .5s}.pop .i-draw{animation:sted-wig .5s}.i-close{transform:rotate(45deg)}.pop .i-close{animation:none}
@keyframes sted-boing{0%{transform:scale(.5)}60%{transform:scale(1.25)}}@keyframes sted-spin{from{transform:rotate(360deg)}}@keyframes sted-wig{25%{transform:rotate(-22deg)}60%{transform:rotate(16deg)}}
@media (prefers-reduced-motion:reduce){.pop svg{animation:none!important}}
.row{display:flex;gap:6px;align-items:center;overflow-x:auto;padding:6px 10px;flex:none;scrollbar-width:none}.row::-webkit-scrollbar{display:none}
.top{gap:5px;justify-content:flex-end}.top .sp{flex:1}
.st{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;position:relative}canvas{max-width:100%;max-height:100%;aspect-ratio:9/16;touch-action:none;border-radius:18px}
.gifs{position:absolute;overflow:hidden;pointer-events:none;border-radius:18px}.gifs img{position:absolute;max-width:none}
.send{justify-content:space-between;padding:8px 12px 10px}.send button{height:48px;padding:0 18px;border-radius:24px;font-weight:700}.send .me{background:#2f6bff}.send .cf svg{color:#3ddc84}
.sw{min-width:30px;width:30px;height:30px;border:2px solid #fff;padding:0}
.sheet{position:absolute;inset:0;background:rgba(0,0,0,.78);display:flex;flex-direction:column;gap:8px;padding:calc(env(safe-area-inset-top,0px) + 8px) 0 calc(env(safe-area-inset-bottom,0px) + 8px);z-index:2}
.texted .mid{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;overflow:hidden}
textarea{background:none;border:0;border-radius:12px;outline:0;color:#fff;text-align:center;font-weight:800;resize:none;user-select:text;-webkit-user-select:text;padding:6px 10px;line-height:1.25;max-height:100%;overflow:auto}
.vs{position:absolute;left:4px;top:24%;width:36px;height:42%;touch-action:none;cursor:ns-resize;z-index:3}
.vs::before{content:'';position:absolute;inset:0 10px;background:rgba(255,255,255,.4);clip-path:polygon(0 0,100% 0,60% 100%,40% 100%)}
.vs i{position:absolute;left:5px;width:26px;height:26px;border-radius:50%;background:#fff;box-shadow:0 1px 6px #0009;margin-bottom:-13px}
.fxbar{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x mandatory;padding:6px calc(50% - 34px);flex:none;scrollbar-width:none}.fxbar::-webkit-scrollbar{display:none}
.fxbar button{scroll-snap-align:center;width:68px;height:68px;padding:3px;border-radius:50%;background:none;border:3px solid transparent}.fxbar button.on{background:none;border-color:#fff}.fxbar canvas{width:100%;height:100%;border-radius:50%;aspect-ratio:1}
.fxname{position:absolute;top:14%;left:50%;transform:translateX(-50%);background:#000a;padding:6px 14px;border-radius:16px;pointer-events:none;z-index:1}
.trash{position:absolute;bottom:90px;left:50%;transform:translateX(-50%);background:#000a;border-radius:50%;padding:14px;pointer-events:none;display:flex;z-index:1}.trash svg{width:26px;height:26px}.trash.hot{background:#e5484d}
.tray{background:rgba(18,18,20,.96)}.tray .find{display:flex;align-items:center;gap:8px;background:#2a2a2e;border-radius:14px;padding:0 12px;flex:1}.tray .find svg{width:20px;height:20px;opacity:.6}
.tray input{flex:1;min-width:0;background:none;border:0;outline:0;color:#fff;font:16px system-ui;height:42px;user-select:text;-webkit-user-select:text}
.res{flex:1;min-height:0;overflow-y:auto;padding:4px 12px}.gg{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.gg button{width:100%;height:auto;aspect-ratio:1;background:none;padding:4px;border-radius:12px}.gg img{width:100%;height:100%;object-fit:contain}
.emo{display:grid;grid-template-columns:repeat(6,1fr);gap:8px;margin-top:10px}.emo button{font-size:26px;padding:0;min-width:0;background:none}
.note{color:#aaa;font-size:13px;text-align:center;margin:8px 0}
.top button{flex:0 1 42px;min-width:0;padding:0}.top label{display:contents}
.gifs canvas{position:absolute;left:0;top:0;width:100%;height:100%;max-width:none;max-height:none}
.lyr{position:absolute;right:8px;top:calc(env(safe-area-inset-top,0px) + 66px);z-index:1}
.selbar{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 74px);display:flex;gap:6px;padding:5px;border-radius:30px;background:#000c;z-index:1;white-space:nowrap}
.layers .head{justify-content:space-between;padding:6px 12px}.lrow{display:flex;align-items:center;gap:6px;background:#2a2a2e;border-radius:14px;padding:6px;margin-bottom:8px}
.lrow .th{width:44px;height:44px;border-radius:8px;flex:none;display:grid;place-items:center;font-size:22px;overflow:hidden;background:repeating-conic-gradient(#555 0 25%,#777 0 50%) 0 0/12px 12px}.lrow .th>*{max-width:44px;max-height:44px;width:auto;height:auto;border-radius:0;aspect-ratio:auto;pointer-events:none}
.lrow>span.nm{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.lrow button{min-width:34px;width:34px;height:34px;padding:0;background:none}
[data-si]{user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}[data-si].dragging{position:relative;z-index:5;box-shadow:0 8px 24px #000a}[data-grip]{touch-action:none;cursor:grab;font-size:20px;padding:6px 8px}</style>
<div class="row top">${ib('close','close','Bezárás')}<span class="sp"></span>${ib('undo','undo','Visszavonás')}<label><input type="file" accept="image/*" multiple hidden>${ib('photo','photo','Fotó')}</label>${ib('text','text','Szöveg')}${ib('stick','stick','Matricák')}${ib('draw','draw','Rajz')}${ib('fx','fx','Szűrő')}${ib('bg','bg','Háttérszín')}</div>
<div class="st"><canvas width="${W}" height="${H}"></canvas><div class="gifs"></div></div><div class="fxname" hidden></div><div class="trash" hidden>${ico('trash')}</div>
<div class="fxbar" hidden>${FX.map((f,i)=>`<button data-k="f:${i}" aria-label="${f[0]}" title="${f[0]}"><canvas width="96" height="96"></canvas></button>`).join('')}</div>
<div class="brush" hidden><div class="row">${btn('pen:pen','Toll')}${btn('pen:mark','Kiemelő')}${btn('pen:neon','Neon')}${ib('draw','tick','Kész')}</div>${sw()}</div>
${vs('width','Vonalvastagság')}
<button class="rnd lyr" data-k="layers" aria-label="Rétegek" title="Rétegek" hidden>${ico('layers')}</button><div class="selbar" hidden></div>
<div class="row send"><button data-k="close-friends" class="cf">${ico('star')}Közeli barátok</button><button data-k="send" class="me">Saját sztori ${ico('send')}</button></div>
<div class="sheet texted" hidden><div class="row">${ib('align','ac','Igazítás')}${ib('box','box','Szöveg háttere')}<span style="flex:1"></span>${ib('ok','tick','Kész')}</div>${vs('size','Betűméret')}<div class="mid"><textarea rows="1" placeholder="Írj valamit…"></textarea></div><div class="row">${Object.keys(FONT).map(f=>`<button data-k="font:${f}" style="font-family:${FONT[f]}">${f}</button>`).join('')}</div>${sw()}</div>
<div class="sheet tray" hidden><div class="row"><label class="find">${ico('search')}<input type="search" placeholder="${KEY?'Search KLIPY':'Keresés (még nincs bekapcsolva)'}" aria-label="Matrica keresése" ${KEY?'':'disabled'}></label>${ib('shut','close','Bezárás')}</div>
<div class="row"><button data-k="stk:poll">${ico('poll')}Szavazás</button><button data-k="stk:ask">${ico('ask')}Kérdés</button><button data-k="time">${ico('time')}Idő</button><button data-k="date">${ico('date')}Dátum</button><button data-k="pre:📍 ">${ico('loc')}Helyszín</button>${btn('pre:@','@ Említés')}${btn('pre:#','# Hashtag')}${btn('stk:','Nincs szavazás')}</div>
<div class="row"><label><input type="file" accept="image/*" data-png hidden><button data-k="png">${ico('cut')}PNG matrica saját fotóból</button></label></div>
<div class="res"><div class="gg"></div><p class="note"></p><div class="emo">${'🎬 🍿 ❤️ 🔥 😂 😍 😭 😱 🤯 👏 👀 ⭐ 💯 🎉 🥱 💀 🤡 👑 🎄 ✨ 👍 👎 🤔 😎'.split(' ').map(e=>btn('emo:'+e,e)).join('')}</div></div></div>`;
root.innerHTML+=`<div class="sheet tray layers" hidden><div class="row head"><b>Rétegek</b>${ib('lshut','close','Bezárás')}</div><p class="note">Legfelül az van, ami legelöl látszik. A ☰ jelnél fogva húzd át őket.</p><div class="res"><div class="llist" data-sort="grip"></div></div></div>`;
document.body.append(el);
const $=q=>root.querySelector(q),cv=$('canvas'),ta=$('textarea'),trash=$('.trash'),layer=$('.gifs'),fxbar=$('.fxbar'),widthVs=$('[data-vs=width]');
let c=cv.getContext('2d');
const save=()=>{hist.push({bg,fx,stk,q1,L:L.map(l=>({...l,pts:l.pts&&[...l.pts]}))});if(hist.length>40)hist.shift()};
const fontOf=l=>`800 ${l.size}px ${FONT[l.f]}`;
function measure(l){c.font=fontOf(l);const out=[];for(const p of l.t.split('\n')){let s='';for(const ch of p){if(s&&c.measureText(s+ch).width>620){const i=s.lastIndexOf(' ');out.push(i>0?s.slice(0,i):s);s=i>0?s.slice(i+1):''}s+=ch}out.push(s)}l.lines=out;l.lh=l.size*1.25;l.w=Math.max(40,...out.map(t=>c.measureText(t).width))+44;l.h=out.length*l.lh+20}
const light=hex=>{const n=parseInt(hex.slice(1),16);return(n>>16)*.3+(n>>8&255)*.6+(n&255)*.1>150};
function one(l){
  if(l.k==='pen'){c.save();c.strokeStyle=l.pen==='neon'?'#fff':l.color;c.lineWidth=l.width*(l.pen==='mark'?2:1);c.globalAlpha=l.pen==='mark'?.45:1;if(l.pen==='neon'){c.shadowColor=l.color;c.shadowBlur=28}c.lineCap=c.lineJoin='round';c.beginPath();l.pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.lineTo(...l.pts[l.pts.length-1]);c.stroke();c.restore();return}
  c.save();c.translate(l.x,l.y);c.rotate(l.r);c.scale(l.s,l.s);
  if(l.k==='img')c.drawImage(graded(l),-l.w/2,-l.h/2,l.w,l.h);
  else{c.font=fontOf(l);c.textAlign=l.al;c.textBaseline='middle';if(l.box){c.fillStyle=l.color;c.beginPath();c.roundRect?c.roundRect(-l.w/2,-l.h/2,l.w,l.h,24):c.rect(-l.w/2,-l.h/2,l.w,l.h);c.fill()}else{c.shadowColor='rgba(0,0,0,.45)';c.shadowBlur=8}
    c.fillStyle=l.box?(light(l.color)?'#000':'#fff'):l.color;const x=l.al==='left'?-l.w/2+22:l.al==='right'?l.w/2-22:0;l.lines.forEach((t,i)=>c.fillText(t,x,-l.h/2+10+l.lh*(i+.5)))}
  c.restore()}
const grade=(x,i,w,h)=>{for(const[mode,col]of FX[i].slice(1)){x.save();x.globalCompositeOperation=mode;x.fillStyle=col;x.fillRect(0,0,w,h);x.restore()}};
/* a szűrő a fotókra egyenként kerül, így az átlátszó részek átlátszók maradnak */
function graded(l){if(!fx)return l.im;if(l._g&&l._g.fx===fx&&l._g.im===l.im)return l._g.cv;
  const k=Math.min(1,1280/Math.max(l.im.width,l.im.height)),t=document.createElement('canvas');t.width=Math.max(1,Math.round(l.im.width*k));t.height=Math.max(1,Math.round(l.im.height*k));
  const x=t.getContext('2d');x.drawImage(l.im,0,0,t.width,t.height);grade(x,fx,t.width,t.height);x.globalCompositeOperation='destination-in';x.drawImage(l.im,0,0,t.width,t.height);l._g={fx,im:l.im,cv:t};return t}
function backdrop(){const g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,BG[bg][0]);g.addColorStop(1,BG[bg][1]);c.fillStyle=g;c.fillRect(0,0,W,H);grade(c,fx,W,H)}
/* a rétegek sorrendje a lista sorrendje; a mozgó matricák szakaszokra bontják a képet */
function segments(){const s=[[]],g=[];for(const l of L){if(l===edit)continue;if(l.k==='gif'){g.push(l);s.push([])}else s[s.length-1].push(l)}return{s,g}}
function onto(t,list){const main=c;c=t;try{list.forEach(one)}finally{c=main}}
/* a fotó kitölti-e az egész képet: ilyenkor a háttérszín nem látszana */
const covers=l=>l.k==='img'&&!l.alpha&&Math.abs(l.r)<.01&&l.x-l.w*l.s/2<=1&&l.x+l.w*l.s/2>=W-1&&l.y-l.h*l.s/2<=1&&l.y+l.h*l.s/2>=H-1;
function paint(){backdrop();onto(c,segments().s[0]);
  if(guide.on){c.fillStyle='rgba(255,255,255,.35)';for(const n of [1,2]){c.fillRect(W*n/3-1,0,2,H);c.fillRect(0,H*n/3-1,W,2)}}
  c.fillStyle='#ffd43b';if(guide.x)c.fillRect(W/2-1,0,2,H);if(guide.y)c.fillRect(0,H/2-1,W,2);
  $('[data-k=bg]').hidden=L.some(covers);gifs();tools();keep()}
/* kijelölt réteg gombjai és a Rétegek gomb */
function tools(){const bar=$('.selbar'),on=sel&&L.includes(sel)&&!draw&&!edit&&fxbar.hidden&&!pts.size;
  $('.lyr').hidden=!L.length||draw||!fxbar.hidden;bar.hidden=!on;if(!on)return;
  const h=ib('up','up','Előrébb')+ib('down','down','Hátrébb')+(sel.k==='img'?ib('cut','cut','Kivágás (PNG)'):'')+ib('del','trash','Törlés');if(bar.innerHTML!==h)bar.innerHTML=h}
function shift(l,d){const i=L.indexOf(l),j=i+d;if(i<0||j<0||j>=L.length)return;save();[L[i],L[j]]=[L[j],L[i]]}
const NAME={img:'Fotó',gif:'Mozgó matrica',pen:'Rajz'};
function drawLayers(){const box=$('.llist');box.innerHTML='';[...L].reverse().forEach(l=>{const i=L.indexOf(l),r=document.createElement('div');r.className='lrow';r.dataset.si='';r.dataset.i=i;
  r.innerHTML=`<span data-grip aria-label="Áthelyezés">☰</span><span class="th"></span><span class="nm"></span>${ib('lup:'+i,'up','Előrébb')}${ib('ldown:'+i,'down','Hátrébb')}${l.k==='img'?ib('lcut:'+i,'cut','Kivágás (PNG)'):''}${ib('ldel:'+i,'trash','Törlés')}`;
  r.querySelector('.nm').textContent=l.k==='text'?l.t:NAME[l.k];const th=r.querySelector('.th');
  if(l.k==='gif'){const m=new Image();m.src=l.u;m.alt='';th.append(m)}else if(l.k==='img'){const t=document.createElement('canvas'),k=44/Math.max(l.im.width,l.im.height);t.width=Math.max(1,l.im.width*k);t.height=Math.max(1,l.im.height*k);t.getContext('2d').drawImage(l.im,0,0,t.width,t.height);th.append(t)}else th.textContent=l.k==='text'?'Aa':'✎';
  box.append(r)})}
root.addEventListener('sorted',e=>{const n=L.length-1;save();L=moved(L,{from:n-e.detail.from,to:n-e.detail.to});drawLayers();paint()});
/* PNG-kivágó */
async function loadImg(blob){const im=new Image();im.src=URL.createObjectURL(blob);await im.decode();return im}
async function cutter(im){await lazy('cutout');const r=await openCutout(root,im);return r&&{...r,im:await loadImg(r.blob)}}
async function cut(l){const r=await cutter(l.im);if(!r||!L.includes(l))return;save();const dx=(r.box.x+r.box.w/2-.5)*l.w*l.s,dy=(r.box.y+r.box.h/2-.5)*l.h*l.s,co=Math.cos(l.r),si=Math.sin(l.r);
  Object.assign(l,{x:l.x+dx*co-dy*si,y:l.y+dx*si+dy*co,w:l.w*r.box.w,h:l.h*r.box.h,im:r.im,blob:r.blob,base:false,alpha:true});sel=l;if(!$('.layers').hidden)drawLayers();paint()}
function store(){clearTimeout(dt);if(!ready||done)return;
  const list=L.map(({im,snap,al0,_g,...l})=>l);
  if(edit){const{im,snap,al0,_g,fresh,...l}=edit,i=L.indexOf(edit),t=ta.value.trim();if(t){measure(Object.assign(l,{t}));Object.assign(l,{id:l.id||++uid,x:l.x??W/2,y:l.y??H/2,r:l.r||0,s:l.s||1});i<0?list.push(l):list[i]=l}}
  idb('readwrite',o=>list.length||bg||fx||stk?o.put({L:list,bg,fx,stk,q1},user):o.delete(user)).catch(console.error)}
function keep(){clearTimeout(dt);dt=setTimeout(store,300)}
const drop=()=>{done=true;clearTimeout(dt);idb('readwrite',o=>o.delete(user)).catch(console.error);leave()};
async function restore(){try{const d=await idb('readonly',o=>o.get(user));if(d){const old=[];for(const l of d.L){if(l.k==='img'){const im=new Image();im.src=URL.createObjectURL(l.blob);try{await im.decode()}catch{continue}l.im=im}uid=Math.max(uid,l.id||0);old.push(l)}
  L=[...old,...L];({bg,fx,stk,q1}=d);hint();setFx(fx,false,false)}}catch(x){console.error(x)}ready=true;paint()}
/* iPhone-on a billentyűzet nem méretezi át az oldalt: a szerkesztőt a látható területhez igazítjuk */
const vv=window.visualViewport,fit=()=>{if(vv)Object.assign(el.style,{top:vv.offsetTop+'px',height:vv.height+'px',bottom:'auto'});if(edit)styleTa();gifs()};
const hide=()=>store();
vv?.addEventListener('resize',fit);vv?.addEventListener('scroll',fit);addEventListener('pagehide',hide);document.addEventListener('visibilitychange',hide);
function leave(){vv?.removeEventListener('resize',fit);vv?.removeEventListener('scroll',fit);removeEventListener('pagehide',hide);document.removeEventListener('visibilitychange',hide);el.remove()}
/* a GIF-matricák élő <img> elemek a vászon fölött, így mozognak */
function gifs(){const b=cv.getBoundingClientRect(),p=layer.parentElement.getBoundingClientRect(),k=b.width/W,{s,g}=segments();
  Object.assign(layer.style,{left:b.left-p.left+'px',top:b.top-p.top+'px',width:b.width+'px',height:b.height+'px'});
  [...layer.children].forEach(n=>{const j=g.findIndex(l=>l.id==(n.dataset.id??n.dataset.o));if(j<0||(n.dataset.o!=null&&!s[j+1].length))n.remove()});
  g.forEach((l,n)=>{let i=layer.querySelector(`[data-id="${l.id}"]`);if(!i){i=new Image();i.dataset.id=l.id;i.src=l.u;i.alt='';layer.append(i)}
    Object.assign(i.style,{left:(l.x-l.w/2)*k+'px',top:(l.y-l.h/2)*k+'px',width:l.w*k+'px',height:l.h*k+'px',transform:`rotate(${l.r}rad) scale(${l.s})`,zIndex:n*2});
    if(!s[n+1].length)return;let o=layer.querySelector(`[data-o="${l.id}"]`);if(!o){o=document.createElement('canvas');o.dataset.o=l.id;o.width=W;o.height=H;layer.append(o)}
    o.style.zIndex=n*2+1;const t=o.getContext('2d');t.clearRect(0,0,W,H);onto(t,s[n+1])})}
const onSize=()=>el.isConnected?gifs():removeEventListener('resize',onSize);addEventListener('resize',onSize);
/* a szavazás/kérdés csak jelzés a szerkesztőben, a néző adja hozzá */
const hint=()=>{$('[data-k=stick]').classList.toggle('on',!!stk);root.querySelectorAll('[data-k^="stk:"]').forEach(b=>b.classList.toggle('on',!!stk&&b.dataset.k==='stk:'+stk))};
const add=l=>{save();Object.assign(l,{id:++uid,x:l.x??W/2,y:l.y??H/2,r:0,s:l.s||1});if(l.k==='text')measure(l);l.base?L.unshift(l):L.push(l);sel=l;paint()};
const newText=(t,o={})=>({k:'text',t,f:'Modern',color:'#ffffff',box:false,al:'center',size:64,...o});
/* szövegszerkesztő */
function openText(l,pre=''){edit=l||newText(pre,{fresh:true});if(l)l.snap={...l};edit.al0=edit.al;ta.value=edit.t;$('.texted').hidden=false;styleTa();ta.focus();paint()}
function styleTa(){const k=cv.getBoundingClientRect().width/W,s=ta.style;
  s.fontFamily=FONT[edit.f];s.fontSize=edit.size*k*(edit.s||1)+'px';s.textAlign=edit.al;s.width=Math.min(el.clientWidth-90,664*k*(edit.s||1))+'px';
  s.color=edit.box?(light(edit.color)?'#000':'#fff'):edit.color;s.background=edit.box?edit.color:'none';
  s.height='auto';s.height=ta.scrollHeight+'px';
  $('[data-k=align]').innerHTML=ico(AL[edit.al]);$('[data-k=box]').classList.toggle('on',edit.box);
  root.querySelectorAll('[data-k^="font:"]').forEach(b=>b.classList.toggle('on',b.dataset.k==='font:'+edit.f));knob('size')}
ta.oninput=()=>{ta.style.height='auto';ta.style.height=ta.scrollHeight+'px';keep()};
function closeText(){const l=edit;edit=null;$('.texted').hidden=true;ta.blur();const t=ta.value.trim();
  if(l.fresh){delete l.fresh;l.t=t;if(t){add(l);place(l)}}else{const was=l.snap;delete l.snap;save();hist[hist.length-1].L[L.indexOf(l)]=was;l.t=t;if(t){measure(l);place(l)}else L.splice(L.indexOf(l),1)}paint()}
/* ha az igazítás változott, a szöveg a megfelelő szélre kerül */
function place(l){if(l.al!==l.al0)l.x=l.al==='left'?30+l.w*l.s/2:l.al==='right'?W-30-l.w*l.s/2:W/2;delete l.al0}
/* húzható, függőleges csúszka (betűméret, vonalvastagság) */
const RANGE={size:[24,180],width:[4,60]};
const value=k=>k==='width'?width:edit?.size??64;
function knob(k){const v=$(`[data-vs=${k}]`),[a,b]=RANGE[k],n=Math.round(value(k));v.firstChild.style.bottom=(n-a)/(b-a)*100+'%';v.setAttribute('aria-valuemin',a);v.setAttribute('aria-valuemax',b);v.setAttribute('aria-valuenow',n)}
function setValue(k,n){const[a,b]=RANGE[k];n=Math.max(a,Math.min(b,n));if(k==='width')width=n;else if(edit){edit.size=n;styleTa()}knob(k)}
root.querySelectorAll('.vs').forEach(v=>{const k=v.dataset.vs,drag=e=>{const r=v.getBoundingClientRect(),[a,b]=RANGE[k];setValue(k,a+(r.bottom-e.clientY)/r.height*(b-a))};
  v.onpointerdown=e=>{e.preventDefault();try{v.setPointerCapture(e.pointerId)}catch{}drag(e);v.onpointermove=drag};
  v.onpointerup=v.onpointercancel=()=>v.onpointermove=null;
  v.onkeydown=e=>{const d={ArrowUp:4,ArrowDown:-4}[e.key];if(d){e.preventDefault();setValue(k,value(k)+d)}}});
widthVs.hidden=true;
/* szűrők: körök alul, görgetéssel vagy koppintással; a képen oldalra húzva is vált */
function thumbs(){const f=fx;fx=0;backdrop();onto(c,L.filter(l=>l.k==='img'));fx=f;const sq=(H-W)/2;fxbar.querySelectorAll('canvas').forEach((t,i)=>{const x=t.getContext('2d');x.drawImage(cv,0,sq,W,W,0,0,96,96);grade(x,i,96,96)});paint()}
function centre(behavior){const b=fxbar.children[fx];fxbar.scrollTo({left:b.offsetLeft-(fxbar.clientWidth-b.offsetWidth)/2,behavior})}
function setFx(i,scroll=true,show=true){i=Math.max(0,Math.min(FX.length-1,i));if(i!==fx){save();fx=i;paint();navigator.vibrate?.(8)}
  [...fxbar.children].forEach((b,n)=>b.classList.toggle('on',n===fx));$('[data-k=fx]').classList.toggle('on',fx>0);
  if(scroll&&!fxbar.hidden)centre('smooth');
  if(show){const n=$('.fxname');n.textContent=FX[fx][0];n.hidden=false;clearTimeout(n.t);n.t=setTimeout(()=>n.hidden=true,900)}}
/* görgetés közben a középre érő kör lesz az aktív; csak a felhasználó görgetésére */
let byHand=false,st;fxbar.addEventListener('pointerdown',()=>byHand=true);fxbar.addEventListener('wheel',()=>byHand=true,{passive:true});
fxbar.onscroll=()=>{if(!byHand)return;clearTimeout(st);st=setTimeout(()=>{const m=fxbar.getBoundingClientRect(),mid=m.left+m.width/2,d=b=>{const r=b.getBoundingClientRect();return Math.abs(r.left+r.width/2-mid)},all=[...fxbar.children];
  setFx(all.indexOf(all.reduce((a,b)=>d(b)<d(a)?b:a)),false)},90)};
function toggleFx(on){fxbar.hidden=!on;if(on)sel=null;byHand=false;if(on){thumbs();setFx(fx,false,false);centre('auto')}paint()}
/* GIF-matricák: KLIPY (ingyenes) */
const OK=/^https:\/\/([\w-]+\.)*klipy\.(com|co)\//;
let loc='hu',term='',page=0,more=false,loading=false,req=0,timer;
let cid;try{cid=localStorage.getItem('wzkid')||Math.random().toString(36).slice(2)+Date.now().toString(36);localStorage.setItem('wzkid',cid)}catch{cid='anon'}
async function load(fresh){if(!KEY)return;if(fresh){loc='hu';page=0;more=true;loading=false;req++;$('.gg').innerHTML='';$('.res').scrollTop=0}if(loading||!more)return;loading=true;const my=req,note=$('.note');note.textContent='Betöltés…';
  try{const res=await fetch(`https://api.klipy.com/api/v1/${encodeURIComponent(KEY)}/stickers/${term?'search':'trending'}?page=${page+1}&per_page=24&content_filter=medium${loc?'&locale='+loc:''}&customer_id=${cid}${term?'&q='+encodeURIComponent(term):''}`),r=await res.json().catch(()=>null);
    if(my!==req)return;if(!res.ok||!r?.result)throw Error(res.status+' '+[r?.errors?.message,r?.message].flat().filter(Boolean).join(' '));page++;more=!!r.data.has_next;
    for(const x of r.data.data){const f=x.file||x.files;if(!f)continue;const url=s=>f[s]?.webp?.url||f[s]?.gif?.url,small=url('sm')||url('xs'),big=url('md')||url('hd')||small;if(!OK.test(small||'')||!OK.test(big||''))continue;
      const b=document.createElement('button');b.dataset.k='gif';b.dataset.u=big;b.setAttribute('aria-label',x.title||'Matrica');const i=new Image();i.loading='lazy';i.src=small;i.alt='';b.append(i);$('.gg').append(b)}
    /* magyarul nincs találat: ugyanaz nyelvszűrő nélkül */
    if(!$('.gg').children.length&&loc&&term){loc='';page=0;more=true;loading=false;return load()}
    note.textContent=$('.gg').children.length?'Powered by KLIPY':'Nincs találat'}
  catch(x){if(my!==req)return;console.error(x);more=false;note.textContent=`A matricák most nem érhetők el (${x.message})`}
  loading=false}
$('.tray input').oninput=e=>{clearTimeout(timer);const v=e.target.value.trim();timer=setTimeout(()=>{term=v;load(true)},350)};
$('.tray input').onkeydown=e=>{if(e.key!=='Enter')return;e.preventDefault();clearTimeout(timer);term=e.target.value.trim();e.target.blur();load(true)};
$('.res').onscroll=e=>{const r=e.target;if(r.scrollHeight-r.scrollTop-r.clientHeight<300)load()};
if(!KEY)$('.note').textContent='A mozgó matricákhoz egy ingyenes KLIPY-kulcs kell (config.js).';
async function addGif(u){const i=new Image();i.src=u;try{await i.decode()}catch{return alert('A matricát nem sikerült betölteni')}
  if(L.filter(l=>l.k==='gif').length>=10)return alert('Legfeljebb 10 mozgó matrica lehet egy sztorin');
  const k=280/Math.max(i.naturalWidth,i.naturalHeight);add({k:'gif',u,w:i.naturalWidth*k,h:i.naturalHeight*k})}
/* gesztusok a vásznon */
const pos=e=>{const b=cv.getBoundingClientRect();return[(e.clientX-b.left)*W/b.width,(e.clientY-b.top)*H/b.height]};
const hit=([x,y])=>[...L].reverse().find(l=>{if(l.k==='pen')return false;const dx=x-l.x,dy=y-l.y,co=Math.cos(l.r),si=Math.sin(l.r);return Math.abs(dx*co+dy*si)<=l.w*l.s/2&&Math.abs(dy*co-dx*si)<=l.h*l.s/2});
const grab=()=>{start=sel&&{p:[...pts.values()],x:sel.x,y:sel.y,s:sel.s,r:sel.r,moved:start?.moved}};
const overTrash=e=>{const b=trash.getBoundingClientRect();return Math.hypot(e.clientX-b.x-b.width/2,e.clientY-b.y-b.height/2)<50};
cv.onpointerdown=e=>{try{cv.setPointerCapture(e.pointerId)}catch{}const p=pos(e);pts.set(e.pointerId,p);
  if(draw){if(pts.size===1){drawId=e.pointerId;save();line={k:'pen',pen,color,width,pts:[p]};L.push(line);paint()}return}
  if(pts.size===1){sel=hit(p)||null;start=null;swipe=!sel||sel.base?{from:p,to:p}:null;if(sel)save()}else{swipe=null;if(!sel){sel=L.find(l=>l.base)||null;if(sel)save()}}grab()};
cv.onpointermove=e=>{if(!pts.has(e.pointerId))return;const p=pos(e);pts.set(e.pointerId,p);
  if(draw){if(e.pointerId===drawId)line?.pts.push(p);return paint()}if(swipe){swipe.to=p;return}if(!sel||!start)return;const q=[...pts.values()],o=start.p;
  if(!start.moved&&Math.hypot(q[0][0]-o[0][0],q[0][1]-o[0][1])<10&&q.length<2)return;start.moved=true;
  /* a háttérfotót egy ujj nem mozdítja: az a szűrőváltásé */
  if(sel.base&&q.length<2)return;
  let x=start.x+q[0][0]-o[0][0],y=start.y+q[0][1]-o[0][1];
  if(q.length>1&&o.length>1){const d=a=>Math.hypot(a[1][0]-a[0][0],a[1][1]-a[0][1]),an=a=>Math.atan2(a[1][1]-a[0][1],a[1][0]-a[0][0]);sel.s=Math.max(.15,start.s*d(q)/d(o));const r=start.r+an(q)-an(o);sel.r=Math.abs(r)<.07?0:r;x=start.x+(q[0][0]+q[1][0]-o[0][0]-o[1][0])/2;y=start.y+(q[0][1]+q[1][1]-o[0][1]-o[1][1])/2}
  guide={on:true,x:Math.abs(x-W/2)<18,y:Math.abs(y-H/2)<18};const near=(v,size)=>[size/3,size*2/3].find(g=>Math.abs(v-g)<14)??v;sel.x=guide.x?W/2:near(x,W);sel.y=guide.y?H/2:near(y,H);trash.hidden=!!sel.base;trash.classList.toggle('hot',overTrash(e));paint()};
cv.onpointerup=cv.onpointercancel=e=>{if(!pts.delete(e.pointerId))return;if(e.pointerId===drawId)line=null;if(pts.size)return draw?undefined:grab();line=null;guide={};
  if(swipe){const dx=swipe.to[0]-swipe.from[0],dy=swipe.to[1]-swipe.from[1];if(sel)hist.pop();
    if(e.type==='pointerup'){if(Math.abs(dx)>90&&Math.abs(dx)>Math.abs(dy)*1.3)setFx((fx+(dx<0?1:-1)+FX.length)%FX.length);else if(Math.hypot(dx,dy)<10){if(!fxbar.hidden){toggleFx(false);sel=null}}else sel=null}else sel=null;
    swipe=start=null;return paint()}
  if(!draw&&sel&&start){if(!trash.hidden&&overTrash(e))L.splice(L.indexOf(sel),1);else if(!start.moved){hist.pop();if(sel.k==='text')openText(sel)}}
  trash.hidden=true;start=null;paint()};
cv.onwheel=e=>{e.preventDefault();const t=sel||L.find(l=>l.base);if(!t)return;if(e.shiftKey)t.r+=(e.deltaY||e.deltaX)/600;else t.s=Math.max(.15,t.s*Math.exp(-e.deltaY/600));paint()};
$('[type=file]').onchange=async e=>{const inp=e.target;for(const f of [...inp.files]){const im=new Image();im.src=URL.createObjectURL(f);try{await im.decode()}catch{alert('A képet nem sikerült megnyitni');continue}
  const first=!L.some(l=>l.k==='img'),alpha=/png|webp|gif/.test(f.type),k=first?Math.max(W/im.width,H/im.height):.6*Math.min(W/im.width,H/im.height);add({k:'img',im,blob:f,alpha,w:im.width*k,h:im.height*k,base:first});if(first){sel=null;paint()}}
  inp.value='';if(!fxbar.hidden)thumbs()};
$('[data-png]').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;let im;try{im=await loadImg(f)}catch{return alert('A képet nem sikerült megnyitni')}
  $('.tray:not(.layers)').hidden=true;const r=await cutter(im);if(!r)return;const k=420/Math.max(r.im.width,r.im.height);add({k:'img',im:r.im,blob:r.blob,alpha:true,w:r.im.width*k,h:r.im.height*k})};
const setColor=v=>{if(edit){edit.color=v;styleTa()}else color=v};
root.addEventListener('input',e=>{if(e.target.type==='color')setColor(e.target.value)});
/* a gombra koppintva a szövegmező megtartja a fókuszt, a billentyűzet nem csukódik be */
['pointerdown','mousedown'].forEach(t=>$('.texted').addEventListener(t,e=>{if(e.target.closest('button'))e.preventDefault()}));
$('.texted .mid').addEventListener('click',e=>{if(e.target===e.currentTarget){closeText();paint()}});
const close=()=>{if(!L.length||confirm('Elveted a sztorit?'))drop()};
el.back=()=>{const q=$('.cut');if(q)q.cancel();else if(edit)closeText();else if(!$('.layers').hidden)$('.layers').hidden=true;else if(!$('.tray').hidden)$('.tray').hidden=true;else close()};
root.addEventListener('click',async e=>{e.stopPropagation();const b=e.target.closest('button');if(!b)return;b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop');
  if(b.dataset.c)return setColor(b.dataset.c);
  const[k,v]=(b.dataset.k||'').split(/:(.*)/s),tray=$('.tray');
  if(k==='png')return $('[data-png]').click();
  if(k==='layers'){drawLayers();$('.layers').hidden=false;return}
  if(k==='lshut'){$('.layers').hidden=true;return paint()}
  if(k==='up'||k==='down'){shift(sel,k==='up'?1:-1);return paint()}
  if(k==='del'){save();L.splice(L.indexOf(sel),1);sel=null;return paint()}
  if(k==='cut')return cut(sel);
  if(k==='lcut'){$('.layers').hidden=true;return cut(L[+v])}
  if(k==='lup'||k==='ldown'||k==='ldel'){const l=L[+v];if(k==='ldel'){save();L.splice(+v,1)}else shift(l,k==='lup'?1:-1);drawLayers();return paint()}
  if(k==='close')return close();
  if(k==='photo')return $('[type=file]').click();
  if(k==='undo'){const h=hist.pop();if(h){({L,bg,fx,stk,q1}=h);sel=null;hint();setFx(fx,true,false);if(!fxbar.hidden)thumbs()}}
  if(k==='text')return openText();
  if(k==='ok')return closeText();
  if(k==='font'){edit.f=v;return styleTa()}
  if(k==='box'){edit.box=!edit.box;return styleTa()}
  if(k==='align'){const a=Object.keys(AL);edit.al=a[(a.indexOf(edit.al)+1)%a.length];return styleTa()}
  if(k==='stick'){tray.hidden=false;if(!$('.gg').children.length)load(true);return}
  if(k==='shut')tray.hidden=true;
  if(k==='gif'){tray.hidden=true;return addGif(b.dataset.u)}
  if(k==='emo'){tray.hidden=true;add(newText(v,{s:2.2}))}
  if(k==='time'||k==='date'){tray.hidden=true;const d=new Date();add(newText(k==='time'?d.toLocaleTimeString('hu-HU',{hour:'2-digit',minute:'2-digit'}):d.toLocaleDateString('hu-HU'),{box:true}))}
  if(k==='pre'){tray.hidden=true;return openText(null,v)}
  if(k==='stk'){const q=v?prompt(v==='poll'?'Mi legyen a szavazás kérdése?':'Mit kérdezel?',q1):'';if(q===null)return;save();stk=q.trim()?v:'';q1=q.trim();tray.hidden=true;hint()}
  if(k==='draw'){draw=!draw;sel=null;if(draw)toggleFx(false);$('.brush').hidden=!draw;$('.send').hidden=draw;widthVs.hidden=!draw;if(draw)knob('width')}
  if(k==='pen'){pen=v;root.querySelectorAll('[data-k^="pen:"]').forEach(x=>x.classList.toggle('on',x===b))}
  if(k==='fx'){if(draw)return;return toggleFx(fxbar.hidden)}
  if(k==='f'){byHand=false;return setFx(+v)}
  if(k==='bg'){save();bg=(bg+1)%BG.length;if(!fxbar.hidden)thumbs()}
  if(k==='send'||k==='close-friends'){sel=null;paint();
    /* a mozgó matricák fölötti rétegek külön, átlátszó képként mennek */
    const{s,g}=segments(),layerImg=(list,z)=>{const t=document.createElement('canvas');t.width=W*z;t.height=H*z;const x=t.getContext('2d');x.scale(z,z);onto(x,list);return t.toDataURL('image/webp',.85)};
    let over=[],size=0;for(const z of [1,.66,.45]){over=g.map((_,i)=>s[i+1].length?layerImg(s[i+1],z):'');size=over.reduce((n,x)=>n+x.length,0);if(size<=500000)break}
    if(size>650000)return alert('Túl sok nagy réteg van a mozgó matricák fölött. Tedd a fotókat a matricák alá.');
    let q=.9,img=cv.toDataURL('image/jpeg',q);while(img.length>900000-size&&q>.3)img=cv.toDataURL('image/jpeg',q-=.1);
    const n=x=>Math.round(x*1e4)/1e4,gs=g.map((l,i)=>({...(over[i]?{o:over[i]}:{}),u:l.u,x:n(l.x/W),y:n(l.y/H),w:n(l.w*l.s/W),h:n(l.h*l.s/H),r:n(l.r)}));
    b.disabled=true;try{if(await publish({img,stk,q1,gs,close:k==='close-friends'}))return drop()}catch(x){console.error(x);alert('Nem sikerült közzétenni')}b.disabled=false}
  paint()});
root.querySelector('[data-k="pen:pen"]').classList.add('on');
paint();fit();restore()};
})();
