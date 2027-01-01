// Adapted from Keepwork apps @15570b1d, official/apps/YanwuBiography.
// Source: index.html freeData (4c1882434a2c + 30ce7af2ae2e). Only the
// procedural library, rendering and page geometry are used in this reader.

import {shaders} from './shaders.js';
import {drawJacket} from './jacket.js';
import {createCatalog} from './catalog.js';
import {installHousehold} from './models/household.js';
import {installArchitecture} from './models/architecture.js';
import {installTransportation} from './models/transportation.js';
import {installLandscape} from './models/landscape.js';
import {installAnimalsAndFestivals} from './models/animals-and-festivals.js';
import {installLandmarks} from './models/landmarks.js';
import {installShopfronts} from './models/shopfronts.js';
import {installBuildings} from './models/buildings.js';
import {installDailyLife} from './models/daily-life.js';
import {installRecreation} from './models/recreation.js';
import {installOccasions} from './models/occasions.js';
import {createAvatar} from './avatar.js';
import {createTerrain} from './terrain.js';
import {drawAsset,drawBudget} from '../v3/geometry.js';
export {shaders, drawJacket};

// One book owns its geometry, picking mesh, caches and WebGL view. Loading
// the module alone creates no canvas, texture, image request or page state.
export function createEngine(){
const outfitBook={color:'#164b40',trim:'#c5a066'};
let art=null,artVersion=0,textureVersion=0;
const PI=Math.PI,S=Math.sin,C=Math.cos,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,x)=>a+(b-a)*x;
function ease(a,b,x){let t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
const plus=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],minus=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,f)=>[a[0]*f,a[1]*f,a[2]*f],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>mul(a,1/(Math.hypot(...a)||1));
const identity=()=>[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
function prod(a,b){let c=new Array(16);for(let k=0;k<16;k++){let i=k%4,j=k-i;c[k]=a[i]*b[j]+a[i+4]*b[j+1]+a[i+8]*b[j+2]+a[i+12]*b[j+3]}return c}
function at(p,m=mat){let [x,y,z]=p;return [m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14]]}
// Invert the current folded, non-uniform frame to sight along an arm.
function localPoint(point){
 const axis=i=>mat.slice(i,i+3),x=axis(0),y=axis(4),z=axis(8);
 const co=[cross(y,z),cross(z,x),cross(x,y)],det=dot(x,co[0]);
 if(Math.abs(det)<.00001)return;
 const delta=minus(point,axis(12));
 return co.map(a=>dot(delta,a)/det);
}
function look(eye,target){let v=unit(minus(eye,target)),r=unit(cross([0,1,0],v)),u=cross(v,r);return [r[0],u[0],v[0],0,r[1],u[1],v[1],0,r[2],u[2],v[2],0,-dot(r,eye),-dot(u,eye),-dot(v,eye),1]}
function persp(yf,ratio){let q=1/Math.tan(yf/2),n=2,f=91;return [q/ratio,0,0,0,0,q,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0]}
function ortho(r,t,n,f){return [1/r,0,0,0,0,1/t,0,0,0,0,2/(n-f),0,0,0,(n+f)/(n-f),1]}
const LVP=prod(ortho(12.3,11.2,1,52),look([-12,20,10],[0,1,0]));
function cam(yaw,el,dist,focusY,ratio=16/9,dx=0,dz=0){
 let eye=[dx+dist*S(yaw)*C(el),focusY+dist*S(el),dz+dist*C(yaw)*C(el)];
 let vp=prod(persp(2*Math.atan(.191*Math.max(1,1.70/ratio)),ratio),look(eye,[dx,focusY,dz]));
 return {eye,vp,lightVP:LVP};
}
function project(p,m){let a=at(p,m),w=m[3]*p[0]+m[7]*p[1]+m[11]*p[2]+m[15];return [.5+.5*a[0]/w,.5-.5*a[1]/w,a[2]/w]}
const texSize=[[1,1],[1585,992],[1585,992],[1586,992],[1586,992],[1586,992],[2048,1024],[512,512]];
let mat=identity(), buf=new Float32Array(0), ip=0, FX=0;
// Only active geometry needs a vertex buffer. A normal spread fits in 64K
// vertices. Dense custom arrangements grow it on demand, up to 24 large props.
function reserve(floats){
 const end=ip+floats;
 if(end<=buf.length)return;
 const limit=13*640000;
 if(end>limit)throw Error('Book geometry overflow');
 const enlarged=new Float32Array(Math.min(limit,Math.max(13*65536,buf.length*2,end)));
 enlarged.set(buf);
 if(buf===rawBuffer)rawBuffer=enlarged;
 buf=enlarged;
}
function using(fx,fn){let saved=FX;FX=fx;fn();FX=saved}
function frame(m,fn){let outer=mat;mat=prod(outer,m);fn();mat=outer}
function scope(p,y,x,z,fn){
 let a=C(y),b=S(y),c=C(x),d=S(x),e=C(z),f=S(z);
 frame([a*e+b*d*f,c*f,-b*e+a*d*f,0,-a*f+b*d*e,c*e,b*f+a*d*e,0,b*c,-d,a*c,0,...p,1],fn)
}
function size(x,y,z,fn){frame([x,0,0,0,0,y,0,0,0,0,z,0,0,0,0,1],fn)}
function fold(x,y,z,yaw,o,dir,fn){if(o<.0008)return;let a=o*PI*.5;
 scope([x,y,z],yaw,0,0,()=>frame([1,0,0,0,0,S(a),dir*C(a),0,0,0,1,0,0,0,0,1],fn))
}
let palette=new Map();
function color(c){if(Array.isArray(c))return c;if(palette.has(c))return palette.get(c);const n=parseInt(c.slice(1),16),v=[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255];palette.set(c,v);return v}
function shade(c,t){return mul(color(c),t)}
function put(v,n,c,tex,uv){
 if(ip===buf.length)reserve(13);
 buf[ip++]=v[0];buf[ip++]=v[1];buf[ip++]=v[2];buf[ip++]=n[0];buf[ip++]=n[1];buf[ip++]=n[2];
 buf[ip++]=uv?uv[0]/texSize[tex][0]:0;buf[ip++]=uv?uv[1]/texSize[tex][1]:0;buf[ip++]=c[0];buf[ip++]=c[1];buf[ip++]=c[2];buf[ip++]=tex;buf[ip++]=FX
}
function tri(a,b,c,col,tex=0,uv=null){
 a=at(a);b=at(b);c=at(c);let n=unit(cross(minus(b,a),minus(c,a))),cl=color(col);
 put(a,n,cl,tex,uv&&uv[0]);put(b,n,cl,tex,uv&&uv[1]);put(c,n,cl,tex,uv&&uv[2])
}
function quad(a,b,c,d,col,tex=0,uv=null){
 a=at(a);b=at(b);c=at(c);d=at(d);let n=unit(cross(minus(b,a),minus(c,a))),cl=color(col);
 put(a,n,cl,tex,uv&&uv[0]);put(b,n,cl,tex,uv&&uv[1]);put(c,n,cl,tex,uv&&uv[2]);
 put(a,n,cl,tex,uv&&uv[0]);put(c,n,cl,tex,uv&&uv[2]);put(d,n,cl,tex,uv&&uv[3])
}
const rectUV=r=>r?[[r[0],r[1]],[r[2],r[1]],[r[2],r[3]],[r[0],r[3]]]:null;
function front(x,y,z,w,h,col,tex=0,r=null){
 quad([x-w/2,y+h/2,z],[x+w/2,y+h/2,z],[x+w/2,y-h/2,z],[x-w/2,y-h/2,z],col,tex,rectUV(r))
}
function flat(x,y,z,w,d,col,tex=0,r=null){
 quad([x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2],col,tex,rectUV(r))
}
function block(x,y,z,w,h,d,col){
 let l=x-w/2,r=x+w/2,a=y-h/2,b=y+h/2,z0=z-d/2,z1=z+d/2;
 front(x,y,z1,w,h,col);front(x,y,z0,w,h,col);flat(x,b,z,w,d,col);flat(x,a,z,w,d,col);
 for(let i of [l,r])quad([i,b,z0],[i,b,z1],[i,a,z1],[i,a,z0],col)
}
function rod(a,b,r,col,n=8,rt=r){
 const s=unit(minus(b,a));let u=unit(cross(s,Math.abs(s[1])<.9?[0,1,0]:[1,0,0])),v=cross(s,u),p,q;
 for(let i=0;i<=n;i++){
  let ang=i*2*PI/n,g=plus(mul(u,C(ang)),mul(v,S(ang))),m=plus(a,mul(g,r)),k=plus(b,mul(g,rt));
  if(i){quad(p,q,k,m,col);tri(p,m,a,col);tri(q,k,b,col)}p=m;q=k
 }
}
const meshMemo=new Map();
function tess(P){
 let key=JSON.stringify(P);if(meshMemo.has(key))return meshMemo.get(key);
 const side=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 let ar=P.reduce((s,p,i)=>s+side([0,0],p,P[(i+1)%P.length]),0);
 let idx=P.map((_,i)=>i),list=[];if(ar<0)idx.reverse();
 while(idx.length>2){
  let stop=true,L=idx.length;
  for(let k=0;k<L;k++){
   let a=idx[(k+L-1)%L],b=idx[k],c=idx[(k+1)%L];
   if(side(P[a],P[b],P[c])<-.00001)continue;
   if(idx.some(i=>i!==a&&i!==b&&i!==c&&side(P[a],P[b],P[i])>0&&side(P[b],P[c],P[i])>0&&side(P[c],P[a],P[i])>0))continue;
   list.push([a,b,c]);idx.splice(k,1);stop=false;break
  }
  if(stop){if(idx.length>2){for(let k=1;k<idx.length-1;k++)list.push([idx[0],idx[k],idx[k+1]])}break}
 }
 if(meshMemo.size<1000)meshMemo.set(key,list);return list
}
let objects=[];
function track(key,draw){
 const begin=ip;draw();if(ip<=begin)return;
 objects.push([begin,ip,key]);
 // Carry a material-space coordinate through projection. Sunlight travels along
 // the actual visible paper, with the same occlusions as the picking mesh.
 let lo=Infinity,hi=-Infinity;
 const coord=k=>buf[k]+.44*buf[k+1]-.19*buf[k+2];
 for(let k=begin;k<ip;k+=13){let u=coord(k);if(u<lo)lo=u;if(u>hi)hi=u}
 for(let k=begin;k<ip;k+=13)buf[k+12]+=(key==='sun'?16:32)+.02+.94*(coord(k)-lo)/Math.max(.05,hi-lo);
}
function clearGeo(){objects=[];ip=0;mat=identity();FX=0}
// The actual upright cutout can be much shorter than the layout box (a
// seated reader, for example). Only measure the hit mesh, once per tap.
function bounds(key){
 const span=objects.find(o=>o[2]===key);
 if(!span)return;
 const lo=[Infinity,Infinity,Infinity],hi=lo.map(x=>-x);
 for(let k=span[0];k<span[1];k+=13)for(let i=0;i<3;i++){
  lo[i]=Math.min(lo[i],buf[k+i]);hi[i]=Math.max(hi[i],buf[k+i]);
 }
 return {center:mul(plus(lo,hi),.5),extent:minus(hi,lo)};
}

