// Adapted from Keepwork apps @15570b1d, official/apps/YanwuBiography.
// Source: index.html freeData (4c1882434a2c + 30ce7af2ae2e). Only the
// procedural library, rendering and page geometry are used in this reader.

export function installLandscape({C,PI,S,asset,block,cross,ease,flat,front,minus,mix,mul,plus,quad,rod,scope,shade,size,tri,unit}){
{
const ink='#314748',slate='#496877',mist='#7d948f',cloud='#f2edd6',snow='#fff8eb',iv='#fae9c2',buff='#dcc193',loam='#a26b43',clay='#bc7552',gold='#e7a344',honey='#ffcf65',red='#ac3b29',wine='#7b392b',oak='#a56036',bark='#603e2e',moss='#6f9048',lime='#aeba5b',pine='#305d49',jade='#3c7a57',aqua='#9ed7c7',water='#509e9f',deep='#397e89',sand='#e0af70',rose='#e58670',stone='#948c79',grey='#c5bbaa';
const B=block,F=front,R=(a,b,r,c,t=r,n=5)=>rod(a,b,r,c,n,t),pole=(x,y,z,r,h,c,t=r,n=7)=>R([x,y,z],[x,y+h,z],r,c,t,n);
const atp=(x,y,z,f,q=0,v=0,a=0)=>scope([x,y,z],q,v,a,f),spin=(q,f)=>atp(0,0,0,f,q),both=f=>{f(-1);f(1)},loop=(n,f)=>{for(let i=0;i<n;i++)f(i,2*PI*i/n)},rows=(n,w,f)=>loop(n,i=>f(w*((i+.5)/n-.5),i)),lift=(p,y)=>plus(p,[0,y,0]);
const mount=(s,f)=>asset(s,'山峦与地貌',f),stream=(s,f)=>asset(s,'河湖与溪流',f),garden=(s,f)=>asset(s,'园林小筑',f);
// Rings share the same seam. An offset on each layer folds the profile into a ridge.
function strata(x,y,z,w,l,profile,tones,n=9,seed=1,rough=.1){
 let last;
 profile.forEach(([h,r,dx=0,dz=0],j)=>{
  let c=tones[Math.min(j,tones.length-1)],pts=[];
  loop(n,(i,a)=>{
   let u=a+.063*S(seed+i*6.6),k=r*(1+rough*C(3*u+seed)+rough*.36*S(i*13.3+j*2));
   pts.push([x+w*(dx+k*C(u)),y+h,z+l*(dz+k*S(u))])
  });
  loop(n,i=>{let k=(i+1)%n,a=pts[i],b=pts[k];
   if(!j||j===profile.length-1)tri([x+w*dx,y+h,z+l*dz],a,b,c);
   if(j){let f=.98+.063*S(i*7.87+seed);tri(last[i],last[k],a,shade(c,f));tri(last[k],a,b,shade(c,f+.053))}
  });last=pts
 })
}
function pebble(x,y,z,w,h,c=stone,l=w*.79,k=2){
 strata(x,y,z,w,l,[[0,.79],[h*.44,1],[h,.56,.13]], [c,c,shade(c,1.09)],6,k,.121)
}
function patch(x,z,w,l,h,c,n=11){strata(x,0,z,w,l,[[0,.96],[h,1]], [loam,c],n,w,.047)}
function shrub(x,y,z,w,c=moss){strata(x,y,z,w,w*.84,[[0,.84],[w*.59,1],[w*1.19,.49,.13]],[pine,c,shade(c,1.12)],6,y+x,.11)}
function blades(x,y,z,w,c,d,n=6){
 loop(n,(i,a)=>{let A=[x,y,z],D=[x+w*(.74*C(a)+d*.22),y+w*(1.08+.44*S(i*9)),z+.65*w*S(a)],M=[x+.26*w*C(a),y+w*.57,z+.18*w*S(a)];
 both(s=>tri(A,plus(M,[.14*s*w,.036*s,.07*s*w]),D,s<0?c:shade(c,1.19)))})
}
function pineTree(x,y,z,h,d=0){
 pole(x,y,z,h*.058,h*.86,bark,.016,5);
 loop(3,i=>{let r=h*(.33-i*.069);strata(x+.07*h*d,y+h*(.22+i*.221),z,r,r,[[0,1],[h*.391,.049,-d*.32]],[pine,[pine,jade,moss][i]],7,i+.36,.16)})
}
function flowers(x,y,z,r,d,count=6){
 loop(count,(i,a)=>{let u=x+r*C(a),v=z+r*S(a),h=.23+.085*S(i*7.4);blades(u,y,v,.143,moss,d,4);R([u,y,v],[u+.08*d,y+h,v],.012,pine,.012,3);pebble(u+.08*d,y+h-.054,v,.082,.114,[rose,iv,gold][i%3],.067,i)})
}
function terrace(x,y,z,w,l,c,seed=1){strata(x,y,z,w,l,[[0,.91],[.175,1],[.275,.976],[.335,.93]], [loam,loam,moss,c],14,seed,.114)}
mount('松林缓丘',(d=0)=>{
 strata(0,0,0,2.85,1.81,[[0,.96],[.26,1],[.75,.84,-.045],[1.34,.57,-.17],[1.67,.27,-.22]],[loam,loam,jade,moss,lime],14,2,.073);
 for(let [x,y,z,h] of [[-.65,1.62,0,1.42],[-1.1,1.45,.54,1.21],[-.19,1.58,-.19,1.14],[.43,1.26,.52,.96],[1.51,.8,.32,.91],[1.84,.45,.76,.63],[-2.25,.86,.17,.79]])pineTree(x,y,z,h,d);
 rows(6,2.64,(x,i)=>pebble(x,.21,1.54-.1*S(i),.32,.29,i%2?mist:stone))
});
mount('层叠茶山',(d=0)=>{
 patch(0,0,2.66,1.96,.14,moss);
 for(let i=0;i<5;i++){let y=i*.306,h=1.64-i*.216;
 terrace(i*.09,y,-i*.19,2.49-i*.26,h,lime,2);
 rows(5,4.08-i*.43,(x,j)=>shrub(x+i*.13,y+.265,h*.79-i*.2-.11*x*x,.472-i*.044,j%3?jade:pine))}
 pineTree(.31,1.58,-.88,1.15,d);pineTree(-.28,1.56,-.82,.86,d)
});
mount('梯田山坡',(d=0)=>{
 let path=(i,t,z,h)=>{let x=t*2.4;return [x,h,2.09-i*.55+z+.18*C(x*2.31+i*.21)]};
 for(let i=0;i<7;i++){
 let h=.24+i*.286;
 for(let j=0;j<14;j++){
 let p=(k,z,y)=>path(i,(j+k)/7-1,z,y);
 quad(p(0,0,0),p(0,0,h),p(1,0,h),p(1,0,0),i%2?loam:clay);
 quad(p(0,0,h),p(1,0,h),p(1,-.137,h),p(0,-.137,h),lime);
 quad(p(0,-.137,h),p(1,-.137,h),p(1,-.624,h),p(0,-.624,h),i%3?water:aqua);
 if(!j||j===13){let k=+!!j;quad(p(k,0,0),p(k,0,h),p(k,-.62,h),p(k,-.62,0),loam)}
 if(j%3===0)blades(...p(.44,-.064,h),.151,gold,d,5);
 if(j%4===1)flat(...lift(p(.4,-.288,h),.014),.24+.06*d,.035,iv)
 }
 }
 let a=path(6,-1,-.63,0),b=path(6,1,-.63,0);quad(a,b,lift(b,1.94),lift(a,1.94),loam)
});
mount('桂林孤峰',(d=0)=>{
 patch(0,0,2.18,1.48,.14,moss);
 strata(-.33,.1,-.12,1.79,1.21,[[0,1],[.59,.72],[1.66,.58,-.12],[2.94,.52,-.04],[3.43,.42,.04],[3.77,.225,.099]],[pine,jade,mist,slate,jade,moss],11,4,.21);
 loop(7,(i,a)=>{let x=.84*C(a)-.42,z=.55*S(a);shrub(x,2.57+.44*C(a),z,.29,moss);shrub(x*1.34,.21,z*1.61,.51,pine)});
 pineTree(-.08,3.72,-.15,.71,d);blades(1.23,.12,.42,.465,lime,d)
});
mount('迎客松崖',(d=0)=>{
 strata(-.63,0,0,1.78,1.32,[[0,.88],[.66,.83],[1.36,.66,-.12],[2,.88,.02],[2.28,1,.14],[2.43,.91,.14]],[ink,slate,stone,mist,grey,moss],10,3,.178);
 let p=[[-.81,2.38,0],[-.63,3.03,.1],[-.94,3.47,.1],[-.32,4.06,0],[.15,4.22,.07]];
 for(let i=1;i<5;i++)R(p[i-1],p[i],.21-i*.026,bark,.18-i*.026);
 for(let [j,x,y,z,r] of [[1,.91,3.13,.2,.66],[1,2.31,3.42,.17,.79],[2,-1.97,3.72,-.1,.91],[3,-.82,4.48,-.16,.68],[4,.65,4.62,.15,1.19]]){
 let end=[x,y+d*.093,z];R(p[j],end,.081,bark,.045);strata(...end,r,.59,[[0,.56],[.16,1],[.36,.56]],[pine,pine,jade],8,x,.11)
 }pebble(-1.37,2.35,.56,.46,.48,grey)
});
mount('积雪双峰',(d=0)=>{
 for(let [x,z,w,h] of [[-1.19,-.4,2.28,4.24],[1.27,.06,1.73,3.11]]){
 let top=[x+.12*w,h,z-.09],N=13;
 let p=i=>{let a=i*PI*2/N;return [x+w*C(a)*(1+.18*S(4*a)),0,z+w*.73*S(a)]};
 let m=(i,t)=>plus(mul(p(i),1-t),mul(top,t));
 loop(N,i=>{let h=.58+.22*S(3*i),k=.58+.22*S((i+1)*3),a=p(i),b=p(i+1),u=m(i,h),v=m(i+1,k),g=m(i,.42);
 tri(a,b,g,i%3?slate:mist);tri(g,b,v,i%2?mist:slate);tri(g,v,u,i%2?'#799399':'#90a7ac');tri(u,v,top,i%2?snow:'#cbdcd8')})
 }
 rows(8,4.73,(x,i)=>pineTree(x,0,1.02+.22*S(i),.77+.29*C(i),d))
});
mount('丹霞石柱',(d=0)=>{
 patch(0,0,2.68,1.65,.18,clay,14);
 for(let [x,z,h,w] of [[-1.76,-.01,2.7,.87],[-.22,-.34,3.89,1.16],[1.56,.16,2.27,.92],[.32,.84,1.58,.71]]){
 strata(x,.11,z,w,w*.83,[[0,1],[h*.17,.87],[h*.34,.66],[h*.41,.72],[h*.52,.69],[h*.68,.59],[h*.76,.74],[h*.91,.75],[h,.61]], [loam,clay,red,sand,clay,loam,clay,red,sand],8,x,.12);shrub(x,h+.05,z,.34,moss)
 }flowers(-1.22,.19,1.01,.32,d,4)
});
mount('黄土塬',(d=0)=>{
 strata(0,0,0,2.76,1.79,[[0,1],[.57,.91],[1.69,.78],[1.92,.74],[2.01,.74]],[loam,loam,'#c98f52',sand,lime],14,2,.16);
 rows(7,3.79,(x,i)=>{let z=1.42-.18*x*x;strata(x,.02,z,.363,.55,[[0,1],[1.07+.39*S(i),.68,0,-.26],[1.73,.29,0,-.53]],[loam,loam,sand],6,i,.11);blades(x,1.99,z*.46,.31,gold,d)});
 let a=[1,2,0],b=[1.04,2.67,0];R(a,b,.087,bark,.048);both(s=>{R(b,[1+.43*s,2.96,.14],.047,bark,.018);shrub(1+.31*s,2.81,.12,.38,oak)})
});
mount('草原坡地',(d=0)=>{
 let p=(i,j)=>[-2.34+i*.39,.26+.63*(1-j/7)+.17*C(i*.78+j*.41),-1.47+j*.42];
 for(let i=0;i<12;i++)for(let j=0;j<7;j++){
 let a=p(i,j),b=p(i+1,j),c=p(i+1,j+1),e=p(i,j+1);
 tri(a,b,c,(j+i)%2?lime:'#b8bf67');tri(c,e,a,(j+i)%2?'#97ae57':lime);
 for(let [u,v] of [[a,b],[b,c],[c,e],[e,a]])if((u[0]===v[0]&&Math.abs(u[0])>2.33)||(u[2]===v[2]&&Math.abs(u[2])>1.46))quad(u,v,[v[0],0,v[2]],[u[0],0,u[2]],loam);
 if((i+2*j)%3===0)blades(...a,.235,moss,d)
 }flowers(-.81,.57,.61,.37,d);flowers(1.12,.75,-.23,.38,d)
});
function archRock(x,y,z,r,h,l,c,seed){
 let p=(i,t,s)=>{let a=i*.1*PI,k=t*(.43+.12*S(i*12.17+seed));return [x+r*(1+k)*C(a),y+h*(1+k)*S(a),z+s*l*(.88+.1*C(i*3))]};
 loop(10,i=>{
 for(let s of [-1,1])quad(p(i,0,s),p(i,1,s),p(i+1,1,s),p(i+1,0,s),shade(c,1+.113*S(i)));
 for(let t of [0,1])quad(p(i,t,-1),p(i,t,1),p(i+1,t,1),p(i+1,t,-1),shade(c,t?1.24:.7))
 })
}
mount('海蚀岩洞',(d=0)=>{
 archRock(-.36,0,0,1.22,1.86,.71,stone,2);both(s=>{pebble(1.67*s-.36,0,0,.892,.72,slate);pebble(1.87*s-.36,0,.63,.46,.42,mist)});
 patch(.07,.6,2.73,1.28,.09,water);rows(11,4,(u,i)=>flat(u,.113,1.21+.42*S(i+d*2),.37,.049,i%2?iv:aqua));shrub(-1.12,2.09,-.01,.34,jade)
});
mount('峡谷隘口',(d=0)=>{
 both(s=>{for(let j=0;j<3;j++){
 let h=2.76+.85*S(j*2+s*.75),x=s*(2.12+.26*C(j)),z=j*1.4-1.4;
 strata(x,0,z,1.67,1.21,[[0,1],[.33,.97],[h*.56,.61,s*.13],[h*.91,.83,s*.088],[h,.73,s*.11]],[ink,mist,slate,stone,moss],8,s+j,.09);pineTree(x,h-.06,z,.82,d)
 }});rows(7,5.04,(z,i)=>pebble(.24*C(i*1.31),0,z,.553,.151,grey,.47))
});
// Straight and curved runs share a width of 2.36 at each open end.
function channel(path,n,d,banks=true,rocks=0){
 const p=(i,k,y=.165)=>{let [x,z,a,w=1]=path(i/n);return [x-k*w*S(a),y,z+k*w*C(a)]};
 for(let i of [0,n]){
 quad(p(i,-.83,0),p(i,.83,0),p(i,.83),p(i,-.83),deep);
 if(banks)both(s=>{quad(p(i,.83*s,0),p(i,s,0),p(i,s,.28),p(i,.83*s),buff);quad(p(i,s,0),p(i,1.18*s,0),p(i,1.18*s,.27),p(i,s,.28),loam)})
 }
 loop(n,i=>{
 const band=(a,b,y,h,c)=>quad(p(i,a,y),p(i+1,a,y),p(i+1,b,h),p(i,b,h),c);
 band(-.63,.63,.165,.165,i%4===2?'#529fa0':water);
 both(s=>{
 band(.63*s,.83*s,.165,.165,aqua);band(.83*s,.83*s,.165,0,deep);
 if(banks){
 band(.83*s,s,.165,.28,buff);band(s,1.18*s,.28,.27,s<0?moss:lime);band(1.18*s,1.18*s,.27,0,loam);
 if((i+2*s)%5===0)blades(...p(i,s*1.06,.269),.27,moss,d);
 if((i-s)%3===0)pebble(...p(i,.91*s,.152),.189,.18,i%2?stone:grey,.17,i)
 }
 });
 let j=i+.4+d*.35,k=.47*S(i*2.02);quad(p(j-.33,k,.18),p(j+.32,k,.18),p(j+.14,k+.044,.18),p(j-.33,k+.03,.18),i%3?aqua:cloud);
 if(rocks&&i%rocks===0)pebble(...p(i+.4,.42*C(i*2.71),.156),.18,.14,slate)
 })
}
const straight=t=>[(t-.5)*5.6,0,0],bend=t=>[3*S(t*PI/2)-1.5,1.5-3*C(t*PI/2),t*PI/2];
mount('沙丘驼脊',(d=0)=>{
 for(let j=0;j<3;j++){
 let p=(i,k)=>{let a=i/12,x=a*5.44-2.72,t=S(a*PI),h=(1.31-.28*j)*t*(1+.31*C(a*7+j*2));return [x,.07+h*(1-Math.abs(k)),j*1.18-1.08+t*C(a*5+j*2)*.46+k]};
 loop(12,i=>{both(s=>{quad(p(i,0),p(i+1,0),p(i+1,s),p(i,s),s>0?sand:buff)});
 quad(lift(p(i,0),.012),lift(p(i+1,0),.012),lift(p(i+1,.043),.012),lift(p(i,.043),.012),iv)})
 }blades(-1.67,.23,1.75,.33,moss,d);blades(-1.4,.18,1.93,.23,lime,d)
});
stream('清溪直段',(d=0)=>channel(straight,16,d,true,7));
stream('溪流弯道',(d=0)=>channel(bend,19,d,true,9));
stream('溪流岔口',(d=0)=>{
 channel(straight,16,d,false);atp(0,0,-1.69,()=>channel(t=>[(t-.5)*2.22,0,0],9,d,false),PI/2);
 rows(13,5.48,(x,i)=>both(s=>{if(s>0||Math.abs(x)>.9){pebble(x,0,s*.931,.328,.268,grey,.307,i);if(i%3)blades(x,.176,s*.95,.286,moss,d)}}));
 both(s=>rows(5,1.94,(z,i)=>pebble(s*.93,0,z-1.86,.319,.281,i%2?stone:grey,.29,i)))
});
stream('蜿蜒山溪',(d=0)=>{
 channel(t=>{let a=2*PI*t;return [7.1*(t-.5),.77*S(a)**3,Math.atan(2.05*S(a)**2*C(a)),1-.37*S(a)**2]},24,d,true,6);
 both(s=>{pebble(1.78*s,0,s*.93,1.15,.78,stone,.86);pineTree(1.9*s,.61,s*.97,1.38,d)})
});
stream('浅溪石滩',(d=0)=>{
 channel(t=>[5.6*(t-.5),0,0,1+.49*S(PI*t)],17,d,true);
 loop(23,i=>{let t=(i+.3)/24,x=t*5.1-2.54,z=(.59+.57*S(i*2.56))*S(PI*t),r=.14+.18*C(i*3.64)**2;pebble(x,.11,z,r,r*.81,[grey,stone,slate,buff][i%4],r*.93,i)})
});
stream('踏石过溪',(d=0)=>{
 channel(straight,16,d,true);
 rows(6,2.48,(z,i)=>strata(.137*S(i*2.4),.08,z,.42,.235,[[0,1],[.27,.91],[.306,.84]],[slate,stone,grey],7,i,.104));
 both(s=>{pebble(s*1.4,.11,-.51,.47,.32,slate);blades(s*1.46,.22,-.866,.46,moss,d)})
});
function ripple(x,y,z,r,d,c=iv){
 loop(9,i=>{let p=(i,k)=>[x+(r+.13*d+k)*C(i*.281),y,z+.41*(r+.13*d+k)*S(i*.281)];quad(p(i,0),p(i,.033),p(i+1,.033),p(i+1,0),c)})
}
stream('叠水小瀑',(d=0)=>{
 patch(0,1.04,2.11,1.23,.17,water,17);
 for(let j=0;j<3;j++){
 let h=1.73-j*.49,z=-1.24+j*.758,w=1.31+j*.37;
 B(0,h/2,z,w+.35,h,.81,stone);B(0,h+.036,z,w,.082,.794,water);
 rows(8,w,(x,i)=>{let p=(y,t)=>[x+t*w/8,h+.075-y,z+.382+.19*y];quad(p(0,-.5),p(0,.5),p(.532,.5),p(.532,-.5),i%3?aqua:cloud);
 let a=.06+.21*S(i+d*4)**2;quad(p(a,-.14),p(a,.16),plus(p(a+.19,.09),[0,0,.023]),plus(p(a+.19,-.11),[0,0,.023]),snow)});
 both(s=>{let x=s*(w*.59+.18);pebble(x,0,z,.633,h+.36,iColor(j),.636,j);shrub(x,h+.19,z,.343,moss)})
 }
 function iColor(i){return [slate,mist,stone][i]}
 rows(6,2.28,(x,i)=>ripple(x,.189,1.06+.27*S(i),.29,d))
});
stream('湖心小岛',(d=0)=>{
 patch(0,0,2.99,2,.11,water,23);strata(.03,.115,.07,1.51,1.04,[[0,1],[.113,.86],[.31,.76],[.509,.54]],[buff,sand,lime,moss],13,3,.19);
 rows(3,1.39,(x,i)=>pineTree(x,.42,-.11,1.26+.79*S(i*1.55),d));
 both(s=>{pebble(s*.95,.157,.69,.42,.396,grey);ripple(s*1.07,.133,.64,.81,d)});ripple(0,.137,.41,1.94,d,aqua)
});
stream('月牙湖',(d=0)=>{
 let curve=t=>{let a=t*PI*1.43-.23*PI;return [2.44*C(a),1.76*S(a),Math.atan2(1.76*C(a),-2.44*S(a)),.069+.94*S(t*PI)]};
 channel(curve,29,d,true);rows(4,1.23,(x,i)=>shrubs(x,i));
 function shrubs(x,i){shrub(x-.86,.246,1.99,.326,moss);blades(x-.78,.293,2.03,.51,gold,d)}
});
stream('芦花河湾',(d=0)=>{
 channel(t=>[5.6*(t-.5),1.13*S(PI*t)**2-.48,Math.atan(.635*S(2*PI*t)),1+.31*S(t*PI)],18,d,true);
 rows(17,3.87,(x,i)=>{let z=-.58-.096*x*x+.17*S(i),h=.84+.296*S(i*3.73),p=[x+.29*d,h,z];
 R([x,.08,z],p,.024,moss,.011,4);R(p,[p[0]+.093,h+.27,z],.074,i%3?iv:buff,.014,5);blades(x,.196,z,.406,lime,d)})
});
stream('鱼塘水闸',(d=0)=>{
 patch(-1,0,2.21,1.68,.177,water,17);atp(1.92,0,0,()=>channel(t=>[2.37*(t-.5),0,0],8,d));
 both(s=>{B(.98,.75,.76*s,.34,1.5,.23,stone);B(.97,1.5,.77*s,.46,.164,.34,grey)});
 B(.99,1.58,0,.22,.143,2.07,oak);rows(6,1.03,(y,i)=>B(1,.65+y+d*.453,0,.155,.166,1.32,i%2?oak:bark));
 pole(1,.981+d*.453,0,.047,1.03,ink);pole(1,1.97+d*.453,0,.276,.057,red);ripple(-.77,.19,.31,.76,d)
});
stream('引水竹槽',(d=0)=>{
 rows(3,4.8,(x,i)=>{let h=1.12-.21*x;both(s=>pole(x,0,s*.356,.079,h+.13,oak));B(x,h-.06,0,.16,.125,.91,bark)});
 atp(0,1.18,0,()=>{
 B(0,0,0,4.98,.13,.56,oak);B(0,.095,0,4.99,.06,.44,aqua);both(s=>poleAlong(s));
 function poleAlong(s){R([-2.51,.106,s*.266],[2.49,.106,s*.266],.096,moss,.096,7);rows(8,4.83,x=>R([x,.106,s*.266],[x+.064,.106,s*.266],.105,lime,.105,7))}
 },0,0,-.204);
 patch(2.67,0,.98,.842,.096,water);
 rows(4,.39,(z,i)=>R([2.45,.76,z],[2.69+.07*S(i+d*6),.111,z],.069,i%2?aqua:cloud,.047,4));ripple(2.76,.113,0,.42,d)
});
// Garden walls have open centres. The inner outline and the wall edge
// share the same rays so that no opaque card spans a doorway.
function windowWall(type,d){
 let w=2.41,h=1.58,r=type===0?1.393:1.03,n=type===2?24:40;
 let p=(i,k,z)=>{
 let a=(i/n*2+.25)*PI,u=C(a),v=S(a),q=Math.max(Math.abs(u),Math.abs(v));
 let scale=type===0?r:type===1?r*(.953+.156*C(a*4)):r*.866/C((a+PI*5.5)% (PI/3)-PI/6);
 if(k===2)return [w*u/q,h*(1+v/q),z];
 return [u*(scale+k*.146),h+v*(scale+k*.146),z]
 };
 loop(n,i=>{
 both(s=>{
 let z=.13*s;quad(p(i,1,z),p(i+1,1,z),p(i+1,2,z),p(i,2,z),cloud);
 z=.18*s;quad(p(i,0,z),p(i+1,0,z),p(i+1,1,z),p(i,1,z),i%4?slate:mist);
 quad(p(i,1,z),p(i+1,1,z),p(i+1,1,.13*s),p(i,1,.13*s),ink)
 });
 quad(p(i,0,-.18),p(i+1,0,-.18),p(i+1,0,.18),p(i,0,.18),slate);
 quad(p(i,2,-.13),p(i+1,2,-.13),p(i+1,2,.13),p(i,2,.13),iv)
 });
 let y=h*2;B(0,y,0,w*2+.11,.144,.47,slate);B(0,.071,0,w*2+.09,.126,.39,mist);
 rows(23,w*2+.24,(x,i)=>both(s=>R([x,y+.24,0],[x,y+.028,.347*s],.111,i%2?slate:ink,.104,3)));
 B(0,y+.233,0,w*2+.39,.095,.124,slate);
 if(type===0){B(0,.079,.31,3.147,.139,1,grey);B(0,.171,0,2.55,.123,1.1,mist);both(s=>{pebble(s*1.89,.02,.45,.395,.371,stone);blades(s*2.06,.19,.39,.479,moss,d)})}
 if(type===1){
 for(let i of [-2,-1,0,1,2])both(s=>atp(0,h,0,()=>B(i*.346,0,0,.048,i===0?1.89:i===-2||i===2?1.44:1.98,.072,wine),0,0,s*PI*.25));
 both(s=>{shrub(s*1.84,.06,.56,.536,jade);flowers(s*1.73,.041,.89,.29,d,3)})
 }
 if(type===2){
 loop(6,(i,a)=>{let p=(j,r)=>[r*C(j*PI/3),h+r*S(j*PI/3),0];
 for(let r of [.346,.673])R(p(i,r),p(i+1,r),.038,wine,.038,3);
 R(p(i,.346),p(i,1.025),.038,wine,.038,4)
 });
 both(s=>{for(let i of [0,1])atp(s*(1.62+i*.43),0,.58,()=>{
 let h=1.82+i*.745;pole(0,0,0,.051,h,moss,.035,4);
 for(let k=1;k<6;k++){let y=h*k/6;pole(0,y,0,.057,.033,lime,.057,3);if(k>2)blades(0,y,.043,.328,jade,d,4)}
 },0,0,s*.117)})
 }
}
garden('粉墙月洞门',(d=0)=>windowWall(0,d));
garden('海棠花窗墙',(d=0)=>windowWall(1,d));
garden('六角漏窗',(d=0)=>windowWall(2,d));
function post(x,y,z,h,c=red){
 B(x,y+h/2,z,.135,h,.135,c);B(x,y+.117,z,.242,.23,.242,stone);B(x,y+h-.11,z,.224,.115,.221,gold);
 B(x,y+h-.032,z,.377,.091,.229,wine)
}
function handrail(x,y,z,w,h,c,n=7){
 for(let k of [.11,1])B(x,y+h*k,z,w,.069,.086,c);rows(n+1,w*(n+1)/n,(u,i)=>B(x+u,y+.5*h,z,i%n?.046:.096,h+.067,.062,c))
}
function bell(x,y,z,d){
 atp(x,y,z,()=>{pole(0,-.236,0,.132,.194,gold,.071,6);B(0,-.316,0,.052,.149,.043,red)},0,0,.17+.53*S(d*PI))
}
function foldedRoof(y,w,l,top,h,d,withBells=false,n=10){
 let p=(a,s,t)=>[a*mix(top,w*.5,t),y+h*(1-t)**2+.234*t*a**4,s*l*t*.5];
 both(s=>{
 loop(n,i=>{
 let a=i*2/n-1,b=a+2/n,c=i%2?slate:'#52707a';
 for(let t of [0,.49]){let e=t?.999:.49,A=p(a,s,t),D=p(a,s,e),E=p(b,s,e),G=p(b,s,t);
 if(t||top>.001)tri(A,D,G,c);
 tri(G,D,E,c);
 if(t){quad(E,D,lift(D,-.09),lift(E,-.09),ink);quad(lift(E,-.09),lift(D,-.09),lift(D,-.129),lift(E,-.129),oak)}
 }
 });
 both(k=>{
 let u=p(k,s,0),v=p(k,s,.49),w=p(k,s,1),m=[w[0],y+.046,0];
 tri(u,v,m,slate);tri(m,v,w,slate);R(u,v,.066,ink,.044,4);R(v,w,.048,ink,.057,4);R(w,plus(w,[.123*k,.211,.138*s]),.079,gold,.019,4);
 if(withBells)bell(...w,d)
 })
 });
 if(top)B(0,y+h,0,2*top+.19,.119,.142,ink);
 else {pole(0,y+h,0,.126,.391,gold,.036,7);pebble(0,y+h+.154,0,.143,.152,gold)}
}
function walk(l,d,c,backWall){
 B(0,.164,0,l,.328,1.65,stone);
 rows(6,l,(x,i)=>B(x,.329,0,l/6-.013,.035,1.59,i%2?grey:buff));
 both(s=>{B(0,2.29,s*.62,l,.181,.16,wine);
 rows(2,l*1.766,x=>post(x,.28,s*.62,2.05,c));handrail(0,.34,s*.62,l-.21,.53,c,4)});
 if(backWall)B(0,1.32,-.68,l-.23,2.13,.095,iv);
 foldedRoof(2.48,l+.37,2.13,l*.45,.58,d,false,6)
}
garden('折尺游廊',(d=0)=>{
 atp(-.89,0,.84,()=>walk(3.87,d,red,false));
 atp(1.91,0,-.081,()=>walk(3.58,d,red,false),PI*.5);
 both(s=>{pebble(s*.58,.011,-.427,.551,.66,mist);blades(s*.57,.498,-.457,.43,jade,d)})
});
garden('临水长廊',(d=0)=>{
 patch(0,.36,3.31,1.51,.104,water,17);atp(0,.49,-.19,()=>walk(5.96,d,oak,true));
 rows(5,6.74,x=>both(s=>B(x,.283,s*.64-.19,.237,.567,.242,slate)));
 rows(3,5.39,x=>{F(x,1.94,-.812,1.14,1.16,bark);F(x,1.94,-.801,1.02,1.03,mist);rows(4,.97,u=>F(x+u,1.94,-.795,.043,1.03,iv))});
 ripple(1.12,.13,1.01,.794,d);ripple(-1.72,.13,.843,.62,d)
});
garden('重檐方亭',(d=0)=>{
 B(0,.139,0,3.42,.278,3.21,grey);B(0,.311,0,3.23,.111,3.09,stone);
 both(s=>{both(t=>post(s*1.26,.35,t*1.24,2.28));B(0,2.54,1.24*s,2.87,.24,.192,jade);B(s*1.26,2.54,0,.175,.223,2.67,jade);atp(s*1.26,.36,0,()=>handrail(0,0,0,2.51,.58,wine),PI*.5)});
 handrail(0,.36,-1.23,2.53,.58,wine);
 foldedRoof(2.729,3.97,3.92,.162,1.09,d,true,8);
 B(0,3.59,0,1.438,.834,1.439,red);rows(5,1.25,x=>F(x,3.742,.731,.136,.361,gold));
 foldedRoof(3.99,2.86,2.77,0,1.12,d,true,7)
});
garden('竹篱柴门',(d=0)=>{
 both(s=>{
 let x=.947*s;pole(x,0,0,.119,2.67,oak);pole(x,2.43,0,.167,.267,bark);
 rows(11,1.91,(u,i)=>pole(1.92*s+u,0,0,.073,1.11+.254*S(i)**2,i%3?oak:loam,.052,5));
 for(let y of [.28,.93])B(1.93*s,y,.092,2.03,.068,.079,bark);
 atp(s*.879,0,.069,()=>{rows(6,.819,u=>pole(u-.422*s,.134,0,.051,1.721,moss,.057,5));
 for(let y of [.26,1.65])B(-.43*s,y,.044,.879,.127,.086,oak);R([0,.26,.099],[-.809*s,1.65,.099],.039,bark)},1.39*s*d);
 blades(1.57*s,0,.182,.54,moss,d)
 });B(0,2.32,0,2.77,.158,.166,bark)
 rows(19,2.73,(x,i)=>both(s=>R([x,2.91,0],[x,2.29+.032*S(i),s*.59],.101,i%2?sand:loam,.11,4)))
});
garden('园中石阶',(d=0)=>{
 for(let i=0;i<10;i++){let z=1.89-i*.424,h=.189*(i+1),x=.077*S(i*.854);
 B(x,h*.5,z,2.33,h,.447,stone);B(x,h,z,2.41,.071,.431,i%3?grey:mist);
 both(s=>{let u=x+s*1.31;pebble(u,0,z,.371,h+.187,slate,.36,i);if(i%2===0)shrub(u,h,z,.326,jade);else blades(u,h,z,.377,moss,d)})
 }
});
garden('九曲木桥',(d=0)=>{
 const zig=[[-3.26,.915],[-1.91,.915],[-1.91,-.704],[-.354,-.704],[-.354,.738],[1.056,.738],[1.056,-.856],[2.716,-.856],[2.716,.663],[4.142,.663]];
 let dir=i=>i<0||i===zig.length-1?[1,0]:[Math.sign(zig[i+1][0]-zig[i][0]),Math.sign(zig[i+1][1]-zig[i][1])];
 let p=(i,s,y)=>{let [a,b]=dir(i-1),[c,e]=dir(i),[x,z]=zig[i];return [x-s*(b+e)/(1+a*c+b*e),y,z+s*(a+c)/(1+a*c+b*e)]};
 for(let i=0;i<zig.length;i++){
 both(s=>{
 let point=(u,y)=>p(i,u*s,y);
 B(...point(.384,1.039),.092,.602,.092,red);B(...point(.384,1.346),.12,.069,.12,gold);
 B(...point(.224,.401),.137,.802,.137,bark);
 if(i===zig.length-1)return;
 let to=(u,y)=>p(i+1,u*s,y);quad(point(.453,.72),point(.453,.856),to(.453,.856),to(.453,.72),oak);
 for(let y of [1.304,.982])R(point(.384,y),to(.384,y),.043,red,.043,4);
 let middle=mul(plus(point(.384,1.121),to(.384,1.121)),.5);B(...middle,.058,.388,.058,red)
 });
 if(i===zig.length-1)break;
 let plank=(s,t)=>plus(mul(p(i,s,.856),1-t),mul(p(i+1,s,.856),t));
 loop(7,j=>quad(plank(-.453,j/7),plank(.453,j/7),plank(.453,(j+1)/7),plank(-.453,(j+1)/7),j%2?buff:sand))
 }
 for(let i of [2,6]){let a=p(i,.384,1.33);B(...lift(a,.368),.081,.736,.081,red);let b=plus(a,[0,.712,.308]);R(lift(a,.712),b,.053,red);bell(...b,d)}
});
garden('平板石桥',(d=0)=>{
 rows(4,5.6,(x,i)=>{B(x,.923,0,1.38,.188,1.61,i%2?grey:stone);B(x,.797,0,1.37,.122,1.38,slate)});
 rows(5,6.86,(x,i)=>{B(x,.378,0,.306,.75,1.42,mist);B(x,.645,0,.463,.177,1.56,grey);
 both(s=>{B(x,1.287,s*.725,.121,.66,.133,stone);pebble(x,1.58,s*.725,.139,.198,grey)})});
 both(s=>B(0,1.37,s*.72,5.43,.103,.11,stone));blades(2.61,0,.855,.431,jade,d)
});
garden('太湖石景',(d=0)=>{
 patch(0,0,1.93,1.24,.128,moss);pebble(-.14,.09,0,1.04,.77,mist,.69);
 archRock(-.081,.61,0,.571,1.258,.352,mist,.74);
 atp(-.38,1.689,-.01,()=>archRock(0,0,0,.377,.717,.331,stone,3),.31,0,.26);
 for(let [x,y,z,r,h] of [[-.8,.262,0,.387,.923],[.64,.343,.11,.498,.911],[-.861,1.285,.011,.487,1.471],[.62,1.46,-.077,.496,.53],[-.419,2.576,-.015,.326,.751]])pebble(x,y,z,r,h,mist);
 both(s=>{shrub(s*1.169,.115,.14,.455,jade);blades(s*.89,.117,.58,.31,lime,d)})
});
garden('假山洞府',(d=0)=>{
 archRock(-.56,0,0,.891,1.46,.804,mist,2.5);
 both(s=>{let x=-.562+s*1.34;pebble(x,0,.29,.832,1.49,stone,.843);pebble(x,1.01,-.136,.723,1.12,mist);shrub(x,1.829,.22,.462,moss)});
 strata(1.75,0,-.34,1.19,1.15,[[0,.96],[1.22,.877],[1.69,1],[2.414,.601],[3.394,.38,.12]],[stone,mist,slate,stone,moss],8,.29,.181);
 pineTree(1.73,3.22,-.32,.93,d);pineTree(-.69,1.76,.134,1.32,d);
 rows(6,2.05,(z,i)=>pebble(-.655+.115*S(i*5),0,z,.43,.106,grey,.19))
});
garden('石桌圆凳',(d=0)=>{
 function seat(x,z,r,h){
 pole(x,0,z,r*.81,h*.143,stone,r*.911,10);pole(x,h*.137,z,r*.71,h*.61,mist,r*.46,10);pole(x,h*.721,z,r*.41,h*.141,stone,r*.95,10);pole(x,h*.846,z,r,h*.159,grey,r,12)
 }
 seat(0,0,1.24,1.16);loop(4,(i,a)=>seat(1.768*C(a),1.768*S(a),.436,.719));
 B(0,1.199,0,1.58,.067,1.58,buff);rows(11,1.51,x=>{flat(0,1.24,x,1.39,.012,bark);flat(x,1.243,0,.012,1.39,bark)});
 loop(13,i=>pole(.137*(i%4-2),1.247+(i===12?.358*(1-d):0),.137*((i*7)%9-4),.057,.063,i%2?ink:cloud,.06,6))
});
garden('曲径花砖',(d=0)=>{
 let p=(i,k,y=.123)=>{let z=(i/15-.5)*5;return [1.09*S(z*1.21)+k,y,z]};
 loop(15,i=>{
 both(s=>{quad(p(i,0),p(i+1,0),p(i+1,s*.721),p(i,s*.721),i%2?grey:stone);quad(p(i,.721*s,0),p(i+1,.721*s,0),p(i+1,.721*s),p(i,.721*s),slate);
 pebble(...p(i,.715*s,.052),.155,.166,i%2?mist:slate,.195,i)});
 let c=p(i+.51,0,.143);both(s=>tri(c,p(i,.283*s,.143),p(i+1,.281*s,.143),i%2?iv:ink));
 if(i%4===1)flowers(...p(i+.5,.91*(i%8===1?-1:1),0),.131,d,2)
 })
});
garden('六角石灯',(d=0)=>{
 pole(0,0,0,.802,.19,stone,.76,6);pole(0,.19,0,.683,.271,mist,.291,6);pole(0,.46,0,.249,.921,grey,.206,6);
 pole(0,1.38,0,.23,.309,mist,.778,6);pole(0,1.689,0,.779,.138,stone,.72,6);pole(0,1.837,0,.49,.728,d>.33?honey:iv,.49,6);
 loop(6,(i,a)=>spin(a,()=>{B(0,2.17,.491,.104,.851,.106,stone);spin(PI/6,()=>{B(0,2.191,.473,.422,.055,.07,stone);B(0,2.191,.473,.047,.756,.07,stone)})}));
 pole(0,2.56,0,.604,.225,mist,.966,6);pole(0,2.781,0,1.03,.495,slate,.193,6);pebble(0,3.236,0,.226,.303,grey)
});
garden('池畔水榭',(d=0)=>{
 patch(0,.88,3.29,1.48,.131,water,17);B(0,.317,-.615,4.68,.625,1.79,stone);B(0,.643,.032,5.11,.136,3.021,oak);
 rows(5,6.13,x=>B(x,.31,1.283,.169,.608,.181,bark));
 B(0,1.736,-1.17,4.437,2.173,.149,iv);
 both(s=>{for(let z of [-1.18,.29])post(2.138*s,.688,z,2.113,wine);
 atp(2.35*s,.718,.067,()=>handrail(0,0,0,2.733,.494,wine,5),PI/2);
 F(1.45*s,1.852,-1.076,.98,1.42,jade);rows(5,.911,x=>F(x+1.45*s,1.852,-1.067,.054,1.41,oak))});
 F(0,1.741,-1.027,1.681,2.048,ink);
 both(s=>atp(s*.89,.689,-1,()=>{B(-s*.446,1,0,.875,2,.079,wine);F(-s*.446,1.35,.052,.729,1.114,buff);rows(4,.667,x=>F(x-s*.446,1.354,.062,.051,1.117,wine))},s*d*1.37));
 handrail(0,.716,1.411,4.737,.512,wine,10);
 atp(0,0,-.446,()=>foldedRoof(2.798,5.39,2.748,1.742,.913,d,true));ripple(1.07,.15,1.707,.664,d);ripple(-.83,.15,1.627,.761,d)
});
}
{
const bark='#75503b',wood='#966341',bough='#593f36',sage='#8ca660',grass='#65894c',jade='#487853',pine='#345f4c',bluegreen='#427872',celadon='#92b69d',tea='#b1bd74';
const milk='#fff3d7',straw='#f1cf86',ochre='#d19a45',gold='#f7bd47',peach='#f0a27e',coral='#db6955',red='#c34239',ruby='#a73542',rose='#db6b78',pink='#f3a19b',blush='#ffd1bc',wine='#843953',mauve='#b16085',lilac='#b697c1',violet='#816798',blue='#6283ac',sky='#9ab8c4',soil='#553e34';
const T=tri,Q=quad,B=block,pm=[-1,1],τ=PI*2,loop=(n,fn)=>{for(let i=0;i<n;i++)fn(i,i*τ/n)},off=(p,x,y,z)=>[p[0]+x,p[1]+y,p[2]+z],along=(p,e,t)=>plus(p,mul(minus(e,p),t));
const tree=(n,fn)=>asset(n,'四季花木',fn),flowers=(n,fn)=>asset(n,'花丛与草叶',fn),potted=(n,fn)=>asset(n,'盆花与插花',fn);
function stem(p,e,r,c=jade,tip=r*.67,n=4){
 let axis=unit(minus(e,p)),x=unit(cross(axis,Math.abs(axis[1])<.98?[0,1,0]:[1,0,0])),y=cross(axis,x),a,b;
 for(let i=0;i<=n;i++){let θ=i*τ/n,v=plus(mul(x,C(θ)),mul(y,S(θ))),u=plus(p,mul(v,r)),w=plus(e,mul(v,tip));if(i)Q(a,u,w,b,c);a=u;b=w}
}
function twig(pts,r,c=bark,f=.69,n=5){
 for(let i=1;i<pts.length;i++){stem(pts[i-1],pts[i],r,c,r*f,n);r*=f*1.06}return pts[pts.length-1]
}
function trunk(pts,r,c=bark){twig(pts,r,c,.73,7);let p=pts[0];loop(4,(i,a)=>stem(along(p,pts[1],.29),off(p,r*1.92*C(a+.37),r*.12,r*1.66*S(a+.37)),r*.63,c,r*.12,5))}
function disk(p,w,h,c,n=9){let prev=off(p,w,0,0);loop(n,(i)=>{let a=τ*(i+1)/n,v=off(p,w*C(a),h*S(a),0);T(p,prev,v,c);prev=v})}
function bead(p,r,h,c,n=6,z=r){
 let prev=off(p,r,0,0),top=off(p,0,h,0),btm=off(p,0,-h,0);
 loop(n,i=>{let a=τ*(i+1)/n,v=off(p,r*C(a),0,z*S(a));T(top,prev,v,c);T(btm,prev,v,c);prev=v})
}
function turned(p,profile,c,n=12){
 let prev;
 for(let i=0;i<=n;i++){
 let a=τ*i/n,row=profile.map(([w,h])=>off(p,w*C(a),h,w*S(a)));
 if(i)for(let j=1;j<row.length;j++){
 let col=profile[j][2]||c;if(!profile[j][0])T(prev[j-1],prev[j],row[j-1],col);else if(!profile[j-1][0])T(row[j-1],prev[j],row[j],col);else Q(prev[j-1],prev[j],row[j],row[j-1],col)}
 prev=row}
}
function leaf(p,v,w,c,flex=.27){
 let end=plus(p,v),u=unit(v),edge=mul(unit(cross(u,Math.abs(u[2])>.86?[0,1,0]:[0,0,1])),w),m=off(along(p,end,.49),0,w*flex,w*.12),ridge=off(m,0,0,w*.51);
 for(let j of pm){let s=plus(m,mul(edge,j));T(p,s,ridge,j===1?c:shade(c,.83));T(ridge,s,end,j===1?shade(c,1.06):c)}
}
function blade(p,v,w,c,bend=1.5){
 let end=plus(p,v),u=unit(v),edge=mul(unit(cross(u,Math.abs(u[2])>.8?[0,1,0]:[0,0,1])),w),a=p,b=p,e=p;
 for(let j=1;j<=4;j++){
 let f=j/4,amp=S(f*PI),m=off(along(p,end,f),0,bend*amp,0),rib=off(m,0,0,w*.52*amp),left=plus(m,mul(edge,-amp)),right=plus(m,mul(edge,amp));
 if(j===1){T(p,rib,left,shade(c,.78));T(p,right,rib,c)}
 else if(j===4){T(a,b,end,shade(c,.84));T(b,e,end,c)}
 else{Q(a,b,rib,left,shade(c,.82));Q(b,e,right,rib,c)}a=left;b=rib;e=right}
}
function rosette(p,n,h,w,d,spread=.72,cols=[grass,jade,sage]){
 loop(n,(i,a)=>{let s=.52+.44*S(i*2.42+1)**2;
 blade(p,[h*spread*C(a)*s+.46*d,h*(1.28-s+.11*S(a+.51*d)),h*spread*S(a)*s],w*(.82+s*.18),cols[i%cols.length],h*.27)})
}
// Flowers in front-facing sections and open cups. The radial folds are actual relief.
function floret(p,r,c,n=5,heart=gold,twist=0){
 loop(n,(i,a)=>{let u=a+twist,k=(b,t,h=0)=>off(p,S(u+b)*r*t,C(u+b)*r*t,r*h),wid=2.81/n;
 Q(p,k(-wid,.71,.08),k(0,1,.21),k(wid,.71,.08),c)});
 disk(off(p,0,0,.066*r),r*.28,r*.28,heart,6)
}
function bloom(p,r,n,c,d,heart=gold,pitch=-.35,yaw=0,lift=.48,phase=0){
 scope(p,yaw,pitch,phase,()=>{
 let u=.82+d*.18,v=lift*(1.33-.83*d);
 loop(n,(i,a)=>{let w=2.97/n,k=(b,t,h)=>[r*t*S(a+b),r*t*C(a+b),r*h],m=k(0,.59*u,.17*v),left=k(-w,.68*u,.46*v),right=k(w,.68*u,.46*v),tip=k(0,u,v),a1=k(-.61*w,.96*u,v+.08),a2=k(.61*w,.96*u,v+.08);
 let col=Array.isArray(c)?c[i%c.length]:c;
 T([0,0,0],left,m,shade(col,.9));T([0,0,0],right,m,col);Q(left,a1,tip,m,col);Q(m,tip,a2,right,shade(col,.94))
 });
 bead([0,0,.14*r],.24*r,.24*r,heart,8,.19*r)})
}
function cup(p,r,n,c,d,az=0,lean=.32,opening=.58){
 scope(p,az,lean,0,()=>{loop(n,(i,a)=>{let w=3.31/n,rad=opening+d*.26,top=1.42-.32*d+.06*S(3*a+.4);
 let k=(b,t,h)=>[r*t*S(a+b),r*h,r*t*C(a+b)],left=k(-w,.71,.58),right=k(w,.71,.58),m=k(0,.81,.54),tip=k(0,rad,top),l=k(-.67*w,rad*.92,top-.19),u=k(.67*w,rad*.92,top-.19),col=c[i%c.length];
 T([0,0,0],m,left,shade(col,.87));T([0,0,0],right,m,col);Q(left,m,tip,l,col);Q(m,right,u,tip,shade(col,.95))});
 bead([0,.66*r,0],.23*r,.51*r,gold,6)})
}
function cloud(p,w,h,v,c,lit,seed=0,n=11){
 let base=off(p,0,-h,0),peak=off(p,.15*w*S(seed),h,0),prev;
 for(let i=0;i<=n;i++){
 let k=i%n,a=k*τ/n,g=1+.15*S(k*3+seed),j=.17*C(1.72*k+seed);
 let ring=[off(p,w*g*.79*C(a),h*(j-.43),v*g*.79*S(a)),off(p,w*g*C(a),h*j,v*g*S(a)),off(p,w*.72*g*C(a),h*(.58+j),v*.72*g*S(a))];
 if(i){T(base,prev[0],ring[0],shade(c,.8));Q(prev[0],prev[1],ring[1],ring[0],c);Q(prev[1],prev[2],ring[2],ring[1],i%3?lit:c);T(peak,prev[2],ring[2],lit)}prev=ring}
}
function bower(p,h,c,d,j=0){
 for(let k=0;k<3;k++){let a=j+τ*k/3;leaf(p,[h*(C(a)+.12*d),h*(.22+.46*S(a)),h*S(a)],h*.33,k===1?c:shade(c,.86))}
}
function spray(p,e,n,c,d,w=.5){
 stem(p,e,.081,bark,.041);loop(n,i=>{let a=i*2.38;leaf(along(p,e,(i+.06)/n),[w*(1.51*S(a)+.23*d),1.22*w,w*1.26*C(a)],w*.48,c)})}
const ground=[0,0,0];
// Orchard trees
tree('粉樱花树',d=>{
 let a=[-1,3.3,0],b=[1,7.1,-.7],c=[-1,10.2,0];
 trunk([ground,a,b,c],1.05,bough);
 let buds=[[-7,9,-1],[-4,12,2],[-1.6,14,-1],[2.2,13,1],[5.9,11,-1],[6.9,8,1],[-.3,9,4],[-4.5,8,3],[2.9,9.6,-3]];
 buds.forEach(([x,y,z],i)=>{let p=[x+.32*d,y+.27*S(i+2*d),z];twig([i<3?a:b,[x*.56,y-1.43,z*.65],p],.36,bough,.48,4);
 cloud(p,3.11,1.97,2.31,i%2?rose:pink,i%2?pink:blush,i,9);
 loop(5,(k,a)=>{let v=off(p,2.29*C(a),1.26*S(a),2.01-.17*S(k));floret(v,.61+.17*C(i+k+d),k%2?blush:milk,5,rose,.27*i)})});
 loop(7,(i,a)=>{let s=i*2.2;leaf([6.47*C(s)+d,7.13-4.93*d+.94*S(a),2.5*S(s)],[.42*C(a+d),.38*S(a+3*d),.1],.16,blush)})
});
tree('金桂树',d=>{
 let a=[.35,5.1,0];trunk([ground,a,[0,10,0]],.82);
 loop(8,(i,k)=>{let r=i===7?0:3.36,p=[r*C(k*2)+.41*d,i===7?13:8.6+2.89*(i%2),r*S(k*2)];stem(a,p,.42,bark,.17);
 cloud(p,3.09,3.36,2.89,pine,i%2?grass:jade,i,10);
 loop(4,(j,t)=>{let v=off(p,2.22*C(t),1.96*S(t),2.06);
 leaf(v,[1.42*C(t),1.38*S(t),.43],.57,j%2?sage:grass);
 for(let s of pm)floret(off(v,.33*s,.2*s,.4),.47+.09*d,s===1?gold:straw,4,ochre,j*.71)})})
});
tree('雪中红梅',d=>{
 let a=[-1.37,3.43,0],b=[1.37,6.8,.12],c=[1.44,9.51,-.36];trunk([ground,a,b,c,[5.45,11.8,-1.01]],1,bough);
 cloud([0,.47,0],3.41,.61,2.51,sky,milk,1,12);
 let forks=[[a,[-5,6,0],[-7.8,10,0]],[a,[-4,5.71,0],[-8,6.71,1]],[b,[-1,9,1],[-.7,13,1]],[c,[4.7,11.54,-1],[6.66,14.62,-1]],[b,[4.65,6.86,2],[7.54,10,2]],[c,[1.81,12,-2],[.57,14.7,-3]],[b,[-1.6,8,-2],[-5,10,-3]]];
 forks.forEach(([p,q,e],i)=>{e=off(e,.37*d,0,0);twig([p,q,e],.36,bough,.51);stem(off(p,0,.21,0),off(q,0,.21,0),.13,milk,.15);
 let fork=off(q,i%2?1.6:-1.58,2.54,1);stem(q,fork,.14,bark,.055);
 [e,fork,along(q,e,.4),q].forEach((v,k)=>{let r=k===1?.63:.96+.19*S(i+k+d);bloom(off(v,0,0,.16),r,5,[red,i%2?ruby:coral],d,straw,-.21,.32*C(i+k),.43,k*.82)})})
});
tree('白玉兰',d=>{
 let p=[.3,6.16,0],q=[-.6,11.1,.2];trunk([ground,p,q,[.2,14.81,0]],.79);
 loop(10,(i,a)=>{let s=i%2?1:-1,m=i/10,z=3.2*S(a*3);let e=[s*(5.61-4.01*m)+.28*d,8.81+7*m+.45*C(i),z],k=[e[0]*.83,e[1]-2.7,z*.7];
 twig([along(p,q,m),k,e],.29,wood,.53);
 let f=off(k,s*1.61,1.82,.41);stem(k,f,.16,wood,.09);leaf(k,[-s,1.9,.68],.41,sage);
 cup(e,1.41,6,[milk,'#efd8c7',blush],d,a,.18,.64);cup(f,.82,4,[milk,blush],d,a,.41,.36)})
});
tree('石榴花树',d=>{
 for(let j of pm){let p=[j*2.61,4.71,0];trunk([[j*.43,0,0],p,[j*1.74,9.9,-1]],.64);
 loop(5,(i,a)=>{let e=[j*(3.62+2.22*C(a))+.47*d,8.21+2.34*S(a),2.71*S(a*2)];stem(p,e,.24,bark,.11);cloud(e,2.56,2.04,2,jade,grass,i,8);
 let k=off(e,-.7,-.1,1.61),u=off(e,.86,.4,1.74);bower(k,1.91,grass,d,a);cup(u,1,6,[red,coral],d,a,.91,.76);
 if(i%2===0){k[1]-=.81;bead(k,1.16,1.34,i===0?red:coral,9);cup(off(k,0,.87,0),.57,5,[ruby,red],d,.32,.13,.79)}})}
});
tree('山茶花树',d=>{
 loop(8,(i,a)=>{let h=i>4?9.3:5.86,p=[(i>4?2.1:4.16)*C(2*a)+.26*d,h+.73*S(a),3.38*S(2*a)];
 twig([ground,[p[0]*.69,h*.52,p[2]*.61],p],.32,bark,.62,4);cloud(p,2.98,2.93,2.67,pine,jade,i,8);
 loop(4,(j,b)=>{let u=off(p,1.9*C(b),1.83*S(b),1.82);leaf(u,[2.41*C(b+i),1.6*S(b+i),.55],.96,j%2?jade:grass)});
 let q=off(p,0,.22,2.37);bloom(q,1.91,8,[ruby,red],d,straw,-.26,.39*S(a),.62,a);bloom(off(q,0,.31,.57),1.17,6,[rose,coral],d,gold,-.53,.31*S(a),.7,a+.33)})
});
tree('紫荆花树',d=>{
 loop(6,(i,a)=>{let p=[.9*C(a),0,.9*S(a)],e=[6*C(a)+d*.51,10.78+3*S(i*2.72),4*S(a)],q=[e[0]*.41,4.12,e[2]*.56];
 twig([p,q,e],.45,bough,.57);let side=off(e,2.71*C(a+.63),-1.77,-1.27);stem(q,side,.19,wood,.07);
 for(let j of [side,e]){loop(7,(k,u)=>{let v=along(q,j,.23+.117*k);floret(off(v,.48*S(3*u),.19,.42),.79+.19*S(d+k),k%2?mauve:rose,5,blush,i+k)});bower(j,1.86,sage,d,a)}})
});
tree('水杉',d=>{
 trunk([ground,[0,7,0],[.3,13.7,0],[.14,19,0]],.68,wood);
 loop(10,(i,a)=>{let y=4.21+i*1.56,w=5.21-i*.46;
 loop(5,(j,b)=>{let k=b+i*.81,p=[.1,y,0],q=off(p,w*C(k),.55+.21*S(i+d),w*S(k));stem(p,q,.105,bark,.032,3);
 for(let u=0;u<3;u++){let s=u*.35,r=along(p,q,s);let h=1.29-s*.64,a0=w*(.38-.21*s);
 for(let t of pm)leaf(r,[a0*C(k+.81*t)+.31*d,h, a0*S(k+.81*t)],.74-s*.38,(i+j+u)%3?i>5?ochre:wood:coral)}})})
});
tree('乌桕树',d=>{
 let p=[-.52,5.44,.26],q=[1.12,9.1,0];trunk([ground,p,q,[1.33,12.4,0]],.89,bough);
 loop(10,(i,a)=>{let u=6.21-i*.5,v=[u*C(a*3)+.54*d,8.11+i*.69,u*S(a*3)],k=along(i<6?p:q,v,.62);k[1]-=1.21;twig([i<6?p:q,k,v],.29,bark,.62);cloud(v,2.91,2.1,2.31,[ruby,coral,ochre][i%3],[red,peach,gold][i%3],i,8);
 loop(8,(j,t)=>{let e=off(v,2.01*C(t),1.64*S(t),1.51);leaf(e,[1.56*C(t+.41*d),1.27*S(t+.41*d),.51],.88,[red,gold,coral][j%3]);if(!(j%3))bead(e,.31,.36,milk,4)})})
});
tree('白皮桦',d=>{
 loop(3,i=>{let x=(i-1)*3.43,p=[x,0,i===1?-1.51:.29],h=[15,18,13][i],e=off(p,x*.4+d*.36,h,0);stem(p,e,.47,milk,.23,8);
 loop(9,j=>{let a=along(p,e,.06+j*.098),v=j%2?1:-1;T(off(a,0,.16,.48-j*.025),off(a,v*.35,.19,.17),off(a,v*.33,-.19,.37-j*.02),bough);
 if(j>3){let q=off(a,v*(4.77-j*.29),2.94,1.53*S(j));stem(a,q,.15,bark,.07);cloud(q,2.12,2.54,1.94,i%2?sage:grass,j%2?tea:sage,j,7);
 loop(4,(k,b)=>leaf(off(q,1.41*C(b),1.28*S(b),1.49),[1.22*C(b)+.47*d,-1.44,.49],.52,k%2?gold:tea))}})
 })
});
tree('南国木棉',d=>{
 let top=[.3,17,0];trunk([ground,[.23,8,0],[-.29,13,0],top],.86,bark);
 loop(4,i=>{let y=6.11+2.64*i,h=7.24-i*1.46;
 loop(3,(k,a)=>{a+=1.54*i;let p=[h*C(a),y+1.23+.52*S(i),h*S(a)],v=off(p,.26*d,1.25,.33);
 twig([[0,y,0],p,v],.31,bark,.64);for(let s of pm){let q=off(v,s*1.07,.69,.53*S(a));stem(p,q,.13,bough,.06);bloom(q,1.23,5,[red,coral],d,ochre,-.89,.32*s,.64,k*.26)}bead(off(p,0,1.61,0),.46,.63,ruby)})});
 cup(top,1.56,6,[coral,red],d,0,.2,.91)
});
tree('蓝花楹',d=>{
 let a=[-1,4.76,0],b=[.14,7.9,0];trunk([ground,a,b,[1.2,10.13,0]],.77);
 loop(10,(i,t)=>{let w=i>6?2.1:6.36,e=[w*C(3*t)+.47*d,10.73+2.94*(i>6)+.76*S(t),w*S(3*t)],q=off(e,0,-2.01,0);
 twig([i%2?a:b,[e[0]*.64,8.16,e[2]*.6],q,e],.34,bark,.54,4);
 cloud(e,3.06,1.98,2.41,violet,i%2?lilac:blue,i,9);
 loop(5,(j,u)=>floret(off(e,2.41*C(u),1.51*S(u),1.52),.86+.14*S(d+j),j%2?lilac:sky,4,milk,j+.18*d));
 spray(q,off(q,1.93*C(t),-1.53,1),3,jade,d,.68)})
});
tree('垂枝海棠',d=>{
 let a=[.82,6.39,0],b=[-.41,9.71,-.27];trunk([ground,a,b,[.51,11.89,-.73]],.74);
 cloud([.51,12.41,-.73],2.61,1.93,2.05,grass,sage,5,9);loop(8,(i,t)=>{let p=[5.75*C(t),11.6+1.73*S(t*3),4.76*S(t)],q=off(p,1.27*C(t)+.86*d,-5.79-1.11*S(t),.61);
 twig([b,off(p,-1.32*C(t),.89,-1.32*S(t)),p,q],.36,bark,.54,4);cloud(p,2.55,1.76,2.21,grass,sage,i,7);
 loop(6,j=>{let e=along(p,q,.08+j*.176),v=j%2?-1:1;leaf(e,[v*1.36,-1.56,.33],.57,j%2?sage:jade);floret(off(e,-v*.44,-.31,.44),1-j*.061,j%2?pink:blush,5,ruby,t+d*.33)})})
});
tree('橘子树',d=>{
 let a=[.34,3.64,.21];trunk([ground,a,[.42,8.71,0]],.84);
 loop(7,(i,t)=>{let r=i<5?3.33:1.51,e=[r*C(t*3)+.4*d,6.63+i*.49+1.62*(i>=5),r*S(3*t)];stem(a,e,.37,bark,.17);
 cloud(e,3.42,3.13,2.81,pine,i%2?jade:grass,i,11);
 loop(3,(j,u)=>{u+=t;let v=off(e,1.97*C(u),1.84*S(u)-.38,1.97);
 turned(v,[[0,-1.04],[.86,-.71],[1.09,0],[.82,.82],[0,.98]],j%2?ochre:'#ec8b35',6);
 leaf(off(v,0,.96,0),[1.33*C(u+d),.66,.6],.51,grass);disk(off(v,-.16,.32,1.02),.18,.12,straw,5)})})
});
tree('青枣树',d=>{
 let a=[1.1,3.11,0],b=[-.38,6.73,.4],c=[1.21,9,.42];trunk([ground,a,b,c,[.11,12.91,.05]],.98);
 bower([.11,12.91,.05],1.71,grass,d);loop(7,(i,t)=>{let s=i%2?1:-1,p=[s*(7.36-i*.6)+.28*d,7.3+1.02*i,3*S(t*3)],u=i<3?a:b;twig([u,[p[0]*.58,p[1]-1.36,p[2]*.61],p],.29,bark,.63);
 for(let k of pm){let q=off(p,k*2.21,1.49,1);spray(p,q,7,grass,d,1.3);let h=off(p,.43*k,-1.59-.51*S(t),.42);stem(p,h,.09,jade,.08);bead(h,.68,.89,i%2?tea:ochre,7);leaf(p,[1.72*k,-1,.83],.63,sage)}})
});
tree('连翘花篱',d=>{
 loop(9,i=>{let x=i*1.77-7,p=[x,0,1.12*S(i*2.64)],q=off(p,.91*S(i),3.7+S(i),0);stem(p,q,.19,wood,.11);cloud(q,2.16,2.86,1.78,jade,sage,i,7);
 for(let j of pm){let e=off(q,j*2.01+.5*d,2.63+1.71*S(i+j),1.74);stem(q,e,.099,bark,.06);
 loop(4,k=>{let v=along(q,e,.22+.26*k);floret(v,.76+.18*S(i+k+d),k%2?gold:straw,4,ochre,i+k)})}})
});
// Garden borders, fields and waterside clumps.
function stalk(p,h,dx,z,d,w=.11,c=jade){
 let q=off(p,.27*dx+.22*d,.57*h,.32*z),e=off(p,dx+.86*d,h,z);twig([p,q,e],w,c,.82,4);return e
}
function lancePair(p,e,w,d){
 for(let j of pm)leaf(along(p,e,.47+j*.13),[j*2.12*w+.33*d,w*(1.31+.61*j),w*.91],w*.78,j===1?sage:grass)
}
function trumpet(p,r,c,heart,d,pitch,angle,yaw,n=6){
 scope(p,yaw,pitch,angle,()=>{
 loop(n,(i,a)=>{let k=(u,v,h)=>[r*S(a+u)*v,r*C(a+u)*v,r*h],w=PI/n,l=k(-w,.47,.79),b=k(w,.47,.79),v=k(0,.54,.76),tip=k(0,1.29+.31*d,.69-.34*d),s=k(-.78*w,.97,.94),t=k(.78*w,.97,.94),base=[0,0,0];
 T(base,l,v,c);T(base,v,b,shade(c,.82));Q(l,v,tip,s,c);Q(v,b,t,tip,shade(c,.93));let anther=k(0,.39,1.21+.14*S(i));
 stem(base,anther,.041,ochre,.03,3);bead(anther,.092*r,.16*r,heart,4)})})
}
flowers('白雏菊丛',d=>{
 loop(9,(i,a)=>{let p=[3.31*C(a*4),0,2.84*S(a*4)],q=stalk(p,5.63+1.84*S(a*3+.41),2.2*C(a*4),1.11*S(a),d);
 lancePair(p,q,.84,d);rosette(p,3,2.89,.46,d);bloom(q,1.59,10,[milk,'#f7e4bf'],d,gold,-.54+.15*C(a),.51*C(4*a),.34,a);
 disk(off(q,.03,.29,.43),.41,.39,gold,8)})
});
flowers('蓝绣球',d=>{
 let centers=[[-3.58,5.36,1],[.11,8.47,-1],[3.62,4.83,1.46]];
 centers.forEach(([x,y,z],i)=>{let p=[x*.34,0,z*.36],e=stalk(p,y,x*.66,z*.64,d,.19);lancePair(p,e,1.67,d);rosette(p,5,5.44,1.24,d,.85);
 cloud(e,3.48,3.26,3.16,blue,i===1?lilac:sky,i,11);
 loop(21,j=>{let h=1-2*(j+.53)/21,t=Math.sqrt(1-h*h),a=j*2.41,v=off(e,3.26*t*C(a),3.01*h,2.97*t*S(a));
 scope(v,PI*.5-a,-.72*h,0,()=>floret(ground,1.18+.16*C(i+j+2*d),[lilac,sky,'#cbd4d8',blue][j%4],4,milk,a+.26*d))})})
});
flowers('粉月季',d=>{
 loop(5,(i,a)=>{let p=[1.73*C(a),0,S(a)],q=stalk(p,8.86+3.03*S(2*a),3.79*C(a),2.88*S(a),d,.17);
 for(let j of pm){let k=along(p,q,.42+.18*j);spray(k,off(k,j*2.61,1.04,.46),5,j===1?grass:jade,d,1.11)}
 for(let k=0;k<3;k++)bloom(off(q,0,k*.46,k*.5),2.49-.62*k,7,[[rose,pink],[pink,blush],[rose,coral]][k],d,k===2?gold:rose,-.57,.44*C(a),.61+.21*k,a+k*.44)})
});
flowers('油菜花田',d=>{
 loop(18,i=>{let x=(i%6-2.5)*2.43,z=(Math.floor(i/6)-1)*2.62,p=[x,0,z],q=stalk(p,6.91+1.47*S(i*2.31),.63*S(i),.31*C(i),d,.13,grass);
 lancePair(p,q,1,d);leaf(p,[1.41,4.69,.71],.92,sage);
 loop(4,(k,a)=>floret(off(q,.96*C(a),.91*S(a),.36*S(a*2.3)),1.01+.2*S(d+k+i),k===1?straw:gold,4,ochre,a*.59+i));bead(off(q,0,1.28,0),.55,.91,tea,5)})
});
flowers('郁金香',d=>{
 loop(8,(i,a)=>{let p=[4.36*C(3*a),0,3.81*S(3*a)],e=stalk(p,7.91+2.39*S(2*a+.45),1.33*C(3*a),.36,d,.18,grass);
 for(let j of pm)blade(p,[j*2.07+.51*d,5.62+j*.93,1.42*S(a+.64*j)],.91,j>0?jade:sage,1.31);
 cup(e,1.92,6,[[red,coral],[gold,straw],[rose,pink]][i%3],d,a,.27,.63)})
});
flowers('鸢尾花',d=>{
 loop(4,(i,a)=>{let p=[3.72*C(a),0,2.95*S(a)],q=stalk(p,9.63+2.24*C(3*a+.31),1.42*C(a),.67*S(a),d,.16);rosette(p,7,11,.61,d,.43,[bluegreen,jade,grass]);
 loop(3,(j,u)=>{let k=u+.78*i,v=[C(k),0,S(k)];blade(q,[2.68*v[0],-1.61-.66*d,2.68*v[2]],1.06,violet,1.46);
 leaf(q,[2*v[0],.56,2*v[2]],.36,gold);blade(q,[1.47*C(k+1),3.16-d*.67,1.47*S(k+1)],.86,j%2?blue:lilac,.72)});bead(q,.37,.78,straw)})
});
flowers('芍药花',d=>{
 loop(3,(i,a)=>{let p=[3.21*C(a),0,2.41*S(a)],q=stalk(p,i===1?8.76:6.51,1.05*C(a),.13,d,.21);
 rosette(p,6,5.72,1.11,d);for(let j of pm)bower(along(p,q,.64),2.87,jade,d,j*.61);
 for(let k=0;k<4;k++)bloom(off(q,0,k*.56,k*.36),3.46-k*.53,10-k,[[wine,ruby],[ruby,red],[red,rose],[coral,pink]][k],d,gold,-.87,.41*S(a),.59+.11*k,a+k*.31);
 loop(8,(j,t)=>bead(off(q,.74*C(t),2.46+.38*S(t),1.61-.56*S(t)),.19,.32,straw,4))})
});
flowers('野百合',d=>{
 loop(4,(i,a)=>{let p=[2.84*C(a),0,2.06*S(a)],q=stalk(p,9.36+2.11*S(a),1.89*C(a),.46*S(a),d,.19);
 loop(9,(j,t)=>leaf(along(p,q,.21+j*.071),[3.23*C(t*3.24)+d*.36,1.76,2.17*S(t*3.24)],.51,j%2?grass:jade));let v=off(q,1.11*C(a),2.41,-.7);stem(along(p,q,.73),v,.107);bead(v,.51,1.41,tea);
 trumpet(q,2.26,milk,coral,d,-.61,i*.81,.73*C(a),6)})
});
flowers('薰衣草畦',d=>{
 loop(18,i=>{let x=(i%6-2.5)*2.03,z=(Math.floor(i/6)-1)*2.87,p=[x,0,z],q=stalk(p,6.63+1.49*S(2.21*i),1.01*S(i),.62*C(i),d,.071,bluegreen);
 loop(5,(j,t)=>leaf(p,[1.66*C(t),3.48+.78*S(i+j),1.66*S(t)],.34,j%2?bluegreen:sage));
 let v=off(q,.39*S(i)+d*.46,3.3,.16);stem(q,v,.07,grass,.04,3);
 loop(6,(j,t)=>bead(off(along(q,v,j/5),.17*C(t*2.4),0,.14*S(t)),.56-.041*j,.62,j%3?violet:lilac,4))})
});
flowers('凌波水仙',d=>{
 loop(5,(i,a)=>{let p=[3.83*C(a),0,2.46*S(a)];bead(off(p,0,.72,0),1.17,.76,straw);
 let q=stalk(p,7.42+1.78*S(a*2),1.26*C(a),-.45,d,.18);rosette(p,6,9,.44,d,.44);
 for(let j of pm){let v=off(q,j*1.24,.83+j*.43,.81);stem(q,v,.11,sage);
 scope(v,.47*C(a)+.22*j,-.42,0,()=>{bloom(ground,1.51,6,[milk,'#feebbf'],d,ochre,0,0,.24,a);stem([0,0,.12],[0,0,.86],.39,gold,.59,9);disk([0,0,.87],.56,.56,ochre);disk([0,0,.89],.31,.31,straw,7)})}})
});
flowers('金黄麦穗',d=>{
 loop(13,(i,a)=>{let p=[4.16*C(a*3),0,3.21*S(a*3)],q=stalk(p,7.46+2.33*S(5*a),1.32*C(3*a),.77*S(a),d,.1,ochre);
 for(let j of pm)blade(along(p,q,.31+j*.17),[2.89*j+d*.66,.26+j*.64,.91],.41,j===1?tea:ochre,1.41);
 let v=off(q,1.36*C(3*a)+d*1.25,3.82,.61*S(a));stem(q,v,.1,ochre,.033,3);
 loop(8,j=>{let k=j%2?-.49:.49,e=along(q,v,j/8),u=off(e,k,.92,.26*S(j));leaf(e,[k,1.31,.26*S(j)],.46,j%2?straw:gold);T(u,off(u,.13,0,.05),off(u,k*.81,1.36,0),ochre)})})
});
flowers('芦苇荡',d=>{
 loop(10,(i,a)=>{let p=[(i-4.5)*1.25,0,2.47*S(4*a)],q=stalk(p,9.36+2.91*S(a*3),1.44*C(a*3),.41,d,.121,ochre);
 rosette(p,4,8.71,.43,d,.44,[tea,sage,grass]);let v=off(q,2.61+.98*d,3.33-.72*d,1.13*S(a));
 stem(q,v,.094,ochre,.033,3);loop(8,j=>{let r=along(q,v,j/8);blade(r,[1.81+.56*d,1.69+.72*S(j),.96*C(j)],.28,j%3===1?straw:milk,.46)})})
});
flowers('狗尾草',d=>{
 loop(11,(i,a)=>{let p=[3.84*S(3*a),0,2.67*C(3*a)],q=stalk(p,5.47+2.21*S(4*a),1.22*S(3*a),.62*C(3*a),d,.09);
 rosette(p,4,4.76,.46,d,.78,[sage,grass,jade]);let x=1.31*C(a*3)+.71*d,e=off(q,x,2.48,.33),v=off(e,x*1.57,1.12-d,1.31*S(a));
 stem(q,e,.33,grass,.51,6);stem(e,v,.51,tea,.21,6);
 loop(12,(j,t)=>{let u=j<6?along(q,e,j/6):along(e,v,(j-6)/6);leaf(u,[.88*S(3.31*t),.93,.91*C(3.31*t)],.19,j%2?sage:tea)})})
});
flowers('芭蕉叶丛',d=>{
 loop(8,(i,a)=>{let p=[.72*C(a),0,.72*S(a)],q=off(p,1.34*C(a),2.42,1.34*S(a)),u=4.73+1.49*S(i*4),v=[u*C(a)+.91*d,4.33+2.86*C(i*2.61),u*S(a)];stem(p,q,.3,jade,.21);
 let center=t=>off(q,v[0]*t,v[1]*t+3.91*S(PI*t),v[2]*t);
 loop(7,j=>{let t=j/7,a1=center(t),b1=center(t+1/7);stem(a1,b1,.12,tea,.097,3);
 for(let k of pm){let edge=t=>off(center(t),k*1.91*S(a)*S(PI*t),-.59*S(PI*t),-k*1.91*C(a)*S(PI*t));let end=t+1/7-(j%3===0?.034:0);
 if(j===0)T(a1,b1,edge(end),grass);else if(j===6)T(a1,b1,edge(t),jade);else Q(a1,b1,edge(end),edge(t),k===1?jade:j%2?grass:sage)}})})
});
flowers('蒲公英',d=>{
 loop(4,(i,a)=>{let p=[3.43*C(a),0,2.61*S(a)],q=stalk(p,8.56+1.94*S(a),1.18*C(a),0,d,.127);rosette(p,8,4.44,.61,d,1.12);
 if(i===0){bloom(q,2.71,18,[gold,ochre],d,straw,-.71,.36,.57);return}
 bead(q,.43,.47,ochre);loop(30,j=>{let h=1-(j+.51)/15,t=Math.sqrt(1-h*h),a=j*2.41,v=off(q,2.16*t*C(a),2.16*h,2.16*t*S(a)),m=(j%8===1&&h>-.3)?d:0;
 let e=off(v,m*(3.6+1.7*C(a)),m*(2.63+.57*S(a)),.4*m);T(along(q,off(e,-.27,-.94,0),ease(0,.29,m)),off(e,.067,0,.071),off(e,-.067,0,0),straw);disk(e,.48,.46,milk,6)})})
});
flowers('石蒜花',d=>{
 loop(5,(i,a)=>{let p=[3.37*C(a),0,2.84*S(a)],q=stalk(p,7.86+2.64*S(2*a),1.27*C(a),.41*S(a),d,.14);
 loop(6,(j,u)=>{let x=C(u+a),z=S(u+a),e=off(q,1.54*x,1.42,1.54*z);stem(q,e,.11,ruby,.09,3);
 for(let j of pm){let v=[1.56*x+j*.58*z,-.91,1.56*z-j*.58*x];blade(e,v,.33,j===1?coral:red,1.59)}
 let tip=off(e,(1.88+d*.56)*x,2.34-.46*d,1.89*z);T(e,off(tip,.091,.09,0),tip,red);bead(tip,.119,.18,gold,4)})})
});
// Terracotta, ceramic, hanging baskets, climbing vines and cut flowers.
function planter(w,h,c,trim,n=14,foot=.71){
 turned(ground,[[0,0],[w*foot,0],[w*foot,h*.13,trim],[w*.91,h*.81],[w,h*.83,trim],[w,h,trim],[w*.89,h],[w*.86,h*.89],[0,h*.89,soil]],c,n)
}
function cord(p,h,w,c){
 let q=off(p,0,h,0);loop(3,(i,a)=>stem(off(p,w*C(a-.51),0,w*S(a-.51)),q,.081,c,.087,4));let prev=q;
 loop(12,i=>{let a=(i+1)*τ/12,k=off(q,.81*S(a),.81*(1-C(a)),0);stem(prev,k,.13,c,.13,4);prev=k})
}
function band(y,w,cols,n=12){loop(n,(i,a)=>{let at=(θ,h)=>[w*S(θ),y+h,w*C(θ)];Q(at(a,0),at(a+.81*PI/n,.45),at(a,.91),at(a-.81*PI/n,.45),cols[i%cols.length])})}
potted('窗台天竺葵',d=>{
 B(0,1.71,0,16,3.42,5.5,coral);B(0,3.36,0,16.57,.76,5.99,bark);B(0,3.78,0,15.47,.18,4.74,soil);
 loop(8,i=>B(-7+i*2,1.66,2.81,1.59,2.54,.26,i%2?wood:peach));
 loop(5,i=>{let p=[-6+i*3,3.71,S(i*3.4)],q=stalk(p,4.34+1.36*S(i*2.6),.68*S(i),.36,d,.12);rosette(p,6,3.57,1.09,d);
 cloud(q,2.01,1.61,1.84,ruby,red,i,8);loop(8,(j,a)=>floret(off(q,1.5*C(a),1.15*S(a),1.19),.78+.18*S(j+d),j%2?coral:pink,5,straw,i))})
});
potted('青瓷兰花',d=>{
 turned(ground,[[0,0],[2.41,0],[2.41,.61,bluegreen],[2.96,.97],[3.61,6.16],[3.94,6.42],[3.83,6.99,bluegreen],[3.32,6.99],[3.26,6.71],[0,6.71,soil]],celadon,16);
 for(let k of pm){let p=[.71*k,6.61,0];rosette(p,9,9.21,.41,d,.73,[pine,jade,sage]);
 let q=off(p,1.74*k,8.56,-1),e=off(q,3.96*k+d*.76,2.43+k*1.04,0);twig([p,q,e],.131,jade,.72);
 loop(5,j=>{let v=along(q,e,j*.25),u=off(v,(j%2?1:-1)*1.2,.52+.17*j,1.51);stem(v,u,.091,grass,.038);
 scope(u,.24*k,-.42,j*.67,()=>{bloom(ground,1.49,5,[milk,blush],d,ochre,0,0,.43);leaf([0,0,.31],[0,-.83,.7],.57,mauve);disk([0,0,.64],.31,.24,gold)})})}
});
potted('陶盆君子兰',d=>{
 planter(4.71,5.27,wood,coral,12,.63);band(4.31,4.75,[milk,straw],12);
 for(let k of pm)loop(5,i=>{let p=[k*.37,5.01,.61*S(2*i)];blade(p,[k*(7.53-1.21*i)+.46*d,.87+i*1.87,(i-2)*1.48],1.11,i%2?pine:jade,4.89-i*.71)});
 let p=[0,5,0],q=stalk(p,9.81,.27,0,d,.29);loop(9,(i,a)=>{let u=off(q,2.64*C(a),1.47+S(3*a),2.61*S(a));stem(q,u,.13,grass,.11);cup(u,1.57,6,[coral,red,'#ea823e'],d,1.57-a,.96,.91)})
});
potted('绣球仙人掌',d=>{
 planter(4.86,4.63,ochre,bark,10);band(3.81,4.89,[straw,ochre],10);
 let pad=(p,r,h,a,c,flowers)=>scope(p,0,0,a,()=>{
 let prof=[[0,0],[.76*r,.19*h],[r,.59*h],[.79*r,.87*h],[0,h]];size(1,1,.48,()=>turned(ground,prof,c,10));
 loop(3,j=>{for(let k of pm){let v=[k*r*.36,(j*.21+.31)*h,r*(.31+j*.04)];T(off(v,0,.12,0),off(v,.11,-.13,0),off(v,-.23,.32,.31),straw);disk(v,.15,.16,straw,5)}});
 if(flowers)cup([0,h*.91,0],1.04,5,[rose,coral],d,0,.28,.79)});
 pad([0,4.28,0],3.11,8.43,-.13,jade,false);pad([-1.74,8.31,0],1.86,6.21,.56,grass,true);pad([2.21,8.51,.4],2.16,6.32,-.48,sage,true);pad([.51,11.41,0],1.72,5.81,.24,jade,true)
});
potted('多肉拼盆',d=>{
 size(1,1,.71,()=>turned(ground,[[0,0],[4.13,0],[5.46,.87],[7.34,3.87],[7.02,4.21,peach],[6.81,4.06],[0,3.71,soil]],bark,16));
 loop(6,(i,a)=>{let p=[4.24*C(a),3.81,2.49*S(a)],h=i%2?2.56:1.76;
 loop(19,j=>{let k=j*2.4,r=1.91-.08*j;let u=off(p,0,j*.09,0);leaf(u,[r*C(k),h*(.39+.041*j)-.46*d,r*S(k)],.77-.018*j,[sage,jade,celadon,mauve][(i+j%2)%4],.16)})});
 let p=[0,3.86,0];loop(5,(i,a)=>{let q=off(p,1.23*C(a),3.71+.87*S(a),1.31*S(a));stem(p,q,.15,jade);
 loop(7,j=>bead(off(along(p,q,(j+1)/7),.51*S(j*2.46+d*.12),0,.48*C(j*2.46)),.51,.76,j%2?tea:celadon,5))})
});
potted('吊兰花篮',d=>{
 let p=[0,6.61,0];turned(ground,[[0,2.72],[2.91,2.72],[4.43,5.74],[4.41,6.61,bark],[0,6.61,soil]],ochre);
 loop(16,(i,a)=>stem([2.96*C(a),2.71,2.96*S(a)],[4.51*C(a),6.3,4.51*S(a)],.127,straw,.18,4));
 cord(p,10.74,4.49,bark);rosette(p,8,4.92,.48,d,1.17,[sage,tea,grass]);loop(18,(i,a)=>{let h=i%2?8:6.21;blade(p,[h*C(a)+.52*d,4.86*S(3*a+.31),h*S(a)],.51,i%3?grass:tea,5.34)});
 for(let k of pm){let e=off(p,6.82*k+.75*d,-5.16,2.67);twig([p,off(p,5.61*k,1.11,2),e],.131,grass,.79);rosette(e,6,2.31,.31,d,1.16,[sage,tea]);floret(e,.71,milk)}
});
potted('绿萝吊盆',d=>{
 let p=[0,10.91,0];turned(ground,[[0,6.62],[2.27,6.62],[4.07,7.91],[4.26,10.23],[4.76,10.34,bluegreen],[4.76,10.98],[0,10.98,soil]],milk,14);cord(p,8.48,4.51,wood);rosette(p,12,4.21,1.05,d,1.11,[grass,pine,jade]);
 loop(7,(i,a)=>{let q=off(p,5.23*C(a),.46,5.23*S(a)),e=off(q,d*1.24+.82*S(i),-6.21-2.69*C(a*3),.6*C(a));twig([p,q,e],.131,jade,.89,4);
 bower(q,2.71,sage,d,a);loop(6,j=>{let k=along(q,e,j/6),s=j%2?1:-1;leaf(k,[s*1.64+.39*d,-2.36,.61],1.04,j%3?grass:jade);leaf(k,[s*.89+.26*d,-1.14,.62],.52,j%2?sage:tea)})})
});
potted('紫藤花架',d=>{
 for(let i of pm){for(let j of pm){B(6.11*i,5.41,2.46*j,.64,10.82,.64,bark);stem([6.11*i,7.94,2.45*j],[4.11*i,10.54,2.45*j],.26,wood,.26,4)}B(0,10.8,2.46*i,16,.68,.71,bark)}
 loop(8,i=>B((i-3.5)*2.09,11.37,0,.71,.56,7.49,wood));
 loop(8,i=>{let p=[-7.13+2.07*i,11.73,1.59*S(i*2.2)];cloud(p,2.13,1.29,2.34,jade,grass,i,7);bower(p,2.84,grass,d,i);
 for(let j of pm){let q=[p[0],11.67,j*3.31],e=off(q,.62*d+.49*S(i),-5.11-1.66*C(i*j+.71),.11);stem(q,e,.071,grass,.04,3);
 loop(7,k=>bead(off(along(q,e,k/6),.41*S(k*2.71),0,.34*C(k*2.71)),1.08-.118*k,.99-.063*k,k%3?lilac:violet,4))}})
});
potted('牵牛花篱',d=>{
 for(let i of pm){B(5.91*i,6.71,0,.56,13.42,.61,wood);B(0,6.47+i*4.71,0,13.9,.48,.51,wood)}
 for(let j of pm)loop(5,k=>{let s=k*2.91-5.81,u=[s,1.62,.38],v=[s+5.8*j,11.3,.38];if(Math.abs(v[0])<6)stem(u,v,.13,ochre,.13,4)});
 loop(3,i=>{let p=[(i-1)*4.56,0,.72];loop(9,j=>{
 let q=[(i-1)*4.56+1.33*S(j*1.72+i),1.52+j*1.37,.71+.82*C(j*1.72+i)];stem(p,q,.14,jade,.11,4);let s=(i+j)%2?1:-1;leaf(q,[2.11*s+.21*d,.41,1.21],1.41,j%2?sage:grass);
 if(j%2!==0){let v=off(q,-s*.74,.31,1.21);stem(q,v,.11,jade);scope(v,.49*S(j),-.23,j,()=>{stem(ground,[0,0,1.17],.21,lilac,1.01,9);bloom([0,0,1.11],1.52,5,[violet,lilac],d,milk,0,0,.26);disk([0,0,1.36],.39,.38,milk,8)})}p=q})})
});
potted('茉莉花盆',d=>{
 planter(4.31,4.81,bluegreen,sky,16);band(3.96,4.37,[milk,celadon]);let p=[0,4.51,0];
 loop(7,(i,a)=>{let v=off(p,4.11*C(a)+.32*d,4.21+1.76*S(2*a),3.69*S(a));stem(p,v,.19,wood,.09);
 cloud(v,2.26,1.83,2.01,pine,grass,i,7);loop(6,(k,t)=>leaf(v,[3*C(t),2.68*S(t),1.93],.76,k%2?jade:grass));
 let q=off(v,.67,1.04,1.53);bloom(q,1.15,7,[milk,'#f4e9bb'],d,straw,-.49,.34*C(a),.68);floret(off(v,-1.29,.21,1.51),.87,milk,6,straw,i)})
});
potted('茶杯小菊',d=>{
 turned(ground,[[0,0],[4.11,0],[4.68,.63],[4.78,6.33],[5.01,6.56,blue],[4.93,6.88,blue],[4.41,6.88],[0,6.48,soil]],milk,16);
 let p=[4.43,5.71,0];loop(9,i=>{let a=(i+1)*PI/9,q=[4.4+3.13*S(a),3.46+2.24*C(a),0];stem(p,q,.41,blue,.41,6);p=q});floret([0,3.16,4.87],2.27,blue,6,ochre,.2);
 loop(5,(i,a)=>{let p=[1.71*C(a),6.41,1.41*S(a)],q=stalk(p,4.18+1.51*S(a*2),2.43*C(a),1.82*S(a),d,.14);
 bower(along(p,q,.46),2.56,grass,d,a);
 for(let j=0;j<2;j++)bloom(off(q,0,j*.26,j*.46),2.21-.66*j,13-j*3,j?[gold,ochre]:[straw,gold],d,wood,-.58,.63*C(a),.63,a+.31*j)})
});
potted('迎春瓶花',d=>{
 turned(ground,[[0,0],[2.63,0],[2.78,.47,ochre],[4.16,2.42],[3.67,5.41],[1.51,7.42],[1.24,9.7],[1.41,10.36,ochre],[1.06,10.36],[0,9.87,soil]],bluegreen,14);
 floret([0,3.43,4.11],1.41,straw,5,coral);loop(6,(i,a)=>{let p=[.68*C(a),9.91,.67*S(a)],q=off(p,4.41*C(a),6.91+2.56*S(2*a),3.14*S(a)),e=off(q,3.51*C(a)+.89*d,-1.46+2.49*S(a),1.61*S(a));twig([p,q,e],.14,grass,.78);
 loop(8,k=>{let v=k<4?along(p,q,.26+.18*k):along(q,e,(k-4)*.33);leaf(v,[1.23*S(i+k),.87,.46],.36,jade);floret(off(v,0,0,.42),.87+.26*S(k+d),k%2?gold:straw,5,ochre,a+k)})})
});
potted('莲蓬陶瓶',d=>{
 turned(ground,[[0,0],[2.96,0],[4.21,1.33],[4.29,6.16],[2.41,8.11],[2.33,9.14],[2.72,9.31,bark],[2.72,9.89],[1.96,9.89],[0,9.14,soil]],wood,12);band(3.73,4.32,[peach,ochre],12);
 for(let j of pm){let p=[j,9.41,0],q=stalk(p,5.41,5.77*j,-1,d,.12,sage);scope(q,.53*j,-.79,.14*j,()=>{loop(11,(i,a)=>{let v=t=>[4.21*C(t),4.21*S(t),.67+.44*C(6*t)];T(ground,v(a),v(a+τ/11),i%3?bluegreen:jade);stem(ground,v(a),.05,sage,.035,3)})})}
 loop(3,i=>{let p=[(i-1)*.86,9.26,.71],e=stalk(p,7.21+2.81*(i===1),3.31*(i-1),.41,d,.17,grass);
 scope(e,.52*(i-1),-.62,0,()=>{stem(ground,[0,0,2.21],.41,grass,2.13,12);disk([0,0,2.24],2.11,2.11,tea,12);loop(8,(j,a)=>{disk([1.36*C(a),1.36*S(a),2.28],.34,.34,pine,7);bead([1.36*C(a),1.36*S(a),2.31],.24,.24,ochre,4)});disk([0,0,2.31],.44,.44,grass)})})
});
potted('百合花束',d=>{
 loop(7,(i,a)=>{let p=[1.7*C(a),0,1.66*S(a)],q=[4.81*C(a)+.47*d,12.41+2.16*S(a*3),4.31*S(a)];
 twig([p,[0,4,0],q],.18,jade,.81);let v=along([0,4,0],q,.49);blade(v,[4.19*C(a)+.44*d,4.97,4.17*S(a)],.96,i%2?sage:jade,.51);
 trumpet(q,2.18,i%2?blush:milk,ruby,d,-.91,a,.72*C(a))});
 loop(9,(i,a)=>{let point=(k,w,h)=>[w*C(k),h,w*S(k)],u=a+τ/9;Q(point(a,1.17,4),point(a,6.86,10.67+i%2),point(u,6.86,10.67+(i+1)%2),point(u,1.17,4),i%2?straw:'#e9c391');Q(point(a,1.17,4),point(a,2.86,.6),point(u,2.86,.6),point(u,1.17,4),i%2?peach:straw)});
 stem([0,3.43,0],[0,4.58,0],1.66,ruby,1.92,10);for(let i of pm)leaf([0,4.21,1.74],[3*i,-2.91-d,.4],.84,red)
});
potted('铜钱草水钵',d=>{
 turned(ground,[[0,0],[3.21,0],[5.37,1.14],[6.31,3.84],[5.88,4.21,sky],[5.61,3.78],[0,3.76,bluegreen]],blue,16);
 loop(19,(i,a)=>{let p=[4.21*C(a*7),3.71,4.21*S(a*7)],q=stalk(p,2.91+2.41*S(5*a),1.56*C(a*7),1.51*S(a*7),d,.088,grass),w=1.44+.61*S(i*2.36);
 scope(q,.32*C(a),-.93+.31*S(a+.61*d),.47*C(a),()=>{loop(10,(j,k)=>{let v=t=>[w*C(t),w*S(t),w*.22];T(ground,v(k),v(k+τ/10),j%3?i%2?sage:grass:jade)});
 disk([0,0,.13],.23,.23,tea,6)})})
});
potted('文竹小景',d=>{
 size(1,1,.62,()=>turned(ground,[[0,0],[5.19,0],[5.19,.54,wood],[6.24,2.46],[6.36,2.74,celadon],[5.98,2.74],[0,2.63,soil]],bluegreen,12));
 cloud([3.11,4.34,.29],1.66,2.28,1.67,'#736e62','#aba990',2,7);cloud([4.41,3.43,1],1.34,.93,.64,'#736e62','#aba990',3,7);
 loop(4,i=>{let p=[-2.11+.52*i,2.51,0],q=off(p,(i%2?1:-1)*(3.31-i*.61),7.71+2.31*i,2.41*S(i));stem(p,q,.11,jade,.061);
 loop(5,j=>{let v=along(p,q,.42+.145*j),s=j%2?1:-1,e=off(v,s*(5.14-.41*j)+.48*d,.36+.37*S(j),1.21*C(j));stem(v,e,.081,jade,.036,3);
 loop(11,k=>{let u=along(v,e,k/11);leaf(u,[s*1.42,.93+.51*S(k+d),1.16*(k%2?1:-1)],.23,(i+k)%3?grass:sage)})})})
});
}
}
