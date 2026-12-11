import * as T from './assets/vendor/three.module.min.js';
import { HDRLoader } from './assets/vendor/HDRLoader.js';
import {buildSiteSurfaces,rect,stairFlight,pavilionFloor,spaOutline as spaPixels} from './site-surfaces.js';
import { sitePlan,northernRamp,fieldBed,courtBed,patioOuterWalk,patioSidePaving,
 patioSideBench,streetSidewalk,gardenHall,gardenService,gardenPergolas,lawnPond,pondPlanter,gardenCurve,
 shallowX,shallowLoungers,poolBeds,waterFeatures,
 poolFootprint,courtPlans,clipAtX,pavilionBridge } from './implantacao.js';

const unit=.125;
const wx=x=>(x-367)*unit;
const wz=z=>(z-285)*unit;
const pt=([x,z])=>[wx(x),wz(z)];
const radians=degrees=>degrees*Math.PI/180;
const {sin,cos,PI}=Math;
const floorHeight=3.18;
const hallStair={west:.95,east:2.18,back:-1.36,front:2.32,opening:1.78,risers:18};
const lot=sitePlan.map(pt);
const entrySlope=northernRamp.map(pt);
const playingField=fieldBed.map(pt),sportsCourt=courtBed.map(pt);
const terrain={upper:.68,field:-.31,court:-.08};
const wingDefinitions=[
 {zone:'garden',base:[146,421],end:[104,289],width:5.12},
 {zone:'garden',base:[258,417],end:[308,291],width:5.35},
 {zone:'patio',base:[469,211],end:[421,67],width:5.85},
 {zone:'patio',base:[556,209],end:[624,69],width:5.55}
];
const cores=[
 {zone:'garden',center:[205,455],north:437,frontEdge:4},
 {zone:'patio',center:[522,230],north:203.8,frontEdge:3,corners:[[449,232],[597,231]]}
];
const basinOutline=poolFootprint.map(pt);
const basinShelf=clipAtX(poolFootprint,shallowX,true).map(pt);
const basinDeep=clipAtX(poolFootprint,shallowX,false).map(pt);
const ornamentalBasins=[lawnPond,...waterFeatures].map(outline=>outline.map(pt));
export function courtLayout(index){
 const spec=courtPlans[index];
 const [lx,lz,rx,rz]=spec.play;
 const nw=pt([lx,lz]),se=pt([rx,rz]);
 const x=(nw[0]+se[0])/2,z=(nw[1]+se[1])/2;
 const endX=(se[0]-nw[0])/2,endZ=(se[1]-nw[1])/2;
 const goals=[-1,1].map(side=>({x:x+(spec.paved?0:side*endX),z:z+(spec.paved?side*endZ:0),angle:spec.paved?0:PI/2,side}));
 return {...spec,x,z,endX,endZ,goals};
}

export const focusAreas=[
 {id:'overview',name:'Condomínio completo',type:'Implantação',copy:'Dois blocos residenciais entre jardins, piscinas e quadras. Use o menu para explorar a maquete ou iniciar o tour.',point:[372,284],radius:123},
 {id:'water',name:'Clube e piscinas',type:'Lazer',copy:'A prainha azul-clara tem espreguiçadeiras dentro d’água. A parte mais funda acompanha o contorno em azul-escuro.',point:[418,388],radius:43},
 {id:'garden',name:'Bloco Jardim',type:'Residencial',copy:'O edifício da esquerda é independente do hall. Os passeios ligam o jardim, os pergolados e o deck da piscina.',point:[174,388],radius:49},
 {id:'patio',name:'Bloco Pátio',type:'Residencial',copy:'Bloco nordeste voltado para um pátio com praça circular, pergolado e árvores floridas.',point:[526,145],radius:45},
 {id:'sports',name:'Quadra e campo',type:'Esporte',copy:'Quadra poliesportiva com marcações de tênis, basquete e futebol. Uma calçada curva contorna o campo gramado até a entrada.',point:[559,459],radius:41},
 {id:'east',name:'Pavilhão e portaria',type:'Áreas comuns',copy:'Pavilhão vazado, espelho d’água, portaria com cobertura verde e passeios de acesso pela rua leste.',point:[593,310],radius:30}
];
export const overviewBounds=[
 ...[[0,221],[0,554],[735,554],[735,-17],[367,-17],...sitePlan].map(point=>{
  const [x,z]=pt(point);
  return [x,0,z];
 }),
 ...[[76,289],[332,291],[262,486],[395,59],[655,69],[598,257]].map(point=>{
  const [x,z]=pt(point);
  return [x,11,z];
 })
];

const heading=(from,to)=>Math.atan2(wx(to[0])-wx(from[0]),wz(to[1])-wz(from[1]));
const stop=(id,zone,name,point,look,copy,level=0,pitch=-.045)=>({id,zone,name,point,look,copy,level,pitch});
const exteriorStops=[
 stop('entry','external','Chegada',[680,326],[624,320],'O acesso pela lateral leste passa pelo volume de portaria e segue em direção ao lazer.'),
 stop('pool','external','Deck das piscinas',[321,406],[396,376],'Da borda do deck, veja a piscina orgânica, a faixa rasa com espreguiçadeiras e a piscina circular.'),
 stop('shallows','external','Prainha e raia funda',[369,297],[376,349],'A faixa mais clara é rasa e recebe espreguiçadeiras. O plano mais escuro é a parte funda.',0,-.34),
 stop('pool-stairs','external','Acesso à piscina',[359,301],[369,319],'O acesso fica no lado raso, perto da fileira de espreguiçadeiras dentro d’água.',0,-.36),
 stop('southgarden','external','Jardim do Bloco',[183,301],[184,386],'Passagens curvas conectam os jardins, o salão redondo e o Bloco Jardim.'),
 stop('pond','external','Lago do Bloco Jardim',[244,366],[230,381],'A faixa de água acompanha o jardim até o bloco. Um pequeno canteiro fica no centro da lâmina.',0,-.32),
 stop('garden-pergolas','external','Pergolados do jardim',[76,443],[92,432],'Dois pergolados de madeira, um de cada lado da calçada junto ao Bloco Jardim.'),
 stop('courtyard','external','Pátio interno',[526,174],[527,86],'Praça central, árvores floridas e pergolado entre as alas do Bloco Pátio.'),
 stop('sport','external','Quadra e campo',[528.7,466],[529,498],'A curva passa entre a quadra poliesportiva e o campo e segue até a portaria.'),
 stop('field','external','Campo gramado',[601,507],[546,493],'As traves estão sobre as linhas de gol. As redes se estendem para trás das duas metas.'),
 stop('pergola','external','Pergolado do lazer',[572,305],[526,305],'Área sombreada voltada para o deck e para a água.'),
 stop('north-stairs','external','Escada do passeio norte',[381,229],[381,160],'Siga em frente para subir pelos patamares até o passeio alto.')
];

function wingBasis(spec,north){
 const start=pt(spec.base),end=pt(spec.end);
 const angle=Math.atan2(end[0]-start[0],end[1]-start[1]);
 const joined=spec.zone==='patio';
 const seam=joined?(north-start[1])/cos(angle):0;
 const length=Math.hypot(end[0]-start[0],end[1]-start[1])-seam;
 const roomStart=joined?Math.abs(Math.tan(angle))*spec.width/2+.32:1.04;
 return {x:start[0]+sin(angle)*seam,z:start[1]+cos(angle)*seam,angle,length,width:spec.width,roomStart,zone:spec.zone,joined};
}
function toWorld(basis,x,z){
 return [basis.x+cos(basis.angle)*x+sin(basis.angle)*z,basis.z-sin(basis.angle)*x+cos(basis.angle)*z];
}
const seamZ=(wing,x)=>wing.joined?x*Math.tan(wing.angle):0;
function wingOutline(wing,left=-wing.width/2,right=wing.width/2,end=wing.length){
 return [[left,seamZ(wing,left)],[right,seamZ(wing,right)],[right,end],[left,end]].map(([x,z])=>toWorld(wing,x,z));
}
export const blockLayout=cores.map(spec=>{
 const [x,z]=pt(spec.center),north=wz(spec.north);
 const wings=wingDefinitions.filter(wing=>wing.zone===spec.zone).map(wing=>wingBasis(wing,north));
 if(spec.zone==='garden')return {...spec,x,z,north,wings,outline:gardenHall.map(pt),openings:[],serviceOutline:gardenService.map(pt)};
 const [westWing,eastWing]=wings.map(wing=>wingOutline(wing));
 const westEdge=Math.max(westWing[0][0],westWing[1][0]);
 const eastEdge=Math.min(eastWing[0][0],eastWing[1][0]);
 const serviceNorth=wz(185);
 const westRoom=westEdge-.29*(north-serviceNorth)+.30;
 const eastRoom=eastEdge+.47*(north-serviceNorth)-.30;
 const serviceOutline=[[westRoom,serviceNorth],[eastRoom,serviceNorth],[eastEdge-.30,north],[westEdge+.30,north]];
 const outline=[[Math.min(westWing[0][0],westWing[1][0]),north],[Math.max(eastWing[0][0],eastWing[1][0]),north],pt(spec.corners[1]),pt([594,256.2]),pt([450,256.2]),pt(spec.corners[0])];
 const openings=wings.map(wing=>[ -wing.width/2+.34,-1.10 ].map(px=>toWorld(wing,px,seamZ(wing,px))[0]).sort((a,b)=>a-b));
 return {...spec,x,z,north,outline,wings,openings,serviceOutline};
});
function toPixels([x,z]){return [x/unit+367,z/unit+285]}
function stripInPlan(points,width){
 const curve=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z)),false,'centripetal');
 const subdivisions=Math.max(points.length*8,Math.ceil(curve.getLength()/1.5));
 const left=[],right=[];
 for(let i=0;i<=subdivisions;i++){
  const t=i/subdivisions,p=curve.getPointAt(t),d=curve.getTangentAt(t);
  left.push([p.x-d.z*width/2,p.z+d.x*width/2]);
  right.push([p.x+d.z*width/2,p.z-d.x*width/2]);
 }
 return left.concat(right.reverse());
}
const footprints=blockLayout.flatMap(core=>[core.outline,core.serviceOutline,...core.wings.map(wing=>wingOutline(wing))]);
export const grounds=buildSiteSurfaces(footprints.map(ring=>ring.map(toPixels)),stripInPlan);
const within=(multi,x,z)=>multi.some(([outer,...holes])=>polygonContains(outer,x,z)&&!holes.some(h=>polygonContains(h,x,z)));
const bridgeWorld=pavilionBridge.map(pt);
const deckWorld=grounds.deck.map(p=>p.map(r=>r.map(pt)));
const walkWorld=grounds.walk.map(p=>p.map(r=>r.map(pt)));
const lawnWorld=[...grounds.lowLawn,...grounds.highLawn].map(p=>p.map(r=>r.map(pt)));
const walkEdges=walkWorld.flatMap(p=>p.flatMap(r=>r.slice(1).map((b,i)=>[r[i],b])));
const upperRegions=grounds.highFootprint.map(p=>p.map(r=>r.map(pt)));
const stairFootprint=stairFlight.map(pt);
const stairElevation=z=>terrain.upper*(5-Math.min(5,Math.floor(Math.max(0,z-78)/(142/5))))/5;
export const planTrace=[
 {name:'Muro',className:'boundary',points:sitePlan},
 {name:'Calçada pública',className:'pedestrian',points:streetSidewalk},
 {name:'Piscina funda',className:'deep',points:clipAtX(poolFootprint,shallowX,false)},
 {name:'Prainha',className:'water',points:clipAtX(poolFootprint,shallowX,true)},
 {name:'Lago do Bloco Jardim',className:'water',points:lawnPond},
 {name:'Passeio do jardim curvo',className:'pedestrian',points:gardenCurve,line:true},
 ...waterFeatures.map(points=>({name:'Lâmina d’água',className:'water',points})),
 ...courtPlans.map(court=>({name:court.name,className:'sport',points:court.outline})),
 {name:'Calçada curva até a entrada',className:'pedestrian',points:grounds.sportWalk},
 {name:'Travessia do pavilhão',className:'pedestrian',points:pavilionBridge},
 {name:'Calçada de contorno do Bloco Pátio',className:'pedestrian',points:patioOuterWalk,line:true},
 {name:'Área pavimentada lateral do Bloco Pátio',className:'pedestrian',points:patioSidePaving},
 ...blockLayout.flatMap(core=>[core.outline,core.serviceOutline,...core.wings.map(wing=>wingOutline(wing))].map(points=>({name:core.zone==='garden'?'Bloco Jardim':'Bloco Pátio',className:'building',points:points.map(toPixels)})))
];
const wingStops=blockLayout.flatMap(core=>{
 const basis=core.wings[0];
 const from=basis.roomStart;
 const apartment=toPixels(toWorld(basis,-.18,from+2.64));
 const towardWindow=toPixels(toWorld(basis,2.45,from+5.9));
 const roomEnd=(from+basis.length-.21)/2;
 const social=toPixels(toWorld(basis,1.14,roomEnd-.67));
 const bedroom=toPixels(toWorld(basis,-.37,roomEnd-1.0));
 const bath=toPixels(toWorld(basis,basis.width/2-.14-.96,from+1.99));
 const basin=toPixels(toWorld(basis,basis.width/2-.14-.40,from+.58));
 return [
  stop(core.zone+'-hall',core.zone,'Hall de entrada',[core.center[0]-6,core.center[1]+16],[core.center[0]-18,core.center[1]-9],core.zone==='garden'?'Hall mobiliado e núcleo de escadas. O edifício da esquerda tem acesso pelo jardim.':'Hall mobiliado com recepção, circulação para as duas alas e núcleo de escadas.'),
  stop(core.zone+'-stairs',core.zone,'Escada do hall',
   toPixels([core.x+(hallStair.west+hallStair.east)/2,core.z+hallStair.front+.42]),
   toPixels([core.x+(hallStair.west+hallStair.east)/2,core.z+hallStair.back]),
   'Caminhe pelo lance até o patamar. No andar intermediário, contorne a escada pelo hall para subir novamente.'),
  stop(core.zone+'-ground',core.zone,'Apartamento térreo',apartment,towardWindow,'Sala mobiliada, cozinha compacta, dormitório, armário e banheiro no apartamento de referência.'),
  stop(core.zone+'-upper',core.zone,'Apartamento · 1º andar',apartment,towardWindow,'Visita ao primeiro pavimento, com aberturas para ver a vegetação do condomínio.',1),
  stop(core.zone+'-top',core.zone,'Apartamento · 2º andar',apartment,towardWindow,'Vista mais alta dos pátios e dos jardins a partir da sala e do dormitório.',2),
  stop(core.zone+'-bedroom',core.zone,'Dormitório · 1º andar',bedroom,social,'Cama, criados, roupeiro e cortinas, com uma abertura voltada ao jardim.',1,-.14),
  stop(core.zone+'-bath',core.zone,'Banheiro · 1º andar',bath,basin,'Bancada com espelho, vaso recuado e área de banho separada por vidro.',1,-.43)
 ];
});
export const tourStops=[...exteriorStops,...wingStops];
for(const entry of tourStops){
 entry.position=pt(entry.point);
 entry.heading=heading(entry.point,entry.look);
}