function book(open=1){
 using(1,()=>flat(0,-.695,0,130,130,[.49+.51*ease(.575,.984,open),0,0]));
 const {color:cover,trim:crest}=outfitBook;
 function rounded(w,h,y,d,r,col){
  const A=[],B=[];
  for(let s=0;s<4;s++)for(let j=0;j<=6;j++){
   let a=(s+j/6)*PI/2,x=(s===0||s===3?1:-1)*(w/2-r)+r*C(a),z=(s<=1?1:-1)*(h/2-r)+r*S(a);
   A.push([x,y,z]);B.push([x,y-d,z])
  }
  for(let k=0;k<A.length;k++){let j=(k+1)%A.length;tri([0,y,0],A[k],A[j],col);quad(A[k],B[k],B[j],A[j],col)}
 }
 for(let side of [-1,1]){
  scope([0,0,0],0,0,side<0?-PI*(1-open):0,()=>{
  const wm=8.224;
  scope([side*wm/2,0,0],0,0,0,()=>{
   using(4,()=>rounded(wm,10.13,-.515,.175,.163,cover));
   using(3,()=>rounded(wm+.01,10.14,-.551,.027,.168,crest));
   using(4,()=>rounded(wm+.013,10.15,-.58,.083,.164,cover));
  })
  if(side<0&&open<.9999){
   using(7,()=>quad([-.05,-.692,-5.013],[-8.13,-.692,-5.013],[-8.13,-.692,5.013],[-.05,-.692,5.013],'#ffffff',10,[[130,24],[1110,24],[1110,1051],[130,1051]]));
  }
  let edges=[0,.06,.14,.23,.38,.58,.85,1.3,2,3,4,5,6,7,7.65,7.86,7.96,8];
  let curve=x=>-.163*Math.exp(-x*5.7)+.025*S(1.55*x)*Math.exp(-x*.77);
  for(let j=1;j<edges.length;j++){
   let l=edges[j-1],r=edges[j],x=l*side,X=r*side,a=curve(l),b=curve(r);
   using(2,()=>quad([x,a,-4.8],[X,b,-4.8],[X,b,4.8],[x,a,4.8],'#e6d1ad'));
   for(let z of [-4.8,4.8]){
    using(5,()=>quad([x,a,z],[X,b,z],[X,b*.45-.46,z],[x,a*.45-.46,z],'#d8b680'));
    for(let k=0;k<9;k++){
     let y=-k*.047-.018,m=1-k*.058,v=z+(z<0?-1:1)*(.012+.012*S(k*34));
     quad([x,a*m+y,z],[X,b*m+y,z],[X,b*m+y-.009,v],[x,a*m+y-.009,v],(k%3===0?'#fbe8bd':'#a88959'))
    }
    using(2,()=>quad([x,a,z],[X,b,z],[X,b-.025,z+.014],[x,a-.025,z+.014],'#e3cb9c'))
   }
  }
  using(5,()=>block(7.995*side,-.217,0,.04,.441,9.6,'#ead1a0'));
  for(let i=0;i<9;i++)block((8.012+i*.001)*side,-.019-i*.049,0,.03,.01,9.58,i%3?'#e2c596':'#ad8c58');
  block(4.08*side,-.483,0,7.91,.057,9.66,'#cbb180')
   })
 }
 using(4,()=>rod([0,-.457,-4.93],[0,-.457,4.93],.23,cover,16));
 using(3,()=>rod([0,-.457,4.936],[0,-.457,4.96],.128,crest,16));
 rod([0,-.457,4.962],[0,-.457,4.965],.099,cover,16);
 const rb=(x,y,z)=>[x+4.92,y,z];
 const A=[[-.2,-.33,4.71],[.2,-.33,4.71],[.22,-.36,5.013],[-.19,-.36,5.013]],B=[A[3],A[2],[.38,-.697,5.36],[-.035,-.697,5.36]],D=[B[3],B[2],[.64,-.678,5.98],[.215,-.678,5.98]];
 for(let R of [A,B,D])quad(...R.map(p=>rb(...p)),'#a13823');
 tri(rb(...D[3]),rb(...D[2]),rb(.48,-.67,6.17),'#a13823');
}
const MAX_PAGES=30;
const models=new Map(), pageKeys=Array.from({length:MAX_PAGES},(_,i)=>'P'+i);
function asset(name,kind,fn){if(models.has(name))throw Error('重名 '+name);models.set(name,{name,kind,fn,idx:models.size})}
let pages=[],version=0,activeKey=null;
const libNames=()=>Array.from(models.keys()),outdoors=['yard','farm','village','street','city','park','forest','hill','night'],inside=['room','school','studio','shop','hall','kitchen'],wet=['port','coast','river'];
function fresh(n,i=0){const a=scenes[n];return {n,...(n>=636?settingHints(n):{}),year:n>=200?'':String(a[2]),title:a[1],text:'',items:a.slice(4,8),age:['孩童','青年','青年','中年','长者'][i]||'青年',dress:'随年代',glasses:false,gender:'女',notes:['','','',''],mirror:false}}
const slotCache=new Map();
function prefab(name,d=0,yr=1985,asset){
 const budget=asset&&drawBudget(asset);
 const key=asset?'book:'+JSON.stringify(asset):name+'|'+yr;
 if(d===0&&slotCache.has(key))return slotCache.get(key);
 const rec=models.get(name);
 if(!rec&&!asset)throw Error('找不到物件 '+name);
 const bak=buf,cursor=ip,outer=mat,sfx=FX;
 try{
  buf=rawBuffer??=new Float32Array(13*24576);ip=0;mat=identity();FX=0;
  if(asset){
   drawAsset(asset,{block,front,quad,tri,rod,shade});
   if(ip>budget*13)throw Error('自定义造型超出顶点预算。');
  }else rec.fn(d,yr);
  const low=[Infinity,Infinity,Infinity],high=[-Infinity,-Infinity,-Infinity];
  if(!ip)throw Error(name+' 模型异常');
  for(let k=0;k<ip;k+=13)for(let j=0;j<3;j++){
   low[j]=Math.min(low[j],buf[k+j]);
   high[j]=Math.max(high[j],buf[k+j]);
  }
  const b=high.map((v,i)=>Math.max(.01,v-low[i]));
  if(asset&&!b.every(v=>Number.isFinite(v)&&v<=30))throw Error('自定义造型范围无效。');
  const origin=[-(high[0]+low[0])/2,-low[1],-(high[2]+low[2])/2];
  const item={data:buf.slice(0,ip),b,origin};
  if(d===0){
   if(slotCache.size>=LIMIT)slotCache.delete(slotCache.keys().next().value);
   slotCache.set(key,item);
  }
  return item;
 }finally{
  buf=bak;ip=cursor;mat=outer;FX=sfx;
 }
}
let rawBuffer=null;
function stamp(m,ref=m){
 const a=m.data,[x,y,z]=ref.origin,r=mat;
 reserve(a.length);
 const n0=ip;buf.set(a,n0);
 for(let h=0;h<a.length;h+=13){
 let k=n0+h,X=a[h]+x,Y=a[h+1]+y,Z=a[h+2]+z,U=a[h+3],V=a[h+4],W=a[h+5];
 for(let j=0;j<3;j++){
   buf[k+j]=r[j]*X+r[j+4]*Y+r[j+8]*Z+r[j+12];
   buf[k+j+3]=r[j]*U+r[j+4]*V+r[j+8]*W;
 }
 const l=1/(Math.hypot(buf[k+3],buf[k+4],buf[k+5])||1);
 for(let j=3;j<6;j++)buf[k+j]*=l;
 }
 ip+=a.length
}
function fit(b,w,h,l,a){const c=Math.abs(C(a)),s=Math.abs(S(a));return Math.min(w/(c*b[0]+s*b[2]),h/b[1],l/(s*b[0]+c*b[2]))}
const rowPage=id=>pages[+id.slice(1)]||pages[0];
function backOf(p){
 if(p.sky && p.sky!=="none")return p.sky;
 const a=scenes[p.n],l=a[3];
 if(l==='night'||/夜|月光|守岁/.test(a[1]))return 'panB12';
 if(['city','street','road','rail','shop','studio'].includes(l))return p.n%2?'street':'panN08';
 if(wet.includes(l)||l==='hill'||l==='air')return 'panN04';
 if(l==='farm'||l==='village')return 'panN02';
 return p.n%2?'panB01':'panB02'
}
function paperTextures(id){
 texSize[8]=[1586,992];texSize[9]=[454,608];texSize[10]=[1254,1254];texSize[11]=[2048,2048];texSize[12]=[454,608];texSize[13]=[454,608];
 return [backOf(rowPage(id)),'paper']
}
const rice='#fae5bb',bark='#7c4c34',honey='#d9a463',steel='#42595a';
// Seasons belong to the current spread. Reuse the original indoor/outdoor mounts.
function seasonInk(p){
 if(!p.weather&&!p.season)return null;
 const snow=p.weather==='雪',rain=p.weather==='雨',overcast=p.weather==='阴'||snow||rain;
 const night=backOf(p)==='panB12',winter=snow||p.season==='冬';
 const autumn=!snow&&p.season==='秋',spring=!snow&&p.season==='春';
 const low=night?'#344865':snow?'#8ba7c0':rain?'#658596':overcast?'#a7b4b3':winter?'#98bac7':autumn?'#efba80':spring?'#a8d5ca':'#7bc5d4';
 const high=night?'#112d46':snow?'#caddeb':rain?'#a5bfcc':overcast?'#d2d7ce':winter?'#d8e6dc':autumn?'#f8e3ad':spring?'#fce1c8':'#fbf1c5';
 const canopy=winter?['#486476','#7897a1','#dae8ef']:autumn?['#b7542e','#df7e2c','#f0bd50']:spring?['#cf7a71','#f3b3aa','#ffe1ca']:['#2e6660','#47855b','#8fb857'];
 const ground=snow?'#dbebf2':rain?'#778d90':winter?'#b8c4b8':autumn?'#c29a5e':spring?'#aabe73':p.season==='夏'?'#719a5b':'';
 return {snow,rain,overcast,night,winter,autumn,spring,low,high,canopy,ground}
}
function seasonalPane(p,ink,x,i){
 const {snow,rain,overcast,night,winter,low,high,canopy}=ink;
 const seed=p.n+i*7,base=1.72;
 const pane=(x0,y,z,w,h,c)=>front(x+x0,base+y,.12+z,w,h,c);
 function disc(u,v,z,a,b,c){
  for(let j=0;j<9;j++){
   const phi=j*2*PI/9,phi2=(j+1)*2*PI/9;
   tri([x+u,base+v,z],[x+u+a*C(phi),base+v+b*S(phi),z],[x+u+a*C(phi2),base+v+b*S(phi2),z],c)
  }
 }
 pane(0,1.22,0,4.27,2.44,low);
 for(let t=0;t<6;t++)pane(0,(t+.5)*.277,.0015,4.27,.278,color(high).map((c,d)=>mix(c,color(low)[d],t/6)));
 if(!overcast&&i===0)disc(-.53,1.985,.123,.234,.234,night?'#fffce4':'#ffeb94');
 if(!night){
  for(let m=0;m<2;m++){
   const u=m?1.16:-1.44,y=(overcast?1.91:1.69)+m*.236+.065*S(seed+4*m);
   for(let k=0;k<3;k++)disc(u+(k-1)*.238,y+(k===1?.082:0),.124,.272,k===1?.129:.076,snow?'#b0c6da':overcast?'#7997a7':'#fff8d7')
  }
 }
 for(let j=0;j<13;j++){
  const h=.52+.35*(1+C(seed+j*5))+.22*S(2*j),u=(j-6)*.326;
  pane(u,h*.5,.007,.327,h,night?'#284261':overcast?'#65869a':'#8ea6a0');
 }
 for(let j=0;j<5;j++){
  const h=.32+.16*(1+C(seed*4+j*3.6)),u=(j-2)*.854;
  pane(u,h*.5,.012,.84,h,night?'#244056':j%2?'#b48061':'#ac7051');
  const a=[x+u-.417,base+h,.135],b=[x+u+.418,base+h,.135],apex=[x+u,base+h+.316,.135];
  tri(a,b,apex,'#415a65');
  if(snow)for(const r of [a,b]) tri([r[0],r[1],.137],[apex[0],apex[1],.137],[x+u,base+h+.18,.137],'#edf6ff');
  for(let q of [-1,1])pane(u+.185*q,h*.55,.021,.122,.173,night||snow||rain?'#ffe098':'#f9e6bc');
 }
 // Two small folded-paper trees draw the weather right up to the window.
 for(let d of [-1,1]){
  const u=x+d*(1.19+.23*C(seed+d)),height=d<0?1.27:1.56;
  front(u,base+.45,.145,.078,.9,'#58463c');
  for(let j=0;j<3;j++){
   const v=base+.27+j*(height-.7)*.48,r=.45-j*.078,z=.148+j*.003;
   if(winter){
    tri([u-r,v,z],[u+r,v,z],[u,v+.675,z],canopy[j]);
    if(snow)tri([u-r*.72,v+.204,z+.001],[u+r*.72,v+.204,z+.001],[u,v+.68,z+.001],'#eef8ff')
   }else disc(u-x,v-(p.actorIds?base:0)+.398,z,r,.464-j*.076,canopy[j])
  }
 }
 pane(0,.071,.039,4.27,.142,snow?'#ecf6ff':winter?'#a7bfc2':canopy[1]);
}
// Flakes stay behind the actual glazing and the window bars, never over people.
// Animate only the small vertex ranges during the existing paper opening highlight.
const weatherStrips=[];
function cutFall(ink,seed,x,y,z,w,h,indoor,o){
 if(!ink.snow&&!ink.rain)return;
 const flakes=[],start=ip,amount=indoor?44:126;
 const rand=j=>{let a=S(seed*3.71+j*117.842)*813.7;return a-Math.floor(a)};
 const room=indoor ? .84 : 1,dy=h-.36;
 for(let j=0;j<amount;j++){
  const offset=rand(5*j+2),u=x+(rand(5*j)-.5)*(w-.44),v=y+.18+offset*dy;
  const r=(.023+.056*rand(5*j+1))*room,depth=z+(indoor?0:rand(j*5+3)*1.68),first=ip;
  const c=j%5?'#f8ffff':'#d1ecf8';
  if(ink.snow){
   quad([u-r,v,depth],[u,v+r*1.12,depth],[u+r,v,depth],[u,v-r*1.12,depth],c);
   if(j%6===0){
    front(u,v,depth+.0009,r*.43,r*3.25,c);
    front(u,v,depth+.001,r*3.1,r*.43,c)
   }
  }else{
   const len=.074+r;
   quad([u-.007,v-len,depth],[u+.016,v-len,depth],[u+.064,v+len,depth],[u+.043,v+len,depth],j%4?'#b4dbe8':'#edf8f7')
  }
  if(o>.999)flakes.push({first,end:ip,offset,speed:(.76+.38*rand(5*j+4))*(ink.snow ? .53 : 2.45)})
 }
 if(flakes.length)weatherStrips.push({start,flakes,dy,base:buf.slice(start,ip),snow:ink.snow})
}
function slideWeather(gl,vbo,t){
 gl.bindBuffer(gl.ARRAY_BUFFER,vbo);
 for(const {start,flakes,dy,base,snow} of weatherStrips){
  for(const f of flakes){
   const move=f.offset-f.speed*t/dy,shift=(move-Math.floor(move)-f.offset)*dy;
   const dx=snow ? .075*(S(2.66*t+9*f.offset)-S(9*f.offset)):.054*shift;
   for(let k=f.first;k<f.end;k+=13){buf[k]=base[k-start]+dx;buf[k+1]=base[k-start+1]+shift}
  }
  gl.bufferSubData(gl.ARRAY_BUFFER,start*4,buf.subarray(start,start+base.length))
 }
}
function vista(p,o,l){
 const n=p.n,r=backOf(p),night=r==='panB12',urban=r==='street'||r==='panN08',h=night?4.82:4.45;
 const ink=seasonInk(p),tint=!ink?null:night?'#c7d2f8':ink.snow?'#b0cde8':ink.overcast?'#91adb7':ink.autumn?'#ffcf9f':ink.winter?'#cedfe4':ink.spring?'#ffe4dc':'#d6eed8';
 // Leave the near apartments outside the skyline behind a model façade.
 const skyline=r==='street'&&p.landmarks?.length&&!wet.includes(l);
 const [u,a,v,b]=skyline?[451,206,1120,471]:n>=200&&night?[882,372,1196,592]:n>=200&&r==='street'&&wet.includes(l)?[492,264,1153,467]:({panN02:[362,261,1265,560],panN04:[177,262,1435,610],panB01:[273,252,1240,490],panB02:[397,227,1229,553],panB12:[540,255,1112,522],street:[350,215,1221,585],panN08:[316,230,1240,531]})[r];
 const image=(x,y)=>[mix(u,v,x),mix(b,a,y)];
 for(let k=0;k<(urban?1:2);k++){
  const depth=-4.42+k*.36;
  fold(0,.05,depth,0,ease(.006+.12*k,.42+.09*k,o),1,()=>{
   function P(j){let x=j/54,sc=.22*Math.cos(x*10+n)+.25*Math.sin(x*16+n*.5)+.08*S(41*x)+.054*S(j*2.23);
    return [-7.76+x*15.52,h+(night?.02:1)*sc-(k?1.48+.23*S(15*x):0),0]}
   for(let j=0;j<54;j++){const A=P(j),B=P(j+1),q=x=>image((x[0]+7.76)/15.52,clamp(x[1]/(h+.54),0,1));
   const c=[B[0],0,0],f=[A[0],0,0];quad(A,B,c,f,tint||(k?'#dee7d3':'#fff6e8'),8,[A,B,c,f].map(q));
   quad(A,B,[B[0],B[1],-.065],[A[0],A[1],-.065],rice);
   quad([A[0],A[1],-.065],[B[0],B[1],-.065],[B[0],0,-.065],[A[0],0,-.065],k?'#c4cbb0':'#d3b88c')}
   for(let s of [-1,1]){let x=s*7.76;tri([x,0,0],[x,1.51,0],[x,0,.66],rice)}
  })
 }
}
function interior(p,o,l){
 const g=l==='school',s=l==='studio',v=l==='shop',k=l==='kitchen',H=l==='hall',paint=g?'#659689':s?'#88968c':k?'#bed0bc':v?'#b97d55':H?'#ae4938':'#90a997', wood=s?steel:bark;
 const bg=backOf(p),q=ease(.01,.49,o);
 const ink=seasonInk(p);
 const workshop=p.workshop;
 fold(0,.056,-4.19,0,q,1,()=>{
  for(let i=-1;i<=1;i++){
    let x=5.11*i;
    const beyond=p.parts.find(r=>r.window===i);
    block(x,2.23,-.064,5.105,4.46,.13,rice);
    block(x,.72,.015,5.11,1.44,.09,paint);
    for(let a=0;a<8;a++)block(x+(a-3.5)*.637,.72,.074,.022,1.43,.028,shade(paint,.77));
    for(let y of [.13,1.42,4.44])block(x,y,.074,5.13,.12,.17,wood);
    if(g&&i===0){
      block(0,2.87,.14,4.95,2.19,.08,honey);front(0,2.87,.19,4.78,2,'#20514a');
      for(let m=0;m<5;m++)front(-.66,3.49-m*.25,.196,2.57-.07*m,.022,'#eae3c8');
      for(let m=0;m<3;m++)rod([.82,2.21,.22],[1.4+m*.21,3.54-m*.17,.22],.014,rice,4);
      block(.21,1.82,.28,4.72,.044,.27,honey);block(1.68,1.94,.27,.42,.19,.22,'#443837')
    }else if(workshop&&!i){
      // The workshop has a drafting board under a metal shade, flanked by
      // factory glazing. Draw its diagram in paper strips, without lettering.
      block(0,2.82,.132,4.36,2.17,.121,wood);
      front(0,2.82,.2,4.19,2,'#346376');
      for(let j=-7;j<=7;j++)front(j*.27,2.82,.21,.011,1.94,'#527989');
      for(let j=-3;j<=3;j++)front(0,2.82+j*.27,.21,4.11,.011,'#527989');
      for(const r of [.27,.54,.63])for(let j=0;j<24;j++){
       const at=a=>[-.87+r*C(a*PI/12),2.81+r*S(a*PI/12),.23];
       rod(at(j),at(j+1),.014,rice,4);
      }
      for(let j=0;j<6;j++)front(1,3.37-j*.19,.241,1.21-.36*(j%3),.023,rice);
      for(const x of [-1,1])block(x,4.23,.42,.037,.57,.045,steel);
      block(0,3.99,.42,2.93,.13,.46,wood);block(0,3.914,.41,2.83,.066,.37,'#ffdd95');
    }else if(!workshop&&!beyond&&(v||s)&&(ink?i===-1:i!==1)){
      block(x,2.87,.11,4.7,2.45,.16,shade(wood,.83));
      for(let j=0;j<3;j++){
       for(let m=0;m<10;m++){let h=.37+.18*(1+S(m*4+j+p.n));block(x+(m-4.5)*.44,1.72+.78*j+h*.5,.32,.36,h,.28,[rice,'#bc6539',paint,'#9dad99',honey][(m+j)%5]);front(x+(m-4.5)*.44,1.72+.78*j+h*.49,.466,.2,.13,'#fbe6bf')}
       block(x,1.68+.78*j,.32,4.66,.072,.42,honey)
      }
    }else{
     let u=bg==='panB12'?560:240,w=bg==='panB12'?520:1024;
     if(beyond){
      // Use the same model outside the workshop window, as a shallow
      // relief behind the mullions. Its foot sits directly on the sill.
      front(x,2.94,.108,4.27,2.44,bg==='panB12'?'#344260':'#dae7de');
      const {angle}=beyond,mesh=beyond.mesh||prefab(beyond.a,0,parseInt(p.year)||scenes[p.n][2]);
      const k=fit(mesh.b,4.1,2.33,4,angle);
      track(keyFor(beyond,p.parts.indexOf(beyond)),()=>scope([x,1.72,.141],0,0,0,()=>
       size(k,k,k*.013,()=>scope([0,0,0],angle,0,0,()=>stamp(mesh)))));
     }else if(ink){seasonalPane(p,ink,x,i);cutFall(ink,p.n+i,x,1.72,.177,4.27,2.44,true,o)}else front(x,2.94,.12,4.27,2.44,'#fffcea',8,[u+w*(i+1)/3,252,u+w*(i+2)/3,bg==='panB12'?531:528]);
     for(let j=-2;j<=2;j++)block(x+j*1.07,2.94,.18,Math.abs(j)===2?.101:.048,2.51,.12,wood);
     for(let y of [1.71,3.52,4.16])block(x,y,.18,4.35,.076,.13,wood);
     block(x,1.66,.24,4.54,.078,.31,honey);
     if(!g&&!s)for(let side of [-1,1])for(let m=0;m<4;m++){const ax=x+side*(1.53+m*.17);quad([ax,4.25,.32],[ax+.17*side,4.25,.3],[ax+.15*side,1.79,.31],[ax+.02*side,1.74,.35],m%2?paint:shade(paint,1.2))}
    }
  }
  for(let i=0;i<=3;i++)block(-7.66+i*5.11,2.33,.19,.12,4.66,.23,wood);
  for(let side of [-1,1]){
   scope([side*7.61,0,0],-side*.07,0,0,()=>{block(0,1.62,1.52,.12,3.24,3.04,rice);block(0,.69,1.52,.17,1.38,3.04,paint);block(0,3.25,1.52,.18,.13,3.07,wood);block(0,1.62,3.03,.18,3.32,.18,wood)});
  }
 });
 for(let j=0;j<12;j++)for(let i=0;i<5;i++){let x=(i-2)*3.076;flat(x,.067,-3.91+j*.663,3.064,.65,(i+j)%4?'#deaf78':'#cd995f')}
 if(!k&&!s&&!g){flat(.19,.076,1.33,7.63,4.33,H?'#952d22':'#58716a');flat(.19,.08,1.33,7.44,4.11,'#f7d28a');flat(.19,.083,1.33,7.29,3.95,H?'#ba4735':'#76877b');for(let i=0;i<18;i++)for(let sign of [-1,1])flat(.17+(i-8.5)*.39,.087,1.33+sign*1.79,.15,.09,rice)}
}
function outside(p,o,l){
 if(p.sky!=="none")vista(p,o,l);
 let n=p.n,water=wet.includes(l),rail=l==='rail',street=['street','city','road','air'].includes(l)||rail,urban=['street','city'].includes(l);
 const ink=seasonInk(p);
 const q=ease(.17,.61,o),roadColor=ink?.snow?'#91a4b6':ink?.rain?'#5d7180':rail?'#97806a':l==='air'?'#80837c':'#969185';
 if(water){
  using(9,()=>flat(0,.053,-.33,15.55,8.19,[0,0,0]));
   if(n>=200){block(0,.06,-1.83,15.47,.12,4.16,'#98836b');for(let i=0;i<22;i++)block((i-10.5)*.7,.11,.215,.67,.19,.21,i%2?'#d6b996':'#caaa82')}  for(let i=0;i<27;i++){const x=(i-13)*.573;block(x,.09,2.36,.563,.132,2.73,i%4?'#e8b97b':'#cb965e');for(let z of [1.33,3.41])flat(x,.16,z,.055,.05,bark)}
  for(let x of [-7.32,-5.65,5.63,7.32])rod([x,0,1.29],[x,.67*q,1.29],.114,bark,8);
  for(let s of [-1,1])rod([s*5.63,.49*q,1.29],[s*7.32,.49*q,1.29],.038,rice,6);
  return
 }
 const ground=ink?.ground||(street?'#c7b69d':l==='yard'||l==='village'?'#cbb37d':l==='night'?'#827d6e':'#a5ab68');
 flat(0,.045,-.31,15.57,8.19,ground);
 if(street){
  let z=urban?1.49:-1.68,w=urban?2.4:4.4;
  flat(0,.057,z,15.5,w,roadColor);
  for(let s of [-1,1])for(let j=0;j<24;j++)block((j-11.5)*.644,.073,z+s*(w*.5+.05),.634,.064,.1,j%2?'#ddd0ae':rice);
  if(rail){
    for(let j=-15;j<=15;j++)block(j*.501,.076,z,.175,.06,2.39,'#75523e');
    for(let s of [-1,1])block(0,.127,z+s*.84,15.46,.082,.127,steel)
  }else{
   for(let x=-7.13;x<7.5;x+=1.44)flat(x,.067,z,.72,.061,'#ffefb8');
   for(let j=0;j<9;j++)flat(5.31,.07,z+w*((j+.5)/9-.5),1.39,w*.054,rice)
  }
  for(let j=0;j<20;j++)flat((j-9.5)*.773,.084,urban?3.31:3.39,.762,urban?.89:.69,ink?.snow?'#e7f0f7':ink?.rain?'#9db2ba':'#e7cfaa');
 }else{
  for(let i=0;i<14;i++){
   let z=-3.88+i*.54,center=1.05*S(i*.39+n*.8);
   for(let j of [-1,1])flat(center+j*.57,.063,z,1.13,.534,ink?.snow?(i%3?'#b1c9d8':'#c2d5e1'):ink?.rain?'#9c937a':i%3?'#e0bc85':'#ebcc96')
  }
  if(l==='farm'&&p.actorIds)for(const r of p.parts){
   if(models.get(r.a)?.idx!==199)continue;
   const {w,l:depth}=dims(p,r);
   const d=Math.min(depth+.36,2*(3.76-r.z));
   for(const [rise,size,tint] of [[.068,0,'#b39561'],[.074,.24,'#67a6a4'],[.079,.43,'#438585']])
    flat(r.x,rise,r.z,w+.32-size,d-size,tint);
   for(const i of [-1,1])for(let j=0;j<3;j++)flat(r.x+i*w*.28,.084,r.z+.21*j-.17,.21+j*.07,.038,'#acdbcd');
  }
  if(l==='farm'&&p.pose){
   // Keep the center path clear for the actor. A folded edge catches
   // the light on each leaf and a low rail sits behind the beds.
   const mounts=p.parts.map(r=>({...dims(p,r),x:r.x,z:r.z}));
   for(let i=0;i<7;i++){
    const x=-7.26+i*.68;
    for(let j=0;j<9;j++){
     const z=-1.62+j*.57;
     if(mounts.some(m=>Math.abs(m.x-x)<m.w*.5+.22&&Math.abs(m.z-z)<m.l*.5+.19))continue;
     block(x,.095,z,.59,.11,.569,i%2?'#985b39':'#a96d44');
     for(let k=0;k<5;k++){
      const a=k*2.51+i*.61+j,h=(.29+.1*C(i*4.12+j+k))*q;
      const root=[x,.145,z],top=[x+.27*S(a),.15+h,z+.27*C(a)];
      for(const s of [-1,1]){
       const edge=[x+.137*S(a)+s*.108*C(a),.153+h*.82,z+.137*C(a)-s*.108*S(a)];
       tri(root,edge,top,s===1?k%2?'#99ae47':'#a4bc5c':k%2?'#537636':'#598445');
      }
     }
    }
   }
   for(const s of [-1,1]){
    for(let j=0;j<6;j++)block(s*(2.63+j*.94),.43*q,-3.03,.11,.85*q,.125,'#9c603c');
    for(const h of [.31,.63])block(s*4.98,h*q,-3.12,4.98,.115*q,.073,'#ce975c');
   }
  }else if(l==='farm')for(let i=0;i<10;i++){block(-7.42+i*.62,.077,.71,.48,.067,5.62,'#b28455');
    for(let j=0;j<10;j++){let x=-7.41+i*.62,z=-1.54+j*.48;tri([x-.07,.09,z],[x,.09,z+.05],[x-.17,.36*q,z],'#657137');tri([x,.09,z],[x+.09,.09,z+.03],[x+.15,.32*q,z],'#83912e')}}
  for(let i=0;i<80;i++){let x=S(i*3.25+n)*7.44,z=S(i*86+1)*3.4-.12;
   if(Math.abs(x)<2.28)continue;
   for(let j=-1;j<=1;j++){tri([x-.052,.055,z],[x+.052,.055,z],[x+j*.138,.062+q*(.12+.11*C(i*1.1+j)),z+.052],ink?ink.canopy[ink.snow?2:j+1]:j?'#7c903e':'#51662e')}
   if(!ink?.winter&&i%7===2)rod([x,.056,z],[x,.06+.24*q,z],.028,'#caa541',6,.081);
  }
 }
 const far=urban||rail||l==='road'||l==='air';
 // Extra scenery is built behind the four foreground mounts. Keep it outside the usable floor.
 if(far){
  fold(0,.057,-3.94,0,q,1,()=>{
   for(let i=0;i<15;i++){
    let x=(i-7)*1.01,h=(.89+Math.sin(i*17+n)*.45+1.24*Math.pow(C(i*4+n),2))*(p.year>1990?1.44:.81);
    if(p.landmarks?.some(r=>Math.abs(x-r.x)<r.half+.54))continue;
    if(p.landmarks?.length)h*=.63;
    if(p.actorIds&&p.parts.some(r=>models.get(r.a)?.idx===107&&Math.abs(r.x-x)<1.67))continue;
    block(x,h*.5,0,.91,h,.175,i%2?'#d4bd9d':'#ced0b8');block(x,h,0,.974,ink?.snow ? .172 : .096,.215,ink?.snow?'#e7f1ff':rice);
    for(let j=.28;j<h-.1;j+=.385)for(let s of [-1,1])front(x+.18*s,j,.092,.236,.182,ink?.overcast&&(i+j*100)%4<2?'#ffdc95':i%3?'#728783':'#6e8285')
   }
  })
 }else{
   for(let i=0;i<10;i++){
    const x=(i-4.5)*1.55;
    if((i+n)%5===0||p.landmarks?.some(r=>Math.abs(x-r.x)<r.half+.66)||
     p.pose&&p.parts.some(r=>isHuman(r)&&Math.abs(x-r.x+.75)<1.03))continue;
    const H=1.1+.89*Math.abs(C(i*2.3+n));
    fold(x,.05,-3.63,0,q,1,()=>{rod([0,0,0],[0,H-.24,0],.06,bark,5);
     for(let j=0;j<3;j++){let a=.57-j*.126;rod([0,H*(.31+j*.22),0],[0,H*(.67+j*.21),0],a,ink?ink.canopy[j]:['#526f50','#62824e','#94a447'][j],7,.031)}
    })
   }
 }
}
function desktop(x,z,w,h,e,o,c,detail){
 const q=ease(.26,.76,o);if(q<.001)return;
 for(let i of [-1,1])for(let j of [-1,1]){const X=x+i*(w*.45-.04),Z=z+j*e*.39;block(X,.07+h*q*.49,Z,.114,h*q,.117,bark)}
 block(x,.063+h*q-.067*q,z,w,.134*q,e,c);
 block(x,.066+h*q-.186*q,z,w*.93,.121*q,e*.85,bark);
 if(detail){
  block(x,.066+h*q-.263*q,z,w*.86,.227*q,e*.84,'#a36441');
  block(x,.066+h*q-.248*q,z+e*.43,w*.25,.042*q,.06,'#ecc17c');
  block(x,.066+h*q-.063*q,z+e*.5,w,.049*q,.02,'#d5a862');
  for(const side of [-1,1])block(x+side*(w*.45-.04),.066+h*q*.22,z,.08,.08*q,e*.81,bark);
 }
}
function presetParts(p){
 if(p.n>=200)return festivalParts(p);
 const parts=[],[cat,title,yr,l]=scenes[p.n],n=p.n,room=inside.includes(l),travel=!room&&!outdoors.includes(l),water=wet.includes(l);
 const year=parseInt(p.year)||yr;
 const small=['家居','玩具','文具','餐厨','信物','纪念','童玩','厨房','学习','童年','随身','家用','老物','小物','电子','旧物','典藏','书房'];

 const dir=(p.mirror?-1:1)*(n%2?-1:1);
 const positions=room?[
 [-3.96,.084,-1.67,6.44,4.17,3.69,.108],[3.8,.084,-1.86,5.67,3.87,3.02,-.093],
 [3.68,1.25,1.92,2.4,1.77,1.82,-.21],[-4.89,.097,2.02,3.93,2.87,2.46,.158],
 [-.66,.096,2.13,2.67]
 ]:travel?[
 [-1.85,l==='rail'?.165:.056,-1.58,10.4,4.61,water?4.68:3.93,.018],[5.59,.056,-1.56,3.95,4.5,3.77,-.105],
 [3.21,water?.164:.109,2.3,2.06,1.64,2.09,-.226],[-4.44,water?.164:.097,2.39,4.49,2.54,2.41,.133],
 [.17,water?.164:.102,2.26,2.04]
 ]:[
 [-3.56,.065,-1.73,7.59,4.61,3.96,.127],[4.31,.063,-1.66,6.26,4.38,3.92,-.128],
 [3.92,.096,2.13,2.32,1.69,2.28,-.16],[-4.43,.082,2.09,5.34,2.78,2.56,.098],
 [.11,.081,2.22,2.06]
 ];
 if(l==='studio'||l==='school')positions[4][3]=2.27;
 if(l==='hall'||l==='kitchen'){positions[2][0]=3.54;positions[3][0]=-3.81}
 if(l==='farm'||l==='forest'){positions[0][3]=6.8;positions[1][3]=6.88;positions[4][0]=.66}
 if(l==='park'||l==='hill'){positions[1][1]=.088;positions[3][3]=4.94;positions[0][6]=.22}
 if(l==='night'){positions[0][4]=3.45;positions[1][6]=-.26}
 for(let i=0;i<4;i++){
  const a=p.items[i];if(!a)continue;
  let [x,y,z,w,h,dp,ay]=positions[i];x*=dir;ay*=dir;
  const rec=models.get(a),little=rec&&(small.includes(rec.kind)||/小台灯|信封|电话|饺子|奖杯|印泥|课本|钢笔|闹钟|茶壶|玩具|木壳收音机|黑白电视机|小石磨|双卡录音机|金牌|篮球$|足球$|铅笔|公章|相机|手套|相框|油灯|糖罐|饭碗|眼镜|相册/.test(a));
  const floor=/脚踏缝纫机|搓衣板|木水桶|铜锁木箱|折叠小马扎|摇篮|五斗柜|竹背篓|灶台风箱|布面旧箱|木马$|木制课桌|电扇|小黑板|^纸船$|风筝|^纸风车$|^足球$|^篮球$|拉杆箱|登山背包|白鹭|^大雁$|旅行背包|红星书包/.test(a);
  const handheld=little||rec.kind==='校园'||/公章|档案袋|钢笔|台历|打字机|打印机|台式电脑|笔记本|投影仪|文件筐|传呼机|传真机|工具箱|卡尺|电话|台虎钳|安全帽|木工刨|滤波器|压力表|刺绣|棋盘|象棋|盆景|双筒望远镜|邮册|小提琴|笛|乒乓球拍|羽毛球|金牌|奖杯|跳绳|工具包|调色板/.test(a);
  const tbl=!floor&&handheld;
  if(i===2&&room&&!tbl)y=.091;
  if(floor&&!/五斗柜|缝纫机|小黑板|木制课桌|摇篮|风筝/.test(a)){h=Math.min(h,1.36);w=Math.min(w,1.81)}
  if(/^(篮球|足球|折叠小马扎|木水桶)$/.test(a)){h=Math.min(h,.84);w=Math.min(w,1.08)}
  if(rec.kind==='单车与小车'){w=Math.min(3.36,w);h=Math.min(1.96,h)}
  if(/藤椅|^转椅$|布艺沙发|街边长椅|木长椅|玻璃茶几|折叠躺椅/.test(a)){w=Math.min(3.85,w);h=Math.min(1.89,h)}
  const stand=tbl?(room?1.11:.77):0;
  if(tbl){w=Math.min(room?2.19:1.43,w);h=Math.min(h,room?1.4:1.09);dp=Math.min(room?1.83:1.23,dp)}
  parts.push({a,x,z,angle:ay,w,h,l:dp,scale:1,stand,note:p.notes[i]||''})
 }
 const [x,y,z,h]=positions[4];
 parts.push({a:'@',x:x*dir,z,h,angle:.225*dir,scale:1,note:''});
 return parts
}

