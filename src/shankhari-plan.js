// Shankhari Bazar as numbers: nine narrow houses on the north side of the
// road, a dark corridor through one of them to the yard behind, and a second
// way out between two others. The frame and the helpers are those of
// old-lane-plan.js: u east, v towards the road, metres.
//
// From sources: fronts of ten to twelve feet, up to seventy or a hundred feet
// deep, two to four storeys, shops and workshops below and homes above, a room
// for prayer in the house, shell cutters beside dealers in brass, instruments,
// kites and things for puja (the articles are named in the notes of the task
// "old-lanes"). This row of houses, its yard and all names are invented.
import {row} from './old-lane-plan.js'
const {PI}=Math

export const shankhari={
  plot:{id:'shankhari',name:'Shankhari Bazar',bn:'শাঁখারী বাজার',
    x:897.915,z:5551.46,yaw:-.0647,w:37,d:26,spawn:[-4.5,12.1],meet:[-2.72,11],weathered:true},
  // The dark corridor, the yard, and the open passage back to the street.
  lane:[[-4.5,13,3],[-4.5,10.7,1.5],[-4.5,-.6,1.5],[-4.5,-2.6,3],[0,-2.7,3],[3.9,-2.7,1.15],[9.25,-2.7,1.15],[9.25,10.7,1.1],[9.25,13,3]],
  houses:row([-18.5,10.7],0,[
    {id:'brass',w:4.4,d:11.3,floors:3,style:'stucco',paint:0xd8b784,trim:0x2f5d54,trade:'brass',name:'কাঁসা-পিতলের হাট',en:'Brass and bell-metal',sign:0x6a2a22},
    {id:'cutters',w:3.5,d:11.3,floors:4,style:'gallery',paint:0xb8705a,trim:0x31594f,trade:'conch',name:'ঢেউ শঙ্খ শিল্পালয়',en:'Conch workshop',sign:0x1c4a5e,plinth:.42,recess:3},
    {id:'bangles',w:4.3,d:11.3,floors:3,style:'wood',paint:0xe0c79a,trim:0x7a3029,trade:'shakha',name:'সাগরবালা শাঁখা ঘর',en:'Conch bangles',sign:0x8a1c2c,plinth:.38,recess:4,step:true},
    {id:'arch',w:3.6,d:11.3,floors:3,style:'stucco',paint:0xc4745c,trim:0x2f5d54,arch:true},
    {id:'polish',w:3.8,d:11.3,floors:4,style:'wood',paint:0xcfae7d,trim:0x32584e,trade:'conch',name:'নকশি শাঁখা',en:'Carved conch',sign:0x5a2148,plinth:.42,recess:3},
    {id:'music',w:4.4,d:11.3,floors:3,style:'gallery',paint:0x9fae9c,trim:0x7b352b,trade:'music',name:'সুরের ডালি',en:'Instruments, repairs',sign:0x20503f},
    {id:'kites',w:3.2,d:11.3,floors:4,style:'brick',paint:0xa25d48,trim:0x2f5a52,trade:'kite',name:'আকাশ ভরা ঘুড়ি',en:'Kites and reels',sign:0x1f4f7c}]).concat(
    row([9.8,10.7],0,[
      {id:'puja',w:4.2,d:13.95,floors:3,style:'stucco',paint:0xdcb98b,trim:0x31594f,trade:'puja',name:'ধূপছায়া পূজা সামগ্রী',en:'Incense and puja goods',sign:0x9a2f1a},
      {id:'garland',w:4.5,d:13.95,floors:4,style:'gallery',paint:0xbf8059,trim:0x33584f,trade:'garland',name:'মালঞ্চ ফুল ও শোলা',en:'Garlands and pith work',sign:0x7a4a14}])),
  // Fronts that look into the yard: the backs of the street houses, two rooms
  // and the shrine.
  yard:{u:-1.7,v:-4,w:11.2,d:6.8,shrine:[-1.35,-7.4],tulsi:[-.7,-4.55],pump:[-6.55,-6.2],stair:[2.35,-6.92]},
  // Tube lamps over the meters: two on the street, one in the yard and one in
  // the passage. The corridor has bulbs of its own.
  tubes:[[-14.1,2,10.72,0],[5.5,2,10.72,0],[-7.29,2.05,-3.85,PI/2],[9.79,2.2,.5,-PI/2]],
  // The pavement in front, the one across the road, and the round through the
  // yard. Beside the plot and across the road the city has stalls and poles as
  // far as 1.25 m from the kerb, so people pass behind them.
  way:{at:[[-29,10.95],[-21.5,10.98],[-19,11.95],[18.9,11.95],[20.1,11.05],[29,11.02]],half:[.72,.72,.78,.72,.66,.7]},
  far:{at:[[28.6,21.95],[-29.5,21.95]],half:.74},
  // In through the corridor, across the yard and out by the passage.
  round:{at:[[-4.5,10.95],[-4.5,-1.2],[-3.2,-3.1],[3.3,-2.67],[9.3,-2.64],[9.3,-.9],[9.25,.4],[9.25,10.95]],half:[.7,.7,.85,.53,.48,.48,.53,.53]}
}
