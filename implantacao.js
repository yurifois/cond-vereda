// Coordenadas da imagem de referência, medidas na vista superior de 736 × 573.
export const sitePlan=[
 [39,221],[367,221],[367,27],[657,27],[686,55],[686,540],[39,540]
];
export const tallTerrace=[[393,47],[655,34],[683,63],[683,175],[625,245],[600,261],[410,261],[398,224]];
export const northernRamp=[[516,261],[530,261],[530,282],[516,282]];
export const fieldBed=[[537,448],[684,448],[684,537],[537,537]];
export const courtBed=[[427.4,361],[520,361],[520,510],[427.4,510]];
export const patioPaving=[[407,59],[628,60],[590,158],[558,186],[462,186],[433,135]];
export const patioOuterWalk=[[398,51],[433,52],[473,54],[515,55],[552,54],[587,49],[610,46],[631,54],[649,68],[663,89],[672,113],[676,137],[675,156],[670,175]];
export const patioSidePaving=[[641,100],[652,97],[657,97],[663,111],[666,126],[665,138],[661,150],[653,161],[642,167],[628,172],[625,157],[628,145],[637,137],[644,125],[647,115]];
export const patioSideBench=[[657,98],[661,108],[664,119],[664.5,131],[662,141],[659,147]];
// The back of the public pavement coincides with the centreline of the masonry.
export const streetSidewalk=[[367,8],[707,8],[707,554],[24,554],[24,221],[39,221],[39,540],[686,540],[686,55],[657,27],[367,27]];
export const gardenHall=[[175,437],[253,437],[253,486],[236,486],[236,480],[174,480],[174,486],[157,486],[157,481],[132,481],[132,449],[174,449]];
export const gardenService=[[172,405],[239,405],[229,437],[175,437]];
export const gardenPergolas=[{point:[94,432],width:1.72,depth:3.28,angle:18},{point:[57,462],width:1.72,depth:3.16,angle:23}];
export const westPaving=[[40,244],[120,244],[131,254],[126,264],[113,272],[74,289],[40,290]];
export const lawnPond=[[221.5,352],[234,352],[236,366],[237,381],[239,394],[239,403.5],[224.5,403.5],[224,389],[224,370]];
export const pondPlanter=[230.3,377.6];
export const gardenCurve=[[151,394],[164,379],[179,365],[197,354],[213,348],[221,346]];
export const gardenBank=[[141,342],[167,326],[190,321],[220,326],[233,338],[226,352],[208,351],[186,354],[164,376],[151,389]];
export const lowerGarden=[[160,382],[183,361],[205,358],[222,359],[223.6,382],[223.9,403.5],[170,405]];
export const pathToEntry=[[255,498],[284,510],[345,519],[424,522],[480,523],[510,523],[526,513],[528.6,499],[529.2,477],[527.7,455],[527.8,438],[536,427],[550,425],[570,431],[590,431],[614,421],[636,405],[650,386],[659,363],[665,347],[673,336],[686,333]];
export const sportsPlaza=[[523,383],[640,382],[665,386],[666,408],[657,421],[641,427],[620,426],[599,424],[575,423],[552,424],[531,422],[523,417]];
export const gateApron=[[651,309],[671,310],[686,318],[686,348],[670,347],[652,353],[648,346]];
export const pavilionBridge=[[594,310],[619,310],[619,326],[594,326]];
export const northPromenade=[[39,221],[367,221],[367,212],[396,212],[396,245],[39,245]];
export const shallowX=384.5;
export const shallowLoungers=[326,333,340,347,355,363].map(z=>[366.2,z]);
export const poolBeds=[[377.9,325],[380.7,346],[373.6,369],[373.6,387],[377.5,412],[379.9,437]];
export const waterDeck=[[285,404],[309,358],[322,287],[515,287],[521,340],[510,360],[425.8,360],[425.8,481],[252,482],[254,439]];
export const waterFeatures=[
 [[578,263],[605,263],[605,338],[602,342],[562,342],[562,332],[595.5,332],[595.5,274],[578,274]]
];

// Cubic curves trace the basin lobes. The southeast edge is retained as a straight notch.
const start=[384.4,303.3];
const curves=[
 [[405.1,298.4],[420.6,316.3],[431.6,323.0]],
 [[443.6,330.3],[455.2,329.3],[465.6,324.2]],
 [[479.1,318.0],[487.6,324.4],[491.3,331.6]],
 [[498.4,345.9],[487.9,353.7],[474.0,356.7]],
 [[455.0,357.6],[439.4,357.5],[423.4,358.6]]
];
const lowerCurves=[
 [[408.7,469.8],[394.6,469.0],[379.2,469.2]],
 [[356.6,470.7],[342.0,462.6],[340.5,449.5]],
 [[336.9,435.5],[347.5,422.8],[359.2,412.6]],
 [[373.8,399.2],[374.2,387.4],[364.7,372.5]],
 [[356.7,360.1],[346.1,352.6],[348.7,333.7]],
 [[352.6,317.6],[366.3,302.7],start]
];
function curvePoints(origin,segments){
 let last=origin;
 const result=[];
 for(const [a,b,end] of segments){
  for(let i=1;i<=12;i++){
   const t=i/12,k=1-t;
   result.push(last.map((value,axis)=>k*k*k*value+3*k*k*t*a[axis]+3*k*t*t*b[axis]+t*t*t*end[axis]));
  }
  last=end;
 }
 return result;
}
export const poolFootprint=[start,...curvePoints(start,curves),[422.0,469.8],...curvePoints([422.0,469.8],lowerCurves).slice(0,-1)];
export const courtPlans=[
 {name:'Quadra poliesportiva',outline:courtBed,play:[437.6,372.0,517.3,503.7],color:0x82976f,border:0x404747,paved:true},
 {name:'Campo gramado',outline:fieldBed,play:[545.0,458.0,674.3,532.6],color:0x9aae70,border:0x718653,paved:false}
];

export function clipAtX(points,x,keepLeft){
 const output=[];
 const inside=p=>keepLeft?p[0]<=x:p[0]>=x;
 for(let i=0;i<points.length;i++){
  const a=points[(i+points.length-1)%points.length],b=points[i];
  if(inside(a)!==inside(b)){
   output.push([x,a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])]);
  }
  if(inside(b))output.push(b);
 }
 return output;
}