// Registration order determines the item IDs used by the thumbnail atlas.
const drawing={C,PI,S,asset,block,clamp,cross,ease,flat,front,minus,mix,mul,plus,quad,rod,scope,shade,size,tess,tri,unit,using,localPoint};
const {scenes,sceneTerms}=createCatalog();
installHousehold(drawing);
installArchitecture(drawing);
installTransportation(drawing);
installLandscape(drawing);
installAnimalsAndFestivals(drawing);
installLandmarks(drawing);
installShopfronts(drawing);
installBuildings(drawing);
installDailyLife(drawing);
installRecreation(drawing);
installOccasions(drawing);
const {outfits,hairChoices,avatar}=createAvatar(drawing);
const {terrains,terrainDraw,terrainY}=createTerrain(drawing);

// Shared composition for newly catalogued spreads. Old IDs always keep their original mounts.
function festivalParts(p,actors=[p],extra=[],blocked=new Set(),v=0){
 const a=scenes[p.n],l=a[3],indoor=inside.includes(l),landmark=a[0]==='城市地标',front=actors.length>3;
 const shore=/沙滩堆城堡|海岸冲浪|海滨排球|海湾划艇|椰林海滩/.test(a[1]);
 const dir=(p.mirror?-1:1)*(v%2?-1:1);
 const seats=indoor?[
 [-3.65,-1.62,6.4,3.85,3.31,.086],[3.53,-1.43,6.01,3.53,3.76,-.16],[4.9,2.07,3.43,1.99,2.32,-.19],[-4.49,1.96,front?3.95:4.78,2.35,2.68,.16]
 ]:[[landmark?-3.06:-3.85,-1.86,landmark?8.01:6.9,4.7,3.77,.12],[landmark?4.49:3.63,-1.79,landmark?5.08:6.75,4.17,3.6,-.12],[4.93,2.08,3.52,2.37,2.43,-.15],[-4.71,2.05,front?3.95:5.12,2.46,2.61,.09]];
 const parts=[],yd=+p.year||a[2];
 if(p.n>=636&&/夜|星星|看春晚|守岁|灯谜/.test(a[1])&&!p.sky)p.sky='panB12';
 if((l==='city'||l==='street'||[203,205,206,210,214,215,217,221,222,258,270].includes(p.n))&&!p.sky)p.sky='street';
 if(shore){p.land=3;p.sky=p.sky||'panN04'}
 if(indoor&&!p.sky)p.sky='street';
 if(/夜|散场/.test(a[1])&&!p.sky)p.sky='panB12';
 let items=p.items.slice();
 if(v>1){
  const alt=indoor?['青瓷兰花','落地灯','竹编花篮','文竹小景']:shore?['挖沙桶和铲','条纹游泳圈']:['拍照三脚架','旅行相框','复古路牌','绣球花车'];
  const candidate=alt[(Math.floor(v/2)-1)%alt.length];if(!items.includes(candidate)&&!blocked.has(candidate))items[2]=candidate;
 }
 for(let i=0;i<4;i++){
  const name=items[i];if(!name||blocked.has(name))continue;
  let [x,z,w,h,b,angle]=seats[i];
  if(/宴桌|涮肉桌/.test(name)){w=5.45;b=3.98;z=-1.45}
  if(/轨|列车/.test(name)&&l==='rail'){w=6.28;h=2.51}
  if(/氢气球束|三头宫灯|广场立钟/.test(name))h=2.91;
  const r={a:name,x:x*dir,z,w,h,l:b,angle:dir*angle,scale:1,stand:0,note:p.notes[i]||''};
  if(/^(珍珠奶茶杯|外带咖啡杯|汉堡套餐|外卖餐盒与纸袋|咖啡与工牌)$/.test(name)||/^(厨房|书桌与珍藏|纪念|校园|办公|运动|家居)$/.test(models.get(name).kind)&&!/篮|长桌|椅|球门|办公桌|白板/.test(name)||/生日蛋糕|调色板|盖碗茶|小提琴|木吉他|小台灯|团圆饺子/.test(name)){
   Object.assign(r,{stand:.95,w:1.62,h:1.17,l:1.21})
  }
  if(p.n>=636&&i>=2&&/^(运动头盔架|黄色小雨靴|彩色卡片盒|打开的旧书箱|浇花壶与花盆|年货礼篮|半马完赛牌|围巾编织篮|手冲滤杯架|皮面相册|木吉他|象棋残局|盖碗茶|玻璃糖罐|单人小火锅|双杯奶茶袋|冒热气的小锅|双人下午茶|海鲜拼盘|笼屉小笼包|草莓鲜奶蛋糕|双心戒盒|手机展示岛|笔记本电脑|双层铅笔盒|旅行证件袋|搭扣随笔本|票根夹|纸礼品袋|外带纸袋|合影照带|爆米花饮料桶)$/.test(name))Object.assign(r,{stand:.78,w:1.8,h:1.39,l:1.42});
  if(p.n>=636&&i>=2&&/^(黄毛小狗|黑白奶牛猫|兔子玩偶|红围巾雪人)$/.test(name))Object.assign(r,{w:1.8,h:name==='红围巾雪人'?2.1:1.45,l:1.42});
  if(i===2&&/^(庭院点缀|盆花与插花)$/.test(models.get(name).kind))r.h=1.44;
  if(front&&i>=2){r.w=Math.min(3.07,r.w);r.x=(i===2?5.68:-5.68)*dir}
  parts.push(bound(p,r));
 }
 actors.forEach((who,i)=>{
  let x=(i-(actors.length-1)/2)*(front?1.3:1.54)*dir;
  parts.push(bound(p,person(who===p?'@':'+',x,2.11+.28*Math.cos(x),-.13*x+.073,front?.86:1,who===p?undefined:who)))
 });
 const more=extra.filter(a=>!items.includes(a)&&!blocked.has(a)&&models.has(a));
 for(const name of more.slice(0,6)){
  const r=newPart(name),big=/城市地标|公共建筑|城市店铺/.test(models.get(name).kind);
  if(big){if(parts.some(q=>!isHuman(q)&&q.z<0)){let i=parts.findIndex(q=>q.z<0&&q.a===items[1]);if(i>=0){parts[i]=bound(p,{...parts[i],a:name});continue}}}
  let best=Infinity,candidate;
  for(const s of [1,.8,.58])for(let z of [.43,2.97,-1.18,-2.77])for(let x of [-6.59,6.59,-2.18,2.18,0,-4.42,4.42]){
   const q=bound(p,{...r,x,z,scale:s}),e=dims(p,q);
   let cost=(1-s)*.8;
   for(let t of parts){const u=dims(p,t);cost+=Math.max(0,(u.w+e.w)/2+.035-Math.abs(t.x-q.x))*Math.max(0,(u.l+e.l)/2+.035-Math.abs(t.z-q.z))*4}
   if(cost<best){best=cost;candidate=q}
  }
  if(candidate&&best<2.2)parts.push(candidate)
 }
 return parts;
}
function settingHints(n){switch(n){case 697:return {season:'冬',weather:'雪'};case 706:case 681:return {weather:'雨'};case 717:return {weather:'阴'};case 673:return {season:'秋'};case 675:return {season:'冬'};case 712:case 715:return {season:'夏'};default:return {}}}
const backgrounds={'':'随场景',panN02:'山村',panB01:'青山',panB02:'水乡',panN04:'远山',street:'街市',panN08:'楼影',panB12:'夜色',none:'留白'};
const LIMIT=24,PERSON_LIMIT=6;
const isHuman=r=>r&&(r.a==='@'||r.a==='+');
const castOf=(p,r)=>r?.a==='+'?r.look:p;
const keyFor=(r,i)=>r.a==='@'?'sun':'g'+i;
const byKey=(p,key)=>key==='sun'?p.parts.findIndex(r=>r.a==='@'):key?.startsWith('g')?Number(key.slice(1)):-1;
const thingName=r=>r.a==='@'?'我':r.a==='+'?r.look.name||'同行人':r.a;
function prepare(p){
 if(!p.parts)p.parts=presetParts(p).map(r=>bound(p,r));
 p.sky??='';p.land??=-1;
 return p
}
function person(a,x,z,angle=0,scale=1,look){
 return {a,x,z,angle,scale,h:2.14,note:'',...(look?{look}:{})}
}
function customPart(asset,x,z,angle,scale){
 const mesh=prefab(asset.id,0,0,asset),building=asset.kind!=='prop';
 const [w,h,l]=building?[6.36,4.58,3.1]:[2.68,2.21,1.92];
 return {a:asset.id,x,z,angle,scale,w,h,l,stand:0,mesh,building,note:''};
}
function newPart(a,x=0,z=0,angle=0,scale=1){
 const kind=models.get(a).kind;
 let [w,h,l]=[
 [/城市地标|公共建筑|城市店铺/,[5.66,4.18,3.29]],[/室内布景|餐饮陈设|户外布景|户外游乐/,[4.35,3.17,2.88]],[/庭院点缀/,[1.98,1.62,1.49]],[/街景装饰|市集摊车/,[3.13,2.55,2.04]],
 [/山峦与地貌/,[6.3,4.05,3.34]],[/河湖与溪流/,[4.1,1.74,2.42]],[/园林小筑/,[4.16,3.12,2.63]],
 [/古建民居|乡间院落|街巷店铺|学校与车站|厂房与楼宇|中西洋楼/,[5.16,3.83,3.32]],[/四季花木|树木与田园/,[3.86,3.44,2.71]],
 [/花丛与草叶/,[1.88,1.03,1.31]],[/盆花与插花/,[1.08,1.23,1.04]],[/院里伙伴|山林水鸟/,[1.38,1.09,1.21]],
 [/汽车|工程与运输|江河船只|空中旅行/,[4.99,2.68,2.65]],[/公交与铁路/,[7.33,3.28,2.74]],
 [/单车与小车/,[2.94,1.95,1.78]],[/街头设施|街坊生活|家具|节日与庆典|车站与河岸|旅行与游乐/,[3.36,2.55,2.15]],
 [/厨房|童玩|书桌与珍藏|纪念|校园|家居/,[1.46,1.33,1.16]]
 ].find(([pattern])=>pattern.test(kind))?.[1]||[2.6,2.16,1.76];
 if(/大熊猫|水牛|马$|鹿$|毛驴|绵羊|猪$|仙鹤|丹顶鹤/.test(a)){w=2.45;h=1.89;l=1.72}
 if(/小白兔|蜻蜓|凤蝶|麻雀|小乌龟|燕$|小鸭|青蛙/.test(a)){w=.86;h=.74;l=.77}
 if(/花架|花篱|木床|储物柜|铁床|会议长桌|车床|绿呢办公桌|露天戏台|铁皮档案柜|缝纫机|五斗柜|花拱门|春联木门|长桌年夜饭|葡萄架/.test(a)){w=4.3;h=3.12;l=2.59}
 if(/灯笼串|生日蛋糕|花鼓|香囊|粽篮|荷花河灯|桂花玉兔灯|醒狮头/.test(a)){w=1.64;h=1.44;l=1.38}
 if(/手电筒|铝合金|台历|书包|录音机|电子|红花搪瓷缸|相机|钢笔|电话$|灯泡|公章|传呼机|足球$|篮球$|茶杯|糖罐|收音机|双铃闹钟|旧信/.test(a)){w=1.1;h=.87;l=.88}
 if(/^(礼物堆|露营折叠椅|挖沙桶和铲|条纹游泳圈|早茶蒸笼车|人体工学椅)$/.test(a)){w=1.82;h=1.77;l=1.58}
 return {a,x,z,angle,scale,w,h,l,stand:0,note:''}
}
function pointHeight(p,x,z){
 if(p.land>=0)return terrainY(p.land,x,z);
 const l=scenes[p.n][3];
 if(inside.includes(l))return .087;
 if(p.n>=200&&wet.includes(l)&&z<.2)return .125; if(wet.includes(l))return z>1?.16:.053;
 if(l==='rail'&&z<.51)return .165;
 return ['street','city','road','air','rail'].includes(l)?(z>2.87?.081:.066):.063
}
function dims(p,r){
 const person=isHuman(r),a=r.angle,sc=r.scale,look=castOf(p,r);
 let w,h,l,unit;
 if(person){
  unit=r.h*.5*(look.age==='孩童'?.82:1);
  w=(look.pose==='guide'?1.68:1.08)*unit;
  l=(r.seat||look.pose==='tend'||look.pose==='inspect'?1.46:look.pose?1.1:.83)*unit;
  h=unit*2.08;
 }
 else{
  const mesh=r.mesh||prefab(r.a,0,parseInt(p.year)||scenes[p.n][2]);
  unit=fit(mesh.b,r.w,r.h,r.l,0);w=unit*mesh.b[0];h=unit*mesh.b[1];l=unit*mesh.b[2]
 }
 const ax=Math.abs(C(a)),az=Math.abs(S(a)),table=r.stand||0;
 let tw=table?Math.max(1.54,w+.36):0,tl=table?Math.max(1.09,l+.25):0;
 if(table&&p.actorIds){tw=Math.max(tw,1.79/sc);tl=Math.max(tl,1.19/sc);}
 const W=Math.max(tw,w)*ax+Math.max(tl,l)*az,L=Math.max(tl,l)*ax+Math.max(tw,w)*az;
 const k=Math.min(sc,14.65/W,7.11/L,4.8/(h+table));
 return {u:unit*k,w:W*k,l:L*k,h:(h+table)*k,tw:tw*k,tl:tl*k,table:table*k,k}
}
function bound(p,r){
 const b=dims(p,r);r.scale=b.k;
 const room=p.land===-1&&inside.includes(scenes[p.n][3]);
 let lo=room?-3.58:-3.89,edge=room?7.46:7.68;
 r.x=clamp(r.x,-edge+b.w*.5,edge-b.w*.5);
 r.z=clamp(r.z,lo+b.l*.5,3.7-b.l*.5);
 return r
}
function decor(id,o,d){
 const p=prepare(rowPage(id)),l=scenes[p.n][3],year=parseInt(p.year)||scenes[p.n][2];
 if(p.land>=0){
   if(p.sky!=='none')vista(p,o,l);
   terrainDraw(p.land,o)
 }else if(inside.includes(l))interior(p,o,l);else outside(p,o,l);
 if((p.land>=0||!inside.includes(l))&&(p.weather==='雪'||p.weather==='雨')){
  const ink=seasonInk(p),q=ease(.4,.97,o);
  fold(0,.12,-3.15,0,q,1,()=>cutFall(ink,p.n,0,.25,0,15.1,4.16,false,o))
 }
 for(const [i,r] of p.parts.entries()){
  if(r.window)continue;
  const key=keyFor(r,i),m=key===activeKey?d:0,person=isHuman(r);
  const u=clamp((r.z+4)/7.75),a=person?.42:r.stand?.44:.093+.27*u;
  const q=ease(a,person?.987:r.stand?.975:.653+.29*u,o);
  if(q<.001&&!r.stand)continue;
  const {x,z}=r,base=pointHeight(p,x,z),b=dims(p,r);
  track(key,()=>{
   if(b.table&&r.support!==false){
    const s=r.support||{x,z,w:b.tw,depth:b.tl};
    scope([s.x,base-.066,s.z],r.angle,0,0,()=>desktop(0,0,s.w,b.table,s.depth,o,l==='studio'?steel:honey,!!p.actorIds))
   }
   if(q<.001)return;
   fold(x,base+b.table*ease(.26,.76,o),z,r.angle+(person?0:.057*m),q,z>0?-1:1,()=>size(b.u,b.u,b.u*(.12+.88*q),()=>{
    if(person)avatar({...castOf(p,r),year,seat:r.seat,aim:r.aim,facing:r.x>0?-1:1},p.actorIds?0:m);
    else if(r.mesh)stamp(r.mesh);
    else{const ref=prefab(r.a,0,year);stamp(m?prefab(r.a,m,year):ref,ref)}
   }))
  })
 }
}
const sequence=['COVER',...pageKeys];
function positionAt(id,o=1,d=0){
 let s={id,o,detail:d,yr:.115,el:.338,dist:30.38,fy:1.59,dx:0,dz:0,turn:null,sign:1,t:0};
 if(id==='COVER'){
  // Bound board follows a heavy hinge. The eye follows its centre of mass,
  // maintaining enough clearance above the fore-edge as it comes upright.
  const r=ease(.028,.95,o),high=S(PI*o);
  return {...s,yr:mix(-.085,.034,r)-.054*high,el:mix(1.145,.377,r)-.122*high,
    dist:mix(33.9,30.7,r)+5.36*high+4.7*high*high,fy:mix(.042,1.66,r)+1.87*high,dx:4.11*(1-r)}
 }
 return s;
}
function glide(A,B,r){
 const v={...(r<.5?A:B)};
 for(let k of ['o','detail','yr','el','dist','fy','dx','dz'])v[k]=mix(A[k],B[k],r);
 if(A.near||B.near)v.near=mix(A.near||0,B.near||0,r);
 return v
}
function junction(A,B,t){
 if(t<=0)return A;if(t>=1)return B;
 if(B.id==='COVER')return junction(B,A,1-t);
 if(A.id==='COVER'){
   const p=ease(0,.547,t);
   if(t<.547){
     const home=positionAt('COVER',A.o),v=positionAt('COVER',mix(A.o,1,p));
     for(let k of ['yr','el','dist','fy','dx','dz'])v[k]+=(A[k]-home[k])*(1-ease(0,.32,t));
     return {...v,arriving:B.id}
   }
   const v=glide({...positionAt('COVER',1),id:B.id,o:0},B,ease(.547,.981,t));
   v.o=B.o*ease(.523,1,t);
   return v
 }
 const sign=sequence.indexOf(B.id)>sequence.indexOf(A.id)?1:-1;
 // The two paper stages are never upright together. The leaf starts at
 // the near corner while the last folds settle, and leaves the same way.
 const side=t<.5?A:B;
 const rest=positionAt(side.id);
 const v=glide(side,rest,t<.5?ease(0,.366,t):ease(1,.66,t));
 const crossfade=ease(.08,.945,t),standby=positionAt(A.id),landing=positionAt(B.id);
 const mid=glide(standby,landing,crossfade);
 const h=S(PI*ease(.08,.94,t));
 v.yr+=mid.yr-rest.yr-sign*.064*h;
 v.el+=mid.el-rest.el+(.356-mid.el)*h;
 v.dist+=mid.dist-rest.dist+(31.54-mid.dist)*h;
 v.fy+=mid.fy-rest.fy+(1.795-mid.fy)*h;
 v.o=t<.5?A.o*(1-ease(0,.31,t)):B.o*ease(.674,1,t);
 v.detail=t<.5?A.detail*(1-ease(0,.236,t)):B.detail*ease(.81,1,t);
 v.sign=sign;v.arch=ease(.01,.42,t)*ease(.98,.578,t);
 v.departing=A.id;v.arriving=B.id;
 if(t>.216&&t<.77){
   const u=clamp((t-.216)/.554);
   // Softly take up the outer edge, coast over the spine, lay it down.
   v.turn=.16*u+.84*ease(0,1,u);
 }
 return v
}