function polygonContains(polygon,x,z){
 let hit=false;
 for(let i=0,j=polygon.length-1;i<polygon.length;j=i++){
  const [a,b]=polygon[i],[c,d]=polygon[j];
  if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)hit=!hit;
 }
 return hit;
}
function segmentDistance(x,z,[a,b]){
 const dx=b[0]-a[0],dz=b[1]-a[1];
 const t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));
 return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz);
}
const lawnPlots=lawnWorld.map(([outline,...holes])=>({
 outline,holes,edges:[outline,...holes].flatMap(r=>r.slice(1).map((b,i)=>[r[i],b]))
}));
export function fitsLawn(x,z,clearance){
 return lawnPlots.some(({outline,holes,edges})=>polygonContains(outline,x,z)&&
  !holes.some(h=>polygonContains(h,x,z))&&edges.every(edge=>segmentDistance(x,z,edge)>=clearance));
}
export function insideSite(x,z){return polygonContains(lot,x,z);}
function gradeAt(x,z){
 if(polygonContains(playingField,x,z))return terrain.field;
 if(polygonContains(sportsCourt,x,z))return terrain.court;
 if(polygonContains(entrySlope,x,z))return terrain.upper*Math.max(0,Math.min(1,(wz(282)-z)/(21*unit)));
 if(polygonContains(stairFootprint,x,z))return stairElevation(toPixels([x,z])[1]);
 if(within(upperRegions,x,z))return terrain.upper;
 return 0;
}
const baseOf=zone=>zone==='patio'?terrain.upper:0;


