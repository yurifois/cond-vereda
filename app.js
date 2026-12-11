import { createScene, focusAreas, overviewBounds, tourStops, floorElevation, planTrace } from './scene.js';

const $=selector=>document.querySelector(selector);
const host=$('#view');
const status=$('#status');
const reference=$('#reference');
const menuToggle=$('#menu-toggle');
const viewMenu=$('#view-menu');
function setMenu(open,focus=false){
 viewMenu.hidden=!open;
 menuToggle.setAttribute('aria-expanded',String(open));
 if(focus)menuToggle.focus({preventScroll:true});
}
menuToggle.addEventListener('click',()=>setMenu(viewMenu.hidden));
document.addEventListener('pointerdown',event=>{
 if(!viewMenu.hidden&&!reference.open&&!viewMenu.contains(event.target)&&!menuToggle.contains(event.target))setMenu(false);
});
document.addEventListener('keydown',event=>{
 if(event.key==='Escape'&&!viewMenu.hidden&&!reference.open)setMenu(false,true);
});
$('#open-reference').addEventListener('click',()=>reference.showModal());
reference.addEventListener('click',event=>{if(event.target===reference)reference.close()});
const overlay=$('#reference-overlay');
const traceToggle=$('#trace-toggle');
for(const item of planTrace){
 const element=document.createElementNS('http://www.w3.org/2000/svg',item.line?'polyline':'polygon');
 element.setAttribute('points',item.points.map(([x,z])=>x.toFixed(2)+','+z.toFixed(2)).join(' '));
 element.setAttribute('class',item.className);
 const title=document.createElementNS('http://www.w3.org/2000/svg','title');
 title.textContent=item.name;element.append(title);overlay.append(element);
}
traceToggle.addEventListener('click',()=>{
 const showing=overlay.classList.toggle('visible');
 traceToggle.setAttribute('aria-pressed',String(showing));
});
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const stage=createScene(host);
if(!stage){
 status.textContent='O 3D precisa de WebGL. A planta de referência está disponível.';
 for(const button of document.querySelectorAll('.workbench button:not(#menu-toggle):not(#open-reference)'))button.disabled=true;
}else{
 activate(stage);
}

