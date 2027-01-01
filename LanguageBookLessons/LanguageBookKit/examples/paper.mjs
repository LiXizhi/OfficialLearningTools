// Author-side helpers only. The learner receives flat numeric geometry.
export const box=(...a)=>['box',...a];
export const rod=(...a)=>['rod',...a];
export const prop=(...parts)=>({version:1,kind:'prop',parts});
const alphabet={
 A:'062046 1333',B:'06003041423303 3344453606',E:'40000646 0323',G:'401001051636454323',
 H:'0006 4046 0343',I:'0040 2026 0646',L:'000646',M:'0600224046',N:'06004640',
 O:'103041453616050110',R:'06003041423303 2346',S:'40100102133344453606',
 r:'0206 04133242', U:'000516364540',W:'0016233640',Y:'002340 2326'
};
// Stroke pairs are encoded on a 4 by 6 grid, y down.
export function letters(word,x,y,z,scale,color) {
  const strokes=[];
  for(const [i,char] of [...word].entries()){
    if(char==='.'){
      const cx=x+(i-(word.length-1)/2)*scale*6.1-1.5*scale;
      strokes.push(rod(cx,y-scale*2.65,z,cx,y-scale*2.65,z+.045,scale*.82,color));
      continue;
    }
    if(!alphabet[char])throw Error('Missing glyph '+char);
    for(const path of alphabet[char].split(' ')){
      let last;
      for(let j=0;j<path.length;j+=2){
        const pt=[x+(i-(word.length-1)/2)*scale*6.1+(Number(path[j])-2)*scale,y+(3-Number(path[j+1]))*scale,z];
        if(last)strokes.push(rod(...last,...pt,scale*.57,color));
        strokes.push(rod(...pt,pt[0],pt[1],z+.018,scale*.57,color));
        last=pt;
      }
    }
  }
  return strokes;
}
const ink='#183855',brass='#eab453',ivory='#fff4d6';
export function badge(word,accent='#c94232'){
  const scale=Math.min(.132,2.76/(word.length*6.1));
  return prop(
    box(0,.09,0,3.55,.18,.99,ink), box(0,.21,0,3.38,.08,.89,brass),
    box(0,1.32,0,3.18,2.18,.25,accent), box(0,1.12,.133,2.98,1.43,.044,ivory),
    box(0,2.41,0,.49,.33,.21,brass),box(0,2.4,.12,.28,.09,.03,ink),
    ...[-1,1].map(k=>box(k*.97,2.11,.15,.77,.055,.025,ivory)),
    rod(0,2.17,.14,0,2.17,.19,.133,ivory),box(0,1.99,.16,.45,.125,.04,ivory),
    ...letters(word,0,1.15,.19,scale,ink));
}
export function tiles(word,colors){
  const s=3.75/word.length;
  return prop(box(0,.12,0,4,.24,1.09,ink),box(0,.28,0,3.91,.09,1,brass),
    ...[...word].flatMap((ch,i)=>{
      const x=(i-(word.length-1)/2)*s,y=.34+.73*s+(i%2)*.13;
      return [box(x,y,0,s*.96,2*y-.66,.61,colors[i%colors.length]),
        ...letters(ch,x,y,.34,s*.158,ivory)];
    }));
}
