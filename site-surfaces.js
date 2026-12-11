import clip from './assets/vendor/polygon-clipping.js';
import {sitePlan, tallTerrace, courtBed, fieldBed, lawnPond, waterFeatures, poolFootprint,
 waterDeck, pathToEntry, sportsPlaza, gateApron, westPaving, northPromenade, northernRamp,
 patioPaving, patioOuterWalk, patioSidePaving, gardenCurve} from './implantacao.js';

// All Boolean operations use reference-image pixels. Rings are converted to metres only at rendering.
export const rect=(west,north,east,south)=>[[west,north],[east,north],[east,south],[west,south]];
const polygon=outline=>[outline];
const union=outlines=>clip.union(...outlines.map(polygon));
export const serviceCourt=rect(254,433,291,480);
export const guardFloor=rect(619,307,651,357);
export const pavilionFloor=rect(513,275,595.5,331.5);
export const stairFlight=rect(369,78,393,220);
export const spaOutline=Array.from({length:80},(_,i)=>[
 345+12.6*Math.cos(i*Math.PI/40),387+12.6*Math.sin(i*Math.PI/40)
]);

export function buildSiteSurfaces(buildings,strip){
 const sportWalk=strip(pathToEntry,9.8);
 const clubCircuit=strip([[76,278],[62,311],[63,355],[73,417],[87,465],[110,493],
  [150,510],[191,511],[228,506],[256,497],[277,480],[291,453]],13);
 const clubSquare=[[119,248],[145,248],[165,251],[215,252],[233,260],[247,278],
  [249,303],[236,327],[216,336],[178,333],[147,317],[122,293],[111,274]];
 const gardenLoop=strip([...gardenCurve,[229,342],[234,337]],9);
 const deckApproach=strip([[229,345],[239,330],[249,303],[258,280],[276,261],[293,257],
  [313,260],[332,269],[353,278],[389,282],[425,282],[467,281],[521,281]],10);
 const deckSouth=[[127,479],[253,477],[294,477],[294,484],[279,492],[253,501],
  [225,513],[192,519],[159,515],[137,506],[127,494]];
 const courtyardWalk=strip(patioOuterWalk,10.5);
 const sideLink=strip([[636,160],[648,162],[659,155],[670,146],[676,142]],9);
 const landingToPatio=strip([[381,60],[395,58],[411,55],[430,54]],12);
 const plazaLink=strip([[644,393],[651,378],[655,358],[663,342],[679,333]],11);
 const gateLink=rect(595.5,310,676,326);
 const forecourt=[[446,253],[598,251],[599,260],[587,273],[553,275],[528,277],[463,276],[446,266]];
 const northLanding=rect(367,38,402,78);
 const paving=union([sportWalk,sportsPlaza,clubCircuit,clubSquare,gardenLoop,deckApproach,deckSouth,
  courtyardWalk,sideLink,landingToPatio,plazaLink,gateLink,forecourt,gateApron,guardFloor,
  westPaving,northPromenade,northLanding,patioPaving,patioSidePaving,serviceCourt,pavilionFloor,
  strip([[76,436],[84,435],[92,432]],7.5),
  strip([[85,463],[71,462],[59,462]],7.5),
  strip([[103,263],[122,263],[145,271]],14)]);
 const water=union([poolFootprint,spaOutline,lawnPond,...waterFeatures]);
 const structures=union(buildings);
 const sports=union([courtBed,fieldBed]);
 const deck=clip.difference(polygon(waterDeck),water,structures,polygon(serviceCourt));
 const pavingInside=clip.intersection(paving,polygon(sitePlan));
 const walk=clip.difference(pavingInside,water,sports,deck,structures,polygon(stairFlight),polygon(northernRamp));
 const highFootprint=union([tallTerrace,northLanding,landingToPatio]);
 const highWalk=clip.intersection(walk,highFootprint);
 const lowWalk=clip.difference(walk,highFootprint);
 return {deck,walk,lowWalk,highWalk,highFootprint,water,sports,structures,sportWalk,
  lowLawn:clip.difference(polygon(sitePlan),highFootprint,water,sports,deck,walk,structures,polygon(northernRamp),polygon(stairFlight)),
  highLawn:clip.difference(highFootprint,walk,structures,polygon(stairFlight))};
}