// A folio stays printed on its leaf while the stage folds over it.
function spreadImprint(id,xtra=1,which=0){
 const z=pageKeys.indexOf(id)*56;
 if(z<0)return;
 using(2,()=>{
  if(which<=0)flat(-4.743,.048,4.31,5.92,.727,'#f0e6da',11,[0,z,996,z+55]);
  if(which>=0)flat(5.585,.049,4.325,4.435,.655,'#f0e6da',11,[1107,z,2048,z+55]);
 });
 for(let i of [-1,1])if(!which||i===which){
  flat(i*4.11,.041,3.914,7.39,.016,'#ad854a');
  flat(i*3.79,.042,3.91,.12,.041,'#96472e');
 }
}
function leafTurn(p,sign,from,to){
 // Integrate a tangent angle across strips of equal arclength. The near
 // corner leads the turn and the top edge lags slightly, like a thin sheet
 // being taken gently between a finger and thumb.
 const n=34,width=7.976;
 const prof=[0,.025,.068,.151,.245,.363,.501,.627,.76,.851,.923,.97,1];
 let edges=[];
 const bend=S(p*PI);
 for(let v of prof){
  const tilt=p+.059*bend*(2*v-1);
  const k=PI*tilt;
  const b=Math.abs(tilt*2-1),limit=PI*.5*(1-(b>.22?b:.11+b*b/.44));
  const bow=.954*limit*(1-.067*Math.pow(1-2*tilt,2));
  let x=0,y=.063;
  const points=[];
  for(let j=0;j<=n;j++){
   const u=(j-.5)/n;
   let ang=k+bow*(2*u-1);
   ang+=.43*bend*ease(.59,1,u)*ease(.48,1,v)*(1-1.76*p);
   if(j>0){x+=sign*C(ang)*width/n;y+=S(ang)*width/n}
   let h=y-.155*Math.exp(-5.73*j*width/n);
   const z=(v-.5)*9.57+.059*bend*u*u*(.32-v);
   const normal=[-sign*S(ang),C(ang),0];
   const a=[x,h,z];points.push({a,normal,v,u:j/n})
  }
  edges.push(points)
 }
 function face(i,u,dy=0){
  const j=Math.min(n-1,Math.floor(u*n)),k=u*n-j;
  const A=edges[i][j],B=edges[i][j+1];
  return A.a.map((a,l)=>mix(a+dy*A.normal[l],B.a[l]+dy*B.normal[l],k))
 }
 const age=1-.134*bend;
 using(2,()=>{
  for(let r=1;r<prof.length;r++){
   for(let j=0;j<n;j++){
    let a=edges[r-1][j],b=edges[r-1][j+1],c=edges[r][j+1],d=edges[r][j];
    let uv=[a,b,c,d].map(q=>[q.u*454,q.v*608]);
    quad(a.a,b.a,c.a,d.a,shade('#f6f2e9',age),12,uv)
   }
  }
 });
 const rim='#bb905d';
 for(let r=1;r<prof.length;r++){
  quad(face(r-1,1,.012),face(r,1,.012),face(r,1,-.019),face(r-1,1,-.019),rim);
 }
 // These quiet rules and the colophon curl with the material. Back and
 // front are separate impressions, so the number never reads backwards.
 for(let edge of [0,prof.length-1]){
  for(let j=0;j<n;j++){
   let u=j/n,t=(j+1)/n;
   quad(face(edge,u,.008),face(edge,t,.008),face(edge,t,-.021),face(edge,u,-.021),rim)
  }
 }
 const line=(u,v,w,h,c,dy,tex=0,rect=null)=>{
  const R=prof.length-1;
  function point(a,b){
    let i=0;while(i<R-1&&prof[i+1]<b)i++;
    const A=face(i,a,dy),B=face(i+1,a,dy),r=(b-prof[i])/(prof[i+1]-prof[i]);
    return A.map((x,l)=>mix(x,B[l],r))
  }
  for(let j=0;j<n;j++){
   const a=Math.max(j/n,u),b=Math.min((j+1)/n,u+w);
   if(b<=a)continue;
   let uv=null;
   if(rect){
    const x=k=>mix(rect[0],rect[2],(k-u)/w);
    uv=rectUV([x(a),rect[1],x(b),rect[3]])
   }
   quad(point(a,v),point(b,v),point(b,v+h),point(a,v+h),c,tex,uv)
  }
 };
 for(let f of [-1,1]){
   const z=pageKeys.indexOf(f===1?from:to)*56;
   if(z<0)continue;
   if(f*sign===1)
    line(.421,.917,.557,.067,shade('#f0e6da',age),.006*f,11,[1107,z,2048,z+55]);
   else
    line(.223,.911,.742,.076,shade('#f0e6da',age),.006*f,11,[996,z,0,z+55]);
   line(.049,.908,.929,.0025,'#a77843',.006*f);
 }
}
function composeScene(id,o,d,extra={}){
 clearGeo();paperTextures(id);
 weatherStrips.length=0;
 if(id==='COVER'){book(o);return buf.subarray(0,ip)}
 book();
 const turning=extra.turn!=null&&extra.turn>0&&extra.turn<1;
 if(turning){
   const sg=extra.sign||1;
   spreadImprint(extra.departing,1,-sg);spreadImprint(extra.arriving,1,sg);
   leafTurn(extra.turn,sg,extra.departing,extra.arriving)
 }else spreadImprint(id);
 if(o>.002){
  let start=ip;
  decor(id,o,d);
  if(o<.226){
   // Let the last floor boards settle into the stocks in a shallow wave,
   // rather than cutting all of the collage off at the same height.
   for(let j=start;j<ip;j+=13){
    const u=.5+.5*buf[j+2]/5, y=buf[j+1],lag=.045*u;
    const lift=ease(.007+lag,.157+lag,o);
    buf[j+1]=y*(.018+.982*lift)-(1-lift)*.137;
   }
  }
 }
 // A view onto this engine's reusable interleaved geometry, valid until
 // the next composition. WebGL copies it into the buffer shared by both passes.
 return buf.subarray(0,ip);
}