function activate({camera,draw,stepWalker,walkHeight,setMode:renderMode}){
 const actions={
  w:'forward',s:'back',a:'left',d:'right',q:'turn-left',e:'turn-right',
  arrowup:'forward',arrowdown:'back',arrowleft:'turn-left',arrowright:'turn-right'
 };
 const floorButtons=[...document.querySelectorAll('[data-floor]')];
 const modeButtons=[...document.querySelectorAll('button[data-mode]')];
 const zoneButtons=[...document.querySelectorAll('[data-zone]')];
 const focusButtons=$('#focus-buttons');
 const tourButtons=$('#tour-buttons');
 const compass=$('.compass');
 const keys=new Set(),touch=new Map(),pointers=new Map();
 const orbitHelp='Arraste para girar. Para mover a vista, segure a roda do mouse e arraste, deslize com dois dedos ou ative Mover. Para dar zoom, use a roda, faça pinça ou toque em + e −. No teclado, use Shift + setas para mover.';
 const moveButton=$('#move-view');
 const tourHelp='Com o quadro em foco, use WASD para caminhar. Arraste para olhar ao redor ou use as setas do quadro. Escolha um ponto para mudar de área ou andar.';
 const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
 const mix=(a,b,t)=>a+(b-a)*t;
 const worldPoint=([x,z])=>[(x-367)/8,(z-285)/8];
 const orbit={yaw:.75,pitch:.77,zoom:1,x:0,y:1.7,z:0};
 const displayed={...orbit};
 const walker={x:0,y:1.82,z:0,yaw:0,pitch:0,level:0};
 let mode='orbit',dragMode='rotate',floor='all',area=focusAreas[0],zone='external',visit=tourStops[0],visible=true;

 function annotate({name,copy},title=name){
  $('#view-title').textContent=title;
  $('#selected-copy').textContent=copy;
 }
 function pressOnly(buttons,value,key){
  for(const button of buttons)button.setAttribute('aria-pressed',String(button.dataset[key]===value));
 }
 function locationButton(name,id,selected,callback){
  const button=document.createElement('button');
  button.type='button';
  button.dataset.location=id;
  button.setAttribute('aria-pressed',String(selected));
  const label=document.createElement('span');
  const arrow=document.createElement('span');
  label.textContent=name;
  arrow.textContent='↗';
  arrow.setAttribute('aria-hidden','true');
  button.append(label,arrow);
  button.addEventListener('click',callback);
  return button;
 }
 function selectArea(next){
  area=next;
  resetCamera();
  pressOnly(focusButtons.children,area.id,'location');
  annotate(area,floor==='all'?area.name:`${area.name} · ${floorName()}`);
 }
 function floorName(){return floor==='0'?'Térreo':`${floor}º andar`;}
 function selectFloor(value){
  floor=value;
  pressOnly(floorButtons,value,'floor');
  if(value!=='all'&&!['overview','garden','patio'].includes(area.id))selectArea(focusAreas[0]);
  changeZoom(1/orbit.zoom);
  orbit.pitch=value==='all'?.77:.96;
  centerCamera();
  renderMode(mode,floor);
  annotate(area,value==='all'?area.name:`${area.name} · ${floorName()}`);
  host.dataset.floorView=value;
 }
 function resetCamera(){
  orbit.yaw=camera.aspect<.8?.35:.75;
  orbit.pitch=floor==='all'?(camera.aspect<.8?.70:.77):.96;
  changeZoom(1/orbit.zoom);
  centerCamera();
 }
 function centerCamera(){
  [orbit.x,orbit.z]=worldPoint(area.point);
  orbit.y=floor==='all'?2.8:floorElevation(Number(floor),area.id)+1.05;
  reportTarget();
 }
 function reportTarget(){
  host.dataset.target=[orbit.x,orbit.y,orbit.z].map(value=>value.toFixed(3)).join(',');
 }
 function changeZoom(factor){
  const maxZoom=Math.min(24,cameraDistance(1)/1.85);
  orbit.zoom=clamp(orbit.zoom*factor,.60,maxZoom);
  host.dataset.zoom=orbit.zoom.toFixed(2);
 }
 function cameraFrame(zoom,{yaw,pitch}=displayed){
  if(area.id!=='overview')return {distance:area.radius*Math.max(1,.92/camera.aspect)/zoom,x:0,y:0,z:0};
  const [tx,tz]=worldPoint(area.point);
  const tanHalf=Math.tan(43*Math.PI/360);
  const sinYaw=Math.sin(yaw),cosYaw=Math.cos(yaw),sinPitch=Math.sin(pitch),cosPitch=Math.cos(pitch);
  const halfWidth=tanHalf*camera.aspect*.93,halfHeight=tanHalf*.82;
  let right=-Infinity,left=-Infinity,top=-Infinity,bottom=-Infinity;
  for(const [px,py,pz] of overviewBounds){
   const x=px-tx,y=py-2.8,z=pz-tz;
   const across=x*cosYaw-z*sinYaw,along=x*sinYaw+z*cosYaw;
   const depth=along*cosPitch+y*sinPitch;
   const up=y*cosPitch-along*sinPitch;
   right=Math.max(right,depth+across/halfWidth);
   left=Math.max(left,depth-across/halfWidth);
   top=Math.max(top,depth+up/halfHeight);
   bottom=Math.max(bottom,depth-up/halfHeight);
  }
  const shiftX=(right-left)*halfWidth/2,shiftY=(top-bottom)*halfHeight/2;
  return {
   distance:Math.max(1.85,Math.max(right+left,top+bottom)/(2*zoom)),
   x:shiftX*cosYaw-shiftY*sinYaw*sinPitch,
   y:shiftY*cosPitch,
   z:-shiftX*sinYaw-shiftY*cosYaw*sinPitch
  };
 }
 function cameraDistance(zoom){return cameraFrame(zoom).distance;}
 function panView(dx,dy){
  // Use the camera plane so the model follows the pointer even when the view is tilted.
  const {yaw,pitch,zoom}=displayed;
  const scale=2*cameraDistance(zoom)*Math.tan(camera.fov*Math.PI/360)/Math.max(1,host.clientHeight);
  const alongRight=-dx*scale,alongUp=dy*scale;
  const pitched=alongUp*Math.sin(pitch);
  orbit.x+=alongRight*Math.cos(yaw)-pitched*Math.sin(yaw);
  orbit.y+=alongUp*Math.cos(pitch);
  orbit.z-=alongRight*Math.sin(yaw)+pitched*Math.cos(yaw);
  reportTarget();
 }
 function selectVisit(next){
  visit=next;
  [walker.x,walker.z]=next.position;
  walker.level=next.level;
  walker.zone=next.zone;
  walker.stair=null;
  walker.y=walkHeight(walker.x,walker.z,walker.level,next.zone)+1.65;
  walker.yaw=next.heading;
  walker.pitch=next.pitch;
  host.dataset.visit=visit.id;
  pressOnly(tourButtons.children,visit.id,'location');
  annotate({name:next.name,copy:next.copy,type:next.zone==='external'?'Ao ar livre':next.zone==='garden'?'Bloco Jardim':'Bloco Pátio'});
 }
 function selectZone(next){
  zone=next;
  pressOnly(zoneButtons,zone,'zone');
  const options=tourStops.filter(stop=>stop.zone===zone);
  const chosen=options.find(stop=>stop.id===visit.id)??options[0];
  tourButtons.replaceChildren(...options.map(stop=>locationButton(stop.name,stop.id,chosen===stop,()=>{
   selectVisit(stop);
   setMenu(false,true);
  })));
  selectVisit(chosen);
 }
 function selectMode(next){
  mode=next;
  const isTour=mode==='tour';
  host.dataset.mode=mode;
  host.setAttribute('aria-label',isTour?'Tour virtual em primeira pessoa':'Maquete interativa do Condomínio Vereda');
  $('#orbit-panel').hidden=isTour;
  $('#tour-panel').hidden=!isTour;
  $('#walk-touch').hidden=!isTour;
  $('#camera-tools').hidden=isTour;
  $('.compass').hidden=isTour;
  $('#controls-help').textContent=isTour?tourHelp:orbitHelp;
  pressOnly(modeButtons,next,'mode');
  clearWalk();
  renderMode(mode,floor);
  camera.fov=isTour?67:43;
  camera.updateProjectionMatrix();
  if(isTour)selectZone(zone);else annotate(area,floor==='all'?area.name:`${area.name} · ${floorName()}`);
 }
 focusButtons.replaceChildren(...focusAreas.map(next=>locationButton(next.name,next.id,area===next,()=>{
  if(floor!=='all'&&!['overview','garden','patio'].includes(next.id))selectFloor('all');
  selectArea(next);
  setMenu(false,true);
 })));
 for(const button of modeButtons){
  const activateMode=()=>{if(mode!==button.dataset.mode)selectMode(button.dataset.mode);};
  button.addEventListener('click',activateMode);
  button.addEventListener('pointerup',event=>{
   if(event.pointerType==='touch'&&event.isPrimary)activateMode();
  });
 }
 for(const button of floorButtons)button.addEventListener('click',()=>{
  selectFloor(button.dataset.floor);
  setMenu(false,true);
 });
 for(const button of zoneButtons)button.addEventListener('click',()=>selectZone(button.dataset.zone));
 for(const button of document.querySelectorAll('[data-zoom]'))button.addEventListener('click',()=>changeZoom(Number(button.dataset.zoom)>0?1.24:1/1.24));
 $('#reset-view').addEventListener('click',resetCamera);
 $('#top-view').addEventListener('click',()=>{orbit.yaw=0;orbit.pitch=1.57;});
 moveButton.addEventListener('click',()=>{
  dragMode=dragMode==='rotate'?'pan':'rotate';
  host.dataset.drag=dragMode;
  moveButton.setAttribute('aria-pressed',String(dragMode==='pan'));
 });

 function span(){
  const [a,b]=pointers.values();
  return Math.hypot(a.x-b.x,a.y-b.y);
 }
 host.addEventListener('pointerdown',event=>{
  const middle=mode==='orbit'&&event.button===1;
  if((event.button!==0&&!middle)||pointers.size>=(mode==='tour'?1:2))return;
  if(pointers.size&&event.pointerType!=='touch')return;
  pointers.set(event.pointerId,{x:event.clientX,y:event.clientY,middle});
  host.setPointerCapture(event.pointerId);
  host.classList.add('dragging');
  host.focus({preventScroll:true});
  if(event.pointerType==='mouse')event.preventDefault();
 });
 host.addEventListener('auxclick',event=>{
  if(mode==='orbit'&&event.button===1)event.preventDefault();
 });
 host.addEventListener('pointermove',event=>{
  const p=pointers.get(event.pointerId);
  if(!p)return;
  const oldSpan=pointers.size===2?span():0;
  const dx=event.clientX-p.x,dy=event.clientY-p.y;
  p.x=event.clientX;p.y=event.clientY;
  if(pointers.size===2){
   panView(dx/2,dy/2);
   if(oldSpan>0)changeZoom(span()/oldSpan);
   return;
  }
  if(pointers.size!==1)return;
  if(mode==='tour'){
   walker.yaw-=dx*.006;
   walker.pitch=clamp(walker.pitch+dy*.004,-1.26,1.26);
  }else if(p.middle||event.shiftKey||dragMode==='pan')panView(dx,dy);
  else{
   orbit.yaw-=dx*.009;
   orbit.pitch=clamp(orbit.pitch+dy*.006,.22,1.53);
  }
 });
 for(const type of ['pointerup','pointercancel','lostpointercapture'])host.addEventListener(type,event=>{
  pointers.delete(event.pointerId);
  if(!pointers.size)host.classList.remove('dragging');
 });
 host.addEventListener('wheel',event=>{
  if(mode!=='orbit'||event.ctrlKey||!event.deltaY)return;
  event.preventDefault();
  const scale=event.deltaMode===1?16:event.deltaMode===2?host.clientHeight:1;
  changeZoom(Math.exp(-clamp(event.deltaY*scale,-130,130)*.0022));
 },{passive:false});
 const panKeys={ArrowLeft:[-36,0],ArrowRight:[36,0],ArrowUp:[0,-36],ArrowDown:[0,36]};
 host.addEventListener('keydown',event=>{
  if(event.metaKey||event.ctrlKey||event.altKey)return;
  if(mode==='tour'){
   const action=actions[event.key.toLowerCase()];
   if(!action)return;
   if(!keys.has(action))advance(new Set([action]),.09);
   keys.add(action);
  }else if(panKeys[event.key]&&(event.shiftKey||dragMode==='pan'))panView(...panKeys[event.key]);
  else if(event.key==='ArrowLeft')orbit.yaw-=.17;
  else if(event.key==='ArrowRight')orbit.yaw+=.17;
  else if(event.key==='ArrowUp')orbit.pitch=clamp(orbit.pitch+.12,.22,1.53);
  else if(event.key==='ArrowDown')orbit.pitch=clamp(orbit.pitch-.12,.22,1.53);
  else if(event.key==='Home')resetCamera();
  else if(['+','='].includes(event.key))changeZoom(1.22);
  else if(['-','−'].includes(event.key))changeZoom(1/1.22);
  else return;
  event.preventDefault();
 });
 function clearWalk(){
  keys.clear();
  touch.clear();
  for(const button of document.querySelectorAll('[data-walk]'))button.classList.remove('held');
 }
 window.addEventListener('keyup',event=>keys.delete(actions[event.key.toLowerCase()]));
 window.addEventListener('blur',clearWalk);
 host.addEventListener('blur',()=>keys.clear());
 document.addEventListener('visibilitychange',clearWalk);
 for(const button of document.querySelectorAll('[data-walk]')){
  button.addEventListener('pointerdown',event=>{
   if(event.button!==0)return;
   button.setPointerCapture(event.pointerId);
   touch.set(event.pointerId,button.dataset.walk);
   button.classList.add('held');
   advance(new Set([button.dataset.walk]),.095);
  });
  for(const type of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(type,event=>{
   touch.delete(event.pointerId);
   if(![...touch.values()].includes(button.dataset.walk))button.classList.remove('held');
  });
  button.addEventListener('click',event=>{
   if(event.detail===0)advance(new Set([button.dataset.walk]),.135);
  });
 }
 function advance(inputs,dt){
  const k=action=>Number(inputs.has(action));
  walker.yaw+=(k('turn-left')-k('turn-right'))*dt*1.55;
  const forward=k('forward')-k('back');
  const side=k('right')-k('left');
  if(!forward&&!side)return;
  const stride=dt*2.65/Math.hypot(forward,side);
  const dx=(Math.sin(walker.yaw)*forward-Math.cos(walker.yaw)*side)*stride;
  const dz=(Math.cos(walker.yaw)*forward+Math.sin(walker.yaw)*side)*stride;
  const steps=Math.ceil(Math.hypot(dx,dz)/.075);
  for(let i=0;i<steps;i++){
   if(dx)stepWalker(walker,walker.x+dx/steps,walker.z);
   if(dz)stepWalker(walker,walker.x,walker.z+dz/steps);
  }
 }
 const visibility=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting},{rootMargin:'70px'});
 visibility.observe(host);
 let last=0;
 let first=true;
 function frame(time){
  requestAnimationFrame(frame);
  if(!visible||document.hidden||time-last<28)return;
  const delta=Math.min(.065,(time-last)/1000);
  last=time;
  if(mode==='tour'){
   if(keys.size||touch.size)advance(new Set([...keys,...touch.values()]),delta);
   const {x,z,yaw,pitch,level}=walker;
   const height=walkHeight(x,z,level,walker.zone,walker.stair)+1.65;
   walker.y=mix(walker.y,height,reduced?1:.28);
   const y=walker.y;
   camera.position.set(x,y,z);
   camera.lookAt(x+Math.sin(yaw)*Math.cos(pitch),y+Math.sin(pitch),z+Math.cos(yaw)*Math.cos(pitch));
   host.dataset.position=[x,z].map(v=>v.toFixed(2)).join(',');
   host.dataset.walkLevel=String(level);
   host.dataset.walkElevation=height.toFixed(2);
  }else{
   const inertia=reduced?1:.17;
   for(const key of Object.keys(displayed))displayed[key]=mix(displayed[key],orbit[key],inertia);
   const {yaw,pitch,zoom}=displayed;
   const fit=cameraFrame(zoom);
   const x=displayed.x+fit.x,y=displayed.y+fit.y,z=displayed.z+fit.z;
   const distance=fit.distance;
   const horizontal=distance*Math.cos(pitch);
   camera.position.set(x+Math.sin(yaw)*horizontal,y+distance*Math.sin(pitch),z+Math.cos(yaw)*horizontal);
   camera.lookAt(x,y,z);
   compass.style.setProperty('--heading',`${yaw}rad`);
   host.dataset.azimuth=String(Math.round(orbit.yaw*180/Math.PI));
  }
  draw(time,reduced);
  if(first){first=false;status.hidden=true;host.classList.add('ready');}
 }
 selectArea(area);
 selectFloor('all');
 selectMode('orbit');
 requestAnimationFrame(frame);
}
