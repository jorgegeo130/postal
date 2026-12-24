"use strict";
// Coordenadas de las escenas sobre la imagen original, en píxeles (2048 × 1448).
// El recorrido se puede personalizar editando esta lista.
const scenes = [
  {title:"Los ángeles de la Navidad",text:"Una bienvenida muy especial desde el cielo.",x:720,y:187,w:1370,h:295},
  {title:"Una avioneta muy peculiar",text:"Hay quienes han decidido llegar a Belén por el aire.",x:1670,y:352,w:710,h:385},
  {title:"El balcón de la izquierda",text:"La Navidad también se contempla desde las alturas.",x:195,y:499,w:340,h:275},
  {title:"Naranjas de Valencia",text:"No podía faltar un pequeño mercado en estas calles.",x:310,y:791,w:550,h:455},
  {title:"El aficionado al Estudiantes",text:"¡Hasta en Belén hay sitio para el baloncesto!",x:642,y:646,w:300,h:260},
  {title:"Escaladores en la torre",text:"Algunos eligen el camino más complicado.",x:916,y:597,w:260,h:330},
  {title:"El autor de la postal",text:"Desde su terraza, un deseo para el año que empieza.",x:1131,y:526,w:410,h:300},
  {title:"Entre palmeras y flores",text:"Cocos, jardines y un rincón lleno de color.",x:1379,y:622,w:345,h:300},
  {title:"En los balcones",text:"El ordenador también ha llegado a Belén.",x:1783,y:646,w:445,h:265},
  {title:"La escuela",text:"Libros, carreras y mucha afición al deporte.",x:1552,y:878,w:595,h:395},
  {title:"El transporte de Belén",text:"Próxima parada: Jerusalén.",x:1875,y:1050,w:300,h:490},
  {title:"La partida de cartas",text:"¿Quién ganará la partida de esta Navidad?",x:1409,y:1164,w:785,h:400},
  {title:"Una mesa para compartir",text:"Brindis, ganchillo, pastel y planes para nuevos viajes.",x:507,y:1099,w:995,h:615},
  {title:"La danza",text:"La alegría de la Navidad se hace música y baile.",x:748,y:842,w:270,h:310},
  {title:"El portal de Belén",text:"En el centro de todo, el nacimiento de Jesús. ¡Feliz Navidad!",x:1096,y:871,w:435,h:345}
];
const $=id=>document.getElementById(id);
const viewer=$('viewer'),img=$('picture'),minimap=$('minimap'),box=$('viewbox');
let W=2048,H=1448,vw=0,vh=0,fit=1,scale=1,x=0,y=0,ready=false,mode='free',index=0,playing=false,timer=null,anim=0;
const pointers=new Map();
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const maxScale=()=>Math.max(fit*8,1.8);
function bounds(){ const iw=W*scale,ih=H*scale; x=iw<=vw?(vw-iw)/2:clamp(x,vw-iw,0); y=ih<=vh?(vh-ih)/2:clamp(y,vh-ih,0); }
function draw(){bounds();img.style.transform=`translate3d(${x}px,${y}px,0) scale(${scale})`;const zoomed=scale>fit*1.04;minimap.hidden=!zoomed;$('hint').hidden=mode==='tour'||zoomed;$('minus').disabled=scale<=fit*1.001;$('plus').disabled=scale>=maxScale()*.999;box.style.left=clamp(-x/(W*scale)*100,0,100)+'%';box.style.top=clamp(-y/(H*scale)*100,0,100)+'%';box.style.width=Math.min(100,vw/(W*scale)*100)+'%';box.style.height=Math.min(100,vh/(H*scale)*100)+'%';}
function stopAnim(){cancelAnimationFrame(anim);anim=0;}
function moveTo(s,tx,ty,animate=true){stopAnim();s=clamp(s,fit,maxScale()); if(!animate||matchMedia('(prefers-reduced-motion: reduce)').matches){scale=s;x=tx;y=ty;draw();return}const a={scale,x,y},start=performance.now();function tick(t){const p=Math.min(1,(t-start)/750),e=p*p*(3-2*p);scale=a.scale+(s-a.scale)*e;x=a.x+(tx-a.x)*e;y=a.y+(ty-a.y)*e;draw();if(p<1)anim=requestAnimationFrame(tick);}anim=requestAnimationFrame(tick);}
function reset(animate=true){moveTo(fit,(vw-W*fit)/2,(vh-H*fit)/2,animate);}
function zoomAt(s,cx=vw/2,cy=vh/2){stopAnim();s=clamp(s,fit,maxScale());const px=(cx-x)/scale,py=(cy-y)/scale;scale=s;x=cx-px*s;y=cy-py*s;draw();}
function focusScene(animate=true){const sc=scenes[index];const s=clamp(Math.min(vw*.88/sc.w,vh*.88/sc.h),fit,maxScale());moveTo(s,vw/2-sc.x*s,vh/2-sc.y*s,animate);}
function size(){if(!ready)return;const ox=vw,oy=vh,oldFit=fit,px=(ox/2-x)/scale,py=(oy/2-y)/scale;vw=viewer.clientWidth;vh=viewer.clientHeight;fit=Math.min(vw/W,vh/H);stopAnim();if(mode==='tour')focusScene(false);else if(!ox||scale<=oldFit*1.01)reset(false);else{scale=clamp(scale/oldFit*fit,fit,maxScale());x=vw/2-px*scale;y=vh/2-py*scale;draw();}}
function setMode(m){mode=m;$('explore').setAttribute('aria-pressed',String(m==='free'));$('tour').setAttribute('aria-pressed',String(m==='tour'));$('freePanel').hidden=m!=='free';$('tourPanel').hidden=m!=='tour';if(m==='free'){pause();reset();}else showScene(index);requestAnimationFrame(size);}
function showScene(i){index=clamp(i,0,scenes.length-1);const sc=scenes[index];$('step').textContent=`Escena ${index+1} de ${scenes.length}`;$('sceneTitle').textContent=sc.title;$('sceneText').textContent=sc.text;$('progressBar').style.width=((index+1)/scenes.length*100)+'%';$('previous').disabled=index===0;$('next').innerHTML=index===scenes.length-1?'Ver postal completa <span aria-hidden="true">↗</span>':'Siguiente <span aria-hidden="true">→</span>';if(ready)focusScene();if(playing)schedule();}
function pause(){playing=false;clearTimeout(timer);$('play').textContent='▶';$('play').setAttribute('aria-label','Iniciar recorrido automático');$('play').title='Iniciar recorrido automático';}
function schedule(){clearTimeout(timer);timer=setTimeout(()=>{if(!playing)return;if(index===scenes.length-1){pause();setMode('free');}else showScene(index+1)},5200)}
function togglePlay(){if(playing){pause();return}playing=true;$('play').textContent='Ⅱ';$('play').setAttribute('aria-label','Pausar recorrido');$('play').title='Pausar recorrido';schedule();}
$('explore').onclick=()=>setMode('free');$('tour').onclick=()=>{index=0;setMode('tour')};$('start').onclick=()=>{index=0;setMode('tour')};$('previous').onclick=()=>showScene(index-1);$('next').onclick=()=>index===scenes.length-1?setMode('free'):showScene(index+1);$('play').onclick=togglePlay;
$('minus').onclick=()=>{pause();zoomAt(scale/1.35)};$('plus').onclick=()=>{pause();zoomAt(scale*1.35)};$('reset').onclick=()=>setMode('free');
function local(e){const r=viewer.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}}
function center(a,b){return{x:(a.x+b.x)/2,y:(a.y+b.y)/2}}function distance(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
viewer.addEventListener('pointerdown',e=>{if(!ready||e.target.closest('button,.minimap')||(e.pointerType==='mouse'&&e.button!==0))return;pause();stopAnim();viewer.setPointerCapture(e.pointerId);pointers.set(e.pointerId,local(e));viewer.classList.add('dragging')});
viewer.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId))return;const old=pointers.get(e.pointerId),now=local(e);if(pointers.size===1){x+=now.x-old.x;y+=now.y-old.y;pointers.set(e.pointerId,now);draw();}else if(pointers.size===2){const other=[...pointers.entries()].find(([id])=>id!==e.pointerId)[1],c0=center(old,other),c1=center(now,other),d0=distance(old,other),d1=distance(now,other);if(d0>0){const s=clamp(scale*d1/d0,fit,maxScale());const px=(c0.x-x)/scale,py=(c0.y-y)/scale;scale=s;x=c1.x-px*s;y=c1.y-py*s;}pointers.set(e.pointerId,now);draw();}});
function end(e){pointers.delete(e.pointerId);if(!pointers.size)viewer.classList.remove('dragging')}
for(const t of ['pointerup','pointercancel','lostpointercapture'])viewer.addEventListener(t,end);
viewer.addEventListener('wheel',e=>{if(!ready)return;e.preventDefault();pause();const p=local(e);zoomAt(scale*Math.exp(-e.deltaY*.002),p.x,p.y)},{passive:false});
viewer.addEventListener('dblclick',e=>{if(e.target.closest('button,.minimap'))return;pause();const p=local(e);if(scale>fit*3)reset();else zoomAt(scale*2,p.x,p.y)});
minimap.addEventListener('pointerdown',e=>{e.stopPropagation();pause();stopAnim();const r=minimap.getBoundingClientRect();x=vw/2-(e.clientX-r.left)/r.width*W*scale;y=vh/2-(e.clientY-r.top)/r.height*H*scale;draw()});
viewer.addEventListener('keydown',e=>{if(e.target!==viewer)return;let handled=true;pause();stopAnim();switch(e.key){case '+':case '=':zoomAt(scale*1.35);break;case '-':zoomAt(scale/1.35);break;case '0':reset();break;case 'ArrowLeft':x+=55;break;case 'ArrowRight':x-=55;break;case 'ArrowUp':y+=55;break;case 'ArrowDown':y-=55;break;default:handled=false}if(handled){e.preventDefault();draw()}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
function init(){if(ready)return;W=img.naturalWidth;H=img.naturalHeight;img.style.width=W+'px';img.style.height=H+'px';ready=true;viewer.classList.add('ready');$('loading').hidden=true;size();new ResizeObserver(size).observe(viewer)}
img.addEventListener('load',init);img.addEventListener('error',()=>{$('loading').textContent='No se ha podido cargar la postal. Comprueba que Familia26.webp está junto a index.html.'});if(img.complete&&img.naturalWidth)init();