// Frame the outside corners, bookmark and upper folds optically, leaving the binding untouched.
function readerCamera(s,ratio,immersive=false){
 const closedBoard=s.id==='COVER';
 const near=s.near||0;
 const scaled=mix(clamp(1.78/ratio,.89,1),1/Math.max(1,1.7/Math.max(1,ratio)),near);
 const magnify=closedBoard?mix(clamp(ratio/1.70,.84,1),1,ease(.015,.39,s.o)):1;
 const D=s.dist*magnify*(closedBoard?mix(1,scaled,ease(.71,1,s.o)):scaled);
 // A taller view of the open spread uses the depth of the stage on a phone.
 // Pick rays and projection share this camera, including during page turns.
 const portrait=immersive&&!closedBoard?(1-near)*(1-ease(.92,1.52,ratio))*(1-ease(.25,.95,Math.abs(s.yr))):0;
 const v=cam(s.yr+.20*portrait,s.el+.33*portrait,D,s.fy,ratio,s.dx||0,s.dz||0);
 if(closedBoard&&ratio<1.428){
  const zoom=magnify/mix(clamp(ratio/1.70,.535,1),1,ease(.015,.39,s.o));
  for(let i=0;i<16;i+=4){v.vp[i]*=zoom;v.vp[i+1]*=zoom}
 }
 const k=ease(25.5,30.25,s.dist)*(1-ease(33,37,s.dist));
 if(k===0)return v;
 // Keep a stable reference frame while the paper stack is collapsing.
 // The height of a folding wall is a poor reference for the camera.
 const pts=[[5.47,-.685,6.17]];
 for(let x of [-6.7,6.7])pts.push([x,4.88,-4.26]);
 // Near mid-turn the trailing corners of the curled leaf rise higher
 // than the flat scenery. Include their envelope only as the page lifts.
 if(immersive&&s.turn>0&&s.turn<1){
  const lift=ease(0,.312,Math.min(s.turn,1-s.turn))*ease(1.18,1.61,ratio);
  for(const x of [-3.35,3.35])pts.push([x,4.5+1.72*lift,-4.79]);
 }
 for(let side of [-1,1]){
  for(const z of [-5,5])pts.push([8.19*side,-.655,z],[8.12*side,0,z]);
  pts.push([7.45*side,4.48,-4.19],[6.3*side,3.46,.41]);
 }
 let loX=1,hiX=0,loY=1,hiY=0;
 for(const p of pts){const [x,y]=project(p,v.vp);loX=Math.min(loX,x);hiX=Math.max(hiX,x);loY=Math.min(loY,y);hiY=Math.max(hiY,y)}
 const power=k*(closedBoard?ease(.71,.984,s.o):1);
 const zoom=1+power*(Math.min(1.056+.18*portrait,(.949-.024*portrait)/(hiX-loX),.925/(hiY-loY))-1);
 for(let i=0;i<16;i+=4){
   v.vp[i]=(v.vp[i]-power*(hiX+loX-1)*v.vp[i+3])*zoom;
   v.vp[i+1]=(v.vp[i+1]-power*(1-hiY-loY)*v.vp[i+3])*zoom;
 }
 return v;
}

