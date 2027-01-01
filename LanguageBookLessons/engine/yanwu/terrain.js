// Adapted from Keepwork apps @15570b1d, official/apps/YanwuBiography.
// Source: index.html freeData (4c1882434a2c + 30ce7af2ae2e). Only the
// procedural library, rendering and page geometry are used in this reader.

export function createTerrain({C,PI,S,block,clamp,ease,flat,front,mix,quad,rod,shade,tri,using}){
const terrains=['草地小径','弯河两岸','荷塘岸边','沙滩海岸','白雪小路','石板庭院','田畴','木地板','空白米纸'];
const [terrainDraw,terrainY]=(()=>{
 const X=7.76, A=-4.42, B=3.75, D=B-A, Z=(A+B)/2, W=.045, H=.085, bridge=.161;
 const TAU=2*PI, sides=[-1,1];
 // Both the drawing and the footing test sample the same piecewise-linear cut lines.
 const bank=Array.from({length:35},(_,j)=>{
   const z=A+D*j/34, x=.77*S(.95*(z-2.10))+.095*S(1.77*(z-.33)), w=1.23+.4*j/34+.062*C(3*z);
   return [z,x-w,x+w];
 });
 const pond=[[-X,-.65],[-7.3,-.37],[-6.66,-.41],[-5.98,-.17],[-5.4,.16],[-4.6,.28],[-3.92,.26],
   [-3.17,.58],[-2.63,.67],[-1.69,.63],[-.89,.77],[.22,.67],[1.16,.44],[1.76,.14],[2.09,-.22],
   [2.16,-.57],[2.6,-.99],[3.53,-1.46],[4,-1.93],[4.32,-2.39],[4.41,-3.15],[4.58,A],[X,A]];
 const surf=Array.from({length:49},(_,j)=>{
   let x=-X+2*X*j/48;
   return [x,.10+.27*S(1.37*x)+.1*C(3.18*x)-1.21*(x/X)**2];
 });
 const interp=(a,v,i=1)=>{
   let j=1;while(j<a.length-1&&a[j][0]<v)j++;
   return mix(a[j-1][i],a[j][i],clamp((v-a[j-1][0])/(a[j][0]-a[j-1][0])));
 };
 function footing(n,x,z){
   if(n===1){
     if(Math.abs(x)<=2.30&&z>=1.40&&z<=2.80)return bridge;
     if(x>interp(bank,z)&&x<interp(bank,z,2))return W;
   }
   if((n===2&&z<interp(pond,x))||(n===3&&z<interp(surf,x)))return W;
   return H;
 }
 function draw(n,o=1){
   const q=ease(.12,.63,o),water=n>=1&&n<=3;
   // Paper edge, visible when looking across the page.
   const y=water?W:H,edge=water?'#90afa0':n===4?'#b9cfda':n===5?'#928d7b':n===7?'#895631':'#bc9d65';
   for(const z of [A,B])front(0,(y+.014)/2,z,2*X,y-.014,edge);
   for(const x of [-X,X])quad([x,y,A],[x,y,B],[x,.014,B],[x,.014,A],edge);
   if(water)using(9,()=>flat(0,W,Z,2*X,D,[0,0,0]));
   let seed=15+581*n;
   const rnd=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
   function oval(x,h,z,w,d,c,a=0,m=8){
     const p=i=>[x+w*C(i*TAU/m)*C(a)-d*S(i*TAU/m)*S(a),h,z+w*C(i*TAU/m)*S(a)+d*S(i*TAU/m)*C(a)];
     for(let i=0;i<m;i++)tri([x,h,z],p(i),p(i+1),c);
   }
   // Folded leaves with creases running from base to tip.
   function tuft(x,z,r,flower=0,style=0){
     if(q<.001){for(let i=0;i<5;i++)rnd();return} // Keep the following stones in place while foliage unfolds.
     const h=footing(n,x,z)-.002;
     const cols=[['#51713e','#93a84f','#708c47'],['#98703e','#d19a4f','#f5c96b'],['#28675b','#679461','#729941']][style];
     for(let k=-2;k<=2;k++){
       const dx=r*k*.32,dz=r*S(k*2.25+x)*.38,L=r*(1.18-.21*Math.abs(k)+.24*rnd())*q;
       let foot=[x,h,z],tip=[x+dx,h+L,z+dz],ridge=[x+.31*dx,h+L*.54,z+dz*.45+.034*r];
       for(const s of sides)tri(foot,[ridge[0]+r*.092*s,ridge[1]-.06*r*q,ridge[2]+s*.043*r],tip,cols[(k+s+4)%3]);
     }
     if(flower){
       const t=h+r*1.43*q;
       quad([x-.014,h,z],[x+.014,h,z],[x+.035,t,z],[x+.006,t,z],'#608347');
       const p=i=>[x+.02+r*(i%2?.19:.40)*C(i*PI/5),t+r*(i%2?.16:.34)*S(i*PI/5)*q,z+r*(i%2?.08:-.04)];
       for(let i=0;i<10;i++)tri([x+.02,t,z+.02],p(i),p(i+1),flower);
       front(x+.02,t,z+.037,.22*r,.22*r*q,'#df8124');
     }
   }
   function posy(x,z,scale){
     const c=['#ec8b38','#f9db6a','#fff6d0','#f4ac46'];
     for(let i=0;i<4;i++){
       const u=x+scale*(i-1.5)*.21,v=z+scale*.107*C(i*3);
       tuft(u,v,scale*[.24,.32,.39,.22][i],c[i],i%2?2:0);
     }
   }
   function stone(x,h,z,r,c,k=1){
     const m=7,start=TAU*rnd();
     const p=(j,s,y)=>[x+r*s*C(start+j*TAU/m),y,z+r*.74*s*S(start+j*TAU/m)];
     for(let j=0;j<m;j++){
       let a=p(j,.62,h+.34*k*r),b=p(j+1,.62,h+.34*k*r);
       quad(p(j,1,h-.005),p(j+1,1,h-.005),b,a,c);
       tri(a,b,[x,h+.40*k*r,z],shade(c,1.13));
     }
   }
   // A strip of card specified by matching edge coordinates along one axis.
   function strip(u,v,p,r,c,swap=false,h=H){
     const pt=(x,t)=>swap?[t,h,x]:[x,h,t];
     if(p[0]===p[1]&&r[0]===r[1])return;
     if(p[0]===p[1])tri(pt(u,p[0]),pt(v,r[1]),pt(v,r[0]),c);
     else if(r[0]===r[1])tri(pt(u,p[0]),pt(u,p[1]),pt(v,r[0]),c);
     else quad(pt(u,p[0]),pt(u,p[1]),pt(v,r[1]),pt(v,r[0]),c);
   }
   if(n===0||n===4){
     const winter=n===4;
     const palette=winter?['#dce6ec','#c2d6df','#e6eef0','#b6cad4','#c6d9e0']:['#a9b463','#9aa957','#c3c576','#c49b59','#eacc8c'];
     function row(j){
       const t=j/35,z=A+t*D,x=.91*S(z*.85+.47)+.16*S(1.84*z+.24),w=.68+.61*t;
       const L=x-w+.07*C(4.6*z),R=x+w+.09*S(5*z+.33);
       return [z,[-X,L-.55+.29*C(2*z),L-.17,L-.065,L,R,R+.065,R+.17,R+.52+.27*S(2*z),X]];
     }
     for(let j=0;j<35;j++){
       const [z,a]=row(j),[v,b]=row(j+1);
       for(let i=0;i<9;i++)strip(z,v,[a[i],a[i+1]],[b[i],b[i+1]],palette[Math.min(i,8-i)],true);
     }
     const flecks=[];
     for(let i=0;i<60;i++){
       let z=A+.32+(D-.64)*rnd(),x=.91*S(z*.85+.47)+.16*S(1.84*z+.24);
       if(winter){
         if(i>=16)break;
         const s=i%2?-1:1;z=A+.3+i*.49;x=.91*S(z*.85+.47)+.16*S(1.84*z+.24)+.17*s;
         const a=1.57-Math.atan(.77*C(z*.85+.47)+.29*C(1.84*z+.24))-.09*s;
         oval(x,H+.008,z,.129,.073,'#8faabe',a);
         oval(x+.196*C(a),H+.008,z+.196*S(a),.052,.058,'#9eb6c5',a);
       }else{
         const r=.035+.10*rnd();
         const u=x+(.71+.45*(z-A)/D)*(rnd()-.5)*1.48;
         if(flecks.some(([p,t,b])=>Math.hypot(p-u,t-z)<b+r))continue;
         flecks.push([u,z,r]);
         oval(u,H+.007,z,r,.44*r,i%3?'#f1d89e':'#cfa567',rnd()-.5,6);
       }
     }
     if(winter){
       for(let s of sides)for(let i=0;i<12;i++){
         const z=A+.49+i*.647,x=s*(6.71+.43*rnd()),r=.23+.36*rnd();
         stone(x,H,z,r,'#e4ebf0',q*.85+.15);
       }
       for(let [x,z] of [[-6.78,2.72],[6.84,1.34],[4.62,-3.66],[-5.79,-2.29],[3.42,2.95]]){
         if(q<.002)break;
         const root=[x,H,z],fork=[x+.04,H+.21*q,z];
         rod(root,fork,.026,'#6c4139',5);
         for(let s of [-1,0,1]){
           const h=H+q*(.48-Math.abs(s)*.13);
           rod(fork,[x+.22*s,h,z+.04*s],.018,'#794931',5);
           rod([x+.22*s,h,z+.04*s],[x+.22*s,h+.07*q,z+.04*s],.068,s?'#bf4131':'#e6643d',6,.045);
         }
       }
       for(let i=0;i<25;i++){
         let x=(i%2?1:-1)*(2.47+rnd()*4.96),z=A+.3+(D-.57)*rnd(),r=.05+.11*rnd();
         oval(x,H+.012,z,r*.17,r*.17,'#fffefe',0,4);
         for(let k=0;k<4;k++){
           const p=(a,t)=>[x+t*C(a),H+.008,z+t*S(a)];
           tri(p(k*PI/2,r),p((k-.5)*PI/2,r*.25),p((k+.5)*PI/2,r*.25),'#fffefe');
         }
       }
     }else{
       for(let s of sides)for(let j=0;j<18;j++){
         const z=-3.81+.398*j,x=s*(2.74+rnd()*4.55);
         tuft(x,z,.13+.20*rnd(),j%3?0:j%2?'#f8ca48':'#fff4d9');
         if(j%2)tuft(x-s*.242,z+.13,.11+.12*rnd(),j%3?0:'#fff7ce');
       }
       for(const [x,z,r] of [[-6.81,3.25,1.03],[-2.28,3.31,.82],[3.26,3.28,.84],[6.9,2.42,1.1],[-6.9,-.87,.79],[5.38,-3.24,.82]])posy(x,z,r);
       for(let i=0;i<15;i++){
         const [z,a]=row(i*2+2);
         tuft(i%2?a[2]-.21:a[7]+.18,z,.12+.08*rnd());
       }
     }
     return;
   }
   if(n===1){
     for(const s of sides){
       const ix=s===-1?1:2;
       for(let i=0;i<bank.length-1;i++){
         let z=bank[i][0],v=bank[i+1][0],x=bank[i][ix],r=bank[i+1][ix];
         const cuts=(a,k)=>[a,a+s*.078,a+s*.18,a+s*(.39+.076*S(5*k)),s*X];
         const L=cuts(x,z),R=cuts(r,v);
         for(let j=0;j<4;j++)strip(z,v,[L[j],L[j+1]],[R[j],R[j+1]],['#f8e2a5','#bd9b54','#98a053','#acb96c'][j],true);
         quad([x,H,z],[r,H,v],[r,W,v],[x,W,z],'#80673e');
       }
       for(const z of [A,B]){let x=interp(bank,z,ix);front((s*X+x)/2,(W+H)/2,z,X-Math.abs(x),H-W,'#ab8c51')}
       quad([s*X,H,A],[s*X,W,A],[s*X,W,B],[s*X,H,B],'#baa264');
       for(let i=0;i<12;i++){
         const z=-3.88+i*.419,x=interp(bank,z,ix);
         if(i%3!==2)tuft(x+s*(.31+.38*rnd()),z,.16+.29*rnd(),0,2);
         if(i%3!==1)stone(x+s*.103,H,z+.062,.13+.15*rnd(),i%2?'#a9a288':'#918f79');
         if(i%2)tuft(s*(4+3.2*rnd()),z,.18+.11*rnd(),i%3?0:'#fff8d5');
       }
       posy(s*6.34,3.21,.94);posy(s*2.69,3.0,.68);
       for(let j=0;j<3;j++)tuft(s*(2.31+2.34*j),3.35-j*.07,.27,j===1?'#f8d06d':0);
       for(let j=0;j<8;j++){
         const x=s*(2.39+.68*j),z=2.10+.18*S(1.37*x);
         oval(x,H+.008,z,.31,.24,j%2?'#dbbd80':'#e6cd92',.22*S(j),7);
       }
     }
     // A shallow plank span. The railing behind the character folds down.
     const l=4.60/17;
     for(const z of [1.51,2.69])block(0,.098,z,4.57,.075,.13,'#77472c');
     for(let j=0;j<17;j++){
       const x=(j-8)*l,d=1.392-.021*C(1.71*j);
       block(x,bridge-.022,2.1,l-.012,.044,d,['#b87840','#cb8e4d','#d39a57','#c88a48'][j%4]);
       for(let s of sides)oval(x,bridge+.005,2.1+s*.58,.024,.024,'#77452e',0,6);
     }
     if(q>.002){
       for(let s of sides)for(let k of [-1,0,1]){
         const x=k*2.08,z=2.10+s*.61;
         if(s===1&&k===0)continue;
         const h=(s===1?.27:.51)*q;
         block(x,bridge+.5*h,z,.133,h,.133,'#864624');
         block(x,bridge+h,z,.16,.049*q,.16,'#c38339');
         block(x,bridge+h+.039*q,z,.12,.034*q,.12,'#ebbd70');
       }
       for(let h of [.206,.41])block(0,bridge+h*q,1.49,4.26,.062*q,.078,'#ab6232');
     }
     return;
   }
   if(n===2||n===3){
     const sea=n===3,line=sea?surf:pond;
     for(let i=0;i<line.length-1;i++){
       const [x,z]=line[i],[r,v]=line[i+1];
       const cuts=(u,t)=>sea?[t,t+.148,t+.30+.08*S(u*2.1),t+.54+.15*S(u*1.9),B]:[t,t+.079,t+.206,t+.463+.13*S(3*u),B];
       const l=cuts(x,z),k=cuts(r,v),colors=sea?['#bb955f','#d0a66b','#deb77d','#e8ca91']:['#d2af6c','#9d9150','#7d9650','#a7b569'];
       for(let j=0;j<4;j++)strip(x,r,[l[j],l[j+1]],[k[j],k[j+1]],colors[j]);
       quad([x,H,z],[r,H,v],[r,W,v],[x,W,z],sea?'#edd49e':'#675332');
       if(sea){
         const wave=(u,t)=>[t,t-.094-.033*C(u*3.6),t-.315-.09*S(u*3.24),t-.418-.111*S(u*3.24)];
         const a=wave(x,z),b=wave(r,v);
         for(let j=0;j<3;j++)strip(x,r,[a[j],a[j+1]],[b[j],b[j+1]],['#fff0cb','#91c4ae','#d7ead0'][j],false,W+.009);
         for(let j=0;j<2;j++){
           const crest=(u)=>-.98-.97*j+.24*S(1.47*u+j*3)+.095*C(3.2*u+.6*j)-.75*(u/X)**2;
           if(S(i*.35+j*PI)>-.4)strip(x,r,[crest(x),crest(x)-.061],[crest(r),crest(r)-.061],'#dce9d5',false,W+.014);
         }
       }
     }
     for(const x of [-X,X]){const z=interp(line,x);quad([x,W,z],[x,H,z],[x,H,B],[x,W,B],'#b9a16a')}
     front(0,(H+W)/2,B,2*X,H-W,'#bda165');
     if(sea){
       for(let i=0;i<55;i++){
         const x=-7.45+14.9*i/54,z=.72+rnd()*2.72,r=.024+.048*rnd();
         oval(x,H+.007,z,r,r*.63,i%2?'#f5dfa8':'#ca9d5f',.17,5);
       }
       for(let [x,z,r,a] of [[-5.32,2.69,.34,.31],[4.62,.77,.23,.61],[6.5,2.81,.298,.11],[-2.49,1.28,.14,.03]]){
         for(let i=0;i<10;i++){
           const p=k=>[x+r*(k%2?.409:1)*C(k*PI/5+a),H+.013,z+r*(k%2?.409:1)*S(k*PI/5+a)];
           tri(p(i),p(i+1),[x,H+.013+.32*r*q,z],i%2?'#ec8a4a':'#d96c46');
         }
       }
       for(const [x,z,a] of [[-6.25,.52,.34],[-4.48,2.91,-.82],[2.15,1.06,.34],[5.13,2.64,-.34],[5.83,.45,.56]]){
         for(let j=0;j<10;j++){
           const p=k=>[x+.33*C(.203*k+.5+a),H+.012+(k%2?.047:.014)*q,z+.33*S(.203*k+.5+a)];
           tri([x,H+.013,z],p(j),p(j+1),j%2?'#f2d4b1':'#faecd4');
         }
       }
       for(const s of sides)for(let j=0;j<6;j++)tuft(s*(6.98+.37*C(j)),.47+j*.49,.18+.21*rnd(),0,j%2);
     }else{
       function lotus(x,z,r,t,blossom){
         const h=W+.044;
         const g=i=>[x+r*C(t+i*TAU/14),h+.018*C(i*TAU/7+.2),z+r*.86*S(t+i*TAU/14)];
         for(let i=0;i<13;i++){
           tri([x,h-.018,z],g(i),g(i+1),['#528443','#6f9b55','#5e8e40'][i%3]);
           if(i%3===1)tri([x,h-.006,z],g(i),[g(i)[0]+.015,g(i)[1]+.01,g(i)[2]+.015],'#99ac61');
         }
         if(!blossom||q<.002)return;
         const f=h+.34*q;
         rod([x,W,z],[x,f,z],.019,'#426b3d',5);
         for(let j=0;j<2;j++)for(let i=0;i<7;i++){
           const a=(i+.44*j)*TAU/7,R=(j?.15:.29);
           const petal=(a,u,v)=>[x+R*u*C(a),f+v*q,z+R*u*S(a)];
           const a0=[x,f-.034*q,z],a1=petal(a,1,.16+.16*j);
           for(let s of sides){
             let b=petal(a+s*.49,.68,.059+.116*j),c=petal(a,.61,.143+.117*j);
             const pink=s===1?'#e57389':'#fac1b5',cream=s===1?'#f8cdb0':'#fff3cd';
             tri(a0,b,c,j===0?pink:cream);tri(c,b,a1,j===0?pink:cream);
           }
         }
         rod([x,f,z],[x,f+.17*q,z],.044,'#e89b2a',6,.09);
       }
       for(let p of [[-6.59,-1.38,.51,.42,1],[-5.71,-.94,.33,1.48,0],[-7.21,-2.03,.33,2.18,0],[-4.81,-.34,.4,.38,1],[-3.9,-.29,.31,2,0],[-.82,.06,.35,-.7,0],[.18,.10,.45,2.26,1],[1.01,-.56,.32,3.46,0],[2.22,-1.72,.34,.53,0],[2.91,-2.01,.39,2.91,1],[3.63,-3.03,.41,1.56,0]])lotus(...p);
       for(let i=0;i<18;i++){
         const x=-7.27+i*.667,z=interp(line,x)+.27;
         if(i%3===1||i<2||i>13)tuft(x,z,.29+.26*rnd(),0,2);
         if(i%3!==1)stone(x,H,z-.12,.12+.13*rnd(),i%2?'#9f9c81':'#7f8974');
       }
       for(const [x,z,r] of [[-6.28,3.14,1.04],[-3.54,1.19,.70],[4.73,-.65,.91],[6.2,3.19,.79]])posy(x,z,r);
       for(let s of sides)for(let j=0;j<6;j++)tuft(s*(6.51+.53*S(j)),1.16+j*.416,.16+.12*rnd(),j%2?0:'#f7e8bb');
     }
     return;
   }
   if(n===5||n===7){
     const wood=n===7,L=X-.22,a=A+.22,d=(D-.44)/(wood?13:10),width=wood?3.89:1.67,rows=wood?13:10;
     const palette=wood?['#c68950','#d79e62','#ce9559','#ddaa6d','#c48c56']:['#9faba6','#b6b9a9','#a6b1ae','#bcc0b6','#a8b3a6'];
     flat(0,H-.02,Z,2*X,D,wood?'#895a37':'#6c7976');
     for(let s of sides){
       const trim=wood?'#955a33':'#898c7c',inlay=wood?'#edbc79':'#d6c6a2';
       flat(s*(X-.106),H,Z,.201,D,trim);
       flat(0,H,Z+s*(D*.5-.106),2*L,.201,trim);
       flat(s*(X-.145),H+.007,Z,.033,D-.24,inlay);
       flat(0,H,Z+s*(D*.5-.14),2*L,.033,inlay);
     }
     for(let j=0;j<rows;j++){
       const z=a+d*(j+.5);
       for(let ll=-L-(wood?j%3*.33:j%2*.5)*width;ll<L;ll+=width){
         const l=Math.max(-L,ll)+.016,r=Math.min(L,ll+width)-.016,w=r-l,x=(l+r)/2;
         if(w<.033)continue;
         let c=palette[Math.floor(rnd()*palette.length)];
         const deep=d-.037;
         flat(x,H,z,w,deep,c);
         front(x,H-.01,z+deep*.5,w,.02,shade(c,.78));
         flat(x,H+.006,z+deep*.5-.025,w-.042,.035,shade(c,1.107));
         if(wood&&w>.75){
           const zz=z+(rnd()-.5)*.27,sx=x+(rnd()-.5)*w*.4;
           for(let k of [-1,1]){
             const shift=.14*k;
             quad([x,H+.006,zz+shift*.7],[r-.09,H+.006,zz+shift],[x,H+.006,zz+shift*.7+.016],[l+.09,H+.006,zz+shift],shade(c,k>0?.91:1.09));
           }
           if((j+Math.round(ll*10))%3===0){
             oval(sx,H+.007,zz,.176,.052,shade(c,.80),-.032);
             oval(sx,H+.013,zz,.143,.032,c,-.032);
             oval(sx,H+.018,zz,.075,.019,shade(c,.77));
           }
         }
       }
     }
     if(!wood){
       const p=(a,r,h)=>[r*C(a),h,Z+r*S(a)];
       for(let i=0;i<48;i++){
         const a=i*TAU/48,b=a+TAU/48;
         tri([0,H+.011,Z],p(a,1.16,H+.011),p(b,1.16,H+.011),'#818f88');
         quad(p(a,1.13,H+.017),p(b,1.13,H+.017),p(b,1.035,H+.017),p(a,1.035,H+.017),'#cfbd93');
       }
       for(let i=0;i<8;i++){
         let a=i*PI*.25,b=p(a,.98,H+.017),f=p(a,.16,H+.017);
         for(let s of sides)tri(f,p(a+.34*s,.54,H+.017),b,s<0?'#d0c9ab':'#b4bca8');
       }
       for(let i=0;i<22;i++){
         const x=(i%2?1:-1)*(4.95+rnd()*2.18),z=A+.54+rnd()*(D-1),a=rnd()*TAU,t=.14+.10*rnd();
         for(let s of sides)tri([x-t*C(a),H+.018,z-t*S(a)],[x+t*C(a),H+.018,z+t*S(a)],[x+t*.41*s*S(a),H+.027,z-t*.41*s*C(a)],s>0?'#c46d34':'#e4ae48');
       }
     }
     return;
   }
   if(n===6){
     flat(0,H-.019,Z,2*X,D,'#cfab6a');
     for(let s of sides){
       const a=s<0?-7.66:1.02;
       for(let k=0;k<3;k++){
         const z=[-4.26,-1.11,2.58][k],d=[2.98,2.52,1.04][k],w=6.64;
         const gold=s<0?k!==1:k===1;
         flat(a+w*.5,H-.01,z+d*.5,w,d,gold?'#a37838':'#6e7e43');
         for(let j=0;j<11;j++){
           const x=a+w*(j+.5)/11;
           flat(x,H,z+d*.5,w/11-.055,d-.075,gold?(j%3?'#d6a74b':'#c1953d'):(j%3?'#91a553':'#7c9956'));
           for(let i=0;i<(k===2?2:6);i++){
             const v=z+d*(i+.45)/(k===2?2:6),r=.17+.092*rnd();
             let h=(gold?.21:.15)*q;
             for(let l=-1;l<=1;l++)tri([x-.035,H-.006,v],[x+.035,H-.006,v+.046],[x+l*r,H+h*(l?.75:1.25),v+.045],gold?(l?'#edc361':'#ffdc81'):(l?'#52733f':'#afbe4d'));
             if(gold&&q>.02&&(j+i)%3===1)tri([x,H+h*.78,v],[x+.128,H+h*1.61,v],[x+.171,H+h*1.41,v],'#fce194');
           }
         }
       }
     }
     flat(0,H,Z,2.04,D,'#e3c38c');
     for(const s of sides)flat(s*(X+1.02)/2,H,1.995,X-1.02,1.15,'#e3c38c');
     for(let s of sides)for(let i=0;i<11;i++)tuft(s*.943,A+.25+i*.73,.12+.04*rnd());
     return;
   }
   using(2,()=>flat(0,H,Z,2*X,D,'#f0dfbd'));
 }
 return [draw,footing];
})();
 return {terrains,terrainDraw,terrainY};
}