export function createScene(host){
 let renderer;
 try{renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});}
 catch{return null}
 host.append(renderer.domElement);
 const touchDisplay=matchMedia('(pointer: coarse)').matches;
 renderer.setPixelRatio(Math.min(devicePixelRatio,touchDisplay?1.42:1.72));
 renderer.shadowMap.enabled=true;
 renderer.shadowMap.type=T.PCFShadowMap;
 renderer.shadowMap.autoUpdate=false;
 renderer.shadowMap.needsUpdate=true;
 renderer.outputColorSpace=T.SRGBColorSpace;
 renderer.toneMapping=T.ACESFilmicToneMapping;
 renderer.toneMappingExposure=1.02;
 const scene=new T.Scene();
 const orbitBackdrop=new T.Color(0xc1d0c5);
 const skyCanvas=document.createElement('canvas');
 skyCanvas.width=512;
 skyCanvas.height=256;
 const skyContext=skyCanvas.getContext('2d');
 const skyGradient=skyContext.createLinearGradient(0,0,0,256);
 for(const [position,tone] of [[0,'#6d9ec1'],[.36,'#a3c3d5'],[.495,'#dbe2d0'],[.58,'#bdccbf'],[1,'#9caf9d']]){
  skyGradient.addColorStop(position,tone);
 }
 skyContext.fillStyle=skyGradient;
 skyContext.fillRect(0,0,512,256);
 const sky=new T.CanvasTexture(skyCanvas);
 sky.colorSpace=T.SRGBColorSpace;
 sky.mapping=T.EquirectangularReflectionMapping;
 scene.background=orbitBackdrop;
 const camera=new T.PerspectiveCamera(43,1,.09,480);
 const sun=new T.DirectionalLight(0xffe6cb,3.15);
 sun.position.set(-52,83,44);
 sun.castShadow=true;
 const shadowSize=Math.min(renderer.capabilities.maxTextureSize,touchDisplay?2048:3072);
 sun.shadow.mapSize.set(shadowSize,shadowSize);
 Object.assign(sun.shadow.camera,{left:-72,right:72,top:72,bottom:-72,near:1,far:195});
 sun.shadow.normalBias=.035;
 sun.shadow.bias=-.00035;
 sun.shadow.radius=3;
 scene.add(sun,new T.HemisphereLight(0xe8f3ff,0x647451,1.55));
 const lightFill=new T.DirectionalLight(0xdbedf6,.7);
 lightFill.position.set(33,20,-48);
 scene.add(lightFill);
 const pmrem=new T.PMREMGenerator(renderer);
 new HDRLoader().load('assets/pbr/venice_sunset-hdri.hdr',hdr=>{
  scene.environment=pmrem.fromEquirectangular(hdr).texture;
  scene.environmentIntensity=.72;
  hdr.dispose();
  pmrem.dispose();
 },undefined,()=>pmrem.dispose());

 const loader=new T.TextureLoader();
 function photo(path,repeat,color=true){
  const texture=loader.load(path);
  texture.wrapS=texture.wrapT=T.RepeatWrapping;
  texture.repeat.set(repeat,repeat);
  texture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
  if(color)texture.colorSpace=T.SRGBColorSpace;
  return texture;
 }
 const concrete=photo('assets/pbr/concrete_layers_02-Diffuse.jpg',1);
 const normal=photo('assets/pbr/concrete_layers_02-nor_gl.jpg',1,false);
 const mineralRough=photo('assets/pbr/concrete_layers_02-Rough.jpg',1,false);
 const woodMap=photo('assets/pbr/brown_planks_03-Diffuse.jpg',1);
 const woodNormal=photo('assets/pbr/brown_planks_03-nor_gl.jpg',1,false);
 const woodRough=photo('assets/pbr/brown_planks_03-Rough.jpg',1,false);
 const grassMap=photo('assets/pbr/grass_ground-Diffuse.jpg',21);
 const grassNormal=photo('assets/pbr/grass_ground-nor_gl.jpg',21,false);
 const asphaltCanvas=document.createElement('canvas');
 asphaltCanvas.width=asphaltCanvas.height=256;
 const roadContext=asphaltCanvas.getContext('2d');
 const asphaltPixels=roadContext.createImageData(256,256);
 for(let i=0,seed=48319;i<256*256;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const tone=92+((seed>>>24)%39);
  asphaltPixels.data.set([tone,tone+3,tone+4,255],i*4);
 }
 roadContext.putImageData(asphaltPixels,0,0);
 const asphalt=new T.CanvasTexture(asphaltCanvas);
 asphalt.colorSpace=T.SRGBColorSpace;
 asphalt.wrapS=asphalt.wrapT=T.RepeatWrapping;
 asphalt.repeat.set(4,4);
 function ceramicTexture(cols,rows,colors,grout,repetitions=1){
  const canvas=document.createElement('canvas');canvas.width=768;canvas.height=768;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle=grout;ctx.fillRect(0,0,768,768);
  const dx=768/cols,dy=768/rows;
  for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
   const sx=x*dx,sy=y*dy,seed=(x*149+y*289+x*y*67)>>>0;
   ctx.fillStyle=colors[(seed+(seed>>>2))%colors.length];
   ctx.fillRect(sx+1.05,sy+1.05,dx-2.1,dy-2.1);
   ctx.fillStyle='rgba(255,255,255,.13)';
   ctx.fillRect(sx+1.3,sy+1.3,dx-2.6,.72);
   for(let i=0;i<8;i++){
    const code=(seed+i*907)&1023;
    ctx.fillStyle=i%2?'rgba(243,240,226,.12)':'rgba(31,49,47,.08)';
    ctx.fillRect(sx+2+(code%31)/31*(dx-5),sy+2+(code%47)/47*(dy-5),1.4,.78);
   }
  }
  const tex=new T.CanvasTexture(canvas);
  tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(repetitions,repetitions);
  tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
  return tex;
 }
 const limestone=ceramicTexture(12,18,['#d3cab8','#cdc5b5','#d6cdbb','#cec8b9','#d1c8ba','#d6cfbf'],'#ada799');
 const shallowTiles=ceramicTexture(41,41,['#31afd4','#48b5cf','#56c7df','#208dbb','#61cbd9','#3babd1'],'#9ed9e6',2);
 const deepTiles=ceramicTexture(41,41,['#174f99','#0f4489','#164783','#23557f','#2c659c','#10396e'],'#4173a7',2);
 const textileCanvas=document.createElement('canvas');
 textileCanvas.width=textileCanvas.height=192;
 const textileCtx=textileCanvas.getContext('2d');
 textileCtx.fillStyle='#eee8dc';textileCtx.fillRect(0,0,192,192);
 for(let i=0;i<192;i+=3){
  textileCtx.fillStyle=i%4?'#cfc7b9':'#dacdbd';textileCtx.fillRect(i,0,1,192);
  textileCtx.fillStyle=i%5?'rgba(159,147,130,.36)':'rgba(255,252,246,.64)';textileCtx.fillRect(0,i,192,1);
 }
 const textile=new T.CanvasTexture(textileCanvas);
 textile.colorSpace=T.SRGBColorSpace;
 textile.wrapS=textile.wrapT=T.RepeatWrapping;
 textile.repeat.set(2,2);
 const mat=(color,extra={})=>new T.MeshStandardMaterial({color,roughness:.77,...extra});
 const m={
  lawn:mat(0x8aaa5c,{map:grassMap,normalMap:grassNormal,normalScale:new T.Vector2(.30,.30)}),road:mat(0x8d9292,{map:asphalt,roughness:.94,bumpMap:asphalt,bumpScale:.015}),
  soil:mat(0x433629), base:mat(0x7f8d76),walk:mat(0xf2ece0,{map:limestone,roughness:.84,roughnessMap:mineralRough,bumpMap:limestone,bumpScale:.023}),
  concrete:mat(0xe9e2ce,{map:concrete,normalMap:normal,roughnessMap:mineralRough,normalScale:new T.Vector2(.36,.36)}),
  ivory:mat(0xe6decb),ceiling:mat(0xcdc5b0),white:mat(0xf5f1e4,{roughness:.33}),
  warm:mat(0xc39c76,{map:woodMap,normalMap:woodNormal,roughnessMap:woodRough,normalScale:new T.Vector2(.20,.20)}),deck:mat(0xc7a17b,{map:woodMap,normalMap:woodNormal,roughnessMap:woodRough,normalScale:new T.Vector2(.38,.38)}),
  slats:mat(0xcfaa7e,{map:woodMap}),dark:mat(0x384544,{metalness:.35,roughness:.38}),
  glass:mat(0x91b8be,{metalness:.19,roughness:.21,transparent:true,opacity:.40,depthWrite:false}),
  frosted:mat(0xb7c7bf,{roughness:.62,transparent:true,opacity:.92,depthWrite:false}),
  light:mat(0xf5d69a,{emissive:0xffc985,emissiveIntensity:.46}),
  fabric:mat(0xd7c5a6,{map:textile}),linen:mat(0xf5eedb,{map:textile}),clay:mat(0xa96348),blue:mat(0x547580,{map:textile}),
  greenFabric:mat(0x788865,{map:textile}),rug:mat(0xb59c81,{map:textile}),rubber:mat(0x252e2d),pink:mat(0xaf735c),
  paint:mat(0xefefd0),poolLine:mat(0xe0e3d4),tree:mat(0x8b7c65,{normalMap:woodNormal,normalScale:new T.Vector2(.31,.31)}),yellow:mat(0xf1c768)
 };
 const site=new T.Group();
 const buildings=Array.from({length:3},()=>new T.Group());
 const roofs=new T.Group(),ceilings=new T.Group();
 scene.add(site,...buildings,ceilings,roofs);
 const blockers=[[],[],[]];
 const interiors=[[],[],[]];
 const stairs=[];
 const stairOpenings=[[],[],[]];
 const planted=[];
 function walkEdgeNear(x,z,limit){
  let edge=null,closest=limit;
  for(const candidate of walkEdges){
   const gap=segmentDistance(x,z,candidate);
   if(gap<closest){edge=candidate;closest=gap;}
  }
  return edge;
 }
 function locateOnLawn(px,pz,radius,maxMove,edgeSeat=false){
  const [x,z]=pt([px,pz]);
  for(let distance=0;distance<=maxMove;distance+=.24){
   const count=Math.max(1,Math.ceil(2*PI*distance/.24));
   for(let i=0;i<count;i++){
    const direction=i*2*PI/count;
    const u=x+cos(direction)*distance,v=z+sin(direction)*distance;
    if(!fitsLawn(u,v,radius+.09)||planted.some(p=>Math.hypot(u-p.x,v-p.z)<radius+p.radius))continue;
    if(!edgeSeat){planted.push({x:u,z:v,radius});return [u,v];}
    const edge=walkEdgeNear(u,v,radius+.80);
    if(!edge)continue;
    const [a,b]=edge;
    const tangent=Math.atan2(a[1]-b[1],b[0]-a[0]);
    const angle=(u-a[0])*sin(tangent)+(v-a[1])*cos(tangent)>0?tangent:tangent+PI;
    planted.push({x:u,z:v,radius});
    return [u,v,angle];
   }
  }
  return null;
 }
 const batches=new Map();
 const cube=new T.BoxGeometry(1,1,1);
 const cushion=new T.BoxGeometry(1,1,1,4,4,4);
 const cushionPositions=cushion.attributes.position,cushionNormals=cushion.attributes.normal;
 const cornerRadius=.115;
 const original=new T.Vector3(),inner=new T.Vector3(),roundedNormal=new T.Vector3();
 const roundCoordinate=value=>Math.abs(value)===.25?Math.sign(value)*.45:value;
 for(let i=0;i<cushionPositions.count;i++){
  original.fromBufferAttribute(cushionPositions,i);
  original.set(roundCoordinate(original.x),roundCoordinate(original.y),roundCoordinate(original.z));
  inner.copy(original).clampScalar(-.5+cornerRadius,.5-cornerRadius);
  roundedNormal.subVectors(original,inner).normalize();
  inner.addScaledVector(roundedNormal,cornerRadius);
  cushionPositions.setXYZ(i,inner.x,inner.y,inner.z);
  cushionNormals.setXYZ(i,roundedNormal.x,roundedNormal.y,roundedNormal.z);
 }
 const cylinder=new T.CylinderGeometry(1,1,1,20);
 const cone=new T.CylinderGeometry(.47,1,1,12);
 const sphere=new T.IcosahedronGeometry(1,1);
 const lowSphere=new T.IcosahedronGeometry(1,0);
 const bowlRing=new T.RingGeometry(.105,.155,32).rotateX(-PI/2);
 const matrix=new T.Matrix4(),rotation=new T.Quaternion(),pos=new T.Vector3(),scl=new T.Vector3();
 const vertical=new T.Vector3(0,1,0),localYaw=new T.Quaternion();
 const floorGrain=woodMap.clone();
 floorGrain.repeat.set(.24,1.1);
 const planks=[0xd4be9d,0xe0caaa,0xd7bd9c,0xe0c8a3].map(color=>mat(color,{map:floorGrain,roughness:.66}));
 const ceilingMat=mat(0xe4e1d6,{emissive:0xcabfae,emissiveIntensity:.13});
 const roofMembrane=mat(0xcfc9b6,{map:concrete,normalMap:normal,roughnessMap:mineralRough,normalScale:new T.Vector2(.16,.16)});
 const bathTile=mat(0xd7d5c9,{roughness:.54});
 function instance(group,geo,material,x,y,z,w,h,d,angle=0,color=null,axis=null){
  let bucket=batches.get(group);
  if(!bucket)batches.set(group,bucket=new Map());
  const key=geo.id+'-'+material.id;
  if(!bucket.has(key))bucket.set(key,{geo,material,items:[]});
  if(axis){
   rotation.setFromUnitVectors(vertical,axis);
   if(angle)rotation.multiply(localYaw.setFromAxisAngle(vertical,angle));
  }else rotation.setFromAxisAngle(vertical,angle);
  matrix.compose(pos.set(x,y,z),rotation,scl.set(w,h,d));
  bucket.get(key).items.push({matrix:matrix.clone(),color});
 }
 const box=(group,material,x,y,z,w,h,d,angle=0)=>instance(group,cube,material,x,y,z,w,h,d,angle);
 const cyl=(group,material,x,y,z,r,h)=>instance(group,cylinder,material,x,y,z,r,h,r);
 const ball=(group,material,x,y,z,w,h,d,angle=0,color=null)=>instance(group,sphere,material,x,y,z,w,h,d,angle,color);
 function drawOutline(path,points){
  points.forEach(([x,z],i)=>i?path.lineTo(x,-z):path.moveTo(x,-z));
  path.closePath();
  return path;
 }
 function outlineShape(points,holes){
  const shape=drawOutline(new T.Shape(),points);
  shape.holes=holes.map(hole=>drawOutline(new T.Path(),hole));
  return shape;
 }
 function surface(points,y,material,group=site,holes=[]){
  const shape=outlineShape(points,holes);
  const geo=new T.ShapeGeometry(shape);
  const xy=geo.attributes.position,uv=geo.attributes.uv;
  const size=material.map===grassMap?85:material===m.deck?2.8:material===m.walk?5.4:8;
  for(let i=0;i<uv.count;i++)uv.setXY(i,xy.getX(i)/size,xy.getY(i)/size);
  if(typeof y==='function'){
   for(let i=0;i<xy.count;i++)xy.setZ(i,y(xy.getX(i),-xy.getY(i)));
   geo.computeVertexNormals();
  }
  const mesh=new T.Mesh(geo,material);
  mesh.rotation.x=-PI/2;
  mesh.position.y=typeof y==='number'?y:0;
  mesh.receiveShadow=true;
  group.add(mesh);
  return mesh;
 }
 function solidProfile(points,base,height,material,group=site,holes=[]){
  const geometry=new T.ExtrudeGeometry(outlineShape(points,holes),{depth:height,bevelEnabled:false,steps:1});
  const pos=geometry.attributes.position,uv=geometry.attributes.uv;
  const normal=geometry.attributes.normal;
  for(let i=0;i<uv.count;i++){
   if(Math.abs(normal.getZ(i))>.9)uv.setXY(i,pos.getX(i)/6,pos.getY(i)/6);
   else uv.setXY(i,(Math.abs(normal.getX(i))>.5?pos.getY(i):pos.getX(i))/3,pos.getZ(i)/3);
  }
  const mesh=new T.Mesh(geometry,material);
  mesh.rotation.x=-PI/2;
  mesh.position.y=base;
  mesh.castShadow=true;mesh.receiveShadow=true;
  group.add(mesh);
  return mesh;
 }
 function curveThrough(points,closed=false){
  return new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z)),closed,'centripetal');
 }
 function ribbon(curve,width,resolution){
  const left=[],right=[];
  for(let i=0;i<=resolution;i++){
   const t=i/resolution,p=curve.getPointAt(t),dir=curve.getTangentAt(t);
   left.push([p.x-dir.z*width/2,p.z+dir.x*width/2]);
   right.push([p.x+dir.z*width/2,p.z-dir.x*width/2]);
  }
  return left.concat(right.reverse());
 }
 function barrier(level,x,z,w,d,angle=0){blockers[level].push({x,z,w,d,angle})}
 function fits(rect,x,z,margin=0){
  const xx=x-rect.x,zz=z-rect.z;
  return Math.abs(cos(rect.angle)*xx-sin(rect.angle)*zz)<rect.w/2+margin&&Math.abs(sin(rect.angle)*xx+cos(rect.angle)*zz)<rect.d/2+margin;
 }
 const random=(()=>{let state=113987;return ()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;}})();
 function segment(group,material,a,b,thickness,height,y){
  const [x,z]=a,[u,v]=b;
  box(group,material,(x+u)/2,y,(z+v)/2,thickness,height,Math.hypot(u-x,v-z),Math.atan2(u-x,v-z));
 }
 function branch(group,material,a,b,r){
  const center=a.clone().add(b).multiplyScalar(.5);
  const dir=b.clone().sub(a),length=dir.length();
  instance(group,cone,material,center.x,center.y,center.z,r,length,r,0,null,dir.normalize());
 }

 function lay(regions,height,material,group=site){
  for(const [outer,...holes] of regions){
   const rings=[outer,...holes].map(r=>r.slice(0,-1).map(pt));
   surface(rings[0],height,material,group,rings.slice(1));
  }
 }
 solidProfile(lot,-1.45,.16,m.base);
 surface(lot,-.45,m.base,site,[basinOutline,...ornamentalBasins,spaPixels.map(pt)]);
 for(let i=0;i<lot.length;i++)segment(site,m.base,lot[i],lot[(i+1)%lot.length],.13,1.45,-.72);
 lay(grounds.lowLawn,.013,m.lawn);
 for(const [ring] of grounds.highFootprint)solidProfile(ring.slice(0,-1).map(pt),.008,terrain.upper-.008,m.concrete);
 lay(grounds.highLawn,terrain.upper+.014,m.lawn);
 lay(grounds.lowWalk,.066,m.walk);
 lay(grounds.highWalk,terrain.upper+.066,m.walk);
 surface(entrySlope,(x,z)=>.066+terrain.upper*(wz(282)-z)/(21*unit),m.walk);
 for(const bed of [playingField,sportsCourt]){
  const depth=bed===playingField?terrain.field:terrain.court;
  for(let i=0;i<bed.length;i++)segment(site,m.concrete,bed[i],bed[(i+1)%bed.length],.15,-depth+.09,(depth+.06)/2);
 }
 const street=[[367,-17],[735,-17],[735,554],[707,554],[707,8],[367,8]];
 solidProfile(street.map(pt),-.125,.125,m.road);
 solidProfile(rect(0,221,24,554).map(pt),-.125,.125,m.road);
 solidProfile(streetSidewalk.map(pt),-.085,.151,m.walk);
 for(let i=0;i<15;i++)box(site,m.paint,wx(720),.009,wz(18+i*35),.088,.012,2.1);
 for(let step=0;step<5;step++){
  const first=78+step*142/5,last=78+(step+1)*142/5;
  const height=stairElevation((first+last)/2)+.066;
  solidProfile(rect(369,first,393,last).map(pt),.010,height-.010,m.walk);
  segment(site,m.ceiling,pt([369.2,last-.4]),pt([392.8,last-.4]),.065,.012,height+.004);
 }
 for(const side of [369,393]){
  barrier(0,wx(side),wz(149),.12,142*unit);
  for(let i=0;i<=5;i++){
   const z=78+i*142/5,y=terrain.upper*(1-i/5)+.066;
   cyl(site,m.dark,wx(side),y+.46,wz(z),.034,.92);
  }
  branch(site,m.dark,new T.Vector3(wx(side),terrain.upper+1,wz(78)),new T.Vector3(wx(side),1,wz(220)),.048);
 }
 for(let i=0;i<8;i++)box(site,m.ceiling,wx(62),.069,wz(251+i*4.1),4.1,.009,.095);
 const masonry=mat(0xb4ad93,{map:concrete,normalMap:normal,normalScale:new T.Vector2(.22,.22)});
 const perimeter=sitePlan.map((a,i)=>[a,sitePlan[(i+1)%sitePlan.length]]);
 perimeter.splice(4,1,[[686,55],[686,318]],[[686,348],[686,540]]);
 for(const [from,to] of perimeter){
  const a=pt(from),b=pt(to),length=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const angle=Math.atan2(b[0]-a[0],b[1]-a[1]);
  segment(site,masonry,a,b,.23,1.40,.67);
  segment(site,m.concrete,a,b,.30,.09,1.40);
  for(let n=0;n<=length;n+=4.5){
   box(site,masonry,a[0]+(b[0]-a[0])*n/length,.67,a[1]+(b[1]-a[1])*n/length,.33,1.39,.32,angle);
  }
 }

 const waterMat=new T.MeshPhysicalMaterial({color:0x5ba9bd,roughness:.125,envMapIntensity:1.08,clearcoat:.73,clearcoatRoughness:.14,ior:1.333,transparent:true,opacity:.30,depthWrite:false});
 const waves={value:0};
 function waterCoordinates(shader){
  shader.uniforms.timeVereda=waves;
  shader.vertexShader='varying vec2 waterPosition;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwaterPosition=(modelMatrix*vec4(position,1.0)).xz;');
  shader.fragmentShader='uniform float timeVereda; varying vec2 waterPosition;\n'+shader.fragmentShader;
 }
 waterMat.onBeforeCompile=shader=>{
  waterCoordinates(shader);
  shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    vec2 p=waterPosition;
    float t=timeVereda;
    vec2 swell=vec2(cos(dot(p,vec2(2.4,1.7))-t*1.6),cos(dot(p,vec2(-1.6,2.9))+t*1.3));
    vec2 ripples=vec2(cos(dot(p,vec2(7.3,-4.1))+t*2.7),cos(dot(p,vec2(3.5,8.2))-t*2.1));
    vec2 shimmer=vec2(cos(dot(p,vec2(12.3,6.6))-t*3.4),cos(dot(p,vec2(6.1,-11.2))+t*3.1));
    vec2 slope=swell*.054+ripples*.033+shimmer*.014;
    normal=normalize(normal+mat3(viewMatrix)*vec3(slope.x,0.0,slope.y));`);
 };
 const pondWater=waterMat.clone();
 pondWater.color.set(0x518c99);
 pondWater.opacity=.40;
 pondWater.roughness=.22;
 pondWater.onBeforeCompile=waterMat.onBeforeCompile;
 function waterSurface(points,height,material=waterMat){
  const water=surface(points,height,material);
  water.renderOrder=3;
 }
 const courtEdge=wx(427.4);
 lay(grounds.deck,.13,m.deck);
 function poolCoping(points){
  const count=points.length;
  const signedArea=points.reduce((area,[x,z],i)=>{
   const [nx,nz]=points[(i+1)%count];
   return area+x*nz-nx*z;
  },0);
  const side=Math.sign(signedArea);
  const edgeNormal=([ax,az],[bx,bz])=>new T.Vector2((bz-az)*side,(ax-bx)*side).normalize();
  const positions=[],uv=[],indices=[];
  for(let i=0;i<count;i++){
   const p=points[i],incoming=edgeNormal(points[(i-1+count)%count],p),outgoing=edgeNormal(p,points[(i+1)%count]);
   const bisector=incoming.clone().add(outgoing).normalize();
   const closeToCourt=p[0]>wx(416)&&p[1]>wz(354);
   const spread=(closeToCourt?.15:.24)/Math.max(.51,bisector.dot(outgoing));
   const outerX=closeToCourt&&p[1]>=wz(360)?Math.min(p[0]+spread*bisector.x,courtEdge-.22):p[0]+spread*bisector.x;
   const outerZ=p[1]+spread*bisector.y;
   positions.push(p[0],.164,p[1],outerX,.164,outerZ,outerX,.124,outerZ);
   uv.push(p[0]/2,p[1]/2,outerX/2,outerZ/2,outerX/2,outerZ/2+.02);
   const a=i*3,b=((i+1)%count)*3;
   if(side>0)indices.push(a,b,a+1,a+1,b,b+1,a+1,b+1,a+2,a+2,b+1,b+2);
   else indices.push(a,a+1,b,a+1,b+1,b,a+1,a+2,b+1,a+2,b+2,b+1);
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geometry.setIndex(indices);geometry.computeVertexNormals();
  const coping=new T.Mesh(geometry,m.poolLine);coping.receiveShadow=true;site.add(coping);
 }
 poolCoping(basinOutline);
 const poolTile=mat(0x88cfd4,{map:shallowTiles,roughness:.38});
 const depthTile=mat(0x6f9ac9,{map:deepTiles,roughness:.42});
 function caustics(shader){
  waterCoordinates(shader);
  shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec2 p=waterPosition*3.4;
    float t=timeVereda;
    float rayA=sin(p.x+sin(p.y*1.10+t*.95)*.91+t*.8);
    float rayB=sin(p.y+sin(p.x*.84-t*.72)*1.13-t*.71);
    float rayC=sin((p.x+p.y)*.86+sin(p.x*.69+p.y*.41+t*.83));
    float focus=pow(max(0.0,1.0-abs(rayA*.46+rayB*.32+rayC*.22)),9.0);
    diffuseColor.rgb*=.88+focus*.34;`);
 }
 poolTile.onBeforeCompile=caustics;
 depthTile.onBeforeCompile=caustics;
 const shelfHeight=-.27,deepHeight=-1.26;
 surface(basinShelf,shelfHeight,poolTile);
 surface(basinDeep,deepHeight,depthTile);
 for(let i=0;i<basinOutline.length;i++){
  const a=basinOutline[i],b=basinOutline[(i+1)%basinOutline.length];
  const shallow=(a[0]+b[0])/2<wx(shallowX),depth=shallow?shelfHeight:deepHeight;
  segment(site,shallow?poolTile:depthTile,a,b,.056,.16-depth,(depth+.16)/2);
 }
 const joins=basinDeep.filter(([x])=>Math.abs(x-wx(shallowX))<.0001);
 if(joins.length>1)segment(site,depthTile,joins[0],joins.at(-1),.053,shelfHeight-deepHeight,(shelfHeight+deepHeight)/2);
 waterSurface(basinOutline,.102);
 // A strip of contrasting paving separates the straight pool edge from the court retaining wall.
 surface([[423.55,362],[427.32,362],[427.32,475],[423.47,475]].map(pt),.132,m.walk);
 segment(site,m.dark,pt([426.56,364]),pt([426.56,472]),.055,.030,.158);
 const entryStart=pt([358.4,315]),entryEnd=pt([372.5,308.4]);
 for(let index=0;index<3;index++){
  const entryA=entryStart.map((value,axis)=>value+[.053,.135][axis]*index);
  const entryB=entryEnd.map((value,axis)=>value+[.053,.135][axis]*index);
  segment(site,poolTile,entryA,entryB,.19,.115,.046-index*.097);
 }
 const spa=pt([345,387]);
 const spaOutline=spaPixels.map(pt);
 surface(spaOutline,-.55,poolTile);
 for(let i=0;i<spaOutline.length;i++){
  const a=spaOutline[i],b=spaOutline[(i+1)%spaOutline.length];
  segment(site,poolTile,a,b,.085,.65,-.225);
  segment(site,m.poolLine,a,b,.17,.095,.119);
 }
 waterSurface(spaOutline,.107);
 const poolBlocked=basinOutline;
 const pondBed=mat(0x5695a6,{map:concrete,roughness:.70,normalMap:normal,normalScale:new T.Vector2(.31,.31)});


 for(const [index,points] of ornamentalBasins.entries()){
  surface(points,-.21,index===0?pondBed:poolTile);
  for(let i=0;i<points.length;i++)segment(site,m.concrete,points[i],points[(i+1)%points.length],.11,.33,-.05);
  waterSurface(points,.083,index===0?pondWater:waterMat);
 }
 const [planterX,planterZ]=pt(pondPlanter);
 cyl(site,m.concrete,planterX,-.023,planterZ,.30,.301);
 cyl(site,m.soil,planterX,.134,planterZ,.263,.03);
 function lounge(px,pz,degrees,submerged=false){
  const [x,z]=pt([px,pz]),angle=radians(degrees),height=submerged?shelfHeight:0;
  const scale=submerged?.86:1;
  box(site,submerged?m.poolLine:m.warm,x,height+.157,z,.72*scale,.115,1.88*scale,angle);
  box(site,m.linen,x,height+.237,z,.63*scale,.055,1.75*scale,angle);
  box(site,m.fabric,x+sin(angle)*.61*scale,height+.35,z+cos(angle)*.61*scale,.64*scale,.20,.42*scale,angle);
  for(const a of [-1,1])for(const b of [-1,1]){
   const [xx,zz]=toWorld({x,z,angle},a*.27*scale,b*.70*scale);
   box(site,m.dark,xx,height+.092,zz,.058,.13,.075,angle);
  }
  if(!submerged&&px%2===1){
   const [tx,tz]=toWorld({x,z,angle},.67,-.57);
   cyl(site,m.warm,tx,.39,tz,.26,.075);
   cyl(site,m.dark,tx,.26,tz,.036,.22);
   const [sx,sz]=toWorld({x,z,angle},-.05,-.48);
   box(site,m.blue,sx,.275,sz,.34,.045,.49,angle);
  }
 }
 for(const [x,z] of shallowLoungers)lounge(x,z,90,true);
 for(const [x,z,a] of [[345,316,44],[349,310,38],[349,367,85],[350,376,87],[332,431,98],[331,438,91],[331,445,85],[334,453,79],[456,313,18],[466,310,20],[474,309,24]])lounge(x,z,a);
 function umbrella(px,pz,color=m.linen){
  const [x,z]=pt([px,pz]);
  cyl(site,m.dark,x,1.17,z,.039,2.1);
  instance(site,cone,color,x,2.25,z,1.38,.48,1.38);
  cyl(site,m.warm,x,.60,z,.46,.10);
  cyl(site,m.dark,x,.35,z,.045,.58);
 }
 [[303,418],[312,449],[436,312],[498,329],[197,295],[223,282],[230,316],[167,319]].forEach(([x,z],i)=>umbrella(x,z,i===4?m.fabric:m.linen));
 function pergola(center,w,d,axis=0,height=3.06){
  const [x,z]=pt(center),bases={x,z,angle:axis};
  const base=gradeAt(x,z);
  for(const xx of [-w/2+.24,w/2-.24])for(const zz of [-d/2+.25,d/2-.25]){
   const [a,b]=toWorld(bases,xx,zz);
   box(site,m.warm,a,base+height/2+.02,b,.18,height,.18,axis);
   barrier(0,a,b,.18,.18,axis);
  }
  for(const xx of [-w/2+.24,w/2-.24]){
   const [a,b]=toWorld(bases,xx,0);
   box(site,m.warm,a,base+height,b,.16,.21,d,axis);
  }
  for(let zz=-d/2+.1;zz<d/2;zz+=w<2?.34:.68){
   const [a,b]=toWorld(bases,0,zz);
   box(site,m.slats,a,base+height+.13,b,w,.14,.13,axis);
  }
  box(site,m.walk,x,base+.07,z,w,.12,d,axis);
  if(w>2){
   box(site,m.warm,x,base+.50,z,w*.52,.24,1.08,axis);
   box(site,m.fabric,x,base+.67,z,w*.46,.16,.81,axis);
  }
 }
 pergola([530,83],8.6,6.2);
 pergola([612,403],5.6,3.0,radians(-2));
 for(const {point,width,depth,angle} of gardenPergolas)pergola(point,width,depth,radians(angle),2.36);


 function supportRoom(px,pz,w,d,open=false){
  const [x,z]=pt([px,pz]);
  box(site,m.walk,x,.093,z,w+.18,.15,d+.22);
  box(site,m.concrete,x,1.19,z-d/2,w,2.3,.16);
  for(const side of [-1,1]){
   box(site,m.concrete,x+side*w/2,1.22,z,open?.19:.16,2.34,open?.19:d);
   box(site,m.warm,x+side*(w/2-.42),.39,z,.63,.56,1.1);
   if(!open)barrier(0,x+side*w/2,z,.16,d);
  }
  barrier(0,x,z-d/2,w,.16);
  box(site,open?m.warm:m.ivory,x,2.47,z,w+.31,.205,d+.35);
  box(site,m.light,x,2.36,z,.26,.093,.32);
  return [x,z];
 }
 supportRoom(401,38,5.07,2.57);
 supportRoom(462,40,4.50,3.14,true);
 supportRoom(547,402,5.0,4.36,true);
 const [commonX,commonZ]=pt([273,456]);
 box(site,m.walk,commonX,.075,commonZ,4.35,.126,5.61);
 for(const z of [-2.38,2.38])box(site,m.concrete,commonX,1.04,commonZ+z,3.98,1.91,.134);
 box(site,m.walk,commonX-1.92,1.04,commonZ,.135,1.92,4.8);
 for(const z of [-1.4,.1,1.55]){
  box(site,m.warm,commonX-.87,.87,commonZ+z,1.88,.14,.71);
  box(site,m.white,commonX-.87,.93,commonZ+z,1.87,.06,.70);
  cyl(site,m.white,commonX-.84,.979,commonZ+z,.23,.062);
 }
 function waterPavilion(){
  const [x,z]=pt([554,303]);
  const w=10.1,d=6.83;
  const innerW=5.80,innerD=2.46;
  solidProfile(pavilionFloor.map(pt),.066,.055,m.walk);
  for(const side of [-1,1]){
   box(site,m.slats,x,2.93,z+side*(d+innerD)/4,w,.23,(d-innerD)/2);
   box(site,m.slats,x+side*(w+innerW)/4,2.93,z,(w-innerW)/2,.23,innerD);
   box(site,m.concrete,x,3.09,z+side*d/2,w+.16,.15,.18);
   box(site,m.concrete,x+side*w/2,3.09,z,.18,.15,d+.16);
   box(site,m.warm,x+side*(w/2-.80),.46,z,.47,.14,3.02);
   for(const corner of [-1,1])box(site,m.warm,x+side*(w/2-.15),1.50,z+corner*(d/2-.15),.21,2.78,.22);
   for(let n=1;n<4;n++)box(site,m.warm,x+side*(w/2-.15),2.83,z-d/2+n*d/4,.37,.36,.16);
  }
  box(site,m.concrete,x,.38,z,innerW-.25,.45,innerD-.18);
  box(site,m.soil,x,.641,z,innerW-.54,.08,innerD-.46);
 }
 waterPavilion();
 solidProfile(bridgeWorld,.11,.075,m.warm);
 function clubhouse(px,pz,r){
  const [x,z]=pt([px,pz]);
  cyl(site,m.walk,x,.08,z,r+.57,.15);
  cyl(site,m.warm,x,2.9,z,r,.25);
  instance(site,cone,m.slats,x,3.15,z,r+.11,.56,r+.11);
  for(let i=0;i<10;i++){
   const angle=i*PI/5;
   cyl(site,m.warm,x+cos(angle)*(r-.17),1.47,z+sin(angle)*(r-.17),.115,2.85);
  }
  cyl(site,m.warm,x,.76,z,.83,.10);
  for(let i=0;i<6;i++){const a=i*PI/3;box(site,m.fabric,x+cos(a)*1.36,.28,z+sin(a)*1.36,.51,.34,.62,-a);}
 }
 clubhouse(163,279,3.36);
 for(const [x,z,h] of [[72,508,.94],[88,512,.89]]){
  const [X,Z]=pt([x,z]);
  box(site,m.clay,X,h/2,Z,.148,h,.15);
 }
 const portal=pt([635,332]);
 const gate={x:portal[0],z:portal[1],angle:0};
 for(const dx of [-1.89,1.89])for(const dz of [-2.98,2.98]){
  box(site,m.ivory,gate.x+dx,1.32,gate.z+dz,.20,2.52,.20);
  barrier(0,gate.x+dx,gate.z+dz,.20,.20);
 }
 box(site,m.ivory,gate.x,2.64,gate.z,4.05,.19,6.35);
 box(site,m.glass,gate.x,1.26,gate.z-2.99,3.75,2.4,.035);
 box(site,m.lawn,gate.x,2.76,gate.z,3.56,.08,5.74);
 box(site,m.warm,gate.x+1.21,.60,gate.z-1.75,.58,1.15,1.49);
 barrier(0,gate.x,gate.z-2.99,3.75,.08);


 function ring(group,material,x,z,r,y,width=.043,start=0,end=2*PI){
  const geometry=new T.RingGeometry(r-width/2,r+width/2,70,1,start,end-start);
  const mesh=new T.Mesh(geometry,material);mesh.rotation.x=-PI/2;mesh.position.set(x,y,z);group.add(mesh);
 }
 function buildGoal(group,{x,z,angle,side},span,height){
  const basis={x,z,angle},base=.15,depth=.73;
  const point=(offset,back)=>toWorld(basis,offset,back*side);
  const strut=(a,b,thickness,y)=>segment(group,m.paint,a,b,thickness,thickness,y);
  for(const edge of [-span/2,span/2]){
   const [frontX,frontZ]=point(edge,0),[backX,backZ]=point(edge,depth);
   box(group,m.paint,frontX,base+height/2,frontZ,.065,height,.065,angle);
   box(group,m.paint,backX,base+height/2,backZ,.043,height,.043,angle);
   strut([frontX,frontZ],[backX,backZ],.038,base+height);
   strut([frontX,frontZ],[backX,backZ],.038,base+.022);
  }
  box(group,m.paint,x,base+height,z,span+.065,.065,.067,angle);
  const [backX,backZ]=point(0,depth);
  box(group,m.paint,backX,base+height,backZ,span,.036,.038,angle);
  for(let i=1;i<19;i++){
   const lateral=-span/2+span*i/19;
   const at=point(lateral,depth);
   box(group,m.paint,at[0],base+height/2,at[1],.010,height,.010,angle);
   strut(point(lateral,0),at,.007,base+height-.014);
  }
  for(let i=1;i<11;i++){
   box(group,m.paint,backX,base+height*i/11,backZ,span,.008,.008,angle);
   for(const edge of [-span/2,span/2])strut(point(edge,0),point(edge,depth),.007,base+height*i/11);
  }
  for(let j=1;j<6;j++){
   const [netX,netZ]=point(0,depth*j/6);
   box(group,m.paint,netX,base+height-.014,netZ,span,.008,.008,angle);
   for(const edge of [-span/2,span/2]){
    const [xx,zz]=point(edge,depth*j/6);
    box(group,m.paint,xx,base+height/2,zz,.008,height,.008,angle);
   }
  }
 }
 function court({outline,x,z,paved,endX,endZ,goals,color,border}){
  const group=new T.Group();
  group.position.y=paved?terrain.court:terrain.field;
  site.add(group);
  const shaped=outline.map(pt);
  const w=shaped[1][0]-shaped[0][0],d=shaped[2][1]-shaped[1][1];
  const centerX=(shaped[0][0]+shaped[1][0])/2,centerZ=(shaped[1][1]+shaped[2][1])/2;
  surface(shaped,.096,mat(border),group);
  surface(shaped,.146,mat(color,paved?{normalMap:normal,roughnessMap:mineralRough,normalScale:new T.Vector2(.12,.12)}:{map:grassMap,normalMap:grassNormal}),group);
  const y=.155,line=.045;
  for(const s of [-1,1]){
   box(group,m.paint,x+s*endX,y,z,line,.016,endZ*2);
   box(group,m.paint,x,y,z+s*endZ,endX*2,.016,line);
   if(paved){
    const length=2.85;
    box(group,m.pink,x,.147,z+s*(endZ-length/2),w*.35,.009,length);
    ring(group,m.paint,x,z+s*(endZ-length),w*.235,y+.013,line,s===1?0:PI,s===1?PI:2*PI);
   }else{
    const depth=1.77,halfArea=endZ*.56;
    box(group,m.paint,x+s*(endX-depth),y,z,line,.018,halfArea*2);
    for(const zs of [-1,1])box(group,m.paint,x+s*(endX-depth/2),y,z+zs*halfArea,depth,.018,line);
    cyl(group,m.paint,x+s*(endX-depth-1.0),y+.012,z,.054,.011);
   }
  }
  if(paved)box(group,m.paint,x,y,z,endX*2,.016,line);
  else{
   box(group,m.paint,x,y,z,line,.016,endZ*2);
   const stripes=[mat(0x879e65,{map:grassMap,normalMap:grassNormal}),mat(0x9db579,{map:grassMap,normalMap:grassNormal})];
   for(let i=0;i<7;i++)box(group,stripes[i%2],x+(i-3)*endX*2/7,.146,z,endX*2/7-.013,.009,endZ*2-.06);
  }
  ring(group,m.paint,x,z,(paved?w:d)*.135,y+.017,line);
  cyl(group,m.paint,x,y+.016,z,.054,.012);
  for(const goal of goals)buildGoal(group,goal,paved?2.45:2.36,paved?1.52:1.48);
  const ends=[[-w/2-.18,-d/2-.17],[-w/2-.18,d/2+.17],[w/2+.18,-d/2-.17],[w/2+.18,d/2+.17]];
  for(const [dx,dz] of ends){
   box(group,m.dark,centerX+dx,2.25,centerZ+dz,.10,4.45,.10);
   box(group,m.light,centerX+dx,4.48,centerZ+dz,.39,.12,.19);
  }
  if(paved){
   const tennis=mat(0xd3dfa9);
   const halfD=endZ*.75,halfS=endX*.75;
   for(const s of [-1,1]){
    box(group,tennis,x+s*halfS,y-.002,z,.029,.018,halfD*2);
    box(group,tennis,x+s*halfS*.74,y-.002,z,.028,.018,halfD*2);
    box(group,tennis,x,y-.002,z+s*halfD,halfS*2,.018,.028);
    box(group,tennis,x,y-.002,z+s*halfD*.58,halfS*1.48,.018,.028);
    const lineZ=z+s*endZ,boardZ=lineZ-s*.09,hoopZ=boardZ-s*.34;
    box(group,m.dark,x,1.76,lineZ+s*.60,.072,3.23,.074);
    box(group,m.dark,x,2.93,lineZ+s*.27,.054,.063,.64);
    box(group,m.white,x,2.76,boardZ,1.13,.67,.066);
    box(group,m.clay,x,2.65,boardZ-s*.05,.60,.31,.027);
    ring(group,m.clay,x,hoopZ,.23,2.57,.031);
    for(let q=0;q<10;q++){
     const theta=q*PI/5;
     box(group,m.white,x+cos(theta)*.161,2.43,hoopZ+sin(theta)*.161,.008,.26,.008);
    }
   }
   box(group,tennis,x,y-.002,z,.027,.018,halfD*1.16);
   const net=mat(0x4a6056,{transparent:true,opacity:.16,depthWrite:false});
   const inset=.038;
   const corners=rect(shaped[0][0]+inset,shaped[0][1]+inset,shaped[2][0]-inset,shaped[2][1]-inset);
   for(const [i,a] of corners.entries()){
    const b=corners[(i+1)%corners.length];
    const dx=b[0]-a[0],dz=b[1]-a[1],span=Math.hypot(dx,dz);
    const angle=Math.atan2(dx,dz);
    box(group,net,(a[0]+b[0])/2,1.55,(a[1]+b[1])/2,.018,2.8,span,angle);
    barrier(0,(a[0]+b[0])/2,(a[1]+b[1])/2,.06,span,angle);
    segment(group,m.dark,a,b,.045,.045,3.10);
    for(let row=1;row<18;row++)segment(group,m.dark,a,b,.013,.012,.18+row*.155);
    const posts=Math.ceil(span/2.4);
    for(let j=0;j<posts;j++){
     const t=j/posts;
     box(group,m.dark,a[0]+dx*t,1.6,a[1]+dz*t,.045,3.10,.045,angle);
    }
    const wires=Math.ceil(span/.25);
    for(let j=1;j<wires;j++){
     const t=j/wires;
     box(group,m.dark,a[0]+dx*t,1.55,a[1]+dz*t,.013,2.8,.013,angle);
    }
   }
  }
 }
 court(courtLayout(0));court(courtLayout(1));
 const ct=pt([524,155]);
 cyl(site,m.walk,ct[0],terrain.upper+.055,ct[1],2.68,.065);
 cyl(site,m.lawn,ct[0],terrain.upper+.083,ct[1],1.86,.15);
 ring(site,m.concrete,ct[0],ct[1],2.10,terrain.upper+.113,.22);
 ring(site,m.concrete,ct[0],ct[1],2.39,terrain.upper+.113,.10);

 function bench(px,pz){
  const location=locateOnLawn(px,pz,.99,6,true);
  if(!location)return;
  const [x,z,angle]=location;
  const base=gradeAt(x,z);
  box(site,m.walk,x,base+.028,z,1.86,.056,.66,angle);
  box(site,m.warm,x,base+.46,z,1.72,.14,.53,angle);
  for(const offset of [-.62,.62]){
   const px=x+cos(angle)*offset,pz=z-sin(angle)*offset;
   box(site,m.dark,px,base+.24,pz,.10,.42,.51,angle);
  }
  box(site,m.warm,x+sin(angle)*.22,base+.80,z+cos(angle)*.22,1.72,.18,.075,angle);
  barrier(0,x,z,1.72,.59,angle);
 }
 for(const point of [[121,319],[194,330],[254,475],[565,153],[564,274],[610,437],[656,390],[345,474]])bench(...point);
 const curvedBench=curveThrough(patioSideBench.map(pt));
 const benchBase=terrain.upper+.065;
 solidProfile(ribbon(curvedBench,.56,28),benchBase+.43,.135,m.warm);
 for(const t of [.07,.27,.5,.73,.93]){
  const p=curvedBench.getPointAt(t),dir=curvedBench.getTangentAt(t);
  box(site,m.concrete,p.x,benchBase+.215,p.z,.43,.43,.22,Math.atan2(dir.x,dir.z));
 }
 for(let i=0;i<12;i++){
  const a=curvedBench.getPointAt(i/12),b=curvedBench.getPointAt((i+1)/12);
  barrier(0,(a.x+b.x)/2,(a.z+b.z)/2,.56,a.distanceTo(b),Math.atan2(b.x-a.x,b.z-a.z));
 }
 function car(px,pz,c){
  const [x,z]=pt([px,pz]),coat=mat(c,{metalness:.45,roughness:.25});
  box(site,coat,x,.46,z,1.72,.58,3.52);
  box(site,m.dark,x,.84,z,1.45,.43,1.84);
  box(site,coat,x,1.07,z,1.44,.08,1.70);
  for(const s of [-1,1])for(const t of [-1,1]){
   ball(site,m.rubber,x+s*.81,.27,z+t*1.02,.16,.27,.29);
   box(site,t===1?m.light:m.clay,x+s*.56,.52,z+t*1.75,.38,.11,.04);
  }
 }
 car(716,315,0xd0d5d2);car(716,407,0x39565e);car(726,492,0x846559);
 function lamp(px,pz){
  const point=locateOnLawn(px,pz,.27,4);
  if(!point)return;
  const [x,z]=point,base=gradeAt(x,z);
  cyl(site,m.dark,x,base+1.62,z,.044,3.15);
  box(site,m.dark,x,base+.10,z,.24,.18,.24);
  box(site,m.light,x,base+3.19,z,.30,.13,.26);
  barrier(0,x,z,.24,.24);
 }
 [[299,355],[323,478],[293,500],[130,508],[66,378],[226,284],[600,294],[660,364],[561,444],[641,433],[483,127],[561,127],[611,254],[422,238]].forEach(a=>lamp(...a));

 function liftBox(group,basis,material,x,y,z,w,h,d,solid=false,level=0,geometry=cube){
  const [X,Z]=toWorld(basis,x,z);
  instance(group,geometry,material,X,y+basis.y,Z,w,h,d,basis.angle);
  if(solid)barrier(level,X,Z,w,d,basis.angle);
 }
 function furnishApartment(group,basis,from,to,edge,level,accent){
  const f=(material,x,y,z,w,h,d,solid=false)=>liftBox(group,basis,material,x,y,z,w,h,d,solid,level);
  const soft=(material,x,y,z,w,h,d,solid=false)=>liftBox(group,basis,material,x,y,z,w,h,d,solid,level,cushion);
  const at=(x,z)=>toWorld(basis,x,z);
  const bedZ=to-1.07;
  const counterZ=from+.56;
  const center=(from+to)/2;
  const bathWidth=1.25;
  const bathCenter=from+1.55;
  const bathEdge=edge-1.30;
  for(let x=-.80,i=0;x<edge-.15;x+=.23,i++){
   const entry=x>=bathEdge?from+2.84:from+.02;
   f(planks[i%planks.length],x,.210,(entry+to)/2,.223,.017,to-entry-.02);
  }
  const roomDivider=to-2.42;
  f(m.ivory,(edge+.12)/2,1.43,roomDivider,edge-.12,2.58,.122,true);
  f(m.warm,-.46,2.55,to-2.24,.83,.33,.13);
  // Bathroom door opens onto the side aisle and the shower stays behind a glass panel.
  f(m.ivory,edge-.64,1.41,from+2.78,1.31,2.59,.13,true);
  f(m.ivory,edge-1.30,1.41,from+.74,.13,2.59,1.48,true);
  f(m.ivory,edge-1.30,1.41,from+2.47,.13,2.59,.62,true);
  f(bathTile,edge-.64,.206,from+1.40,1.25,.036,2.72);
  for(let line=1;line<6;line++)f(m.ceiling,edge-.64,.226,from+line*.43,1.25,.006,.015);
  f(m.ceiling,edge-.63,.226,from+1.40,.015,.006,2.73);
  f(m.white,edge-.28,.39,bathCenter-.27,.38,.62,.21,true);
  const [toiletX,toiletZ]=at(edge-.34,bathCenter+.02);
  ball(group,m.white,toiletX,basis.y+.355,toiletZ,.22,.23,.31);
  instance(group,bowlRing,m.white,toiletX,basis.y+.562,toiletZ+.051,1,1,1.31,basis.angle);
  f(m.blue,edge-.34,.548,bathCenter+.058,.182,.015,.215);
  f(m.warm,edge-.38,.49,from+.53,.69,.63,.47,true);
  f(m.white,edge-.38,.81,from+.55,.67,.070,.48);
  for(const a of [-1,1]){
   f(m.white,edge-.38+a*.295,.853,from+.55,.081,.041,.48);
   f(m.white,edge-.38,.853,from+.55+a*.198,.59,.041,.083);
  }
  f(m.dark,edge-.38,.849,from+.56,.038,.011,.045);
  f(m.dark,edge-.36,1.42,from+.27,.50,.76,.035);
  f(m.glass,edge-.36,1.42,from+.30,.455,.72,.021);
  f(m.dark,edge-.24,.95,from+.37,.045,.18,.045);
  f(m.glass,edge-.60,1.37,from+2.32,1.08,1.95,.031);
  f(m.white,edge-.63,.257,from+2.39,bathWidth,.075,.68);
  f(m.dark,edge-.09,1.57,from+2.53,.04,1.13,.04);
  f(m.dark,edge-.31,2.08,from+2.53,.46,.04,.043);
  const [showerX,showerZ]=at(edge-.50,from+2.53);
  cyl(group,m.dark,showerX,basis.y+2.05,showerZ,.137,.041);
  f(m.dark,edge-.63,.301,from+2.53,.17,.014,.13);
  const kitchen=.16;
  f(m.warm,kitchen,.58,counterZ,1.57,.88,.61,true);
  f(m.warm,kitchen,1.91,counterZ-.15,1.57,.59,.32);
  for(const offset of [-.57,-.07,.43]){
   f(m.dark,kitchen+offset,.79,counterZ+.325,.17,.029,.036);
   f(m.dark,kitchen+offset,1.72,counterZ+.02,.16,.024,.031);
  }
  f(m.white,kitchen,1.063,counterZ,1.6,.067,.64);
  f(m.dark,kitchen-.36,1.102,counterZ,.46,.031,.37);
  for(const xx of [-.48,-.23])for(const zz of [-.088,.091]){
   const [X,Z]=at(kitchen+xx,counterZ+zz);
   cyl(group,m.ceiling,X,basis.y+1.124,Z,.067,.008);
   cyl(group,m.dark,X,basis.y+1.132,Z,.047,.008);
  }
  f(m.dark,kitchen+.39,1.101,counterZ,.36,.038,.34);
  f(m.dark,kitchen+.39,1.196,counterZ-.126,.027,.19,.033);
  f(m.dark,kitchen+.39,1.287,counterZ-.076,.027,.033,.129);
  f(m.white,kitchen+1.08,1.19,counterZ,.53,2.03,.67,true);
  f(m.dark,kitchen+1.31,1.67,counterZ+.35,.026,.18,.038);
  f(m.dark,kitchen+1.31,.83,counterZ+.35,.026,.18,.038);
  f(m.dark,kitchen+1.08,1.21,counterZ+.343,.527,.021,.017);
  f(m.rug,.54,.225,center-.23,2.08,.012,1.73);
  soft(accent,edge-.47,.39,center+.02,.73,.40,1.62,true);
  soft(accent,edge-.19,.67,center+.02,.26,.49,1.62);
  for(const side of [-1,1]){
   soft(accent,edge-.46,.61,center+.78*side,.74,.27,.16);
   soft(accent,edge-.54,.61,center+.35*side,.51,.17,.67);
   soft(side===-1?m.linen:m.fabric,edge-.32,.79,center+.49*side,.22,.26,.34);
  }
  f(m.warm,.62,.43,center,1.05,.10,.59,true);
  for(const side of [-1,1])for(const edge of [-1,1])f(m.dark,.62+side*.39,.30,center+edge*.20,.055,.24,.055);
  f(m.white,.59,.50,center+.13,.29,.028,.23);
  f(m.clay,.81,.54,center-.13,.18,.12,.17);
  f(m.dark,-.80,.90,center-.15,.095,.52,.98);
  f(m.warm,-.71,.43,center-.15,.34,.15,1.27);
  for(const [z,h,material] of [[-.51,.09,m.linen],[-.41,.12,m.greenFabric],[-.32,.10,m.clay]])f(material,-.71,.51+h/2,center+z,.24,h,.066);
  f(m.warm,.86,.34,bedZ,1.45,.40,1.93,true);
  soft(m.linen,.86,.64,bedZ,1.43,.29,1.91);
  soft(m.fabric,.86,.80,bedZ-.28,1.44,.085,1.32);
  soft(accent,.86,.844,bedZ-.78,1.43,.053,.41);
  for(const shift of [-.31,.31])soft(m.linen,.86+shift,.86,bedZ+.62,.49,.16,.37);
  soft(m.warm,.86,.71,bedZ+.96,1.56,1.10,.095);
  for(let fold=0;fold<6;fold++)f(m.linen,edge-.075+(fold%2)*.039,1.57,bedZ-.27+fold*.069,.07,2.01,.081);
  f(m.rug,.57,.225,bedZ-.74,2.51,.015,1.76);
  f(m.warm,.35,1.71,bedZ+1.015,.55,.51,.048);
  f(m.linen,.35,1.71,bedZ+.98,.48,.43,.027);
  f(m.greenFabric,.39,1.67,bedZ+.955,.25,.20,.027);
  f(m.warm,1.04,1.71,bedZ+1.015,.52,.51,.048);
  f(m.linen,1.04,1.71,bedZ+.98,.45,.43,.027);
  f(m.clay,1.08,1.73,bedZ+.955,.19,.24,.027);
  f(m.warm,edge-.32,1.18,bedZ+.35,.58,2.08,1.12,true);
  for(const delta of [-.30,.27])f(m.dark,edge-.65,1.20,bedZ+.35+delta,.045,.18,.036);
  f(m.warm,-.41,.48,bedZ+.67,.42,.48,.48,true);
  f(m.light,-.41,.85,bedZ+.67,.27,.28,.27);
  f(m.ivory,.66,2.657,center,.30,.065,.30);
  f(m.light,.66,2.619,center,.22,.025,.22);
  for(const [x,z] of [[edge-.34,center-1.07],[-.57,bedZ-.74]]){
   f(m.clay,x,.32,z,.24,.24,.23);
   const [X,Z]=at(x,z);
   pottedLeaves(group,X,basis.y+.48,Z,.34);
  }
 }
 function buildWing(wing){
  const {length,width:w,roomStart}=wing,left=-w/2,right=w/2;
  const ground=baseOf(wing.zone),top=ground+3*floorHeight;
  const outline=wingOutline(wing);
  const tail=(offset)=>wing.length-offset;
  for(let level=0;level<3;level++){
   const basis={...wing,y:ground+level*floorHeight};
   const group=buildings[level];
   const f=(material,x,y,z,w,h,d,solid=false)=>liftBox(group,basis,material,x,y,z,w,h,d,solid,level);
   const siding=(x,y,z,width,height,material)=>{
    const points=[[-width/2,0],[width/2,0],[width/2,1],[-width/2,1]].map(([side,end])=>{
     const edge=x+side;
     return toWorld(basis,edge,end?z:seamZ(wing,edge));
    });
    solidProfile(points,basis.y+y,height,material,group);
   };
   interiors[level].push(outline);
   solidProfile(outline,basis.y-.09,.27,m.concrete,group);
   surface(outline,basis.y+.184,m.ceiling,group);
   solidProfile(outline,basis.y+2.700,.20,ceilingMat,ceilings);
   // Both facade edges terminate at the same world-space hall seam.
   siding(left+.087,.18,length,.174,.86,m.ivory);
   siding(left+.087,2.34,length,.174,.36,m.concrete);
   siding(right-.086,.18,length,.172,.72,m.concrete);
   siding(right-.086,2.36,length,.172,.34,m.concrete);
   for(const edge of [left+.087,right-.086]){
    const start=seamZ(wing,edge);
    f(m.ivory,edge,.63,(start+length)/2,.17,.02,length-start,true);
    siding(edge,.90,roomStart,.17,1.47,m.ivory);
   }
   if(!wing.joined){
    const doorLeft=left+.34,doorRight=-1.10;
    for(const [a,b] of [[left,doorLeft],[doorRight,right]])f(m.concrete,(a+b)/2,1.44,.083,b-a,2.52,.166,true);
    f(m.warm,(doorLeft+doorRight)/2,2.48,.087,doorRight-doorLeft,.42,.17);
    if(level>0)f(m.glass,(doorLeft+doorRight)/2,1.21,.08,doorRight-doorLeft,.15+1.92,.065,true);
    if(level===0){
     f(m.walk,(doorLeft+doorRight)/2,.086,-.67,doorRight-doorLeft+.38,.17,1.38);
     f(m.walk,(doorLeft+doorRight)/2,.051,-1.58,doorRight-doorLeft+.54,.10,.48);
    }
   }
   const glazingStart=roomStart-.018,glazingLength=length-glazingStart;
   f(m.glass,left+.049,1.69,glazingStart+glazingLength/2,.052,1.31,glazingLength-.12);
   f(m.dark,left+.030,1.025,glazingStart+glazingLength/2,.071,.055,glazingLength);
   f(m.dark,left+.030,2.345,glazingStart+glazingLength/2,.071,.055,glazingLength);
   for(let az=roomStart;az<tail(.1);az+=1.95){
    f(m.dark,left+.03,1.69,az,.092,1.38,.071);
    f(m.slats,left-.079,1.69,az+.19,.12,1.58,.067);
   }
   f(m.concrete,left-.087,2.40,(roomStart+length)/2,.34,.11,glazingLength);
   f(m.concrete,0,1.44,length-.08,w,2.54,.16,true);
   const endOfRooms=tail(.20);
   for(let i=0;i<2;i++){
    const start=roomStart+(endOfRooms-roomStart)*i/2,end=roomStart+(endOfRooms-roomStart)*(i+1)/2;
    const cell=end-start;
    const door=start+Math.min(2.36,cell*.35);
    for(const [a,b] of [[start,door-.47],[door+.47,end]])f(m.ivory,-.94,1.44,(a+b)/2,.117,2.57,b-a,true);
    f(m.warm,-.94,2.49,door,.134,.40,.95);
    for(const side of [-1,1])f(m.warm,-.94,1.18,door+side*.463,.137,2.05,.047);
    f(m.ivory,(right-.94)/2,1.43,start,right+.94,2.55,.126,true);
    const bathSpan=2.83;
    f(m.ivory,right-.080,1.37,start+bathSpan/2,.178,.95,bathSpan);
    f(m.frosted,right-.038,2.14,start+bathSpan/2,.047,.58,bathSpan-.080);
    f(m.glass,right-.038,1.61,(start+bathSpan+end)/2,.045,1.52,cell-bathSpan-.10);
    for(const bar of [start,start+bathSpan,(start+bathSpan+end)/2,end-.05]){
     f(m.dark,right-.020,1.62,bar,.081,1.51,.058);
    }
    f(m.dark,right-.015,.92,(start+end)/2,.081,.050,cell);
    f(m.dark,right-.015,2.37,(start+end)/2,.081,.053,cell);
    for(let z=start+.42;z<start+1.72;z+=.27)f(m.slats,right+.085,1.62,z,.12,1.47,.091);
    furnishApartment(group,basis,start,end,right-.14,level,[m.greenFabric,m.fabric,m.blue][(i+level)%3]);
   }
   for(let j=roomStart+.65;j<length;j+=2.5)f(m.light,left+.51,2.63,j,.15,.08,.17);
  }
  solidProfile(outline,top-.22,.30,m.concrete,roofs);
  surface(outline,top+.085,roofMembrane,roofs);
  for(const side of [-1,1]){
   const edge=side*(w/2-.08);
   segment(roofs,m.concrete,toWorld(wing,edge,seamZ(wing,edge)),toWorld(wing,edge,length-.08),.16,.24,top+.19);
  }
 }
 function buildCore(spec){
  const {x,z,outline,serviceOutline:rearRooms,frontEdge}=spec;
  const isGarden=spec.zone==='garden';
  const ground=baseOf(spec.zone),top=ground+3*floorHeight;
  const bas={x,z,angle:0,y:0};
  const [[west,serviceNorth],[east],[rearEast],[rearWest]]=rearRooms;
  const backMid=(west+east)/2,serviceMid=(rearWest+rearEast)/2;
  const serviceDoors=[(rearWest+serviceMid)/2,(rearEast+serviceMid)/2].map(mid=>[mid-.49,mid+.49]);
  const connection=[...spec.openings,...serviceDoors].sort((a,b)=>a[0]-b[0]);
  const back=[outline[0][0],...connection.flat(),outline[1][0]];
  const [[frontRight,frontZ],[frontLeft]]=outline.slice(frontEdge,frontEdge+2);
  const frontX=(frontRight+frontLeft)/2;
  const frontWidth=frontRight-frontLeft,frontOffset=frontZ-z;
  const doorWidth=1.78;
  const {west:stairWest,east:stairEast,back:stairBack,front:stairFront,opening:openingFront,risers}=hallStair;
  const stairWell=rect(x+stairWest,z+stairBack,x+stairEast,z+openingFront);
  const stairWidth=stairEast-stairWest,stairCenter=(stairEast+stairWest)/2;
  for(let level=0;level<3;level++){
   bas.y=ground+level*floorHeight;
   const group=buildings[level];
   const f=(material,x,y,z,w,h,d,solid=false)=>liftBox(group,bas,material,x,y,z,w,h,d,solid,level);
   const wall=(a,b,thickness)=>{
    segment(group,m.concrete,a,b,thickness,2.52,bas.y+1.44);
    barrier(level,(a[0]+b[0])/2,(a[1]+b[1])/2,thickness,Math.hypot(b[0]-a[0],b[1]-a[1]),Math.atan2(b[0]-a[0],b[1]-a[1]));
   };
   interiors[level].push(outline);
   interiors[level].push(rearRooms);
   solidProfile(rearRooms,bas.y-.09,.27,m.concrete,group);
   surface(rearRooms,bas.y+.185,m.walk,group);
   solidProfile(rearRooms,bas.y+2.700,.20,ceilingMat,ceilings);
   for(const [a,b] of [[rearRooms[0],rearRooms[1]],[rearRooms[0],rearRooms[3]],[rearRooms[1],rearRooms[2]],[[backMid,serviceNorth],[serviceMid,spec.north]]])wall(a,b,.14);
   for(const cell of [(west+backMid)/2,(east+backMid)/2]){
    box(group,m.warm,cell,bas.y+.67,serviceNorth+.43,.83,.88,.50);
    box(group,m.white,cell,bas.y+1.13,serviceNorth+.43,.90,.06,.55);
    barrier(level,cell,serviceNorth+.43,.90,.55);
   }
   const floorHoles=level>0?[stairWell]:[];
   const ceilingHoles=level<2?[stairWell]:[];
   solidProfile(outline,bas.y-.09,.27,m.concrete,group,floorHoles);
   surface(outline,bas.y+.184,m.walk,group,floorHoles);
   solidProfile(outline,bas.y+2.700,.20,ceilingMat,ceilings,ceilingHoles);
   for(let i=1;i<outline.length;i++)if(i!==frontEdge&&!(isGarden&&i===8))wall(outline[i],outline[(i+1)%outline.length],.17);
   if(isGarden){
    const annexX=wx(144.5)-x,annexFront=wz(481)-z;
    f(m.concrete,annexX,.45,annexFront-.073,3.125,.54,.146,true);
    f(m.glass,annexX,1.51,annexFront-.033,3.125,1.58,.055,true);
    f(m.concrete,annexX,2.52,annexFront-.073,3.125,.37,.146);
    for(const offset of [-1.53,0,1.53])f(m.dark,annexX+offset,1.50,annexFront-.046,.068,1.70,.09);
    const divide=wx(174)-x;
    for(const [from,to] of [[449,455],[466,480]])f(m.ivory,divide,1.44,wz((from+to)/2)-z,.137,2.52,(to-from)*unit,true);
    f(m.warm,divide,2.499,wz(460.5)-z,.145,.40,1.375);
    const tableX=wx(152)-x,tableZ=wz(465)-z;
    f(m.rug,tableX,.192,tableZ,3.3,.018,2.5);
    f(m.warm,tableX,.80,tableZ,1.68,.075,.94,true);
    for(const a of [-1,1])for(const b of [-1,1])f(m.dark,tableX+a*.62,.48,tableZ+b*.31,.064,.62,.064);
    for(const a of [-.41,.41])for(const b of [-.77,.77]){
     f(m.fabric,tableX+a,.47,tableZ+b,.44,.09,.43,true);
     f(m.warm,tableX+a,.72,tableZ+b*1.25,.44,.47,.079);
    }
    f(m.light,tableX,2.53,tableZ,.78,.105,.20);
   }
   const rearOffset=spec.north-z;
   for(let i=0;i<back.length-1;i+=2){
    const l=back[i],r=back[i+1];
    if(r-l>.003)f(m.concrete,(l+r)/2-x,1.44,rearOffset+.087,r-l,2.53,.174,true);
   }
   for(const [l,r] of connection){
    const mid=(l+r)/2-x;
    f(m.warm,mid,2.552,rearOffset+.085,r-l,.269,.17);
    for(const j of [l,r])f(m.warm,j-x,1.27,rearOffset+.096,.052,2.16,.16);
   }
   const bayWidth=(frontWidth-doorWidth)/2;
   for(const side of [-1,1]){
    const mid=frontX-x+side*(doorWidth+bayWidth)/2;
    f(m.concrete,mid,.405,frontOffset-.075,bayWidth,.45,.15,true);
    f(m.concrete,mid,2.565,frontOffset-.075,bayWidth,.27,.15);
    f(m.glass,mid,1.53,frontOffset-.057,bayWidth,1.81,.055,true);
    const panels=Math.ceil(bayWidth/1.47);
    for(let i=0;i<=panels;i++)f(m.dark,mid+(i/panels-.5)*bayWidth,1.51,frontOffset-.046,.066,1.92,.085);
   }
   f(m.warm,frontX-x,2.52,frontOffset-.079,doorWidth,.38,.16);
   if(level>0){
    f(m.glass,frontX-x,1.41,frontOffset-.071,doorWidth,2.10,.065,true);
    f(m.dark,frontX-x,1.41,frontOffset-.051,.076,2.13,.11);
   }
   f(m.warm,-2.42,.81,.18,2.15,1.31,.66,true);
   f(m.ivory,-2.42,1.52,.18,2.30,.13,.82);
   f(m.rug,3.1,.19,1.38,2.35,.028,1.88);
   f(m.fabric,3.96,.43,1.35,.78,.58,1.77,true);
   f(m.fabric,4.25,.74,1.35,.20,.46,1.79);
   f(m.warm,2.90,.40,1.39,.81,.10,.98,true);
   f(m.white,2.90,.49,1.39,.29,.063,.33);
   for(const p of [[-3.15,2.38],[4.88,2.8],[4.65,-1.65]]){
    f(m.clay,p[0],.44,p[1],.46,.53,.46,true);
    const [A,B]=toWorld(bas,p[0],p[1]);pottedLeaves(group,A,bas.y+.69,B,.55);
   }
   if(level<2){
    const going=(stairFront-stairBack)/(risers-1),rise=floorHeight/risers;
    stairs.push({level,zone:spec.zone,west:x+stairWest,east:x+stairEast,
     back:z+stairBack,front:z+stairFront,going,rise});
    for(let i=0;i<risers-1;i++){
     const treadZ=stairFront-going*(i+.5),height=rise*(i+1);
     f(m.concrete,stairCenter,.18+height-.12,treadZ,stairWidth-.06,.24,going);
     f(m.warm,stairCenter,.18+height-.019,treadZ,stairWidth-.03,.038,going+.024);
     f(m.dark,stairCenter,.18+height+.004,treadZ+going*.44,stairWidth-.13,.008,.022);
    }
    for(const side of [stairWest+.065,stairEast-.065]){
     for(let i=0;i<risers-1;i+=4)f(m.dark,side,.67+rise*(i+1),stairFront-going*(i+.5),.036,.98,.036);
     const bottom=new T.Vector3(x+side,bas.y+1.16+rise,z+stairFront-going*.5);
     const top=new T.Vector3(x+side,bas.y+1.16+rise*(risers-1),z+stairBack+going*.5);
     branch(group,m.warm,bottom,top,.039);
    }
   }
   if(level>0){
    stairOpenings[level].push(stairWell);
    for(const side of [stairWest,stairEast]){
     f(m.warm,side,1.19,(stairBack+openingFront)/2,.059,.051,openingFront-stairBack);
     for(let i=0;i<5;i++)f(m.dark,side,.69,stairBack+.12+i*(openingFront-stairBack-.24)/4,.035,.99,.035);
    }
    f(m.warm,stairCenter,1.19,openingFront,stairWidth,.051,.059);
   }
   for(const xx of [-2.8,-1.05,1.2,3.8])f(m.light,xx,2.51,2.0,.65,.11,.24);
  }
  solidProfile(outline,top-.22,.30,m.concrete,roofs);
  surface(outline,top+.085,roofMembrane,roofs);
  solidProfile(rearRooms,top-.22,.30,m.concrete,roofs);
  surface(rearRooms,top+.085,roofMembrane,roofs);
  box(roofs,m.dark,x-2,top+.34,z-.38,2.0,.45,1.17);
  for(let i=0;i<5;i++)box(roofs,m.slats,x-2,top+.58,z-.85+i*.21,1.89,.05,.075);
  box(roofs,m.slats,frontX,top-.23,frontZ-.72,frontWidth*.79,.08,1.86);
  const shadeZ=frontZ+1.02;
  box(site,m.concrete,frontX,ground+2.65,shadeZ,4.2,.18,2.13);
  for(const side of [-1,1])box(site,m.dark,frontX+side*1.91,ground+1.38,shadeZ+.68,.13,2.61,.13);
  box(site,m.walk,frontX,ground+.06,shadeZ+.7,4.4,.10,3.0);
 }

 function makeLeaf(){
  const points=[
   [0,-.035,-1],[-.45,0,-.46],[0,.15,-.46],[.45,0,-.46],
   [-.53,.01,.28],[0,.115,.28],[.53,.01,.28],[0,-.08,.90]
  ];
  const leaf=new T.BufferGeometry();
  leaf.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));
  leaf.setAttribute('uv',new T.Float32BufferAttribute(points.flatMap(([x,,z])=>[.5+x*.88,.5-z*.47]),2));
  leaf.setIndex([0,1,2,0,2,3,1,4,2,2,4,5,2,5,3,3,5,6,4,7,5,5,7,6]);
  leaf.computeVertexNormals();
  return leaf;
 }
 function leafTexture(){
  const canvas=document.createElement('canvas');
  canvas.width=96;canvas.height=144;
  const ctx=canvas.getContext('2d');
  const tint=ctx.createLinearGradient(0,0,96,24);
  tint.addColorStop(0,'#9ca27c');
  tint.addColorStop(.46,'#dadbc0');
  tint.addColorStop(.51,'#f1eed7');
  tint.addColorStop(.58,'#c4c8a7');
  tint.addColorStop(1,'#a2aa87');
  ctx.fillStyle=tint;ctx.fillRect(0,0,96,144);
  ctx.lineWidth=.85;ctx.strokeStyle='rgba(245,242,212,.60)';
  for(let i=0;i<12;i++){
   const y=15+i*10;
   for(const side of [-1,1]){
    ctx.beginPath();ctx.moveTo(49,y);
    ctx.quadraticCurveTo(49+side*19,y-6,49+side*43,y-19);
    ctx.stroke();
   }
  }
  ctx.lineWidth=1.45;ctx.strokeStyle='#efead0';
  ctx.beginPath();ctx.moveTo(47,142);ctx.quadraticCurveTo(52,73,48,3);ctx.stroke();
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  map.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
  return map;
 }
 const leafGeometry=makeLeaf();
 const foliageDetail=mat(0xffffff,{map:leafTexture(),roughness:.79,side:T.DoubleSide});
 const palette=[0x476844,0x597c3f,0x668948,0x81994e,0x426542];
 const blooms=[0xb978a0,0xcd93ba,0xdfacc7];
 function vegetationLeaf(position,width,length,tint,tilt,angle){
  instance(site,leafGeometry,foliageDetail,position.x,position.y,position.z,width,1,length,angle,new T.Color(tint),tilt);
 }
 function pottedLeaves(group,x,y,z,scale){
  const root=new T.Vector3(x,y,z);
  for(let i=0;i<11;i++){
   const angle=i*2.399,reach=scale*(.28+.22*(i%3));
   const tip=new T.Vector3(x+cos(angle)*reach,y+scale*(.36+.12*(i%5)),z+sin(angle)*reach);
   const tilt=new T.Vector3(cos(angle)*.73,.68,sin(angle)*.73).normalize();
   branch(group,m.tree,root,tip,scale*.018);
   instance(group,leafGeometry,foliageDetail,tip.x,tip.y,tip.z,scale*.17,1,scale*.34,PI/2-angle,new T.Color(palette[i%palette.length]),tilt);
  }
 }
 blockLayout.forEach(core=>{buildCore(core);core.wings.forEach(buildWing)});
 function tree(px,pz,height,flower=false){
  const location=locateOnLawn(px,pz,Math.max(.40,height*.11),4.8);
  if(!location)return;
  const [x,z]=location;
  const ground=gradeAt(x,z),spread=height*(.29+random()*.11),azimuth=random()*2*PI;
  const trunk=new T.Vector3(x,ground+.03,z);
  const forkY=Math.max(2.38,height*.53);
  const fork=new T.Vector3(x+(random()-.5)*.34,ground+forkY,z+(random()-.5)*.34);
  const crown=new T.Vector3(fork.x+.19,ground+Math.max(forkY+.56,height*.85),fork.z-.14);
  barrier(0,x,z,height*.09,height*.09);
  branch(site,m.tree,trunk,fork,height*.036);
  branch(site,m.tree,fork,crown,height*.021);
  for(let i=0;i<10;i++){
   const a=azimuth+i*2.399;
   const reach=spread*(i<3?.45+random()*.32:.72+random()*.35);
   const tip=new T.Vector3(fork.x+cos(a)*reach,ground+Math.max(forkY+.32,height*(.61+.35*random())),fork.z+sin(a)*reach);
   const origin=fork.clone().lerp(crown,i<3?.48:.05+random()*.32);
   branch(site,m.tree,origin,tip,height*(i<3?.011:.017));
   for(let twig=0;twig<4;twig++){
    const side=a+(twig-1.5)*.69;
    const takeoff=origin.clone().lerp(tip,.54+twig*.12);
    const r=height*(.10+random()*.08);
    const center=new T.Vector3(takeoff.x+cos(side)*r,takeoff.y+height*(.04+random()*.12),takeoff.z+sin(side)*r);
    branch(site,m.tree,takeoff,center,height*.0039);
    for(let j=0;j<27;j++){
     const angle=j*2.399+side,radial=r*(.28+.97*Math.sqrt(random()));
     const point=new T.Vector3(center.x+cos(angle)*radial,center.y+(random()-.5)*r*1.40,center.z+sin(angle)*radial);
     const tilt=new T.Vector3(cos(angle)*.72,.32+random()*.65,sin(angle)*.72).normalize();
     const size=height*(.024+random()*.035);
     const tones=flower&&twig>0&&j%4!==0?blooms:palette;
     vegetationLeaf(point,size,size*(1.34+random()*.52),tones[(i+j+twig)%tones.length],tilt,angle);
    }
   }
  }
 }
 function shrub(px,pz,h=.7,lift=0,tones=palette){
  const [x,z]=pt([px,pz]),base=gradeAt(x,z)+lift;
  for(let sprig=0;sprig<6;sprig++){
   const a=sprig*2.399,reach=h*(.28+.26*random());
   const tip=new T.Vector3(x+cos(a)*reach,base+h*(.50+.25*random()),z+sin(a)*reach);
   branch(site,m.tree,new T.Vector3(x,base+.02,z),tip,.025*h);
   for(let j=0;j<12;j++){
    const direction=j*2.399+a,distance=h*(.10+.25*random());
    const point=new T.Vector3(tip.x+cos(direction)*distance,tip.y+(random()-.55)*h*.47,tip.z+sin(direction)*distance);
    const tilt=new T.Vector3(cos(direction)*.72,.42+random()*.44,sin(direction)*.72).normalize();
    const size=h*(.085+.11*random());
    vegetationLeaf(point,size,size*1.7,tones[(sprig+j)%tones.length],tilt,direction);
   }
  }
 }
 function gardenShrub(px,pz,height){
  const location=locateOnLawn(px,pz,height*1.25,1.6);
  if(!location)return;
  shrub(...toPixels(location),height);
  if(height>.52)barrier(0,...location,height*1.40,height*1.40);
 }
 const soilMaterial=mat(0x65503d,{map:grassMap,roughness:.96});
 const borderPalette=[0x39563a,0x52723d,0x80944d,0x9ba658,0x627d45];
 const bloomPalette=[0x40543d,0x64814e,0x879855,0xe0b8a5,0xc68489,0xd7c48c];
 function borderBed(px,pz,index){
  const [seedX,seedZ]=pt([px,pz]);
  const halfLength=1.02+(index%5)*.17,halfDepth=.50+(index%3)*.06;
  for(let distance=0;distance<=2.7;distance+=.23){
   const samples=Math.max(1,Math.ceil(distance*25));
   for(let j=0;j<samples;j++){
    const bearing=j*2*PI/samples;
    const x=seedX+cos(bearing)*distance,z=seedZ+sin(bearing)*distance;
    if(!fitsLawn(x,z,halfDepth+.08))continue;
    const edge=walkEdgeNear(x,z,halfDepth+1.12);
    if(!edge)continue;
    const [a,b]=edge,angle=Math.atan2(a[1]-b[1],b[0]-a[0]);
    const at=(u,v)=>[x+u*cos(angle)+v*sin(angle),z-u*sin(angle)+v*cos(angle)];
    const rings=Array.from({length:9},(_,i)=>{
     const u=(i/4-1)*halfLength;
     const [qx,qz]=at(u,0);
     return {x:qx,z:qz,radius:.19+halfDepth*Math.sqrt(1-(u/halfLength)**2)};
    });
    if(rings.some(p=>!fitsLawn(p.x,p.z,p.radius)||
     planted.some(q=>Math.hypot(p.x-q.x,p.z-q.z)<p.radius+q.radius)))continue;
    const contour=Array.from({length:28},(_,i)=>{
     const phase=i*2*PI/28,variation=1+.05*sin(phase*3+index);
     return at(halfLength*variation*cos(phase),halfDepth*variation*sin(phase));
    });
    const base=gradeAt(x,z)+.016;
    const soil=surface(contour,base+.01,soilMaterial);
    soil.name='Canteiro de passeio';
    planted.push(...rings);
    for(let i=0;i<7;i++){
     const u=(i-3)*halfLength*.243;
     const [plantX,plantZ]=toPixels(at(u,(i%2-.5)*halfDepth*.45));
     const tone=index%3===0&&i>=2&&i<=4?bloomPalette:borderPalette;
     shrub(plantX,plantZ,.27+(i%3)*.09,.028,tone);
    }
    return true;
   }
  }
  return false;
 }
 function palm(px,pz,height,inPool=false,lift=0){
  const [x,z]=pt([px,pz]);
  const base=gradeAt(x,z)+lift;
  if(inPool){
   cyl(site,m.concrete,x,-.066,z,.58,.397);
   cyl(site,m.soil,x,.141,z,.53,.052);
  }
  const crown=new T.Vector3(x+.22,base+height,z-.19);
  branch(site,m.tree,new T.Vector3(x,base+(inPool?.17:.01),z),crown,.106);
  if(!inPool)barrier(0,x,z,.25,.25);
  for(let frond=0;frond<8;frond++){
   const phi=frond*PI/4+(random()-.5)*.38;
   const length=height*(.38+.15*random());
   const curve=new T.CatmullRomCurve3([crown,new T.Vector3(crown.x+cos(phi)*length*.46,crown.y+.44,crown.z+sin(phi)*length*.46),new T.Vector3(crown.x+cos(phi)*length,crown.y-.55,crown.z+sin(phi)*length)]);
   let previous=crown;
   for(let node=1;node<=16;node++){
    const t=node/16;
    const next=curve.getPoint(t);
    branch(site,m.greenFabric,previous,next,.012*(1-t)+.004);
    const size=length*(.033+.18*sin(t*PI));
    for(const side of [-1,1]){
     const direction=phi+side*1.04;
     const leaf=new T.Vector3(next.x+cos(direction)*size*.75,next.y-size*.23,next.z+sin(direction)*size*.75);
     const tilt=new T.Vector3(cos(direction)*.38,.90,sin(direction)*.38).normalize();
     vegetationLeaf(leaf,size*.24,size,palette[(node+frond)%palette.length],tilt,PI/2-direction);
    }
    previous=next;
   }
  }
 }
 for(const [index,[x,z]] of poolBeds.entries())palm(x,z,index%2?2.48:2.79,true);
 palm(571,303,3.7,false,.68);
 for(const [x,z,h] of [[598,348,3.30],[542,388,2.95]]){
  const location=locateOnLawn(x,z,.64,4);
  if(location)palm(...toPixels(location),h);
 }
 shrub(...pondPlanter,.38,.145);
 for(let p=0;p<7;p++)shrub(538+p*4.4,303+Math.sin(p*.77)*2,.38+(p%3)*.16,.681);
 const treePositions=[
  [46,233,4.3],[69,235,5.0],[90,232,4.5],[115,228,3.9],[45,290,4.3],[62,318,3.8],[50,353,5.0],[48,392,4.7],[66,427,4.3],
  [45,482,3.7],[68,509,4.3],[118,518,4.3,true],[216,528,5.4],[263,518,4.3],[300,512,4.8],[346,516,4.0],[385,517,4.4],[494,533,2.7],[514,531,2.32],
  [657,440,3.5],[677,425,4.2],[675,385,3.8],[674,361,2.7],[662,294,3.8],[677,278,3.6],[656,247,6.5],[664,232,5.1],[680,191,4.1,true],[679,166,3.2],[680,126,2.8],[652,174,3.3],
  [632,39,3.8],[601,36,4.4],[572,38,4.05],[544,35,4.5],[514,38,4.2],[485,38,3.7],[449,42,3.5],
  [471,84,4.3,true],[576,82,4.0,true],[490,126,3.8],[550,132,3.2],[525,110,3.12],
  [246,258,3.4],[285,271,4.0],[338,269,4.4],[370,275,3.8],[392,265,3.3],[225,342,3.4],
  [182,333,3.1],[82,353,3.1],[83,395,3.0],[268,467,3.1],[479,274,3.8],[499,269,3.0],
  [603,362,4.3],[642,381,4.4],[591,440,3.0],[573,376,2.7],[676,365,3.1],
 ];
 for(const [x,z,h,flower] of treePositions)tree(x,z,h,flower);
 const gardenEdges=[
  [54,255],[72,302],[73,335],[63,365],[67,409],[87,478],[118,497],[149,523],[200,523],
  [241,507],[273,507],[314,519],[361,519],[404,522],[451,528],[489,528],[517,525],
  [530,501],[530,481],[526,463],[531,443],[546,433],[568,435],[592,432],[623,421],
  [650,406],[651,382],[664,358],[665,351],[650,301],[617,276],[560,273],[469,271],
  [409,281],[387,271],[353,268],[318,262],[289,257],[255,267],[228,321],[197,348],[181,368],
  [143,267],[188,263],[220,272],[395,51],[441,49],[482,57],[529,65],[573,51],
  [613,42],[650,71],[674,99],[675,141],[661,165],[641,175],[577,146],[514,169],[474,149]
 ];
 let beds=0;
 for(const [index,[x,z]] of gardenEdges.entries())if(borderBed(x,z,index))beds++;
 host.dataset.borderBeds=String(beds);
 for(const [x,z,h] of [[194,389,.70],[200,393,.57],[207,392,.62],[214,384,.56],[216,342,.64]])gardenShrub(x,z,h);
 for(let i=0;i<24;i++){
  if(50+24*i<532)gardenShrub(50+24*i,535,.62+random()*.30);
  if(378+12*i<653)gardenShrub(378+12*i,31,.58+random()*.26);
 }
 for(const chain of [
  [[91,478],[111,496],[137,509],[175,518]],
  [[275,401],[286,380],[297,358],[306,339]],[[635,427],[617,419],[589,424],[565,444]],
  [[644,226],[653,209],[662,181],[665,156]],[[510,108],[532,108],[551,112]],
  [[351,266],[364,267],[383,271],[404,271]],[[511,352],[524,352],[545,353],[570,353],[600,352]]
 ]){
  for(let j=1;j<chain.length;j++){
   const a=chain[j-1],b=chain[j],length=Math.hypot(b[0]-a[0],b[1]-a[1]);
   for(let t=0;t<length;t+=5){
    const px=a[0]+(b[0]-a[0])*t/length,pz=a[1]+(b[1]-a[1])*t/length;
    gardenShrub(px,pz,.42+random()*.57);
   }
  }
 }
 for(const [group,bucket] of batches){
  for(const batch of bucket.values()){
   const mesh=new T.InstancedMesh(batch.geo,batch.material,batch.items.length);
   for(const [i,item] of batch.items.entries()){
    mesh.setMatrixAt(i,item.matrix);
    if(item.color)mesh.setColorAt(i,item.color);
   }
   mesh.castShadow=!batch.material.transparent&&batch.material!==m.paint;
   mesh.receiveShadow=!batch.material.transparent;
   group.add(mesh);
  }
 }

 function setMode(mode,level='all'){
  const cut=mode==='orbit'&&level!=='all';
  buildings.forEach((building,i)=>building.visible=mode==='tour'||!cut||i===Number(level));
  roofs.visible=mode==='tour'||!cut;
  ceilings.visible=mode==='tour'||!cut;
  site.visible=mode==='tour'||!cut||Number(level)===0;
  sun.castShadow=true;
  renderer.shadowMap.needsUpdate=true;
  scene.background=mode==='tour'?sky:orbitBackdrop;
  scene.fog=mode==='tour'?new T.Fog(0xd4ddce,48,158):null;
 }
 function canWalk(x,z,level){
  if(level===0&&!insideSite(x,z))return false;
  if(level>0&&!interiors[level].some(outline=>polygonContains(outline,x,z)))return false;
  if(stairOpenings[level].some(outline=>polygonContains(outline,x,z)))return false;
  if(level===0&&(polygonContains(poolBlocked,x,z)||polygonContains(spaOutline,x,z)))return false;
  if(level===0&&!polygonContains(bridgeWorld,x,z)&&ornamentalBasins.some(outline=>polygonContains(outline,x,z)))return false;
  return !blockers[level].some(rect=>fits(rect,x,z,.16));
 }
 function stepWalker(walker,x,z){
  const {level,stair}=walker;
  if(stair){
   if(x<=stair.west+.13||x>=stair.east-.13)return;
   if(z<=stair.back||z>=stair.front){
    const landing=z<=stair.back?stair.level+1:stair.level;
    if(!canWalk(x,z,landing))return;
    walker.level=landing;
    walker.stair=null;
   }
  }else{
   const next=stairs.find(s=>x>s.west&&x<s.east&&z>s.back&&z<s.front&&
    (level===s.level||level===s.level+1));
   if(next){
    // A landing on the intermediate level also borders the next flight below it.
    const flight=stairs.find(s=>x>s.west+.13&&x<s.east-.13&&z>s.back&&z<s.front&&
     ((level===s.level&&walker.z>=s.front)||(level===s.level+1&&walker.z<=s.back)));
    if(flight){walker.stair=flight;walker.zone=flight.zone;}
    else if(level===next.level||!canWalk(x,z,level))return;
   }else if(!canWalk(x,z,level))return;
  }
  walker.x=x;
  walker.z=z;
 }
 function resize(){
  const {width,height}=host.getBoundingClientRect();
  if(!height||!width)return;
  renderer.setSize(width,height,false);
  camera.aspect=width/height;
  camera.updateProjectionMatrix();
 }
 const observer=new ResizeObserver(resize);
 observer.observe(host);resize();
 function draw(time,reduced){
  waves.value=reduced?0:time/1300;
  renderer.render(scene,camera);
 }
 function walkHeight(x,z,level,zone,stair){
  if(stair){
   const tread=Math.max(1,Math.min(hallStair.risers-1,Math.ceil((stair.front-z)/stair.going)));
   return floorElevation(stair.level,stair.zone)+.18+tread*stair.rise;
  }
  if(level>0)return floorElevation(level,zone)+.18;
  if(polygonContains(bridgeWorld,x,z))return .185;
  if(within(deckWorld,x,z))return .13;
  if(interiors[0].some(outline=>polygonContains(outline,x,z)))return gradeAt(x,z)+.18;
  return gradeAt(x,z)+(polygonContains(playingField,x,z)||polygonContains(sportsCourt,x,z)?.146:.05);
 }
 return {camera,draw,stepWalker,walkHeight,setMode};
}

export function floorElevation(level,zone){return level*floorHeight+baseOf(zone);}