// Local thumbnail rasterizer. It reuses the very same models as the book.
function bit(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
const propList=Array.from(models.values());
function previewArt(group,index,portrait){
 const scene=group==='scenes',prop=group==='props',w=scene?224:portrait?220:112,h=scene?126:portrait?240:104;
 const canvas=bit(w,h),cx=canvas.getContext('2d'),pic=cx.createImageData(w,h),rgba=pic.data;
 const zbuf=new Float32Array(w*h);zbuf.fill(-Infinity);
 const room=scene&&inside.includes(scenes[index][3]);
 const card=scene?prepare(fresh(index)):null,ground=scene?scenes[index][3]:'',late=scene&&!room&&(ground==='night'||card.sky==='panB12'),cold=card?.weather==='雪',wetDay=card?.weather==='雨',grass=['yard','park','forest','hill','farm'].includes(ground);
 const floor=cold?[221,234,239]:late?[147,149,158]:wetDay?[166,185,189]:grass?[188,206,153]:room?[232,203,164]:[231,204,166];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const n=4*(x+w*y),f=y/h;
  const c=!scene?[251,243,227]:f>.51?floor:room?[247,230,207]:late?[42+f*99,61+f*106,101+f*79]:cold||wetDay?[164+f*86,194+f*72,210+f*48]:[166+f*122,211+f*58,222+f*8];
  for(let j=0;j<3;j++)rgba[n+j]=c[j]-f*5;
  rgba[n+3]=255
 }
 function raster(mesh,k,cx,cy,depth,yaw,elv=.31){
  const [dx,dy,dz]=mesh.origin,b=mesh.data,co=C(yaw),si=S(yaw);
  const xs=new Float32Array(3),ys=xs.slice(),zs=xs.slice();
  for(let i=0;i<b.length;i+=39){
   for(let t=0;t<3;t++){
    let a=i+t*13,x=b[a]+dx,y=b[a+1]+dy,z=b[a+2]+dz,d=z*co-x*si;
    xs[t]=cx+k*(x*co+z*si);ys[t]=cy-k*(y*.948-d*elv);zs[t]=depth+k*(d+y*elv)
   }
   const u=xs[1]-xs[0],v=ys[1]-ys[0],p=xs[2]-xs[0],q=ys[2]-ys[0],det=u*q-v*p;
   if(Math.abs(det)<.005)continue;
   const left=Math.max(0,Math.ceil(Math.min(xs[0],xs[1],xs[2]))),right=Math.min(w-1,Math.floor(Math.max(xs[0],xs[1],xs[2])));
   const top=Math.max(0,Math.ceil(Math.min(ys[0],ys[1],ys[2]))),bottom=Math.min(h-1,Math.floor(Math.max(ys[0],ys[1],ys[2])));
   const lit=.72+.34*Math.abs(-.38*b[i+3]+.73*b[i+4]+.55*b[i+5]);
   for(let y=top;y<=bottom;y++)for(let x=left;x<=right;x++){
    const a=((x-xs[0])*q-(y-ys[0])*p)/det,t=((y-ys[0])*u-(x-xs[0])*v)/det;
    if(a<0||t<0||a+t>1)continue;
    const z=zs[0]+a*(zs[1]-zs[0])+t*(zs[2]-zs[0]),idx=y*w+x;
    if(z<=zbuf[idx])continue;
    zbuf[idx]=z;for(let j=0;j<3;j++)rgba[4*idx+j]=b[i+8+j]*lit*255
   }
  }
 }
 if(scene){
  const p=card,step=13.8,baseY=88;
  function dot(x,y,r,g,b){if(x<0||y<0||x>=w||y>=h)return;let off=4*(y*w+x);rgba[off]=r;rgba[off+1]=g;rgba[off+2]=b}
  if(!room&&(late||cold||wetDay))for(let n=0;n<(late?28:82);n++){
    const x=(n*41+n*n*7+23)%w,y=(11+n*13+n*n*9)%64;
    if(wetDay){for(let j=0;j<4;j++)dot(x-(j>>1),y+j,206,224,228)}
    else{dot(x,y,255,250,222);if(cold||n%7===0){dot(x-1,y,243,249,249);dot(x,y+1,250,251,253)}}
  }
  const shapes=p.parts.filter(r=>!isHuman(r)).map(r=>[r,dims(p,r)]);
  for(const [r,d] of shapes){
    const u=w/2+step*r.x,v=baseY+step*.31*r.z+1.5,rx=Math.min(61,d.w*step*.58+3),ry=Math.max(3,d.l*step*.21+1.8);
    for(let y=Math.max(0,Math.floor(v-ry));y<=Math.min(h-1,v+ry);y++)for(let x=Math.max(0,Math.floor(u-rx));x<=Math.min(w-1,u+rx);x++){
     const a=Math.max(0,1-((x-u)/rx)**2-((y-v)/ry)**2)*.22;
     for(let j=0;j<3;j++)rgba[4*(x+y*w)+j]*=1-a
    }
  }
  for(const [r,dim] of shapes){
   if(dim.table){
    const prev=[buf,ip,mat,FX];
    try{buf=rawBuffer??=new Float32Array(13*24576);ip=0;mat=identity();FX=0;desktop(0,0,dim.tw,dim.table,dim.tl,1,ground==='studio'?steel:honey);
     raster({data:buf.subarray(0,ip),origin:[0,-.066,0]},step,w/2+step*r.x,baseY+.31*step*r.z,step*r.z,r.angle)
    }finally{[buf,ip,mat,FX]=prev}
   }
   raster(prefab(r.a,0,parseInt(p.year)||scenes[p.n][2]),dim.u*step,w/2+step*r.x,baseY+step*(.31*r.z-.948*dim.table),step*r.z,r.angle)
  }
 }else{
  let m=prop?prefab(propList[index].name,0,2026):null;
  if(!m){
   const prev=[buf,ip,mat,FX];try{
    buf=rawBuffer??=new Float32Array(13*24576);ip=0;mat=identity();FX=0;avatar(portrait||{dress:outfits[index],age:'青年',gender:'女',year:2026});
    m={data:buf.subarray(0,ip),b:[1.1,2.15,.65],origin:[0,0,0]}
   }finally{[buf,ip,mat,FX]=prev}
  }
  const [x,y,z]=m.b,k=(portrait?2:1)*Math.min(99/(x+.3*z),92/(y*.95+.35*z+.09*x));
  raster(m,k,w/2,h/2+.47*y*k,0,prop?-.27:-.14,prop?.3:.13)
 }
 cx.putImageData(pic,0,0);return canvas.toDataURL('image/webp',.86)
}

