// Adapted from Keepwork apps @15570b1d, official/apps/YanwuBiography.
// Source: index.html freeData (4c1882434a2c + 30ce7af2ae2e). Only the
// procedural library, rendering and page geometry are used in this reader.
import {APP_NAME} from '../brand-name.js';

export function drawJacket(ctx,cfg={},title='',name=''){
 const c=ctx, tau=Math.PI*2, sin=Math.sin,cos=Math.cos;
 let seed=757;
 function rand(){ seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296 }
 const base=/^#[0-9a-f]{6}$/i.test(cfg.color)?cfg.color:'#154941';
 const rgb=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));
 const mix=(u,v,t)=>'#'+rgb(u).map((a,i)=>Math.round(a*(1-t)+rgb(v)[i]*t).toString(16).padStart(2,'0')).join('');
 const [r,g,b]=rgb(base),value=r*.299+g*.587+b*.114,light=value>138;
 const sets=light?{gold:['#462907','#956120','#503417'],silver:['#18252f','#586778','#293543'],ivory:['#312619','#71513e','#4e3821']}:
 {gold:['#bd8a47','#ffeab4','#daa760'],silver:['#a2b5be','#f4fafb','#b4c9da'],ivory:['#e4cfb1','#fff7de','#f3e6c9']};
 const [lo,hi,mid]=(Object.hasOwn(sets,cfg.accent)?sets[cfg.accent]:sets.gold)
  .map(v=>mix(v,light?'#180f08':'#fffdf0',Math.max(0,1-Math.abs(value-138)/58)*(light?.68:.49)));
 const shadow=mix(base,'#080f17',light?.08:.35),edge=light?lo:hi;
 const tone=n=>mix(base,mid,n),style=cfg.motif||'hill';
 function group(x,y,angle,s,fn){c.save();c.translate(x,y);c.rotate(angle);c.scale(s,s);fn();c.restore()}
 function grad(x,y,x1,y1,stops){const a=c.createLinearGradient(x,y,x1,y1);stops.forEach(([k,v])=>a.addColorStop(k,v));return a}
 function ink(shape,fill,line,w=1,a=1){
  const p=typeof shape==='string'?new Path2D(shape):shape;
  const before=c.globalAlpha;c.globalAlpha=a*before;
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(line){c.strokeStyle=line;c.lineWidth=w;c.stroke(p)}
  c.globalAlpha=before
 }
 function line(x,y,X,Y,col,w=1,a=1){const p=new Path2D();p.moveTo(x,y);p.lineTo(X,Y);ink(p,null,col,w,a)}
 function dot(x,y,r,f,stroke,w,a){const p=new Path2D();p.arc(x,y,r,0,tau);ink(p,f,stroke,w,a)}
 function box(x,y,w,h,f,stroke,k=1){const p=new Path2D();p.rect(x,y,w,h);ink(p,f,stroke,k)}
 c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.fillStyle=base;c.fillRect(0,0,1254,1254);
 c.translate(130,24);c.scale(980/800,1027/1000);c.lineJoin='round';c.lineCap='round';
 const foil=grad(52,98,761,825,[[0,mid],[.17,hi],[.39,mid],[.52,hi],[.7,mid],[.82,lo],[1,hi]]);
 box(-10,-10,820,1020,grad(150,0,592,1050,[[0,tone(.095)],[.3,base],[.46,mix(base,shadow,.31)],[.67,base],[1,shadow]]));
 // A deterministic weave shared by every edition.
 if(!drawJacket.linen){
  const tile=document.createElement('canvas');tile.width=tile.height=144;
  const t=tile.getContext('2d'),px=t.createImageData(144,144);
  for(let y=0;y<144;y++)for(let x=0;x<144;x++){
   const i=(y*144+x)*4;
   const grain=(rand()-.5)*.95+sin(x*tau/4)*.45+cos(y*tau/3)*.39+sin((y+x)*tau/12)*.19;
   px.data[i]=px.data[i+1]=px.data[i+2]=grain>0?255:0;px.data[i+3]=Math.abs(grain)*(grain>0?15:28)
  }
  t.putImageData(px,0,0);drawJacket.linen=tile
 }
 seed=13366;
 box(0,0,800,1000,c.createPattern(drawJacket.linen,'repeat'));
 box(-3,-3,59,1006,grad(0,0,56,0,[[0,'#0004'],[.20,'#ffffff13'],[.45,'#0001'],[.58,'#0005'],[.67,'#ffffff1e'],[.76,'#0001'],[1,'#0000']]));
 for(const y of [89,104,896,911])line(0,y,27,y,mid,2,.75);
 line(28,0,28,1000,mid,1,.55);
 // A gilt illustration with tones derived from the dyed cloth underneath.
 c.save();c.beginPath();c.rect(72,61,680,878);c.clip();
 function cloud(x,y,s){
  group(x,y,0,s,()=>{
   ink('M-72 17h167c18 0 20-15 7-16c-8 0-10 8-4 9h4M-40 9H80M-4 2H78c15 0 12-20-3-18C71-44 30-47 19-23C6-28-3-22-4-14C-26-19-32 2-16 2C-7 2-7-8-15-6',null,mid,2.1,.85);
   line(10,25,125,25,mid,2,.7);
  })
 }
 function bird(x,y,s,a){
  group(x,y,a,s,()=>ink('M-27-9Q-10-9 0-1Q9-13 26-13Q11-8 3 3L6 6L0 5L-4 9L-3 3Q-10-5-27-9Z',edge))
 }
 const west=['plum','bamboo','sail'].includes(style),mx=west?254:578,my=style==='plain'?608:544;
 if(cfg.moon){
  const radius=style==='plain'?80:style==='sail'?65:58;
  dot(mx,my,radius+7,null,mid,1.1,.86);
  dot(mx,my,radius,grad(mx,my-radius,mx,my+radius,[[0,hi],[.55,mid],[1,lo]]));
  for(let i=0;i<24;i++){
   const y=(rand()-.5)*radius*1.85,w=Math.sqrt(radius*radius-y*y);
   line(mx-w*rand(),my+y,mx+w*rand(),my+y,base,1.3,.12)
  }
 }
 if(cfg.birds){
  const x=west?419:283,y=style==='lotus'||west?501:508;
  bird(x,y,.87,-.12);bird(x-53,y+25,.61,.15);bird(x+48,y+15,.55,-.27)
 }
 function wavelets(y,n,x0=72,x1=752){
  for(let i=0;i<n;i++){
   const x=x0+(x1-x0)*rand(),Y=y+(940-y)*rand();
   const length=8+rand()*74;
   line(x,Y,x+length,Y,mid,.7+rand()*.85,.12+rand()*.39)
  }
  if(cfg.moon)for(let i=0;i<40;i++){
   const U=rand(),Y=y+(940-y)*U;
   const x=mx+(rand()-.5)*(72+U*140);
   line(x,Y,x+13+rand()*42,Y,hi,1+rand()*1.6,.56)
  }
 }
 function pine(x,y,h,col){
  line(x,y,x-1,y-h,col,Math.max(1,h/23));
  for(let i=0;i<6;i++){
   const yy=y-h+h*i*.12,w=h*(i+3)*.023;
   ink('M'+(x-w)+' '+(yy+h*.23)+'l'+w+' '+(-h*.23)+'l'+w+' '+(h*.21)+'l'+(-w*.91)+' '+(-h*.052)+'Z',col)
  }
 }
 function ridge(points,bottom,shade,tree=0){
  const arr=[],p=new Path2D();
  for(let i=1;i<points.length;i++){
   const [x,y]=points[i-1],[X,Y]=points[i];
   for(let j=x;j<X;j+=3){
    const t=(j-x)/(X-x);
    const yy=y+(Y-y)*t+sin(j*.13+i)*3+sin(j*.33)*1.6+sin(j*.051+i)*6+(rand()-.5)*6;
    arr.push([j,yy]);p.lineTo(j,yy)
   }
  }
  const mass=new Path2D(p);mass.lineTo(arr[arr.length-1][0],bottom);mass.lineTo(arr[0][0],bottom);mass.closePath();
  ink(mass,grad(0,Math.min(...points.map(v=>v[1])),0,bottom,[[0,tone(shade)],[1,mix(base,shadow,.45)]]));
  c.save();c.clip(mass);
  for(let i=0;i<arr.length;i+=2){
   const [x,y]=arr[i],h=(bottom-y)*(.2+rand()*.8),a=sin(x*.042)*14+sin(x*.024)*31+20;
   ink('M'+x+' '+y+'q'+(a*.27)+' '+(h*.52)+' '+a+' '+h,null,hi,.8+rand(),.12+rand()*.23)
  }
  c.restore();ink(p,null,mid,1.9,.87);
  if(tree)for(const [x,y] of arr)if(rand()<.28)pine(x,y+4,tree*(.42+rand()*.76),rand()<.33?mid:tone(.56));
 }
 function water(){box(60,724,710,220,grad(0,724,0,944,[[0,tone(.24)],[1,shadow]]));wavelets(724,115)}
 function boat(x,y,size,junk){
  group(x,y,0,size,()=>{
   ink('M-87-24Q-49-9 70-19L96-32Q78-5 59-2Q-12 3-63-3Z',shadow,mid,3);
   ink('M-78-16Q-34-4 76-14',null,hi,1.6);
   if(junk){
    for(const [x,y,s] of [[-35,-15,.64],[18,-15,1]])group(x,y,0,s,()=>{
     line(-7,3,-7,-184,edge,4);line(-7,-169,-58,-3,mid,1.4);
     ink('M-5-169Q33-181 54-150Q76-84 59-19L-6-3Z',foil,edge,2);
     for(let j=0;j<7;j++)line(-5,-12-j*23,60-Math.pow((j-2)/3,2)*4,-25-j*21,shadow,1.6,.8);
     ink('M-8-180L-8-166L-54-178Z',light?'#ab3121':'#db754a')
    })
   }else{
    ink('M-39-13Q-39-50 1-40Q20-41 21-14Z',mid,edge,1.8);
    for(let j=0;j<4;j++)line(-21+j*10,-37,-18+j*10,-16,base,1.6);
    dot(47,-40,5,hi);ink('M37-45L47-51L59-44Z M35-16L41-35L51-35L58-18Z',edge);
    line(30,-64,84,6,edge,2.8)
   }
   for(let i=0;i<13;i++){const x=-92+rand()*145,Y=4+rand()*24;line(x,Y,x+rand()*53,Y,hi,1.8,.65)}
  })
 }
 function pavilion(x,y,s){
  group(x,y,0,s,()=>{
   for(const j of [-31,-18,18,31])line(j,0,j,-40,mid,4);
   ink('M-53-50Q-36-38 0-73Q32-38 53-50Q43-37 30-35H-30Q-44-37-53-50Z',shadow,hi,2.5);
   for(let j=-3;j<=3;j++)line(j*4,-59,j*11,-39,mid,1.3);
   line(0,-74,0,-82,hi,3);dot(0,-83,3,hi);
   line(-36,-12,36,-12,hi,2);line(-39,-2,39,-2,hi,3.2);
   for(let j=-5;j<6;j++)line(j*6,-12,j*6,-3,mid,1.5)
  })
 }
 function house(x,y,s){
  group(x,y,0,s,()=>{
   box(-44,-50,88,49,tone(.45),mid,2);
   ink('M-55-49L-33-76H30L55-49Z',shadow,edge,2);
   for(let j=-5;j<=5;j++)line(j*6,-74,j*9.6,-51,mid,1.1);
   box(-12,-33,24,33,shadow,mid,1.5);
   for(const u of [-29,29]){
    box(u-8,-32,16,18,hi,base,1.4);line(u,-32,u,-14,base,1);line(u-8,-24,u+8,-24,base,1);
   }
   ink('M-54-49Q0-42 54-49',null,mid,3)
  })
 }
 switch(style){
 case 'hill':
 case 'sail':
 case 'home':
  if(style!=='sail')cloud(147,593,.69);else cloud(652,542,.7);
  ridge([[56,662],[140,637],[210,656],[322,567],[365,596],[400,582],[512,671],[593,612],[622,626],[719,556],[780,605]],750,.36);
  ridge([[56,640],[142,589],[170,606],[205,601],[301,690],[378,700],[488,630],[565,695],[634,648],[780,701]],747,.27);
  water();
  if(style==='hill'){
   ridge([[29,819],[163,759],[223,714],[307,682],[342,707],[422,729],[521,787],[587,803]],806,.31,25);
   pavilion(304,690,.99);
   ridge([[513,753],[626,690],[713,653],[777,677]],758,.24,39);
   boat(477,866,.73,false);
  }else if(style==='sail'){
   ridge([[31,696],[93,667],[155,709],[263,742]],749,.27,24);
   ridge([[589,735],[644,680],[748,636],[790,657]],743,.27,28);
   boat(325,786,.52,true);boat(487,868,1.51,true);
  }else{
   ridge([[315,787],[432,739],[550,734],[614,680],[697,685],[772,632]],800,.27,27);
   for(let j=0;j<11;j++)pine(100+rand()*204,797,80+rand()*91,tone(.72));
   house(188,801,1.24);house(297,800,.93);house(530,777,1.18);house(636,773,1.48);
   ridge([[29,765],[163,801],[255,802],[353,786],[495,789],[550,773],[727,763],[790,759]],829,.18,7);
   ink('M204 852Q374 713 589 836L564 854Q383 737 240 863Z',shadow,hi,2.8);
   ink('M204 836Q374 699 589 820',null,mid,2.4);
   for(let j=0;j<=14;j++){let t=j/14,x=204+340*t+45*t*t,y=852-278*t+262*t*t;line(x,y,x,y-22,mid,2.4);dot(x,y-22,2.7,hi)}
  }
  ridge([[32,776],[135,833],[194,824],[284,886],[426,945],[473,966]],970,.25,26);
  ridge([[483,970],[580,918],[645,906],[721,837],[780,824]],973,.32,46);
  break;
 case 'lotus':{
  wavelets(799,51);
  function pad(x,y,a,s){
   group(x,y,a,s,()=>{
    ink('M4-8Q-29-80-140-45Q-193-13-140 12Q-129 39-93 33Q-20 72 44 33C104 43 177 20 154-16C140-64 47-53 25-42L12-4Z',tone(.21),mid,2.4);
    for(let j=0;j<31;j++){
     const angle=-1.35+j*.192;line(4,-6,147*cos(angle),44*sin(angle)-5,mid,1.1,.7)
    }
   })
  }
  pad(178,811,-.32,.96);pad(587,792,.1,.82);
  ink('M395 948Q418 805 371 698M508 952Q546 751 577 686M263 949Q297 878 217 818M616 931Q576 874 587 804',null,mid,4.3);
  function lotus(x,y,s,open){
   group(x,y,0,s,()=>{
    function petal(a,k,m){
     group(0,0,a,k,()=>{
      ink('M0 0C-22-4-66-71 0-135C12-101 79-55 0 0Z',tone(m),hi,2.4);
      for(let j=-3;j<=3;j++)ink('M0 0 Q'+j*19+' -56 0 -129',null,edge,1.1,.63);
     })
    }
    petal(0,1,.56);
    for(let j of [-1,1]){
     petal(j*(open?.54:.24),.94,.39);
     if(open){petal(j*1.23,1.11,.47);petal(j*.88,.89,.62);petal(j*1.55,.78,.38)}
    }
    petal(.12,.62,.72)
   })
  }
  lotus(370,740,1.32,true);lotus(575,689,.51,false);pad(700,924,-.19,1.1);pad(278,942,.03,1.53);break}
 case 'bamboo':{
  wavelets(844,27);
  function spray(x,y,a,s){
   group(x,y,a,s,()=>{
    ink('M0 0Q36-33 115-26',null,mid,2.4);
    for(const [xx,yy,ang,l] of [[25,-12,.91,.76],[31,-13,-.85,.78],[64,-23,-.6,1],[70,-23,.82,.93],[91,-26,.39,1.1],[105,-26,-.11,.81]])group(xx,yy,ang,l,()=>{
     ink('M0 0C37-14 84-1 100 14C60-4 29 14 0 0Z',foil);
     ink('M0 0Q38-4 79 7',null,shadow,.98,.8)
    })
   })
  }
  function bamboo(x,y,a,s){
   group(x,y,a,s,()=>{
    for(let j=0;j<5;j++){
     const k=-122*j;box(-10,k-119,20,116,tone(.31),mid,1.8);
     line(-4,k-117,-4,k-8,hi,2);line(-13,k,12,k,mid,5);
     line(-14,k-4,14,k-4,hi,2)
    }
   })
  }
  bamboo(625,1040,.22,.93);bamboo(527,1094,.15,.94);bamboo(113,1019,-.13,.61);
  spray(599,642,3.37,1.06);spray(617,529,3.8,.78);spray(697,722,2.34,1.26);spray(580,758,2.8,.86);spray(79,721,-.33,1.08);spray(93,866,.21,.95);spray(669,838,-.35,.88);
  spray(735,546,-2.73,.64);spray(747,495,-2.42,.52);
  for(const [j,k] of [[230,726],[311,819],[409,894],[448,703]])group(j,k,j*.042,.55,()=>ink('M0 0C37-14 84-1 100 14C60-4 29 14 0 0Z',foil));
  break}
 case 'plum':{
  cloud(168,674,.72);
  ink('M779 883L672 820L608 759L553 739L487 742L412 725L316 744L405 705L470 721L547 711L612 732L671 769L783 802Z',tone(.26),mid,3.1);
  ink('M764 831L672 801L602 743L548 726L481 730M732 838L643 790M605 745L570 741',null,mid,2);
  function bloom(x,y,s,k){
   group(x,y,.8*rand(),s,()=>{
    for(let j=0;j<5;j++)group(0,0,j*1.2566,1,()=>ink('M0 0C-37-25-10-51 1-42C24-49 36-18 0 0Z',k?foil:tone(.24),edge,2));
    for(let j=0;j<13;j++){const a=j*tau/13;line(0,0,cos(a)*16,sin(a)*16,k?base:hi,1.4);dot(cos(a)*16,sin(a)*16,2,k?base:hi)}
   })
  }
  for(const p of ['M707 806L649 708L601 665L594 585L548 538','M603 673L543 634L485 553L439 532','M518 614L472 605L393 564','M601 619L650 556L669 462','M466 730L371 672L314 661','M379 723L287 772L193 833L64 859','M303 761L190 780L137 750L58 738','M280 775L220 861L154 920L111 949','M344 744L308 835L324 892'])ink(p,null,mid,4);
  for(const [j,[x,y,s]] of [[650,709,.85],[609,658,1],[564,630,.56],[489,557,.47],[515,607,.55],[470,601,.43],[590,580,.5],[653,523,.62],[479,724,.72],[395,677,.72],[353,650,.43],[344,734,.56],[295,760,.77],[251,816,.82],[173,777,.53],[191,863,.68],[131,907,.64],[314,853,.51]].entries())bloom(x,y,s,j%3);
  for(const [x,y] of [[662,473],[556,540],[403,572],[443,534],[312,662],[153,923],[329,888],[122,750],[95,842]])dot(x,y,8,mid,edge,2);break}
 case 'plain':
  if(cfg.moon){dot(mx,my,99,null,mid,1.7);cloud(418,666,.9)}
  break;
 }
 c.restore();
 // Inside rule and folded fret corners.
 if(cfg.frame!=='none'){
  box(69,58,686,884,null,foil,cfg.frame==='double'?2.8:2);
  if(cfg.frame==='double'){
   box(60,49,704,902,null,foil,1.5);
   for(let i=0;i<4;i++){
    c.save();c.translate(i&1?764:60,i&2?951:49);c.scale(i&1?-1:1,i&2?-1:1);
    ink('M0 49H18V18H49V0M9 32H32V9',null,foil,2.3);c.restore()
   }
  }
 }
 const x=412;
 function type(t,y,fs,weight,space,limit,col,family){
  c.save();c.textAlign='center';c.textBaseline='middle';c.font=weight+' '+fs+'px '+family;
  const chars=Array.from(t),widths=chars.map(a=>c.measureText(a).width),w=widths.reduce((a,b)=>a+b,0)+(chars.length-1)*space;
  c.translate(x,y);c.scale(Math.min(1,limit/w),1);
  let k=-w/2;
  for(let j=0;j<chars.length;j++){
   const dx=k+widths[j]/2;c.fillStyle=light?'#ffffff51':'#02070c75';c.fillText(chars[j],dx,.03*fs);c.fillStyle=col;c.fillText(chars[j],dx,0);k+=widths[j]+space
  }
  c.restore()
 }
 const song='"Songti SC","STSong","Noto Serif CJK SC","SimSun",serif',kai='"STKaiti","KaiTi","Kaiti SC",'+song;
 type(String(cfg.brand||APP_NAME),137,24,500,11,230,foil,song);
 for(const s of [-1,1]){line(x+s*94,137,x+s*152,137,foil,1.6);dot(x+s*94,137,3,foil)}
 const text=Array.from(String(title||'').trim()||'我的往事').slice(0,24),n=text.length;
 if(n>9){
  const sep=text.findIndex((v,i)=>i>=n*.32&&i<n*.67&&'，、：。· '.includes(v));
  const split=sep<0?Math.ceil(n/2):sep+1,fs=Math.min(70,545/Math.max(split,n-split));
  type(text.slice(0,split).join(''),252-fs*.61,fs,600,3,597,edge,kai);
  type(text.slice(split).join(''),252+fs*.61,fs,600,3,597,edge,kai)
 }else type(text.join(''),249,Math.min(102,548/n),600,Math.max(5,22-n*2),610,edge,kai);
 const who=String(name||'').trim();
 if(who)type(who,374,35,500,6,560,light?lo:mix(hi,mid,.22),song);
 if(cfg.stamp){
  group(x,who?440:385,-.047,1,()=>{
   box(-23,-23,46,46,'#b23721',mid,1.15);box(-19,-19,38,38,null,'#fff1c4',1.1);
   c.font='700 28px '+song;c.fillStyle='#fff1c4';c.textAlign='center';c.textBaseline='middle';c.fillText('藏',0,0)
  })
 }
 c.restore()
}
