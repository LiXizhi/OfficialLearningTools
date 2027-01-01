// Adapted from Keepwork apps @15570b1d, official/apps/YanwuBiography.
// Source: index.html freeData (4c1882434a2c + 30ce7af2ae2e). Only the
// procedural library, rendering and page geometry are used in this reader.

export function installArchitecture({C,PI,S,asset,block,flat,front,mix,plus,quad,rod,scope,shade,size,tri}){
{
const soot='#3b4044',blue='#456375',roof='#526575',ash='#869390',timber='#764735',bark='#543830',oak='#b47346',sand='#dfb980',iv='#fff0c8',white='#fff7de',milk='#f2deb9',rust='#b25e41',brick='#be7553',red='#bb3831',scarlet='#e45437',gold='#e4a542',sun='#ffda77',jade='#30685d',sea='#50897e',aqua='#9ac0b3',sky='#96b3bd',leaf='#708744',sage='#a1af56',grass='#456e46',pink='#ef9990';
const sides=[-1,1],B=block,F=front,R=(a,b,r,c,t=r,n=5)=>rod(a,b,r,c,n,t),up=(x,y,z,r,h,c,t=r,n=8)=>R([x,y,z],[x,y+h,z],r,c,t,n),atp=(x,y,z,fn,q=0,r=0,a=0)=>scope([x,y,z],q,r,a,fn),row=(n,w,fn)=>{for(let i=0;i<n;i++)fn(w*((i+.5)/n-.5),i)},pair=f=>sides.forEach(f),ring=(n,f)=>{for(let i=0;i<n;i++)f(i*PI*2/n,i)},rot=(a,f)=>atp(0,0,0,f,a);
const arc=(x,y,z,r,h,c,a=0,b=PI*2,n=16)=>{for(let i=0;i<n;i++){let p=j=>[x+C(mix(a,b,j/n))*r,y+S(mix(a,b,j/n))*h,z];tri([x,y,z],p(i),p(i+1),c)}};
function wheel(x,y,z,r,c,t,n=16){
 const p=(i,u)=>[x+u*C(i*2*PI/n),y+u*S(i*2*PI/n),z];
 for(let i=0;i<n;i++)quad(p(i,r),p(i+1,r),p(i+1,r-t),p(i,r-t),c)
}
function star(x,y,z,r,c){let p=(i,s)=>[x+s*r*S(i*PI/5),y+s*r*C(i*PI/5),z];for(let i=0;i<10;i+=2)quad([x,y,z],p(i-1,.42),p(i,1),p(i+1,.42),c)}
function blob(x,y,z,w,h,l,c,n=7){
 let point=(i,a)=>[x+w*C(i*PI*2/n+a*.24)*(a?.86:1),y+(a?.38:-.28)*h,z+l*S(i*PI*2/n+a*.24)*(a?.86:1)];
 for(let i=0;i<n;i++){
  let a=point(i,0),b=point(i+1,0),d=point(i,1),e=point(i+1,1);
  tri([x,y-h,z],a,b,shade(c,.88));tri([x,y+h,z],d,e,shade(c,1.08));quad(a,b,e,d,i%3?c:shade(c,.94))
 }
}
function pillar(x,y,z,h,c,w=.13){B(x,y+h/2,z,w,h,w,c);B(x,y+.09,z,w*1.5,.18,w*1.5,ash);B(x,y+h-.12,z,w*1.55,.075,w*1.55,gold)}
function panel(x,y,z,w,h,c=blue,frame=iv,k=1){
 F(x,y,z+.012,w,h,frame);F(x,y,z+.023,w*.88,h*.86,c);F(x-w*.21,y+h*.16,z+.032,w*.38,h*.39,shade(c,1.23));
 row(k,w*k/(k+1),(u)=>F(x+u,y,z+.041,.035,h*.93,frame));F(x,y+h*.09,z+.047,w,.038,frame)
}
function windowed(w,y,l,n,c,h=.85,trim=iv){row(n,w,(x,i)=>panel(x,y,l,w/n*.72,h,i%4===1?shade(c,1.14):c,trim))}
function entry(x,y,z,w,h,d,c=timber,glazed=false){
 B(x,y+h*.5,z+.03,w+.1,h+.08,.075,iv);F(x,y+h*.5,z+.079,w,h,bark);F(x,y+h*.7,z+.082,w*.91,h*.5,sun);
 pair(s=>atp(x+s*w*.5,y,z+.09,()=>{
  B(-s*w*.25,h*.5,0,w*.49,h,.05,c);F(-s*w*.25,h*.71,.03,w*.38,h*.45,glazed?sky:shade(c,1.17));F(-s*w*.25,h*.22,.03,w*.38,h*.27,shade(c,.8));B(-s*w*.42,h*.45,.049,.047,.13,.04,gold)
 },s*d*1.23))
}
function stair(x,y,z,w,n=3){for(let i=0;i<n;i++)B(x,y+(i+1)*.055,z+.18*(n-i-.5),w-.08*i,.11*(i+1),.194,i%2?ash:'#c1b6a2')}
function rail(x,y,z,w,h=.52,c=red,n=8){
 for(let t of [.15,1])B(x,y+h*t,z,w,.062,.075,c);
 row(n+1,w*(n+1)/n,(u,i)=>B(x+u,y+h*.5,z,i%n?.035:.09,h+.05,.047,c))
}
function glow(x,y,z,d,s=.18){up(x,y-.08,z,.025,.19,timber);blob(x,y-.24,z,s,.23,s,d>.5?scarlet:red,8);for(let v of [-.04,-.44])up(x,y+v-.027,z,.09,.054,gold);B(x,y-.54,z,.045,.17,.045,red)}
function timepiece(x,y,z,r,d){
 arc(x,y,z,r,r,soot);arc(x,y,z+.011,.89*r,.89*r,iv);
 ring(12,a=>F(x+r*.74*S(a),y+r*.74*C(a),z+.017,.079*r,.079*r,timber));
 for(let a of [-1.1+.65*d, .6+2*PI*d])atp(x,y,z+.027,()=>F(0,r*.31,0,.073*r,.68*r,soot),0,0,a)
}
// Folded double pitch roof. A second fold at the lower edge profiles the tiles.
function pitch(y,w,l,h,c=roof,g=milk,n=12){
 pair(s=>{
  let p=(x,t)=>[x,y+h*(1-t),l*.5*s*t];
  tri(p(s*w*.466,0),[s*w*.466,y,-s*l*.5],p(s*w*.466,1),g);
  quad(p(-w/2,0),p(w/2,0),p(w/2,1),p(-w/2,1),c);
  let ridge=(x,t)=>plus(p(x,t),[0,.012,0]);
  row(n,w,(x,i)=>quad(ridge(x-.015,0),ridge(x+.015,0),ridge(x+.015,1),ridge(x-.015,1),shade(c,i%3?1.19:.8)));
  B(0,y,s*l/2,w+.06,.09,.095,shade(c,.77));pair(t=>R(p(w*t/2,0),p(w*t/2,1),.048,c,.048,4))
 });B(0,y+h,0,w+.13,.092,.13,c)
}
function eave(y,w,l,h,c=roof,n=10,cap=gold){
 for(let s of sides){
  let p=(x,t)=>[x*w*.5*(.68+.32*t),y+h*(1-t)**2+.17*Math.abs(x)**4*t,l*.5*t*s];
  for(let t of [0,.5])for(let i=0;i<n;i++){
   let a=i*2/n-1,b=a+2/n,A=p(a,t),D=p(a,t+.5),E=p(b,t+.5),G=p(b,t);quad(A,D,E,G,i%2?c:shade(c,1.07));
   if(t){const down=P=>plus(P,[0,-.095,0]);quad(D,E,down(E),down(D),shade(c,.73));tri(D,down(D),plus(down(D),[.045,0,.01*s]),cap)}
  }
  pair(v=>{
   let m=p(v,.5),e=p(v,1),a=p(v,0);
   tri(a,m,[v*w*.495,y,0],c);tri(m,e,[v*w*.495,y,0],c);
   R(a,m,.052,shade(c,1.2),.04,4);R(m,e,.04,shade(c,1.2),.04,4);R(e,plus(e,[.09*v,.12,.043*s]),.056,cap,.013,4)
  })
 }
 B(0,y+h,0,w*.74,.1,.12,c);pair(s=>B(s*w*.366,y+h+.065,0,.08,.17,.12,cap))
}
function roofCone(x,y,z,r,h,c,n=8){
 ring(n,(a,i)=>{
 const p=(u,k)=>[x+k*r*S(u),y+h*(1-k)**2,z+k*r*C(u)],b=a+2*PI/n;
 tri([x,y+h,z],p(a,.45),p(b,.45),c);quad(p(a,.45),p(b,.45),p(b,1),p(a,1),i%2?shade(c,.91):c);
 quad(p(a,1),p(b,1),plus(p(b,1),[0,-.081,0]),plus(p(a,1),[0,-.081,0]),gold);
 });up(x,y+h,z,.075,.2,gold,.025,6)
}
function awning(x,y,z,w,l,c,d,n=9){
 atp(x,y,z,()=>{row(n,w,(u,i)=>{
 let a=i%2?iv:c;B(u,0,l/2,w/n,.052,l,a);F(u,-.073,l,w/n,.14,a);arc(u,-.137,l,w/(2*n),.055,a,PI,PI*2,6)
 })},0,.42-.22*d)
}
function plinth(w,l,h=.14,c=ash){B(0,h/2,0,w,h,l,c)}
function walls(w,h,l,c,trim=ash){
 B(0,h/2,0,w,h,l,c);B(0,.13,0,w+.07,.265,l+.07,trim);B(0,h-.061,0,w+.105,.122,l+.105,trim)
}
function sideWindows(w,l,y,n=2,c=blue,h=.85){pair(s=>atp(w*s/2,y,0,()=>windowed(l,0,0,n,c,h),s*PI/2))}
function roofFlat(w,h,l,c=iv){B(0,h,0,w+.18,.13,l+.18,c);flat(0,h+.07,0,w-.12,l-.12,ash)}
function flue(x,y,z,h,w=.35,c=rust){B(x,y+h/2,z,w,h,w,c);B(x,y+h,z,w*1.3,.115,w*1.3,milk);flat(x,y+h+.06,z,w*.82,w*.82,soot)}
function sign(x,y,z,w,h,text,bg=red,ink=iv){
 B(x,y,z,w,h,.072,bg);let t=Math.min(.83*h,w/(text.length+.5));
 row(text.length,t*text.length,(u,i)=>{
 let glyph=letters[text[i]];
 for(let j=0;j<glyph.length;j+=4){let [a,b,c,e]=Array.from(glyph.slice(j,j+4),v=>parseInt(v,20));F(x+u+(a+.5*c-9)*t/18,y+(9-b-.5*e)*t/18,z+.04,t*c/18,t*e/18,ink)}
 })
}
function flag(x,y,z,h,d){up(x,y,z,.026,h,ash);let p=(i,v)=>[x+i*.24,y+h-.09-.55*v+i*.009,z+S(i*1.45+d*3)*.076];for(let i=0;i<4;i++)quad(p(i,0),p(i,1),p(i+1,1),p(i+1,0),scarlet);star(x+.16,y+h-.23,z+.094,.086,sun)}
function wash(x,y,z,w,d){
 R([x-w/2,y,z],[x+w/2,y,z],.013,soot,.013,4);
 row(5,w,(u,i)=>atp(x+u,y,z,()=>{
 let c=[red,sky,white,jade,gold][i],t=w/5;
 if(i===3){pair(s=>F(.145*t*s,-.33,0,.27*t,.62,c));F(0,-.08,0,.55*t,.16,c)}
 else{F(0,-.23,0,.61*t,.45,c);F(0,-.09,0,.85*t,.13,c);F(0,-.39,.006,.61*t,.023,iv)}
 pair(s=>B(.19*t*s,0,0,.029,.064,.03,oak))
 },0,-.11-.29*S(d*4+i),.04*C(i+d*3)))
}
const old=(name,f)=>asset(name,'古建民居',f),rural=(name,f)=>asset(name,'乡间院落',f),shop=(name,f)=>asset(name,'街巷店铺',f),town=(name,f)=>asset(name,'学校与车站',f),work=(name,f)=>asset(name,'厂房与楼宇',f),west=(name,f)=>asset(name,'中西洋楼',f),plant=(name,f)=>asset(name,'树木与田园',f),street=(name,f)=>asset(name,'街头设施',f);
function house(d,w,h,l,c,tiles,trim,style=0){
 walls(w,h,l,c,trim);pitch(h,w+.38,l+.4,.73,tiles,c);
 pair(s=>{
 let x=s*w*.3;panel(x,h*.55,l/2,w*.24,h*.43,style?jade:blue,style?timber:iv,3);
 B(x,h*.315,l/2+.048,w*.26,.075,.14,trim);B((w*.5-.08)*s,h/2,l/2+.03,.091,h,.1,trim)
 });entry(0,.08,l/2,.77,1.46,d,style?red:timber);stair(0,0,l/2,1.15,1);sideWindows(w,l,h*.55,2,blue,.75)
}
old('江南白墙民居',(d=0)=>{
 house(d,4,2.08,2.56,white,roof,ash,1);
 atp(-2.63,0,-.26,()=>{walls(1.5,2.96,2.08,iv);pitch(2.96,1.94,2.36,.53,soot,iv);for(let y of [1.01,2.38])panel(0,y,1.04,1,.72,blue,timber,3);rail(0,2.04,1.24,1.38,.34,timber,5);B(0,2,1.16,1.57,.08,.34,timber)});
 glow(1.75,2,1.49,d)
});
old('马头墙老宅',(d=0)=>{
 house(d,3.8,2.21,2.4,iv,soot,ash,1);
 pair(s=>{for(let i=-2;i<=2;i++){
 let h=3.38-.38*Math.abs(i);B(s*1.95,h/2,i*.59,.18,h,.61,white);B(s*1.95,h,i*.59,.31,.115,.72,roof);
 if(i)B(s*1.95,h+.088,i*.59+Math.sign(i)*.26,.28,.137,.115,soot)
 }glow(s*.72,2.18,1.45,d)})
});
old('京城四合院',(d=0)=>{
 plinth(6,5.36,.065,'#d8b98b');
 atp(0,.064,-1.64,()=>house(d,5.2,1.74,1.6,brick,roof,timber,1));
 pair(s=>{atp(2.1*s,.065,.6,()=>house(d,2.62,1.56,1.16,milk,roof,timber,1),-s*PI/2);
 B(s*1.79,.55,2.4,2.35,1,.17,ash);B(s*1.79,1.08,2.4,2.43,.12,.38,roof)});
 atp(0,.06,2.39,()=>{walls(1.6,1.72,.2,ash);entry(0,.08,.1,1.12,1.48,d,red);eave(1.76,2.19,1.02,.45,roof,5)})
});
old('胡同院门',(d=0)=>{
 walls(4.25,1.99,.45,ash,roof);B(0,2,0,4.43,.18,.66,roof);
 for(let j=0;j<6;j++)pair(s=>row(4,1.06,(x,i)=>F(s*1.56+x,.31+j*.29,.234,.218,.22,(i+j)%3?'#909690':'#748382')));
 B(0,1.25,.14,2.23,2.5,.59,milk);entry(0,.21,.44,1.59,2,d,red);
 pair(s=>{pillar(.995*s,.18,.55,2.48,timber,.18);glow(.94*s,2.45,.86,d)});
 stair(0,0,.45,2.21,2);eave(2.68,2.91,1.64,.59);sign(0,2.375,.54,.83,.35,'福',red,sun)
});
old('青瓦祠堂',(d=0)=>{
 plinth(5.46,3.5,.34);stair(0,0,1.75,2.68);atp(0,.34,-.27,()=>{walls(4.6,2.41,2.15,milk,timber);entry(0,0,1.075,1.42,2.05,d,red);
 pair(s=>panel(s*1.52,1.22,1.075,1.21,1.7,timber,oak,4))});
 row(4,5.95,x=>pillar(x,.34,1.5,2.44,red,.196));B(0,2.69,1.48,5,.29,.22,jade);
 eave(2.86,5.99,4.05,1);sign(0,2.55,1.69,1.46,.52,'宗祠',soot,gold);pair(s=>glow(s*1.85,2.52,1.7,d))
});
old('朱红牌楼',(d=0)=>{
 pair(s=>{for(let j=0;j<2;j++){
 let x=s*(1.16+1.61*j),h=j?2.77:3.73;pillar(x,0,0,h,red,.235);B(x,.258,0,.46,.52,.71,ash);B(x,h-.2,0,.58,.18,.44,gold)
 }B(s*1.95,2.5,0,1.6,.44,.24,jade);eavePart(s);glow(s*1.94,2.28,0,d)});
 function eavePart(s){atp(s*2.13,2.79,0,()=>eave(0,1.88,1.23,.36,sea,5))}
 B(0,3.29,0,2.51,.74,.39,jade);for(let y of [2.93,3.65])B(0,y,0,2.94,.13,.44,red);
 eave(3.77,3.61,1.89,.75,sea);sign(0,3.31,.25,1.77,.53,'长安',soot,sun)
});
old('湖心亭',(d=0)=>{
 up(0,0,0,1.77,.28,ash,1.77,6);stair(0,0,1.47,1.51,2);
 ring(6,(a,i)=>rot(a,()=>{pillar(0,.27,1.35,2.26,red,.145);rot(PI/6,()=>{if(i!==5)rail(0,.29,1.17,1.27,.57,timber,4);B(0,2.42,1.17,1.47,.22,.13,jade)})}));
 roofCone(0,2.56,0,2.22,1.31,roof,6);glow(0,2.55,0,d,.24)
});
old('六角宝塔',(d=0)=>{
 up(0,0,0,1.41,.21,ash,1.31,6);
 for(let j=0;j<5;j++){
 let y=.21+j*1.1,r=1.17-j*.13;up(0,y,0,r,.83,milk,r,6);
 ring(6,a=>rot(a+PI/6,()=>{F(0,y+.42,r*.87+.01,r*.44,.54,red);F(0,y+.45,r*.87+.019,r*.32,.43,j%2?blue:timber);F(r*.45,y+.42,r*.87+.013,.067,.8,rust)}));
 roofCone(0,y+.83,0,r+.49,j===4?.9:.59,roof,6)
 }up(0,6.31,0,.11,.58,gold,.012)
});
old('水乡戏台',(d=0)=>{
 plinth(4.34,2.68,.62,timber);stair(-1.61,0,1.3,.92,5);B(0,.62,0,4.48,.114,2.78,oak);
 B(0,1.87,-1.11,4.31,2.48,.21,red);
 arc(0,1.89,-.97,.92,.92,gold);arc(0,1.89,-.96,.84,.84,iv);sign(0,1.89,-.91,1.1,1.09,'戏',red,sun);
 pair(s=>{for(let z of [-1,.98])pillar(2*s,.64,z,2.43,red,.19);rail(s*1.51,.67,1.18,1.05,.51,jade,5);glow(1.68*s,2.84,1.27,d);
 for(let i=0;i<4;i++)B(s*(1.9-i*.19+d*.11*i),1.94+i*.164,.43,.238,2.26-i*.324,.24,i%2?red:'#9c3731')});
 B(0,2.98,1.01,4.36,.26,.27,jade);eave(3.17,5.37,3.65,.87,roof)
});
old('沿河茶楼',(d=0)=>{
 walls(4.18,3.93,2.65,iv,timber);entry(0,.13,1.33,1.18,1.59,d,timber,true);
 pair(s=>panel(s*1.33,1,1.33,1.09,1.18,blue,timber,4));windowed(4.04,3.08,1.33,4,timber,1.34,oak);
 for(let y of [1.9,3.9])B(0,y,1.55,4.48,.13,.79,timber);
 rail(0,2,1.84,4.28,.65,timber,14);row(4,5.38,x=>pillar(x,0,1.81,3.91,rust));
 eave(4,5.23,4.29,.95);sign(0,1.87,2.03,1.68,.6,'茶楼',jade,sun);
 pair(s=>{glow(s*1.55,3.8,1.94,d);glow(s*1.56,1.83,1.92,d)});sideWindows(4.18,2.65,2.97)
});
old('拱形石桥',(d=0)=>{
 for(let i=0;i<18;i++){
 let p=(k,z,t)=>{let x=k/9-1;return [x*3,t?1.61-.92*x*x:1.17*Math.sqrt(Math.max(0,1-2*x*x)),z]};
 for(let t of [0,1])quad(p(i,-.76,t),p(i,.76,t),p(i+1,.76,t),p(i+1,-.76,t),t?milk:ash);
 pair(s=>{
 let z=s*.76;quad(p(i,z,0),p(i+1,z,0),p(i+1,z,1),p(i,z,1),i%2?'#b6ad99':'#c5bda8');
 if(!(i%2)){let a=p(i,z,1),b=p(i+2,z,1);B(a[0],a[1]+.26,z,.108,.61,.112,iv);R(plus(a,[0,.5,0]),plus(b,[0,.5,0]),.064,milk,.064,4)}
 })
 }
 pair(s=>{B(3,.95,s*.76,.11,.59,.11,iv);for(let i=0;i<4;i++)B(s*(3.1+i*.2),.073*(4-i),0,.202,.146*(4-i),1.55,ash)})
});
rural('竹楼',(d=0)=>{
 pair(s=>{row(5,4.1,x=>up(x,0,s*1.27,.077,3.07,oak));R([s*1.66,0,-1.27],[0,1.19,-1.27],.052,bark)});
 B(0,1.17,0,3.74,.17,2.88,oak);B(0,2.1,-.31,3.44,1.84,1.92,sand);row(24,3.43,x=>F(x,2.1,.66,.017,1.84,oak));
 entry(-.68,1.23,.66,.93,1.52,d,timber);panel(.78,2.2,.66,1.1,.73,jade,timber,3);rail(.6,1.22,1.38,2.39,.47,oak);
 stair(-1,0,1.42,.83,11);pitch(3,4.48,3.5,1.08,oak,sand,26)
});
rural('黄土窑洞',(d=0)=>{
 B(0,1.43,0,6.15,2.86,2.54,sand);row(3,6,(x,i)=>{
 for(let [r,c,z] of [[.91,milk,1.3],[.8,timber,1.32],[.69,i===1?blue:jade,1.34]]){
 F(x,.78,z,r*2,1.56,c);arc(x,1.56,z,r,r,c,0,PI)}
 row(5,1.4,u=>F(x+u,1.83,1.35,.045,.82,oak));F(x,1.56,1.36,1.43,.08,oak);entry(x,.05,1.35,1.32,1.42,d,timber,true);
 ring(14,a=>{if(a<=PI)F(x+.854*C(a),1.56+.854*S(a),1.375,.05,.054,oak)})
 });flue(-2.2,2.86,-.47,.74);B(0,2.86,0,6.32,.17,2.81,oak)
});
rural('草顶农舍',(d=0)=>{
 house(d,3.5,1.78,2.3,sand,'#c18d3b',timber);
 row(38,3.88,(x,i)=>R([x,2.53,0],[x,1.64+.057*S(i),1.45],.057,i%3?sand:gold,.039,4));
 flue(1.2,1.9,-.52,.93,.33);up(-1.89,0,1.22,.34,.61,oak,.41);up(-1.89,.61,1.22,.36,.27,gold,.033)
});
rural('红砖瓦房',(d=0)=>{
 house(d,4.21,2.1,2.6,brick,red,milk);flue(-1.33,2.4,-.53,1.04,.32,rust);
 pair(s=>{for(let i=0;i<3;i++)row(4,1.12,(x,j)=>F(x+s*1.27+i%2*.12,.333+.109*i,1.32,.23,.086,(j+i)%2?rust:'#d28b62'));
 B(.5*s,.94,1.34,.117,1.55,.04,red)});star(0,1.83,1.33,.175,red)
});
rural('晒谷粮仓',(d=0)=>{
 for(let i=0;i<2;i++)atp(i*2.16-1,0,i*.53,()=>{
 up(0,0,0,1,.31,ash,.94,12);up(0,.31,0,.87,1.82,sand,.96,14);
 for(let k=0;k<6;k++)up(0,.38+k*.33,0,.892+k*.017,.05,oak,.895+k*.017,12);
 up(0,2.11,0,1.18,.91,gold,.068,15);entry(0,.64,.962,.7,.79,d,oak);stair(0,0,.92,.89,5)
 })
});
rural('村口水井',(d=0)=>{
 for(let k=0;k<4;k++)ring(12,(a,i)=>rot(a+.25*(k%2),()=>B(0,.1+k*.19,.85,.445,.19,.25,(k+i)%3?ash:'#b4b3a1')));
 up(0,.42,0,.73,.05,blue);pair(s=>pillar(s*.88,0,0,2.45,oak));pitch(2.44,2.73,1.73,.62,roof,sand);
 R([-1.1,1.62,0],[1.1,1.62,0],.119,timber,.119,9);
 let y=.49+.53*d;up(0,y,0,.218,.35,oak,.26);up(0,y+.34,0,.256,.03,soot);
 pair(s=>R([s*.25,y+.31,0],[0,y+.53,0],.018,bark));R([0,y+.53,0],[0,1.66,0],.019,timber);
 atp(1.13,1.62,0,()=>{B(0,.18,0,.08,.45,.09,oak);B(.15,.38,0,.34,.09,.1,oak)},0,6*d)
});
rural('茅草牛棚',(d=0)=>{
 row(4,5.2,x=>pair(s=>pillar(x,0,s*1.09,1.93,oak)));
 pitch(1.95,4.88,3,.63,gold,sand,26);B(0,.95,-1.12,3.94,1.89,.11,timber);
 row(18,3.9,(x,i)=>B(x,.93,-1.04,.194,1.78,.09,i%2?sand:oak));
 rail(.62,0,1.13,2.61,.96,oak,9);atp(-1.95,0,1.13,()=>rail(.65,0,0,1.3,.96,oak,4),-1.39*d);
 row(3,2.13,x=>{up(x+.62,0,.18,.47,.45,gold);up(x+.62,.45,.18,.45,.41,sand,.06)})
});
rural('木板谷磨',(d=0)=>{
 walls(3.2,2.4,2.82,oak,timber);pitch(2.4,3.65,3.23,1.19,roof,oak);
 row(18,3.17,x=>F(x,1.21,1.42,.021,2.28,timber));entry(-.63,0,1.42,1.34,1.97,d,oak);panel(.83,1.47,1.42,1,.83,soot,iv);
 atp(1.75,1.02,0,()=>mill(d,.96),PI/2);row(3,1.32,x=>up(x+.98,0,1.92,.22,.6,sand,.17))
});
function mill(d,r){atp(0,0,0,()=>{pair(s=>wheel(0,0,s*.18,r,oak,.11,24));ring(12,a=>atp(0,0,0,()=>{B(0,r*.48,0,.077,r,.09,timber);B(0,r*.98,0,.225,.074,.58,oak)},0,0,a));R([0,0,-.53],[0,0,.41],.127,bark)},0,0,d*PI*1.63)}
rural('田头水车',(d=0)=>{
 atp(0,1.5,0,()=>mill(d,1.4));pair(s=>{pair(t=>R([s*.91,0,t*.42],[0,1.6,t*.42],.086,timber));B(0,.15,s*.42,2.55,.19,.14,oak)});
 B(-1.91,1.85,0,.92,.16,.39,oak);pair(s=>B(-1.91,1.95,s*.19,.92,.15,.06,timber))
});
rural('土墙篱笆院',(d=0)=>{
 plinth(5.22,4,.06,sand);atp(0,.06,-.67,()=>house(d,4.66,1.94,2.25,'#d0a36c',roof,timber));
 pair(s=>{rail(1.59*s,.04,1.88,1.93,.76,oak);atp(2.49*s,0,.68,()=>rail(0,.05,0,2.41,.76,oak),PI/2)});
 atp(-.61,.05,1.88,()=>rail(.61,0,0,1.22,.81,timber,6),-1.36*d);up(1.9,.06,1,.38,.48,oak,.4);up(1.9,.54,1,.39,.4,gold,.03)
});
// Counters, stock, shutters and signage vary by trade.
function stock(x,y,z,w,n,books=false){
 B(x,y-.08,z,w+.14,.15,.43,timber);
 row(n,w,(u,i)=>{let c=[red,jade,gold,iv,sea,brick][i%6],h=.19+.08*(i%3);
 B(x+u,y+h/2,z,w/n*.84,h,.22,c);F(x+u,y+.068,z+.115,w/n*.83,.041,books?iv:gold);
 if(!books)B(x+u,y+h+.03,z,w/n*.52,.06,.12,soot)})
}
function frontShop(d,label,c,trim,mode=0){
 let w=mode===2?5.03:3.89,z=1.18,h=mode===1?3.96:2.57;
 walls(w,h,z*2,c,trim);sideWindows(w,2.36,1.19);
 if(mode===1){windowed(w-.1,3.27,z,3,blue,.88);pitch(h,w+.42,2.81,.68,roof,c);rail(0,2.79,z+.22,w-.26,.44,trim,9)}
 else if(mode===3)pitch(h,w+.39,2.91,.79,roof,c);else roofFlat(w,h,2.36);
 if(mode===2){entry(0,.05,z,1.41,1.88,d,trim,true);pair(s=>panel(s*1.62,1.05,z,1.46,1.56,blue,iv,2))}
 else {entry(-1.06,.04,z,1.1,1.83,d,trim,true);panel(.66,1.08,z,1.94,1.51,blue,iv,2);B(.66,.35,z+.11,2.02,.119,.28,trim)}
 if(label)sign(0,2.28,z+.096,w-.17,.685,label,trim,iv);pair(s=>pillar(s*(w/2-.075),0,z+.11,2.55,trim,.126))
}
shop('老式供销社',(d=0)=>{
 frontShop(d,'供销合作社',milk,red,2);pair(s=>stock(1.65*s,.53,1.37,1.34,5));B(0,1.91,1.6,5.28,.1,.92,iv);star(0,3.06,.1,.34,red);B(0,2.77,.024,.09,.48,.09,ash)
});
shop('弄堂小卖部',(d=0)=>{
 frontShop(d,'小卖部',sand,jade,1);awning(.51,1.94,1.28,2.67,.91,red,d);
 for(let y of [.5,.99])stock(.64,y,1.43,1.92,7);B(-1.69,.38,1.88,.88,.76,.69,white);B(-1.69,.76,1.88,.95,.11,.76,sea);sign(-1.69,.46,2.24,.74,.35,'冰',white,red)
});
shop('街角理发店',(d=0)=>{
 frontShop(d,'理发店',aqua,blue);awning(.53,1.91,1.27,2.58,.67,blue,d);
 for(let i=0;i<12;i++)up(-1.87,.59+.105*i,1.57,.132,.106,[white,red,white,blue][i%4]);
 for(let y of [.51,1.91])blob(-1.87,y,1.57,.175,.153,.175,ash);
 arc(.62,1.17,1.26,.5,.57,oak);arc(.62,1.17,1.275,.46,.531,sky)
});
shop('国营照相馆',(d=0)=>{
 frontShop(d,'照相馆',brick,soot,1);
 row(3,1.74,(x,i)=>{let a=x+.66;F(a,1.05,1.27,.51,.82,milk);F(a,1.09,1.28,.428,.62,i===1?sea:ash);arc(a,1.19,1.304,.127,.146,sand);arc(a,.81,1.31,.189,.184,soot,0,PI)});
 B(-1.41,3.15,1.65,.94,.59,.27,soot);B(-1.41,3.48,1.65,.45,.19,.27,soot);arc(-1.41,3.14,1.8,.243,.243,iv);arc(-1.41,3.14,1.81,.19,.19,blue)
});
shop('邮电所',(d=0)=>{
 frontShop(d,'邮电所',iv,jade,2);atp(-2.11,0,1.9,()=>size(.69,.69,.69,()=>mail(d)));R([1.91,2.4,0],[1.91,4,0],.048,soot);
 for(let y of [3.39,3.75])B(1.91,y,0,.74,.057,.055,ash);B(0,1.95,1.64,2.44,.128,1.1,jade)
});
shop('新华书店',(d=0)=>{
 frontShop(d,'新华书店',milk,red,2);pair(s=>{for(let y of [.48,.92,1.36])stock(s*1.63,y,1.39,1.34,8,true)});awning(0,1.91,1.25,5,.87,red,d,13)
});
shop('早点铺',(d=0)=>{
 frontShop(d,'早点铺',sand,rust,3);awning(.52,1.92,1.24,2.83,1.27,gold,d);
 B(.73,.431,1.83,2.19,.86,.78,timber);B(.73,.87,1.83,2.33,.08,.82,sand);
 for(let i=0;i<4;i++)up(1.27,.92+.16*i,1.8,.397,.142,oak);
 up(1.27,1.56+.17*d,1.8,.425,.1,sand,.33);
 row(3,.85,x=>blob(x+.19,1.04,1.9,.129,.116,.12,white));glow(-1.53,1.93,1.51,d)
});
shop('百货大楼',(d=0)=>{
 frontShop(d,'',milk,rust,2);B(0,4.23,0,4.97,3.35,2.35,sand);roofFlat(5,5.96,2.41);
 for(let y of [3.46,5.07]){windowed(4.82,y,1.18,6,blue,1.24);sideWindows(5,2.36,y,3);B(0,y-.68,1.29,5.08,.117,.25,iv)}
 row(7,5.63,x=>B(x,4.29,1.28,.102,3.39,.191,iv));sign(0,2.27,1.59,4.26,.595,'百货大楼',rust,iv);B(0,1.94,1.66,5.49,.14,1.07,red);flag(-1.86,6,0,1.42,d)
});
shop('中药铺',(d=0)=>{
 frontShop(d,'中药铺',iv,timber,3);pair(s=>glow(1.59*s,1.96,1.58,d));row(6,1.72,(x,i)=>{for(let j=0;j<5;j++){F(x+.66,.56+.24*j,1.27,.254,.21,(i+j)%2?oak:timber);F(x+.66,.56+.24*j,1.28,.125,.064,iv)}});
 sign(-2.24,1.72,1.32,.59,.68,'药',red,iv);B(-2.17,2.14,1.27,.79,.066,.09,timber)
});
shop('老电影院',(d=0)=>{
 walls(6,3.61,3.12,milk,rust);row(3,3.56,x=>entry(x,.21,1.56,1.02,1.76,d,red,true));stair(0,0,1.56,3.95,2);
 pair(s=>{B(2.41*s,2.18,1.53,.94,4.36,.48,rust);B(2.41*s,4.36,1.53,1.12,.114,.68,iv);panel(2.41*s,1.14,1.78,.66,1.42,jade)});
 B(0,3.971,1.61,3.21,.891,.22,milk);B(0,2.09,2,5.88,.28,1.61,red);sign(0,2.87,1.73,3.89,1.07,'电影院',red,sun);star(0,3.99,1.73,.49,red);
 row(24,5.57,x=>arc(x,2.11,2.82,.055,.055,sun,0,2*PI,6))
});
shop('街边修理铺',(d=0)=>{
 frontShop(d,'修理铺',brick,blue,3);awning(.23,1.91,1.29,3.35,1.17,sea,d);
 for(let i=0;i<2;i++){let x=.32+i*.98;wheel(x,.57,1.98,.56,soot,.115);ring(9,a=>R([x,.57,1.98],[x+C(a)*.47,.57+S(a)*.47,1.98],.012,ash,.012,3))}
});
shop('报刊亭',(d=0)=>{
 walls(2.32,2.46,1.47,jade);roofFlat(2.58,2.51,1.7,jade);F(0,1.23,.766,2.07,1.54,soot);sign(0,2.25,.8,2.22,.5,'报刊亭',jade);
 awning(0,2,.76,2.52,.72,jade,d);B(0,.82,.98,2.45,.16,.65,iv);
 for(let i=0;i<2;i++)row(5,2.02,(x,j)=>{let y=.31+i*.38;F(x,y,1.04,.37,.47,(j+i)%2?iv:milk);F(x,y+.147,1.07,.32,.08,i?red:blue);F(x-.06,y-.04,1.07,.15,.19,ash)});
 stock(0,.92,1,2.09,8,true);sideWindows(2.32,1.47,1.45,1)
});
shop('露天菜摊',(d=0)=>{
 pair(s=>pair(t=>pillar(s*1.55,0,t*.65,2.15,oak,.091)));awning(0,2.46,-.9,3.65,2.08,sea,d,11);
 B(0,.41,0,3.11,.81,1.29,oak);B(0,.85,0,3.35,.11,1.51,sand);
 row(4,3.12,(x,j)=>{B(x,.98,0,.72,.19,1.28,timber);row(3,1.22,u=>pair(s=>blob(x+.154*s,1.14,u,.155,.151,.19,[sage,scarlet,gold,grass][j],5)))})
});
shop('临街裁缝铺',(d=0)=>{
 frontShop(d,'裁缝铺',milk,sea,1);wash(0,3.27,1.58,3.46,d);
 row(6,1.83,(x,i)=>{up(x+.67,.46,1.48,.138,.91+i%3*.16,[red,jade,sky,iv,gold,pink][i]);up(x+.67,1.37+i%3*.16,1.48,.055,.051,timber)})
});
// Multi-storey houses and public buildings. The floor spacing is shared.
function floors(n,w,l,c,k,trim=iv,pane=blue,side=2){
 let h=n*1.47;walls(w,h,l,c,trim);
 for(let i=0;i<n;i++){
 let y=.84+1.47*i;windowed(w,y,l/2,k,pane,.89,trim);sideWindows(w,l,y,side,pane,.85);
 B(0,y+.61,0,w+.11,.104,l+.14,trim)
 }roofFlat(w,h,l,trim)
}
function lobby(d,w,h,z,c,trim,label=''){
 B(0,h/2,z,w,h,.96,c);B(0,h,z,w+.25,.19,1.13,trim);entry(0,.16,z+.49,w*.65,1.61,d,trim,true);
 stair(0,0,z+.51,w,2);if(label)sign(0,2.13,z+.55,w-.07,.59,label,c,trim)
}
town('乡村小学',(d=0)=>{
 walls(5.67,2.37,2.42,milk,brick);pitch(2.4,6.26,3.28,.87,rust,milk);
 pair(s=>{panel(s*1.7,1.24,1.21,1.53,1.21,jade,timber,3);pillar(2.65*s,0,1.48,2.38,timber)});
 entry(0,.04,1.22,1.04,1.72,d,jade);B(0,2.09,1.36,2.22,.13,.41,rust);B(0,2.02,1.54,2.08,.065,.09,iv);flag(-2.36,0,2.1,3.76,d);
 sideWindows(5.67,2.42,1.21)
});
town('红砖教学楼',(d=0)=>{
 floors(3,7.31,2.51,brick,7);lobby(d,2.12,4.98,1.46,iv,rust,'教学楼');
 timepiece(0,4.05,2,.61,d);pair(s=>{for(let y of [1.51,2.98]){B(2.31*s,y,1.56,2.58,.11,.7,iv);rail(2.31*s,y,1.86,2.42,.52,jade,5)}});
 flag(-.05,5,1.37,1.47,d)
});
function gates(d,c,cap,school){
 pair(s=>{let x=1.47*s;B(x,1.28,0,.55,2.56,.51,c);B(x,2.57,0,.72,.18,.71,cap);
 blob(x,2.82,0,.176,.235,.175,iv);B(2.64*s,.57,0,1.82,1.14,.26,c);B(2.64*s,1.19,0,1.86,.104,.32,cap);
 atp(s*1.22,0,.04,()=>{rail(-.6*s,.08,0,1.19,1.35,cap,7);B(-.6*s,.54,0,1.16,.26,.057,cap)},1.38*s*d)});
 if(school){B(0,2.59,0,3.21,.56,.39,c);B(0,2.88,0,3.78,.115,.76,cap);for(const s of [-1,1])B(s*.77,2.57,.222,1.03,.062,.067,iv);timepiece(0,2.68,.32,.305,d)}
 else{sign(-2.61,.63,.18,1.76,.51,'创业园',iv,jade);B(1.5,2.18,0,1.92,.141,1.39,jade);panel(1.5,1.69,.26,.5,.89,blue)}
}
town('学校大门',(d=0)=>gates(d,brick,soot,true));
town('校园图书馆',(d=0)=>{
 floors(3,6.43,3.25,milk,6,rust);B(0,2.53,1.91,3.82,5.07,.68,sand);B(0,2.51,2.3,3.51,4.74,.126,blue);
 row(4,4.24,x=>pillar(x,.21,2.52,4.39,iv,.248));stair(0,0,2.57,4.46,3);
 entry(0,.32,2.49,1.51,1.73,d,jade,true);sign(0,4.7,2.55,4.18,.68,'图书馆',iv,rust);
 tri([-2.34,5.04,2.56],[2.34,5.04,2.56],[0,5.97,2.56],rust);star(0,5.4,2.59,.23,iv)
});
town('学生宿舍',(d=0)=>{
 floors(4,5.78,2.47,milk,5,sea);for(let y of [1.49,2.96,4.43]){B(0,y,1.52,6,.145,.7,iv);rail(0,y,1.81,5.83,.53,sea,10)}
 wash(1.13,4.17,1.72,2.75,d);entry(-2.31,.04,1.29,.93,1.34,d,jade);flue(-2.04,5.91,0,.764,.68,iv)
});
town('少年宫',(d=0)=>{
 floors(2,5.46,2.29,aqua,5);lobby(d,2.6,3.58,1.28,iv,red,'少年宫');up(0,3.61,1.3,1.29,.78,sky,.153,12);
 star(0,4.43,1.61,.48,red);pair(s=>flag(2.29*s,3,0,1.43,d));
 row(5,2.42,x=>F(x,3,1.79,.31,.68,sea))
});
town('乡镇卫生院',(d=0)=>{
 floors(2,5,2.66,white,4,sea);lobby(d,1.89,3.51,1.39,white,jade,'卫生院');
 for(let s of [.26,1])B(0,2.99,1.92,s,1.02/s*.26,.093,red);
 B(0,1.81,2.25,2.51,.11,1.03,sea)
});
town('老火车站',(d=0)=>{
 floors(2,7.38,2.71,brick,7);pitch(2.98,7.92,3.17,.876,rust,milk);lobby(d,2.98,4.27,1.68,iv,red);sign(0,2.56,2.24,2.72,.55,'火车站',iv,red);timepiece(0,3.49,2.187,.602,d);
 B(0,1.89,2.18,7.95,.152,2.01,sea);row(6,8.98,x=>pillar(x,0,3.03,1.86,sea));flag(-.31,4.28,1.45,1.52,d)
});
town('长途汽车站',(d=0)=>{
 walls(5.9,2.89,3.15,milk,jade);roofFlat(6,2.89,3.34,sea);sign(0,2.53,1.65,4.25,.61,'汽车站',sea);
 row(3,3.22,x=>entry(x,0,1.58,.96,1.84,d,sea,true));pair(s=>panel(2.24*s,1.18,1.58,1,.96,blue));
 B(0,2.05,2.59,6.59,.17,2.58,iv);row(4,7.84,(x,i)=>{pillar(x,0,3.67,2,jade);B(x,1.75,3.79,.53,.31,.096,gold);star(x,1.75,3.85,.11,red)})
});
town('铁路值班室',(d=0)=>{
 walls(2.72,2.46,2.33,sand,brick);pitch(2.46,3.49,3.28,.64,roof,sand);sideWindows(2.72,2.33,1.71,3,blue,1.03);
 panel(.5,1.57,1.18,1.48,1.07,jade,iv,3);entry(-.76,.04,1.18,.86,1.91,d,sea,true);timepiece(.41,.51,1.19,.31,d);
 flue(.72,2.69,-.21,.95,.24);pair(s=>pillar(s*1.46,0,1.49,2.46,timber))
});
work('红砖厂房',(d=0)=>{
 walls(5.8,2.91,3.21,rust,brick);pitch(2.93,6.19,3.57,.83,roof,brick);
 sideWindows(5.8,3.21,1.65,3,blue,1.54);pair(s=>{panel(1.93*s,1.62,1.61,1.37,1.61,blue,milk,3);B(2.69*s,1.47,1.71,.19,2.91,.24,brick)});
 entry(0,.02,1.62,1.91,2.46,d,jade);star(0,2.72,1.63,.224,red);flue(2.13,2.99,-.67,1.54,.49)
});
work('锯齿顶车间',(d=0)=>{
 walls(6.32,2.43,3.36,sand,rust);sideWindows(6.32,3.36,1.34,3);
 row(4,6.32,x=>{
 quad([x-.79,2.45,1.73],[x+.79,3.38,1.73],[x+.79,3.38,-1.73],[x-.79,2.45,-1.73],roof);
 tri([x-.79,2.45,1.73],[x+.79,3.38,1.73],[x+.79,2.45,1.73],brick);
 atp(x+.79,2.89,0,()=>windowed(3.4,0,0,3,blue,.86),PI/2);panel(x,1.24,1.69,1.19,1.34,jade,iv,3)
 });entry(-2.39,0,1.78,1.39,2.04,d,blue)
});
work('烟囱锅炉房',(d=0)=>{
 house(d,3.45,2,2.11,brick,roof,ash);atp(2.32,0,-.41,()=>{
 up(0,0,0,.72,.66,soot,.68,12);up(0,.64,0,.61,5.06,rust,.38,12);
 for(let i=0;i<7;i++)up(0,.78+i*.72,0,.626-i*.032,.105,i<5?brick:iv,.621-i*.032,12);
 up(0,5.64,0,.438,.19,soot);up(0,5.845,0,.33,.027,bark);R([-.87,.69,0],[0,.69,0],.18,ash)
 })
});
work('厂区水塔',(d=0)=>{
 ring(4,a=>rot(a+PI/4,()=>{R([0,0,1.33],[0,3.55,.89],.126,ash);for(let y of [.37,1.89])R([0,y,1.29-y*.11],[1.13-y*.12,y+1.44,0],.074,ash)}));
 up(0,3.38,0,.92,.68,ash,1.46,14);up(0,4,0,1.46,1.41,milk,1.46,14);
 for(let y of [4,4.39,5.34])up(0,y,0,1.485,.121,red,1.485,14);up(0,5.45,0,1.59,.53,roof,.127,14);
 pair(s=>up(.141*s,0,1.57,.029,5.48,soot));for(let i=0;i<20;i++)B(0,.22+i*.27,1.57,.33,.033,.046,soot)
});
work('工人俱乐部',(d=0)=>{
 walls(5.93,3.06,3.47,brick,iv);pitch(3.06,6.27,3.91,.92,red,milk);lobby(d,2.97,3.57,1.89,iv,rust,'俱乐部');
 pair(s=>{panel(2.16*s,1.48,1.74,1.06,1.94,blue,iv,2);pillar(1.36*s,0,2.65,3.46,rust,.19)});
 B(0,3.52,2.45,3.36,.17,.99,iv);star(0,3.02,2.42,.44,red);sideWindows(5.93,3.47,1.57,3,blue,1.75)
});
work('筒子楼',(d=0)=>{
 floors(3,6.17,2.27,sand,6,brick);pitch(4.49,6.64,2.85,.77,roof,sand);
 for(let y of [1.51,2.98]){B(0,y,1.58,6.34,.128,.91,ash);rail(0,y,1.96,6.12,.56,sea,10)}
 row(5,7.58,x=>pillar(x,0,1.93,4.47,milk));wash(-1,2.68,1.79,3.33,d);entry(1.52,.01,1.19,.82,1.34,d,sea)
});
work('老式家属楼',(d=0)=>{
 floors(4,5.17,2.52,brick,5,milk);lobby(d,1.26,6.17,1.43,sand,sea);
 for(let y of [2.43,3.91,5.37]){panel(0,y,1.92,.76,.76,blue);pair(s=>{B(1.66*s,y-.46,1.47,1.63,.14,.66,iv);B(1.66*s,y-.23,1.78,1.66,.37,.13,sand)})}
 wash(-1.61,4.32,1.74,1.76,d)
});
work('新村公寓',(d=0)=>{
 floors(4,5.03,2.81,milk,4,sea);pitch(5.99,5.28,3.29,.91,red,milk);entry(0,0,1.44,.98,1.47,d,sea,true);
 pair(s=>{B(2.16*s,3,1.6,.78,6,.42,sand);for(let y of [.83,2.31,3.79,5.27])panel(2.16*s,y,1.82,.73,.97,jade)});
 B(0,1.51,1.99,1.65,.12,1.28,red);flue(1.35,6.46,.17,.93,.33)
});
work('阳台高层住宅',(d=0)=>{
 floors(8,4.62,2.85,iv,4,milk,blue,1);lobby(d,1.13,12.29,1.53,sky,iv);
 for(let j=0;j<8;j++){let y=.24+j*1.47;pair(s=>{B(1.46*s,y,1.73,1.71,.113,.61,milk);B(1.46*s,y+.32,1.98,1.69,.54,.1,sea);F(1.46*s,y+.57,2.05,1.69,.054,white)})}
});
function tower(n,w,l,c,trim){
 let h=n*.91;walls(w,h,l,c,trim);
 for(let i=1;i<=n;i++)B(0,i*.91-.04,0,w+.109,.091,l+.108,trim);
 for(let s=0;s<4;s++)rot(s*PI/2,()=>{
 let width=s%2?l:w,z=(s%2?w:l)/2;
 row(6,width,(x,i)=>{B(x,h/2,z+.032,.06,h,.088,trim);F(x+width/26,h/2,z+.025,width*.052,h-.15,shade(c,1.13))})
 });B(0,h+.31,0,w*.51,.63,l*.63,ash)
}
work('玻璃写字楼',(d=0)=>{
 tower(12,3.73,3.43,'#608499',sky);lobby(d,2.57,2.34,2.02,sky,blue);up(.63,11.49,0,.05,1.52,ash,.024);B(0,2.28,2.57,4,.19,1.73,iv)
});
work('现代研发楼',(d=0)=>{
 atp(1.63,0,-.64,()=>tower(7,3.27,2.97,sea,aqua));atp(-1.48,0,.46,()=>tower(5,3.61,2.88,sky,iv));
 lobby(d,2.61,2.58,1.69,iv,blue,'研发楼');pair(s=>pillar(1.18*s,0,2.51,2.46,ash));B(0,2.59,2.22,3.07,.15,1.34,iv)
});
work('创业园大门',(d=0)=>gates(d,white,blue,false));
work('城市商场',(d=0)=>{
 tower(4,6.18,3.6,sky,iv);lobby(d,3,2.63,2.09,red,iv,'购物中心');
 pair(s=>{B(2.4*s,2.01,1.99,1.16,4.02,.47,iv);F(2.4*s,2.27,2.24,.97,2.75,s>0?sea:gold);star(2.4*s,2.99,2.25,.327,iv)});awning(0,1.87,2.51,3.41,.85,red,d)
});
work('城市电视塔',(d=0)=>{
 ring(3,a=>rot(a,()=>R([0,0,1.67],[0,4.14,.36],.215,iv,.126,8)));up(0,0,0,.53,9.42,ash,.17,10);
 for(let [y,r] of [[3.86,1.66],[8.07,1.05],[10.46,.45]]){
 blob(0,y,0,r,r,r,red,14);up(0,y-.16,0,r*1.02,.32,blue,r*1.02,16);
 for(let v of [-.18,.16])up(0,y+v,0,r*1.06,.062,iv,r*1.06,16)
 }up(0,8.76,0,.174,4.61,milk,.023);for(let i=0;i<4;i++)up(0,10.93+i*.57,0,.14-.027*i,.22,red)
});
function arch(x,y,z,w,h,c,trim){
 F(x,y,z,w,h,trim);arc(x,y+h/2,z,w*.5,w*.5,trim,0,PI);
 F(x,y,z+.01,w*.77,h*.91,c);arc(x,y+h*.45,z+.011,w*.385,w*.385,c,0,PI);
 F(x,y+h*.445,z+.025,w*.84,.046,trim);F(x,y+.19*w,z+.024,.047,h+w*.25,trim)
}
west('海派石库门',(d=0)=>{
 floors(2,4.34,2.28,brick,4,milk);pitch(2.99,4.77,2.84,.92,roof,brick);flue(-1.57,3.34,-.34,1,.37);
 B(0,1.19,1.44,2.22,2.37,.57,ash);entry(0,.1,1.73,1.64,1.97,d,soot);
 pair(s=>pillar(s,.02,1.75,2.21,milk,.19));B(0,2.26,1.72,2.46,.17,.41,milk);
 tri([-1.23,2.35,1.9],[0,2.97,1.9],[1.23,2.35,1.9],iv);arc(0,2.54,1.93,.15,.15,ash)
});
west('南洋骑楼',(d=0)=>{
 floors(3,3.86,2.84,aqua,3,milk);entry(0,0,1.45,1.37,1.48,d,sea,true);
 B(0,3.04,1.95,3.91,2.72,1.23,milk);row(4,4.9,x=>pillar(x,0,2.43,1.76,iv,.226));
 for(let y of [2.38,3.65]){row(3,3.72,x=>arch(x,y,2.58,.83,.71,jade,iv));rail(0,y-.44,2.79,3.82,.419,sea,11);B(0,y-.45,2.66,4.11,.105,.51,iv)}
 B(0,4.47,2.03,4.21,.167,1.92,sea);arc(0,4.49,2.78,.71,.62,iv,0,PI);arc(0,4.51,2.79,.35,.31,sea,0,PI)
});
west('花园洋房',(d=0)=>{
 floors(2,4.28,2.81,iv,4,brick);pitch(2.99,4.81,3.35,1.29,rust,iv);flue(-1.51,3.56,.29,1.41,.422);
 atp(1.24,0,1.31,()=>{up(0,0,0,.82,3.71,sand,.82,8);up(0,3.7,0,1.02,1.74,red,.053);
 for(let y of [.91,2.59])ring(8,a=>rot(a+PI/8,()=>arch(0,y,.772,.47,.87,blue,iv)))});
 entry(-.69,.22,1.42,1.1,1.77,d,timber,true);stair(-.69,0,1.41,1.52,2);awning(-.73,2.02,1.47,1.89,.81,sea,d)
});
west('欧式钟楼',(d=0)=>{
 walls(2.56,5.77,2.56,brick,iv);for(let y of [2.1,3.81,5.72])B(0,y,0,2.88,.179,2.88,milk);
 ring(4,a=>rot(a,()=>{pair(s=>{pillar(1.17*s,0,1.32,5.78,iv,.144);arch(.48*s,2.76,1.29,.56,.9,blue,iv)});timepiece(0,4.81,1.34,.75,d)}));
 entry(0,.06,1.32,1.39,1.89,d,timber,true);atp(0,5.81,0,()=>up(0,0,0,2.12,2.46,sea,.14,4),PI/4);up(0,8.21,0,.1,.63,gold,.034)
});
west('红顶小教堂',(d=0)=>{
 atp(0,0,0,()=>{walls(4.24,2.71,3.21,iv,brick);pitch(2.75,4.67,3.74,1.56,red,milk);pair(s=>row(4,4.1,x=>arch(x,1.37,1.61,.74,1.36,blue,brick)))},PI/2);
 wallsTower();function wallsTower(){atp(0,0,2.13,()=>{walls(1.35,4.13,1.39,milk,iv);entry(0,.04,.71,.93,1.85,d,timber);arch(0,3.08,.72,.77,.99,blue,iv);
 atp(0,4.13,0,()=>up(0,0,0,1.22,1.96,red,.058,4),PI/4);B(0,6.31,0,.085,.81,.085,gold);B(0,6.39,0,.52,.085,.085,gold)})}
});
west('西式联排住宅',(d=0)=>{
 row(3,6.57,(x,i)=>atp(x,0,.121*i,()=>{
 floors(2,2.16,2.63,[brick,milk,sky][i],2,iv,blue,1);atp(0,2.99,0,()=>pitch(0,2.89,2.23,1.19,roof,milk),PI/2);
 arch(0,3.34,1.379,.51,.41,jade,iv);entry(-.51,.076,1.35,.71,1.34,d,[red,blue,jade][i]);flue(.6,3.21,-.41,1.13,.25)
 }))
});
west('海岸灯塔',(d=0)=>{
 up(0,0,0,1.36,.48,ash,1.19,12);for(let i=0;i<6;i++)up(0,.48+i*.88,0,1.09-i*.074,.882,i%2?red:iv,1.016-i*.074,12);
 up(0,5.75,0,.97,.17,soot,.97,14);blob(0,6.36,0,.455,.535,.455,d>.44?sun:gold);
 ring(10,a=>rot(a,()=>{up(0,5.86,.57,.042,1,blue);up(0,5.87,.91,.026,.41,soot);R([0,6.24,.91],[.534,6.24,.736],.036,soot)}));
 up(0,6.84,0,.85,.69,roof,.054,12);entry(0,.35,1.072,.56,1.14,d,timber);stair(0,0,1.09,.81,3)
});
west('风车磨坊',(d=0)=>{
 up(0,0,0,1.62,3.9,milk,.89,12);up(0,3.89,0,1.39,1.54,rust,.16,12);entry(-.19,0,1.64,.92,1.53,d,timber);
 R([0,3.73,.67],[0,3.73,1.81],.171,timber);
 ring(4,a=>atp(0,3.73,1.76,()=>{B(0,1.49,0,.108,3.23,.16,timber);F(.321,1.95,.032,.54,2.26,iv);row(9,2.21,u=>F(.286,1.96+u,.061,.61,.037,oak));B(.571,1.95,.036,.047,2.33,.063,oak)},0,0,a+.57+d*PI));
 arc(0,3.73,1.87,.26,.26,red)
});
// Fold each leaf along its midrib. Branches lean with the opening page.
function blade(x,y,z,w,h,c,a,q=.65){
 atp(x,y,z,()=>{let lo=[0,0,0],hi=[0,h,0],m=[0,h*.56,w*.35];
 pair(s=>{let p=[s*w,h*.48,-.06*w];tri(lo,m,p,s>0?c:shade(c,.81));tri(m,p,hi,s>0?c:shade(c,.87))})},a,q)
}
function tree(d,kind,c){
 let droop=kind===2,h=kind===1?4.5:kind===4?2.21:3.12;
 R([0,0,0],[-.134,h*.41,.08],.256,bark,.166,8);R([-.134,h*.41,.08],[.141,h,.04],.178,timber,.054,7);
 ring(6,a=>R([0,.41,0],[.57*C(a),.052,.51*S(a)],.124,timber,.023));
 let n=kind===4?9:kind===1?15:9;
 for(let i=0;i<n;i++){
 let a=i*2.4,b=i/n,r=(kind===1?.97:kind===4?1.5:1.37)*(1.05-b**(kind===3?5:2)),y=h*(.64+.54*b)+.17*S(a*7),x=r*C(a)+.17*d,z=r*S(a);
 let mid=[x*.59-.08,y-.55,z*.45],tip=[x,y,z];
 R([-.09,h*(.31+.46*b),.03],mid,.122,timber,.067);R(mid,tip,.074,oak,.039);
 if(kind===4||kind===5){
  for(let j=0;j<4;j++){let u=x+C(j*2.4)*.33,v=y+.26*S(j*5),w=z+.29*S(j*2.4);blob(u,v,w,.37,.32,.34,j%2?c:shade(c,1.17),6);if(kind===4)blob(u-.09,v+.06,w+.31,.111,.109,.106,iv,5);else ring(4,a=>blade(u,v,w,.161,.64,gold,a))}
 }else{
 let r=kind===1?.64:kind===6?.68:kind===3?1.03:.92;
 blob(x,y,z,r,droop?.44:kind===3?.65:r*.86,r*.89,i%3?c:shade(c,1.14),8);
 if(droop){ring(6,(a,j)=>{
 let A=[x+.5*C(a),y,z+.54*S(a)],B=plus(A,[.17*d,-.85,.05]),D=plus(B,[.31*d,-.81-.61*S(i+j)**2,.05]);
 for(let [u,v] of [[A,B],[B,D]]){tri(u,plus(u,[.105,0,.04]),v,j%2?leaf:sage);tri(v,plus(v,[.084,0,.03]),u,sage)}
 })}
 if(kind===6)ring(5,a=>{blob(x+.56*S(a),y-.35,z+.54*C(a),.16,.13,.16,scarlet,6);blade(x+.56*S(a),y-.25,z+.54*C(a),.084,.24,grass,a)});
 if(kind===0||kind===1)ring(7,a=>blade(x+r*.78*S(a),y+.04,z+r*.78*C(a),.149,.44,kind?sun:sage,a,1.02))
 }
 }
}
plant('村口老槐树',(d=0)=>tree(d,0,leaf));
plant('金黄银杏',(d=0)=>tree(d,1,gold));
plant('河畔垂柳',(d=0)=>tree(d,2,sage));
plant('梧桐树',(d=0)=>tree(d,3,'#7e9246'));
plant('桃花树',(d=0)=>tree(d,4,pink));
plant('红枫',(d=0)=>tree(d,5,'#c3452a'));
plant('苍松',(d=0)=>{
 up(0,0,0,.186,4.24,bark,.032);for(let i=0;i<6;i++){
 let r=1.29-.166*i;up(0,.65+.62*i,0,r,1.32,i%2?grass:jade,.052,9);
 ring(9,a=>rot(a,()=>tri([-.29,.81+.62*i,r*.83],[.29,.81+.62*i,r*.83],[0,.39+.62*i,r*1.08],i%2?jade:grass)))
 }
});
plant('竹丛',(d=0)=>{
 row(7,1.59,(x,i)=>atp(x,0,.39*S(i*2.4),()=>{
 let h=2.68+1.53*C(i*1.76)**2;up(0,0,0,.068,h,leaf,.036,5);
 for(let j=1;j<8;j++){let y=j*h/8;up(0,y,0,.074-.004*j,.045,sage,.074-.004*j,5);
 if(j>2){let a=j*2.4+i;R([0,y,0],[.38*S(a),y+.31,.38*C(a)],.023,grass,.011,3);for(let u of [-.58,0,.58])blade(.38*S(a),y+.31,.38*C(a),.079,.57,u===0?sage:grass,a+u,1.6+.39*S(i))}}
 },0,0,-x*.32+.067*d))
});
plant('白杨林',(d=0)=>{
 row(5,4.51,(x,i)=>atp(x,0,.5*S(i*2),()=>{let h=2.7+.82*S(i);up(0,0,0,.119,h,ash,.061);
 for(let j=0;j<4;j++)blob(.14*S(j+d),h-.69+j*.68,0,.56-j*.06,.96,.52,j%2?leaf:sage,7)}))
});
plant('香蕉树',(d=0)=>{
 for(let k=0;k<2;k++)atp(k-.51,0,k*.56,()=>{
 let h=1.63+k*.73;up(0,0,0,.157,h,oak,.103);
 ring(11,(a,i)=>blade(0,h-.13,0,.351,1.33+.56*S(i)**2,i%2?grass:sage,a,.32+.145*i+.12*d));
 for(let j=0;j<3;j++)ring(5,a=>blade(.064*S(a),h-.72+j*.18,.24+.08*C(a),.067,.39,gold,a,1.15))
 })
});
plant('柿子树',(d=0)=>tree(d,6,leaf));
plant('向日葵丛',(d=0)=>{
 row(7,3.74,(x,i)=>{let y=1.11+.87*S(4*i)**2,z=.54*C(i*4);up(x,0,z,.04,y,grass);
 pair(s=>blade(x,y*(.45+s*.13),z,.21,.73,leaf,s*PI/2,1.35));
 atp(x,y,z,()=>{ring(13,a=>atp(0,0,0,()=>blade(0,0,0,.088,.39,gold,0,.084),0,0,a));arc(0,0,.081,.215,.215,timber);ring(8,a=>arc(.136*S(a),.136*C(a),.09,.021,.02,sun,0,2*PI,5))},.36*S(i+d),-.33)
 })
});
plant('荷花池',(d=0)=>{
 up(0,0,0,1.93,.078,sea,1.93,20);for(let i=0;i<14;i++){
 let a=i*2.41,r=.41+1.15*i/14,x=r*C(a),z=r*S(a),h=.13+i%4*.055;
 up(x,.07,z,.026,h,grass);atp(x,h+.065,z,()=>up(0,0,0,.373,.061,i%2?leaf:jade,.468,10),a,.125);
 if(i%3===0){up(x,h,z,.028,.49,grass);ring(10,(a,k)=>blade(x,h+.41,z,.164,.44,k%2?pink:'#ffd4bc',a,.42+d*.71+k%2*.3));blob(x,h+.56,z,.135,.15,.135,gold)}
 }
});
function field(d,type){
 plinth(4.6,2.8,.117,type===0?leaf:oak);
 row(5,2.65,(z,j)=>{
 B(0,.151,z,4.51,.095,.39,type===0?sage:timber);
 row(type===1?6:9,4.42,(x,i)=>{
 let y=.21,h=(type===1?1.58:.689)+.28*S(i*2+j)**2;
 if(type===1){up(x,y,z,.034,h,leaf,.021,4);for(let k=0;k<6;k++)blade(x,y+k*h/8,z,.11,.55,k%2?leaf:sage,k*2,1);blob(x+.07,y+.71,z,.085,.261,.096,gold,5)}
 else {ring(6,(a,k)=>blade(x,y,z,type?.147:.048,type?.39:h,k%2?sage:leaf,a,type?1:.36));
 if(!type)R([x,y+h*.65,z],[x+.246*d,y+h+.27,z+.085],.059,(i+j)%3?gold:sun,.018,4);else if(i%2)blob(x,.28,z,.098,.131,.1,scarlet,4)}
 })
 })
}
plant('稻田',(d=0)=>field(d,0));plant('玉米地',(d=0)=>field(d,1));plant('菜畦',(d=0)=>field(d,2));
plant('葡萄架',(d=0)=>{
 pair(s=>{pair(t=>pillar(s*1.66,0,t*.87,2.14,oak));B(0,2.17,.86*s,3.91,.128,.139,timber)});
 row(10,3.82,(x,i)=>{B(x,2.24,0,.093,.086,2.41,oak);row(4,2.25,(z,j)=>{blade(x,2.27,z,.271,.69,i%2?leaf:grass,i+j,1.31);
 if((i+j)%3===0){for(let k=0;k<4;k++)blob(x+.09*S(k),2.09-.117*k,z+.1*C(k),.114,.123,.118,k%2?'#633855':'#795474',5)}})})
});
plant('花坛',(d=0)=>{
 up(0,0,0,1.67,.31,brick,1.69,16);up(0,.31,0,1.79,.12,milk,1.79,16);up(0,.43,0,1.64,.05,timber,1.64,16);
 for(let i=0;i<30;i++){let a=i*2.4,r=1.52*Math.sqrt(i/30),x=r*S(a),z=r*C(a),y=1.12-.22*r;
 ring(4,b=>blade(x,.47,z,.122,.49,leaf,b,.73));up(x,.48,z,.021,y-.48,grass,.015,4);blob(x,y,z,.166,.142,.162,[red,sun,pink,iv][i%4],5)}
});
street('街边长椅',(d=0)=>{
 pair(s=>{pair(t=>B(.98*s,.34,.28*t,.096,.68,.11,soot));B(.98*s,.57,0,.135,.089,.91,soot);B(.98*s,1,-.35,.087,.88,.083,soot);B(.98*s,.89,0,.1,.075,.71,soot);B(.98*s,.74,.29,.071,.26,.082,soot)});
 row(5,.87,(z,i)=>B(0,.65,z,2.73,.091,.143,i%2?oak:brick));row(3,.58,(a,i)=>B(0,1.22+a,-.29,2.74,.153,.069,i%2?oak:brick))
});
street('梧桐路灯',(d=0)=>{
 up(0,0,0,.252,.145,soot);up(0,.146,0,.179,.74,blue,.113);up(0,.86,0,.101,2.85,soot,.057);pair(s=>{
 R([0,3.09,0],[s*.66,3.76,0],.045,soot);B(.33*s,3.71,0,.71,.074,.092,blue);
 up(s*.67,3.69,0,.144,.16,soot,.217);blob(s*.67,4.07,0,.269,.345,.269,d>.46?sun:iv,9);up(.67*s,4.29,0,.249,.18,soot,.021)
 });up(0,3.64,0,.073,.54,soot,.027);blob(0,4.18,0,.099,.134,.099,gold)
});
street('老电线杆',(d=0)=>{
 up(0,0,0,.17,5.28,ash,.091,9);for(let y of [4.27,4.93]){B(0,y,0,2.28,.12,.135,timber);row(4,2.48,x=>{up(x,y,0,.052,.34,soot);for(let i=0;i<3;i++)up(x,y+.13+i*.082,0,.098,.063,iv,.082,6)})}
 B(0,2.04,.158,.31,.41,.077,gold);tri([-.124,1.94,.21],[.124,1.94,.21],[0,2.21,.21],soot);R([0,3.82,0],[.71,4.24,0],.034,soot)
});
function mail(d){
 up(0,0,0,.438,.131,soot);up(0,.135,0,.267,.46,jade,.174);up(0,.59,0,.431,1.17,jade,.431,12);
 for(let y of [.58,1.65,1.76])up(0,y,0,.475,.095,sea,.475,12);up(0,1.82,0,.532,.26,jade,.09,12);
 F(0,1.47,.444,.61,.116,soot);B(0,1.56,.462,.682,.067,.159,gold);sign(0,1.12,.45,.61,.41,'邮',jade,sun);
 atp(-.244,.82,.435,()=>{B(.245,0,0,.493,.231,.048,sea);B(.414,0,.039,.068,.058,.042,gold)},-1.28*d)
}
street('邮筒',(d=0)=>mail(d));
function stop(){
 up(0,0,0,.268,.11,ash);up(0,.11,0,.05,2.85,jade);B(0,1.77,.011,1.04,1.32,.116,iv);sign(0,2.24,.081,1.06,.39,'车站',jade);
 row(6,.86,(u,i)=>{F(0,1.6+u,.074,.85,.031,sea);F(-.32,1.65+u,.075,.126,.051,red)});
 arc(0,2.85,.064,.451,.451,jade);arc(0,2.85,.079,.379,.379,iv);F(0,2.86,.094,.521,.367,sea);F(0,2.91,.1,.432,.155,sky);pair(s=>arc(.173*s,2.64,.115,.067,.067,soot))
}
street('公交站牌',stop);
street('公交候车亭',(d=0)=>{
 plinth(5.2,1.93,.162,ash);pair(s=>{pillar(s*2.09,.15,-.51,2.68,jade);B(s*1.07,1.54,-.5,1.97,2.16,.098,sky)});
 B(0,2.81,0,4.91,.168,2.05,sea);sign(0,2.76,1.06,3.38,.461,'公共汽车',jade);
 row(3,.75,z=>B(-.49,.761,.17+z,2.87,.105,.201,oak));pair(s=>B(-.49+s,.49,.17,.119,.56,.63,soot));
 atp(1.87,.16,.42,()=>size(.71,.71,.71,stop))
});
street('红绿灯',(d=0)=>{
 up(0,0,0,.28,.16,ash);up(0,0,0,.147,2.85,blue,.087);B(0,3.14,0,.755,1.95,.402,soot);
 row(3,1.84,(y,i)=>{arc(0,y+3.14,.216,.257,.257,bark);arc(0,y+3.14,.228,.209,.209,i===Math.round(2-2*d)?[sea,sun,scarlet][i]:[jade,'#947747','#733f37'][i]);B(0,y+3.39,.301,.511,.053,.43,soot)})
});
street('宣传栏',(d=0)=>{
 pair(s=>pillar(1.79*s,0,0,2.59,sea));B(0,1.61,0,3.55,1.64,.17,jade);pitch(2.57,4.22,.856,.33,red,milk);
 sign(0,2.17,.099,3.27,.428,'宣传栏',red);row(4,3.19,(x,i)=>{F(x,1.39,.104,.71,.97,i%2?iv:milk);F(x,1.71,.115,.54,.131,red);row(4,.56,y=>F(x,1.29+y,.122,.49,.043,blue))})
});
street('街角电话亭',(d=0)=>{
 plinth(1.58,1.51);pair(s=>{pair(t=>pillar(.656*s,0,t*.648,2.58,red));atp(s*.643,1.21,0,()=>panel(0,0,0,1.23,2.13,sky,red,2),s*PI/2)});
 B(0,1.17,-.623,1.28,2.27,.108,red);B(0,1.4,-.38,.64,.91,.383,jade);F(0,1.62,-.152,.49,.201,iv);B(-.261,1.289,-.132,.113,.523,.147,soot);
 sign(0,2.39,.682,1.44,.423,'电话',red);B(0,2.65,0,1.52,.183,1.48,red);atp(-.58,0,.63,()=>{panel(.58,1.14,0,1.15,2.08,sky,red,3);B(1.06,1.16,.072,.067,.18,.095,gold)},-1.43*d)
});
street('木栅栏',(d=0)=>{
 for(let y of [.27,.91])B(0,y,0,4.49,.134,.116,oak);row(13,4.43,(x,i)=>{let h=1.17+.047*S(i);B(x,h/2,.087,.245,h,.106,sand);tri([x-.122,h,.141],[x+.122,h,.141],[x,h+.188,.141],sand);
 for(let y of [.27,.91])arc(x,y,.151,.021,.021,soot,0,PI*2,6)})
});
street('石栏杆',(d=0)=>{
 plinth(4.54,.47,.22);row(4,5.53,x=>{pillar(x,.19,0,1.09,ash,.204);blob(x,1.36,0,.138,.188,.138,milk)});
 row(3,4.14,x=>{B(x,.56,0,1.31,.542,.137,milk);B(x,1,0,1.38,.135,.177,ash);arc(x,.56,.092,.196,.196,ash);arc(x,.56,.103,.152,.152,milk)})
});
street('自行车棚',(d=0)=>{
 row(3,5.97,x=>pair(s=>pillar(x,0,.812*s,2.03,sea)));pitch(2.1,4.78,2.56,.59,sea,aqua,23);
 row(6,4.01,x=>{pair(s=>B(x,.33,s*.26,.054,.67,.063,soot));B(x,.64,0,.061,.068,.578,soot)});
 B(0,.18,-.28,4.17,.084,.095,ash);B(0,1.08,-.83,4.14,.115,.086,jade)
});
street('晾衣绳',(d=0)=>{
 pair(s=>{pillar(s*2.26,0,0,2.35,oak);B(s*2.26,2.22,0,.15,.12,.72,timber)});wash(0,2.21,.11,4.53,d)
});
street('老城消防栓',(d=0)=>{
 up(0,0,0,.429,.153,soot);up(0,.128,0,.296,1.21,red);for(let y of [.27,1.05,1.32])up(0,y,0,.35,.091,scarlet);up(0,1.41,0,.329,.239,red,.113);
 pair(s=>{R([0,.827,0],[s*.52,.827,0],.176,red);R([s*.49,.827,0],[s*.59,.827,0],.215,soot);R([s*.59,.827,0],[s*.64,.827,0],.106,ash)});
 ring(9,a=>up(.36*C(a),.148,.36*S(a),.036,.072,ash));up(0,1.64,0,.079,.104,soot)
});
street('路边指示牌',(d=0)=>{
 up(0,0,0,.328,.113,ash);up(0,.1,0,.073,3.24,oak);pair(s=>{let y=2.54+.39*s,c=s>0?jade:blue;
 if(s>0)sign(s*.391,y,.112,1.49,.588,'车站',c);else B(s*.391,y,.112,1.49,.588,.085,c);tri([1.126*s,y+.302,.154],[1.126*s,y-.302,.154],[1.51*s,y,.154],c)})
});
const letters={"与": "522254a145b1462248c139d1da31db242ca2cf319g519h41", "业": "6228a2282621e62227313822d8223a51aa514b41ab416c23ac232fe2", "中": "822325e227248724e7242be22d218d25ed21", "乐": "c23133c134a13524862329e13ad18b254c21cc213d31cd313e21de312f22ef226g42", "乡": "8221733164315531b53146a13791481178416931c9413ac23c31bc31ad318e414f712g613h21", "书": "7223c331d43135d136b17722c72229e27b27eb24bf51bg41", "亭": "822123e246a14721c72148a12ae22cb1ec214da18e226g42", "传": "5211a2114321933144c1353175913621962127f1184168a1293189213a288a717b91cc319d11bd318e51af31bg31ch11", "作": "52119211433193214421843135318591362176a127317721a72118416821a86229313a28aa22ac62ae24", "供": "52118223c2234322352165a226328724c724184129313a286bb28e21ce317f31df216g31eg227h11", "修": "4222a211932134319471352285817641d62127316731a74118426811986169b12a316a31ba21fa113b276b149b319c21cc31ad419e31de31bf418g518h31", "俱": "422372827421d4213521758126327622d6221841788129317921d9213a237a817b21db216ca13dd13e248e21ce217f31cf416g31eg216h21fh11", "公": "5321b3115431b4214531b5314621c632373128317832d8312921e9216a316b21cb115c31bc214d31bd313ec23g51dg31eh11", "共": "5223b22325e25724b7242be25e31ae313f41bf412g41dg313h11eh11", "冰": "a224231124313521e5114681e62157a17823a8444a113b226b316c21ac24dc212d225d31dd315e22ee312f11ff118g418h31", "刊": "e22e2372a425453419b24b37ab23bg51bh41", "创": "5222e22e4441b423455136217631273187512881b82639613a267a226c329e123g71bg514h51ch31", "华": "52229222d32144219471254285617651472477119721e7219871a9618b222de28f23", "卖": "822133c2852126e258219821d82259613a317a119a214b218b312ce26e31ae214f51af512g51cg412h31eh21", "卫": "33c2752ad525ba422fe2", "厂": "33d235292e312f23", "发": "8223d2114322c321d42135317531d51136d2782169925b41cb214c61bc313d318d512e319e412f217f815g51bg515h31eh21", "古": "822325e287233ac23c23cc333fc23h21dh21", "合": "9211833174515541a5314631b64127e128b1e8214ba24d22cd224fa24h21ch21", "园": "23e22524e52456816761588129e12a236a229a23ea225c31cc412d519d712e215e11ae21ee212fe22h21eh21", "图": "23e225227521e525667127b12822587169612a71aa612b417b41cb11eb242c239c215d618e412fe22h21eh21", "大": "822527e279426b616c21ac215d31ad314e31be313f31cf412g31dg313h11eh11", "头": "922843314441652136212741483159112ae28c217d516e31ae414f41cf312g41dg312h21", "学": "42118223d2114322c331c42125e22722e72258828a418b212ce28e225g516h31", "宇": "822224e22621e62127e1489189222be28d235g516h31", "安": "822224e226227622e622683129e25b21ab314c41ac215d717e615fa12g61cg413h21dh21", "宗": "822224e22622e62257822ae28c244d21cd213e31ce312f31df312g216g41eg216h31", "宣": "822123e22521e52126e1578249a14a21ca214ba14c31bc314da22ge2", "宫": "822224e22621e62127e148a33cc23e22de223gc2", "小": "822e4621c6213732c7323922d921da312b31eb212c22ec325g515h41", "少": "832a4511d5114621c6213731d72238212931e9222a21db11cc21ad319e315f612g712h41", "居": "33c23521d52136c23821983139d23b239b316c922e316e22de222f226g922h11", "巷": "5232a22234c25631a62127e25921b9214ab12be11c61bc512d115d815e71de225f215ga16h81", "希": "4221c22143a1647125d13661c62127e2592199114a319a213bc12cd12d419d22dd224e239f619g519h21", "年": "5221433144c135d12632962228d149b14a229a222ce29e24", "店": "8221932134d23626962298729a216b922c312d236d22dd226f921g312h116h21dh21", "建": "a221235183712441748145217591362266a1a721d72128d24a219a312b427b923dd13e31ae212f61af112g215gb12h118h81", "影": "2381d33124218421c4312581b531262186512782b711d8312991c931ba313b71bb213c218c21ec213d71dd313e115e228e11ce312f218f21bf312g518g514h31bh11", "心": "7211633174418541a62167293822d8222a31da312b24eb22cd51ce21fe11bf316g717h51", "戏": "9222d211c33124629432d431e51166219671272157b128518841e8113941a922e9214a32da21ab513c41ac413d51ad32fd122e316e212f218f812g118g21cg41dh21", "房": "822133c134d13521e52136d2382298223ad22c317c312d247d826f31df215g31ag512h115h21ah41", "所": "7211e2113361a361246194612521953326622822682298822a629a24da282c248e318f211g217g312h118h11", "报": "4223828173917431e4212581d5311691b64147227731b731789139d11ab1ea211b517b51db313c317c814d237d33bd41be31bf412g417g912h317h41eh21", "教": "42218211b22123b12471a42145217521a56126f117b1d73148319831d82239912a619a11ba422b215b215c41bc321d812e51ae515f219f713g418g41dg413h319h11fh11", "新": "4222e211b3512472a451a5223621662127a118g15911a9612a72aa22da285c31ac112d912e215e127e412f119f223g314h11", "施": "4223a2219331947115f12681c61237218721e72138529821c84199713a236a71ea226b52cb11cc422d236d239d23ce11ff211g619g712h115h21ah61", "早": "33c23521d52136c23821d82139c28b212ce28e24", "望": "4222a3611481a421e42125e136229621e621672197713881e82139318921c9419a11ca313bc24da13ec18f212ge2", "木": "822426e2784169625b218b27bb214c31bc313d31cd311e41de412f21ef21", "栏": "42239211d223833194222551c52126e13732878139412a528a721c512d124d257f92", "树": "3223e2136451253165a126419681372177119711e713387129437932b921ba418b21cb321c427c42ed133e246e516f216g11cg32", "校": "4223a221b321749125e126519611d61137328731d7217831d83239712a91ca312b519b21cb211c51ac411d214d25ad319e518f817g31dg317h21fh11", "楼": "3223b222e2118322e321b44125e23721877138317831b8513961b921f9112a51aa212b317b921c412d318d31cd313e248e619f617g917h31eh11", "民": "33c23521c53136c23822882189313ad23c239c219d31ae21ee222f72af31bg512h31ch31", "汽": "822133217331343174a165a166912721671187712831392169917a814b11db244c213d313e212f31df422g21eh21", "洋": "32118211d222233183223431c421452175922721a7222831392179924b11ab213ce13d216db12e31ae242f22", "火": "83264621e6113731d7313822d8217932c9312a31ca217b416c516d21ad215e31ae313f41bf412g41cg413h11eh21", "点": "82218382852237c23922d9223bc23e216e24ae11de212f31af23df312g22eg22", "照": "23e225225522a521e5219621c6412781d711285188712922592289818a22ea222b528c813d119d613e226e24ae24de21df312g22eg22", "物": "42219222234284312551859126e1172247237722a721d731a86179119922c9424a411b618b21bb22eb252c417c314d257d21ad229f218g31cg32", "理": "13f124e135237521b521e52176922871b821e82129e13a238a81bb217c913dd12e51be221f512g116gb2", "生": "42228223343135d2272287234ab28c242ge2", "田": "23e225248524e52429e22b248b24eb242fe22h21eh21", "电": "822234c236228622d62238c23a228a22da223cc23e218e22ee228g819h61", "百": "23e28521763137c23932c9323bc23d32cd323fc23h31ch31", "相": "422483828521e522268127e13831888139418921e9223a712be12c418c811d214d258d22ed222e118f828h21eh21", "研": "23e12451848135239524d524285129f11a316ab12b226b139b24db273d113e428f223g118h11", "社": "4211b2254321245125615622878248213931b9262a611b712c114c267fa2", "祠": "3222739244112551e52b26b1473187514821393189522a511b91bb222c518c213d258d528f11cg41ch31", "福": "3223828173912552858257218721e72148318881393199612a518a811bf12c417c21bc21ec214d257d948h11eh21", "站": "4211b22343222562b551b66137116711b7232822682169113a125a228a823c418c21ec235d512e812f418f828h21eh21", "缝": "3224b2217311a3617451d431758126215621b641275197712891c821f811392269a17a21ca212b71ab512c417c21cc217d913e61ce212f81cf112g216g219g716h11bh51", "茶": "5221b22123e255218521b5215611766167614841a84129518922b9512a31da313bc14ca15d118d23cd114e31be313f31cf313g216g41dg317h31", "药": "5221b22123e25521b521462196313722977268212981e9262a518a214b21ab233c512d613f51df212g61bg412h11bh31", "落": "5221b22123e255219511b52136218631373177816841c8312921692199512a318a613b216b51cb516ca14d217d813e317e21de212f317f822g217h21dh21", "街": "421182223321c341243164a11531655126114621862137d1382168b129318922d9271a412b316b623c238d218e413f913g226g41bg41ch31", "裁": "5221a224d2113361d3212471e421552126e25821a8212982b921e921ba424b218b113c71bc332d712e317e31fe123f428f619g719h11dh31", "西": "23e26522a52227e229326922a922e9222b52ab622d32ed222fe23h21eh21", "设": "33218362343145218522c52227317721c74118417811d831392479828b21db218c31cc313d429d519e413f318f713g216g51cg417h11eh21", "话": "3211d22123317391343174614511b52227317791184178a13924b9228b816ca13d72ed223f317f923g118h21eh21", "货": "522192224331c34134319461254275517641e62147229771a85149b24b238b23cb334e117e715f41af512g61cg413h21eh21", "购": "a21123629321947125e12681e62527a12864a821a9119a22ca11cb412ce13d218d813e41ee223f216f222g21bg512h117h11ch31", "车": "623224e2562147319722482139c29b222de29f23", "邮": "5222b3522482b522e522262356238623b7432982ba24ea242b235b238b232e82be51bf412g218g21bg21bh11", "部": "5222b3522482b522e52236227622b742288129d1ba24ea242b712c812d228d22be512f82bf41bg212h218h21bh11", "铺": "3222b222e211e32124e1255185811621b62127518782384149218921b921e9212a518a812be14c228c824e318e24be22ee223f413g31bg52", "销": "3222b2238321e3222481256195611621b62127518782384149218921e9212ae24c228c21ec218d824e313f71ef213g318g22cg414h11dh21", "长": "4236d211c331a4418541863128e24a349a219b31ac21ad314e62be41cf414g51dg314h11", "间": "3211332163a134d14511e52b262c67626921a9216a626c21ac216d62dg31dh21", "院": "a2212351b32124e1252155b126437621e6218772292359215ab15bc12c519c22cc242d412e248e31fe117f31ff216g31cg417h11dh31", "馆": "3222b22224e2262256b15721877118518822d82229313a248a728c826d113e428e22ee223g318g823h11"};
}
}