function setPages(next) {
 if (!Array.isArray(next)||next.length>MAX_PAGES) throw new RangeError('Invalid number of book pages');
 pages=next;
 activeKey=null;
 version++;
}

// A newly decoded backdrop changes only material sampling. Redrawn cover
// and folio canvases may retain the same object identity across edits.
function setArt(next,refreshCanvases=true) {
 art=next;
 if(refreshCanvases)artVersion++;
 textureVersion++;
}

function setActiveKey(key) {
 activeKey=key;
}

// The caller supplies decoded paper, grain and skies, plus the two canvases.
// Texture units 1..13 follow the original shaders, with one shared paper texture.
function createPaperView(canvas){
 const gl=canvas.getContext('webgl2',{antialias:true,alpha:false,premultipliedAlpha:false,preserveDrawingBuffer:false,powerPreference:"high-performance"});
 if(!gl)throw Error("WebGL 2 unavailable");

 const programs=[],textures=new Map();
 let shadow=null,vao=null,vbo=null,closed=false;
 function destroy(){
  if(closed)return;
  closed=true;
  gl.useProgram(null);
  gl.bindVertexArray(null);
  gl.bindBuffer(gl.ARRAY_BUFFER,null);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  gl.deleteFramebuffer(shadow);
  gl.deleteVertexArray(vao);
  gl.deleteBuffer(vbo);
  for(const program of programs)gl.deleteProgram(program);
  for(const texture of textures.values())gl.deleteTexture(texture);
  textures.clear();
  slotCache.clear();
  weatherStrips.length=0;
  clearGeo();
  buf=new Float32Array(0);
  rawBuffer=null;
 }
 try{
 function program(name){
  const h=gl.createProgram();
  programs.push(h);
  for(const [ext,t] of [['vert',gl.VERTEX_SHADER],['frag',gl.FRAGMENT_SHADER]]){
   const sh=gl.createShader(t);
   gl.shaderSource(sh,shaders[name+'.'+ext]);
   gl.compileShader(sh);

   const ok=gl.getShaderParameter(sh,gl.COMPILE_STATUS);
   if(ok)gl.attachShader(h,sh);
   const reason=ok?'':gl.getShaderInfoLog(sh);
   gl.deleteShader(sh);
   if(!ok)throw Error(reason);
  }
  gl.linkProgram(h);
  if(!gl.getProgramParameter(h,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(h));
  const loc=n=>gl.getUniformLocation(h,n);
  gl.useProgram(h);
  if(name==='main'){
   gl.uniform1i(loc('sm'),0);
   for(let i=1;i<=13;i++)gl.uniform1i(loc('tex'+i),i);
  }
  const vp=loc('vp'),light=loc('lightVP'),eye=loc('eye'),time=loc('tm');
  return (view,t)=>{
   gl.useProgram(h);gl.uniformMatrix4fv(light,false,view.lightVP);
   if(name==='main'){
    gl.uniformMatrix4fv(vp,false,view.vp);gl.uniform3fv(eye,view.eye);
    if(time!==null)gl.uniform1f(time,t);
   }
  }
 }
 const lightPass=program('shadow'),paintPass=program('main');
 const shadowDim=Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE),innerWidth<800?1024:1536);
 const T=gl.TEXTURE_2D,Fb=gl.FRAMEBUFFER;
 function texture(i,im){

   const tex=textures.get(i)||gl.createTexture();
   textures.set(i,tex);
  gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(T,tex);
  gl.texParameteri(T,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(T,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,im?gl.LINEAR_MIPMAP_LINEAR:gl.NEAREST);
  gl.texParameteri(T,gl.TEXTURE_MAG_FILTER,im?gl.LINEAR:gl.NEAREST);
  if(im){
   gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
   gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
   gl.texImage2D(T,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);
   gl.generateMipmap(T);
  }else gl.texImage2D(T,0,gl.DEPTH_COMPONENT24,shadowDim,shadowDim,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
  return tex;
 }

 const depth=texture(0,null);
 shadow=gl.createFramebuffer();
 gl.bindFramebuffer(Fb,shadow);
 gl.framebufferTexture2D(Fb,gl.DEPTH_ATTACHMENT,T,depth,0);
 gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
 if(gl.checkFramebufferStatus(Fb)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Depth framebuffer');
 gl.bindFramebuffer(Fb,null);
 vao=gl.createVertexArray();vbo=gl.createBuffer();
 gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vbo);
 let bytes=0;
 [3,3,2,3,1,1].forEach((n,i)=>{
  gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,52,bytes);bytes+=4*n;
 });
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);
 gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);
 gl.clearColor(.035,.120,.104,1);

 let last=null,view,lastTextures=null,prior=[],edition=-1;
 function syncTextures(id){
   if(!art?.paper||!art.grain||!art.cover||!art.letter)throw Error('Incomplete book art');
   const sky=art[backOf(rowPage(id))]||art.paper;
   if(prior[1]!==art.paper){
     const paper=texture(1,art.paper);
     for(const i of [2,3,4,5,6,9,12,13]){
       gl.activeTexture(gl.TEXTURE0+i);
       gl.bindTexture(T,paper);
     }
     prior[1]=art.paper;
   }
   for(const [i,img] of [[7,art.grain],[8,sky],[10,art.cover],[11,art.letter]]){
     if(prior[i]===img&&(i<10||edition===artVersion))continue;
     texture(i,img);
     prior[i]=img;
   }
   edition=artVersion;
 }
 function render(s){
   if(closed)return;
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(w<1||h<1)return;
  const density=Math.min(window.devicePixelRatio||1.25,2.2,Math.sqrt(3040000/(w*h)));
  const W=Math.round(w*density),H=Math.round(h*density);
  if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
  const key=version+"|"+activeKey+"|"+s.id+'|'+s.o+'|'+s.detail+'|'+s.turn+'|'+s.sign+'|'+s.arriving+'|'+s.departing;
  const textureKey=s.id+'|'+version+'|'+textureVersion;
  if(lastTextures!==textureKey){
   syncTextures(s.id);
   lastTextures=textureKey;
  }
  const ratio=W/H;
  view=readerCamera(s,ratio,canvas.hasAttribute('data-immersive'));
  if(last!==key){
   const vertices=composeScene(s.id,s.o,s.detail,s);

   gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.DYNAMIC_DRAW);
   gl.activeTexture(gl.TEXTURE0);gl.bindTexture(T,null);
   gl.bindFramebuffer(Fb,shadow);gl.viewport(0,0,shadowDim,shadowDim);
   gl.clear(gl.DEPTH_BUFFER_BIT);lightPass(view,s.t);
   gl.drawArrays(gl.TRIANGLES,0,ip/13);
   gl.bindFramebuffer(Fb,null);gl.bindTexture(T,depth);
   last=key;
  }
  if(weatherStrips.length&&s.glint>0)slideWeather(gl,vbo,s.glint*2.09);
  gl.viewport(0,0,W,H);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  paintPass(view,s.glint||0);gl.drawArrays(gl.TRIANGLES,0,ip/13);
  if(gl.getError()!==gl.NO_ERROR)throw Error('WebGL drawing failed');
 }
 // Select the frontmost triangle under the finger, including non-interactive occluders.
 function pick(x,y){
  if(closed)return null;
  if(!view)return null;
  let best=2,hit=-1;
  let m=view.vp,X=2*x-1,Y=1-2*y;
  const p=new Float64Array(9);
  for(let k=0;k<ip;k+=39){
   for(let i=0,j=k;i<9;i+=3,j+=13){
    let a=buf[j],b=buf[j+1],c=buf[j+2],iw=1/(m[3]*a+m[7]*b+m[11]*c+m[15]);
    p[i]=(m[0]*a+m[4]*b+m[8]*c+m[12])*iw-X;
    p[i+1]=(m[1]*a+m[5]*b+m[9]*c+m[13])*iw-Y;
    p[i+2]=(m[2]*a+m[6]*b+m[10]*c+m[14])*iw;
   }
   if(p[0]*p[3]>0&&p[0]*p[6]>0||p[1]*p[4]>0&&p[1]*p[7]>0)continue;
   let a=p[3]*p[7]-p[4]*p[6],b=p[6]*p[1]-p[7]*p[0],c=p[0]*p[4]-p[1]*p[3];
   if((a<0||b<0||c<0)&&(a>0||b>0||c>0))continue;
   let z=(a*p[2]+b*p[5]+c*p[8])/(a+b+c);
   if(z>=-1&&z<best){best=z;hit=k}
  }
  const result=objects.find(g=>g[0]<=hit&&hit<g[1]);return result?result[2]:null;
 }

  return {render,pick,bounds,destroy,matrix:()=>view?.vp};
 }catch(error){destroy();throw error;}
}

return {
 scenes,models,sceneTerms,libNames,outfits,hairChoices,backgrounds,terrains,previewArt,inside,wet,
 MAX_PAGES,PERSON_LIMIT,LIMIT,clamp,mix,ease,S,C,
 fresh,prepare,settingHints,person,newPart,customPart,bound,dims,terrainY,festivalParts,
 isHuman,castOf,keyFor,backOf,rowPage,byKey,thingName,
 setPages,setArt,setActiveKey,drawJacket,createPaperView,
 positionAt,junction,glide,readerCamera,composeScene
};
}
