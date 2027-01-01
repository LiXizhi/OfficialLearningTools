// All landmarks are in the unscaled cutout, with +z toward the reader.
// The same foot/paper transforms drive both the geometry and the joints.
export function stance(pose,side,seat,hem){
 const clear=hem>=.9;
 const sitting=clear&&seat&&pose==='read',low=clear&&pose==='tend';
 const walking=clear&&(pose==='carry'||pose==='walk');
 const guide=pose==='guide',study=pose==='inspect',reading=pose==='read';
 const hip=sitting?.635:low?.638:walking?.953:study?.968:1;
 const twist=walking?-.18:guide?.23:study?.113:low?-.11:0;
 const lean=low?.35:reading?.13:study?.209:walking?.077:0;
 const roll=walking?.055:study?-.057:low?.071:0;
 function leg(s){
  const forward=s===side;
  const back=!forward&&low;
  const pitch=back?1.23:walking&&forward?.595:0;
  // The rearmost leg kneels with its toe pointing backward. The sole
  // touches the ground at its tip when either heel is lifted.
  const origin=[s*(low?.244:walking?.131:sitting?.195:.18),.246*Math.sin(pitch),
   sitting?(forward?.486:.325):low?(forward?.477:-.315):walking?(forward?-.426:.338):study?(forward?.168:-.137):s*.087];
  const yaw=back?Math.PI-s*.22:walking?s*.072:s*.155;
  const ankle=[origin[0]+Math.sin(yaw)*.129*Math.sin(pitch),origin[1]+.129*Math.cos(pitch),
   origin[2]+Math.cos(yaw)*.129*Math.sin(pitch)];
  const knee=sitting?[s*.219,.608,.434]:low?(back?[s*.243,.133,.115]:[s*.331,.623,.421]):
   walking?[s*.154,forward?.578:.533,forward?-.076:.25]:[s*.171,.569,origin[2]*.52+(study?.099:.032)];
  return {origin,pitch,yaw,ankle,knee,thigh:[s*.138,hip,.003]};
 }
 return {hip,leg,lean,sitting,low,walking,twist:twist*side,roll:roll*side};
}

// Each half is hinged around the binding, then pitched with the whole book.
// Work in this frame for the cover, the printed page and the reader's thumbs.
export function pagePoint(reading,s,x,y,z){
 const pitch=reading?-.94:-.12;
 const fold=reading?.45:.073;
 const h=y*Math.cos(fold)+x*Math.sin(fold);
 return [s*(x*Math.cos(fold)-y*Math.sin(fold)),(reading?1.316:1.212)+h*Math.cos(pitch)-z*Math.sin(pitch),
  (reading?.519:.568)+z*Math.cos(pitch)+h*Math.sin(pitch)];
}
