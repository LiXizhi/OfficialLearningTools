// Adapted from Keepwork apps @15570b1d, official/apps/YanwuBiography.
// Source: index.html freeData (4c1882434a2c + 30ce7af2ae2e). Only the
// procedural library, rendering and page geometry are used in this reader.

export function installLandmarks({C,PI,S,asset,block,cross,front,minus,mul,plus,quad,rod,scope,shade,size,tri,unit}){
{
  // Foldable skyline miniatures. +Z is the book's near edge.
  const make=(n,fn)=>asset(n,'城市地标',fn), B=block,F=front,Q=quad,T=tri;
  const milk='#fff1ce',stone='#d9c5a0',sand='#e5bb7f',gold='#f5bd4a',ochre='#c47324',red='#bf4230',lacquer='#80372a',wood='#643a2b',tile='#354451',jade='#2e756f',celadon='#9fc6ae',ink='#253e4a',sky='#9fc8ce',glass='#497793',coral='#df7967';
  const tau=PI*2,pair=[-1,1];
  function putAt(x,y,z,fn,yaw=0){scope([x,y,z],yaw,0,0,fn)}
  function row(n,w,fn){for(let i=0;i<n;i++)fn(((i+.5)/n-.5)*w,i)}
  function wheel(n,fn){for(let i=0;i<n;i++)putAt(0,0,0,()=>fn(i),i*tau/n)}
  const post=(x,y,z,r,h,c,t=r,n=10)=>rod([x,y,z],[x,y+h,z],r,c,n,t);
  // Interlocking struts share joints, so there are no internal end caps.
  function beam(p,q,w,c){
    const dir=unit(minus(q,p));
    const u=mul(unit(cross(dir,Math.abs(dir[1])>.92?[1,0,0]:[0,1,0])),w),v=cross(dir,u);
    const a=[u,v,mul(u,-1),mul(v,-1),u];
    for(let j=0;j<4;j++)Q(plus(p,a[j]),plus(q,a[j]),plus(q,a[j+1]),plus(p,a[j+1]),c)
  }
  const polar=(a,y,r)=>[r*S(a),y,r*C(a)];
  function lantern(x,y,z,d){
    putAt(x,y,z,()=>scope([0,0,0],0,0,.22*d,()=>{
      post(0,-.78,0,.027,.78,gold,.027,5);
      post(0,-.58,0,.11,.16,red,.2,8);post(0,-.42,0,.2,.16,red,.11,8);
      post(0,-.49,0,.204,.11,d>.42?milk:gold,.204,8)
    }))
  }
  // A tiled hip roof, folded up at the corners. Reduced segments on small floors.
  function roof(y,w,l,h,c,ridge=.48,trim=gold){
    const edge=(u,v)=>[u*w/2,y+h*.25*Math.pow(Math.abs(u*v),5),v*l/2];
    const mid=(u,v)=>[u*w*(.25+.25*ridge),y+.32*h+.06*h*Math.abs(u*v),v*l*.26];
    const top=u=>[u*w*ridge*.5,y+h,0];
    for(const s of pair){
      for(const axis of [0,1]){
        const ends=u=>axis?[edge(s,u),mid(s,u),top(s)]:[edge(u,s),mid(u,s),top(u)];
        let [a,b,e]=ends(-1),n=axis?4:8;
        for(let i=1;i<=n;i++){
          const [p,q,t]=ends(i*2/n-1),tone=i%2?c:shade(c,.9);
          Q(a,p,q,b,tone);
          if(axis||!ridge)T(b,q,t,tone);else Q(b,q,t,e,tone);
          Q(a,p,minus(p,[0,.066,0]),minus(a,[0,.066,0]),trim);
          T(a,p,[0,y,0],lacquer);
          a=p;b=q;e=t;
        }
      }
      for(const j of pair){
        beam(edge(s,j),mid(s,j),.046,trim);beam(mid(s,j),top(s),.046,trim)
      }
    }
    if(ridge){
      B(0,y+h,0,w*ridge+.2,.125,.13,trim);
      for(const s of pair)post(w*ridge*.5*s,y+h,0,.1,.19,trim,.05,6)
    }else post(0,y+h,0,.11,.35,trim,.025,7)
  }
  function gallery(y,w,l,h,n,d,body=red){
    B(0,y+h*.49,0,w-.16,h*.98,l-.3,body);
    for(const a of [0,PI])putAt(0,y,0,()=>{
      row(n,w,(x,i)=>{
        F(x,h*.5,l*.5-.14,w/n*.81,h*.8,lacquer);
        F(x,h*.58,l*.5-.13,w/n*.66,h*.52,i===0||i===n-1||d<.25?sand:gold);
        F(x,h*.58,l*.5-.12,.045,h*.57,wood);
        F(x,h*.58,l*.5-.11,w/n*.72,.048,wood)
      });
      row(n+1,w+w/n,x=>B(x,h*.5,l*.5,.12,h,.12,body));
      B(0,h-.08,l*.5,w+.22,.2,.22,jade);
      F(0,h-.085,l*.5+.115,w,.035,gold)
    },a)
  }
  function steps(w,y,l,n){
    for(let i=0;i<n;i++)B(0,y*(i+.5)/n,l/2+(n-i)*.085,w,y/n,.17*(n-i),i%2?stone:milk)
  }
  function terrace(w,h,l,n){
    for(let i=0;i<n;i++){
      const k=h/n,top=(i+1)*k,v=w-i*.46,z=l-i*.42;
      B(0,top-k/2,0,v,k,z,stone);B(0,top,0,v+.05,.085,z+.05,milk);
      for(const s of pair){
        B(0,top+.19,z*.49*s,v,.065,.078,milk);
        row(12,v,x=>B(x,top+.12,z*.49*s,.071,.32,.071,milk))
      }
    }
    steps(w*.24,h,l,n*3)
  }
  make('故宫太和殿',d=>{
    terrace(10.2,1.25,5.2,3);
    gallery(1.25,7.8,3.35,1.67,11,d);
    roof(2.92,9.43,4.65,.95,ochre,.58);
    gallery(3.25,6.92,2.54,.64,9,d);
    roof(3.87,8.55,3.93,1.46,'#e5992c',.56);
    B(0,3.48,1.51,.84,.51,.1,gold);F(0,3.48,1.57,.72,.4,'#234477');
    for(const s of pair){
      row(8,2.7,(x,i)=>post(x+s*2.48,1.29,1.94,.075,.33,milk,.073,5));
      for(let i=0;i<4;i++)post(s*(4.11-i*.2),4.28+i*.055,1.82-i*.19,.062,.122,gold,.042,6)
    }
  });
  make('天坛祈年殿',d=>{
    for(let i=0;i<3;i++){
      const r=3.5-i*.42,y=.42*i;
      post(0,y,0,r,.4,stone,r,24);post(0,y+.36,0,r+.03,.09,milk,r+.03,24);
      wheel(24,()=>B(0,y+.52,r-.05,.074,.28,.08,milk))
    }
    steps(1.26,1.26,6.7,7);
    post(0,1.26,0,1.82,1.64,lacquer,1.82,16);
    wheel(16,i=>{
      F(0,2.17,1.82,.54,1.06,i===0?ink:stone);
      F(0,2.17,1.84,.047,1.06,red);
      F(0,2.27,1.85,.55,.055,red);
      post(.35,1.26,1.89,.079,1.6,red,.079,7)
    });
    const blue='#31528a';
    for(let i=0;i<3;i++){
      const y=2.87+1.12*i,r=2.46-.44*i;
      post(0,y-.16,0,r*.89,.2,jade,r*.9,20);
      post(0,y,0,r,.085,d>.5?gold:milk,r,24);
      post(0,y+.085,0,r,.25,blue,.73*r,24);
      post(0,y+.335,0,.73*r,i===2?1.06:.57,'#39639e',i===2?.1:r*.46,24);
      if(i!==2){
        post(0,y+.59,0,r*.59,.58,jade,r*.59,20);
        post(0,y+.866,0,r*.6,.067,gold,r*.6,20)
      }
    }
    B(0,3.67,1.55,.44,.6,.08,gold);F(0,3.67,1.6,.34,.49,blue);
    post(0,6.48,0,.15,.37,gold,.056);post(0,6.56,0,.215,.116,gold,.215)
  });
  // Undulating walk between two crenellated watchtowers.
  make('万里长城',d=>{
    const rock='#879174',brick='#97866e';
    const path=[[-5,1.11,.6],[-3,2,.1],[-1,1.18,.56],[1,1.53,.2],[3,2.7,-.67],[5,2.26,-1]];
    for(let i=0;i<path.length-1;i++){
      const a=path[i],b=path[i+1],pt=(t,r,h=0)=>plus(plus(a,mul(minus(b,a),t)),[0,h,r]);
      const p=pt(.5,0);
      putAt(p[0],0,p[2],()=>post(0,0,0,1.89,p[1]*.85,i%2?rock:'#687e62',.62,7));
      Q(pt(0,-.55),pt(0,.55),pt(1,.55),pt(1,-.55),stone);
      for(const s of pair){
        const side=s*.55;
        Q(pt(0,side),pt(1,side),[b[0],0,b[2]+side*1.82],[a[0],0,a[2]+side*1.82],brick);
        beam(pt(0,side),pt(1,side),.14,stone);
        for(let j=0;j<6;j++)B(...pt((j+.5)/6,side,.16),.195,.32,.17,sand)
      }
    }
    for(const idx of [1,4]){
      const [x,y,z]=path[idx];
      putAt(x,0,z,()=>{
        B(0,(y+1)/2,0,1.68,y+1,1.64,brick);
        B(0,y+1,0,1.91,.18,1.91,stone);
        wheel(4,()=>{
          row(5,1.87,x=>B(x,y+1.22,.83,.21,.31,.18,sand));
          row(3,1.5,x=>arch(x,y+.07,.84,.34,.69,ink,stone))
        });
        post(0,y+1.06,0,.032,.99,wood);
        T([0,y+2.04,0],[.64,y+1.9,.14*d],[0,y+1.66,0],red)
      })
    }
  });
  function arch(x,y,z,w,h,c,edge){
    for(const i of [0,1]){
      const r=(i?.38:.5)*w,col=i?c:edge,zz=z+i*.011,top=y+h-w*.5;
      F(x,(top+y)/2,zz,2*r,top-y,col);
      for(let j=0;j<8;j++){
        const p=k=>[x+r*C(k*PI/8),top+r*S(k*PI/8),zz];
        T([x,top,zz],p(j),p(j+1),col)
      }
    }
  }
  function clock(y,z,r,d){
    rod([0,y,z],[0,y,z+.045],r,gold,16);
    rod([0,y,z+.045],[0,y,z+.06],r*.88,milk,16);
    for(const a of [-.79+tau*d,1.08+.53*d])beam([0,y,z+.08],[.72*r*S(a),y+.72*r*C(a),z+.08],.035,ink)
  }
  make('外滩万国建筑群',d=>{
    B(0,.12,0,11.6,.24,3.1,stone);
    for(const [x,w,n,c] of [[-4.43,2.44,4,sand],[-1.2,3.94,3,stone],[2,2.31,4,stone],[4.31,2.19,5,'#c4885e']]){
      putAt(x,.24,0,()=>{
        const h=n*.67;
        B(0,h/2,0,w,h,2,c);
        for(let j=0;j<n;j++){
          B(0,j*.67,0,w+.065,.086,2.13,milk);
          for(const a of [0,PI])putAt(0,j*.67,0,()=>row(Math.round(w*1.81),w-.17,v=>arch(v,.05,1.015,.37,.48,ink,milk)),a)
        }
        B(0,h,0,w+.12,.16,2.21,milk);
        if(x===-1.2){
          row(6,2.78,v=>post(v,0,1.19,.111,h,milk,.103,8));
          B(0,h,1.06,3.1,.29,.61,sand);
          post(0,h,0,.97,.58,stone,.95,16);
          post(0,h+.56,0,1,.39,jade,.86,16);post(0,h+.95,0,.86,.32,jade,.55,16);
          post(0,h+1.27,0,.55,.19,jade,.17,16);post(0,h+1.46,0,.097,.4,gold,.021)
        }else if(x===2){
          B(0,h+.91,0,1.63,1.88,1.57,c);
          wheel(4,()=>{row(3,1.17,v=>F(v,h+.419,.83,.19,.61,ink));clock(h+1.31,.827,.49,d)});
          B(0,h+1.91,0,1.89,.145,1.91,milk);post(0,h+2,0,.031,.76,ink)
        }else if(x>4){
          putAt(0,h,0,()=>post(0,0,0,1.39,1.49,jade,.16,4),PI/4)
        }else B(0,h+.23,0,1.84,.41,1.58,c)
      })
    }
  });
  make('东方明珠',d=>{
    const ruby='#ae385a';
    post(0,0,0,2.46,.22,stone,2.37,18);
    wheel(3,()=>{
      rod([0,.18,2.03],[0,4.4,.36],.24,milk,9,.155);
      post(0,.18,.37,.193,9.35,sky,.169,9);
      for(let i=0;i<3;i++)B(0,5.5+i*.96,.38,.7,.16,.31,milk)
    });
    post(0,8.7,0,.238,4.14,milk,.091,10);
    for(const [y,rr] of [[3.96,1.54],[8.92,1.04],[11.18,.46],[5.82,.266],[6.35,.266],[6.88,.266],[7.41,.266],[7.94,.266]]){
      const sides=rr<.4?8:16;
      for(let i=0;i<8;i++){
        const theta=j=>(j-4)*PI/8,a=theta(i),b=theta(i+1);
        post(0,y+rr*S(a),0,rr*C(a)+.001,(S(b)-S(a))*rr,i===3||i===4?ruby:coral,rr*C(b)+.001,sides)
      }
      post(0,y-.106,0,rr*1.04,.212,d>.49?gold:ink,rr*1.04,sides);
      for(const s of pair)post(0,y+s*.12,0,rr*1.055,.04,milk,rr*1.055,sides)
    }
    for(let i=0;i<4;i++)post(0,11.6+i*.38,0,.118-i*.019,.154,red,.111-i*.019,8);
    post(0,12.83,0,.061,.59,milk,.014,7)
  });
  // Stacked setbacks, twisted facets and the open trapezoid observatory.
  make('陆家嘴三高楼',d=>{
    B(0,.15,0,8.75,.3,3.51,stone);
    putAt(-2.84,.3,.27,()=>{
      for(let i=0;i<9;i++){
        const r=1.28-.068*i;
        post(0,i*.97,0,r,.94,glass,r,8);
        for(let j=1;j<=3;j++)post(0,i*.97+j*.289,0,r+.015,.064,sky,r+.015,8);
        post(0,i*.97+.94,0,r+.03,.082,milk,r+.03,8)
      }
      post(0,8.74,0,.76,.89,stone,.31,8);post(0,9.54,0,.15,1.13,milk,.019)
    });
    putAt(0,.3,-.13,()=>{
      const p=(i,j)=>{
        const a=i*tau/12+j*.113,r=(1.58-.024*j)*(1+.096*C(3*i*tau/12));
        return polar(a,j*.688,r)
      };
      for(let i=0;i<12;i++){
        for(let j=0;j<18;j++){
          const a=p(i,j),b=p(i+1,j),c=p(i+1,j+1),e=p(i,j+1);
          Q(a,b,c,e,[glass,sky,'#6fa5b3'][i%3]);
          if(i%3===0)beam(a,e,.036,milk);
          if(j%3===0)beam(a,b,.025,sky)
        }
        T(p(i,18),p(i+1,18),[0,12.384,0],sky)
      }
    });
    putAt(2.91,.3,.46,()=>{
      B(0,4.42,0,2.16,8.84,1.74,glass);
      for(const s of pair){
        beam([s*1.104,0,.899],[-s*1.104,8.81,.899],.049,sky);
        beam([s*1.136,0,.893],[s*1.136,8.81,.893],.061,milk);
        for(let j=1;j<17;j++)F(0,j*.51,s*.897,2.15,.034,sky);
        B(.99*s,9.86,0,.27,2.1,1.74,sky);
        beam([.98*s,8.82,.713],[.58*s,10.79,.713],.113,glass);
        beam([.98*s,8.82,-.713],[.58*s,10.79,-.713],.113,glass)
      }
      B(0,10.88,0,2.29,.37,1.75,d>.35?gold:sky)
    })
  });
  make('广州塔',d=>{
    post(0,0,0,2.34,.22,stone,2.18,18);
    post(0,.2,0,.49,10.65,'#486682',.4,14);
    const p=(i,k)=>{
      const a=tau*i/22,lo=polar(a,.22,1.91),hi=polar(a+2.32,10.84,1.39);
      return plus(lo,mul(minus(hi,lo),k/18))
    };
    for(let i=0;i<22;i++){
      beam(p(i,0),p(i,18),.054,i%2===0?milk:sky);
      for(let j=0;j<19;j++){
        const c=['#de8293','#be6996','#9886b2','#7495bb','#62b7ba','#89c7b6'][(Math.floor(j/3+d*4))%6];
        beam(p(i,j),p(i+1,j),.03,c);
        if(j%2===0&&j<18){
          Q(p(i,j),p(i+1,j),p(i+1,j+2),p(i,j+2),shade(c,.87))
        }
      }
    }
    post(0,10.74,0,1.49,.29,milk,1.38,22);
    post(0,11,0,1.23,.2,glass,1.17,18);
    wheel(14,()=>post(0,11.03,1.27,.13,.24,sky,.145,7));
    post(0,11.1,0,.26,3.32,milk,.04,10);
    for(let i=0;i<4;i++)post(0,11.33+i*.76,0,.254-.047*i,.34,red,.23-.047*i,8);
    post(0,14.4,0,.043,.44,stone,.017)
  });
  make('广州骑楼',d=>{
    for(let i=0;i<3;i++)putAt((i-1)*3.2,0,0,()=>{
      const c=[celadon,sand,coral][i],h=i===1?5.82:5.18;
      B(0,.96,-.67,3.19,1.92,2.04,stone);
      row(3,2.82,x=>F(x,.79,.391,.85,1.53,wood));
      B(0,1.72,.42,2.83,.32,.11,jade);
      B(0,(h+1.91)/2,0,3.19,h-1.91,3.49,c);
      row(3,3.09,x=>{
        for(let j=0;j<2;j++){
          const y=2.12+j*1.46;
          arch(x,y,1.75,.86,1.2,ink,milk);
          F(x,y+.51,1.79,.062,.91,c);
          B(x,y-.019,1.83,.91,.11,.26,milk)
        }
      });
      for(const s of pair){
        B(s*1.44,.98,1.54,.22,1.96,.29,milk);
        B(s*1.44,.19,1.54,.31,.38,.39,c);
        B(s*1.44,1.78,1.54,.34,.26,.49,milk);
        B(s*1.44,h/2+1,1.76,.16,h-1.86,.16,milk)
      }
      for(const y of [1.96,3.42,h])B(0,y,0,3.23,.141,3.73,milk);
      B(0,h+.22,1.57,2.75,.4,.29,c);
      arch(0,h+.011,1.77,1.61,1.03,jade,milk);
      if(i===1){lantern(-1.13,1.91,1.29,d);lantern(1.13,1.91,1.29,-d)}
      else scope([0,1.94,1.73],.0,.4+d*.22,0,()=>row(7,2.71,(x,k)=>B(x,0,.37,.39,.059,.74,k%2?milk:jade)))
    })
  });
  make('深圳地王大厦',d=>{
    const emerald='#317973';
    B(0,.47,0,4.92,.94,2.91,emerald);
    B(0,5.7,0,2.99,11.33,2.21,emerald);
    for(const s of pair){
      B(1.37*s,5.2,0,.79,10.36,2.61,jade);
      for(let i=0;i<21;i++)F(0,1+i*.48,s*1.13,2.06,.053,celadon);
      for(let i=0;i<19;i++)F(1.37*s,1+i*.48,1.34,.76,.057,celadon);
      B(.98*s,5.73,0,.19,11.49,2.54,stone);
      B(.76*s,6,0,.14,11.99,2.52,celadon);
      B(1.37*s,10.44,0,.82,.18,2.7,milk);
      B(.64*s,11.34,0,.56,1.52,1.92,emerald);
      B(.64*s,12.1,0,.57,.11,2,milk);
      post(.64*s,12.1,0,.091,2.26,stone,.049,7);
      post(.64*s,14.28,0,.065,.14,d>.41?gold:red,.051,7)
    }
    B(0,11.41,0,1.18,.21,2.01,sky);
    B(0,.61,1.55,1.38,1.19,.32,ink);
    B(0,1.21,1.76,2,.13,.86,milk);
    row(5,1.42,x=>B(x,.52,1.73,.055,1.02,.072,stone))
  });
  make('平安金融中心',d=>{
    B(0,.28,0,4.3,.56,3.95,stone);
    const ring=(i,r,y)=>polar((i+.5)*tau/8,y,r);
    for(let i=0;i<8;i++){
      const p=(k,u=0)=>ring(i+u,k<=20?1.914-k*.025:1.414-(k-20)*.229,k*.61);
      for(let j=0;j<26;j++){
        const a=p(j),b=p(j,1),c=p(j+1,1),e=p(j+1);
        Q(a,b,c,e,i%2?glass:'#6997a6');
        if(j<20)beam(a,b,.023,sky)
      }
      beam(p(0),p(20),.102,milk);beam(p(20),p(26),.097,milk);
      beam(p(0,.5),p(20,.5),.041,sky);beam(p(20,.5),p(26,.5),.044,sky);
      if(i%2===0)beam(p(19),p(19,1),.089,d>.53?gold:milk)
    }
    post(0,15.72,0,.16,.29,milk,.038,8)
  });
  make('深圳市民中心',d=>{
    B(0,.108,0,12.85,.216,3.64,stone);
    for(const s of pair){
      B(3.79*s,1.04,0,5.2,1.66,2.39,glass);
      for(const a of pair)row(11,4.95,x=>B(x+3.79*s,1.04,1.24*a,.085,1.7,.11,milk));
      B(3.79*s,1.03,0,5.32,.105,2.72,milk);
      B(3.79*s,1.88,0,5.32,.12,2.72,milk)
    }
    post(-1.54,.22,0,1.06,3.81,'#e6a737',1.06,18);
    B(1.58,2.16,0,1.91,3.87,2.06,red);
    for(let i=0;i<8;i++){
      post(-1.54,.53+i*.429,0,1.083,.051,sand,1.083,18);
      B(1.58,.53+i*.429,0,1.93,.05,2.09,coral)
    }
    const wing=(x,z,h=0)=>[x,2.68+.019*x*x+.14*C(x*.85)+h+.034*z,z];
    for(let i=-13;i<13;i++){
      const a=i*.54,b=a+.54;
      for(const s of pair)Q(wing(a,s*1.86),wing(b,s*1.86),wing(b,s*1.86,.18),wing(a,s*1.86,.18),milk);
      Q(wing(a,-1.86,.18),wing(b,-1.86,.18),wing(b,1.86,.18),wing(a,1.86,.18),i%2?sky:'#84b5c6');
      Q(wing(a,-1.86),wing(b,-1.86),wing(b,1.86),wing(a,1.86),ink);
      if(Math.abs(i)>4&&i%2===0)beam([a,1.91,0],wing(a,0),.079,stone)
    }
    steps(3.7,.216,3.6,3)
  });
  make('杭州雷峰塔',d=>{
    post(0,0,0,2.67,.54,stone,2.61,8);
    steps(1.19,.54,4.35,4);
    for(let i=0;i<5;i++){
      const y=.54+i*1.4,r=1.77-.116*i,w=r*.74;
      post(0,y,0,r,1.24,lacquer,r,8);
      wheel(8,()=>{
        putAt(0,y,0,()=>{
          B(0,0,.98*r,w+.23,.105,.86,stone);
          F(0,.61,r*.935,w*.72,.73,d>.32?gold:sand);
          F(0,.62,r*.944,.074,.79,wood);
          B(w*.51,.55,r*.965,.1,1.17,.1,red);
          B(0,.296,r+.31,w+.34,.072,.081,red);
          row(4,w+.29,x=>B(x,.14,r+.31,.044,.34,.056,red))
        },PI/8)
      });
      post(0,y+1,0,r+.65,.12,ochre,r+.67,8);
      post(0,y+1.12,0,r+.67,.23,tile,r-.02,8);
      post(0,y+1.35,0,r,.15,tile,r-.24,8)
    }
    post(0,7.96,0,1.285,.83,tile,.14,8);
    post(0,8.63,0,.14,1.64,gold,.024,8);
    for(let i=0;i<5;i++)post(0,8.91+.168*i,0,.24-i*.026,.077,gold,.23-i*.026,8)
  });
  make('武汉黄鹤楼',d=>{
    terrace(6.85,.69,5.63,2);
    for(let i=0;i<5;i++){
      const y=.69+i*1.66,w=4.71-i*.47;
      gallery(y,w,w*.86,1.19,5,d);
      B(0,y,0,w+.87,.18,w*.86+.81,red);
      for(const s of pair){
        B(0,y+.29,w*.43*s+.34*s,w+.76,.078,.084,ochre);
        row(9,w+.8,x=>B(x,y+.169,w*.43*s+.34*s,.069,.365,.072,ochre))
      }
      roof(y+1.17,w+2.37,w*.86+2.35,i===4?1.47:.93,'#d18a2d',i===4?0:.22)
    }
    B(0,8.04,1.34,1.37,.56,.076,gold);F(0,8.04,1.39,1.24,.43,ink)
  });
  make('西安钟楼',d=>{
    B(0,1.07,0,6.17,2.14,5.95,'#897e71');
    B(0,2.09,0,6.49,.19,6.3,stone);
    wheel(4,()=>{arch(0,0,3.105,1.62,1.83,ink,stone);
      B(0,2.55,3.03,6.31,.085,.08,milk);
      row(12,6.3,x=>B(x,2.35,3.03,.075,.55,.079,milk))});
    for(let i=0;i<3;i++){
      const y=2.18+i*1.38,w=4.61-i*.81;
      gallery(y,w,w,1.04,5,d);
      roof(y+1.03,w+1.53,w+1.53,i===2?1.91:.95,jade,i===2?0:.15,ochre);
      if(i===1)B(0,y,0,4.81,.12,4.82,red)
    }
    post(0,7.83,0,.23,.75,gold,.044)
  });
  make('成都安顺廊桥',d=>{
    // Each span has a real barrel vault, visible from both sides.
    for(let i=-1;i<=1;i++){
      const x=i*3.71,w=1.59;
      for(const s of pair)B(x+1.708*s,1.1,0,.32,2.2,2.38,stone);
      const p=(j,z)=>[x+w*C(j*PI/12),.39+1.34*S(j*PI/12),z];
      for(let j=0;j<12;j++){
        Q(p(j,-1.17),p(j+1,-1.17),p(j+1,1.17),p(j,1.17),sand);
        for(const s of pair){
          const a=p(j,1.17*s),b=p(j+1,1.17*s);
          Q(a,b,[b[0],2.21,b[2]],[a[0],2.21,a[2]],j%2===0?stone:milk)
        }
      }
      putAt(x,2.18,0,()=>{
        B(0,0,0,3.72,.23,2.63,stone);
        gallery(.09,3.46,2.04,1.22,4,d,wood);
        roof(1.26,3.93,2.95,.85,tile,.53,sand);
        if(!i){gallery(1.67,2.55,1.77,.97,3,d,wood);roof(2.56,3.47,2.63,1.03,tile,.48,sand)}
        lantern(-1.23,1.23,1.32,d);lantern(1.23,1.23,1.32,-d)
      })
    }
  });
  make('重庆洪崖洞',d=>{
    // Terraced timber fronts advance toward the water.
    for(let i=0;i<5;i++)putAt((i-2)*2.34,0,[.22,-.21,-.47,.08,.41][i],()=>{
      const n=[2,4,5,3,2][i],base=[.74,1.23,.72,1.39,.86][i];
      B(0,base/2,-.58,2.34,base,1.19,tile);
      for(const s of pair){
        B(.86*s,.5*base,1.22,.14,base,.139,wood);
        beam([s*.86,.05,1.22],[0,base,1.22],.085,wood)
      }
      for(let j=0;j<n;j++)putAt(0,base+j*.99,-j*.25,()=>{
        B(0,.51,0,2.35,1,2.47,j%2?lacquer:wood);
        row(4,2.18,(x,k)=>{
          F(x,.61,1.26,.429,.47,(k+i+j)%3===0?coral:d>.4?milk:gold);
          F(x,.61,1.27,.031,.48,wood)
        });
        B(0,.09,0,2.39,.13,3.2,ochre);
        B(0,.3,1.55,2.34,.067,.075,red);
        for(const s of pair)B(1.07*s,.55,1.54,.086,.98,.087,red);
        if(j===n-1){
          roof(.99,2.82,3.38,.913,tile,.49,ochre);
          lantern(.79,1.09,1.7,d)
        }else{
          B(0,.96,1.42,2.35,.083,.69,tile);
          F(0,.92,1.78,2.35,.052,gold)
        }
      })
    })
  });
  make('苏州园林月洞门',d=>{
    // A complete aperture, rimmed with dark fired brick.
    const p=(i,s,r)=>[r*C(i*tau/32),1.69+r*S(i*tau/32),s*.234];
    for(let i=0;i<32;i++){
      for(const s of pair){
        const a=p(i,s,1.5),b=p(i+1,s,1.5),out=v=>{
          const k=1.69/Math.max(Math.abs(v[0]),Math.abs(v[1]-1.69));
          return [v[0]*k,1.69+(v[1]-1.69)*k,v[2]]
        };
        Q(p(i,s,1.34),p(i+1,s,1.34),b,a,i%2?tile:ink);
        Q(a,b,out(b),out(a),milk)
      }
      Q(p(i,1,1.34),p(i+1,1,1.34),p(i+1,-1,1.34),p(i,-1,1.34),tile)
    }
    for(const s of pair){
      B(2.49*s,1.69,0,1.61,3.38,.468,milk);
      B(2.49*s,.25,0,1.61,.5,.54,stone);
      F(2.45*s,1.98,.252,1.06,1.06,tile);
      row(4,.99,x=>{F(2.45*s+x,1.98,.26,.042,1,sand);F(2.45*s,1.98+x,.263,1,.036,sand)})
    }
    roof(3.38,7.24,.96,.49,tile,.92,ink);
    for(let i=0;i<3;i++){
      const a=[-2.93+i*.28,0,.57],b=[a[0]+.21*i+.13*d,2.43+i*.391,.75];
      beam(a,b,.031,jade);
      for(let j=1;j<=7;j++){
        const p=plus(a,mul(minus(b,a),j/7)),v=(j%2===0?1:-1);
        T(p,plus(p,[.27*v,.22,.1]),plus(p,[.56*v,.19,.05]),j%3?jade:'#6c936c')
      }
    }
  });
  make('南京夫子庙',d=>{
    terrace(6.45,.55,3.57,1);
    gallery(.55,5.49,2.35,1.85,7,d,red);
    roof(2.38,6.64,3.43,1.33,tile,.62,ochre);
    for(const s of pair){
      putAt(4.26*s,0,-.26,()=>{
        B(0,1.01,0,2.63,2.02,2.14,milk);
        B(0,.23,0,2.65,.46,2.17,stone);
        arch(0,.05,1.085,1.35,1.74,red,wood);
        roof(2,2.83,2.71,.81,tile,.65,ink);
        B(1.28*s,1.38,0,.18,2.78,2.58,milk);
        for(let j=0;j<3;j++)B(1.28*s,2.83+j*.157,0,.31,.164,2.69-j*.67,tile)
      });
      for(const x of [.76,1.86,2.58])lantern(x*s,2.39,1.48,s*d)
    }
    B(0,2.07,1.32,1.27,.55,.16,gold);F(0,2.07,1.42,1.15,.45,ink)
  });
  make('香港维多利亚港',d=>{
    B(0,.17,0,13.22,.34,3.84,stone);
    B(0,.19,1.92,13.32,.21,.22,milk);
    // Harbourfront high-rises, from the terraced crown to the triangular cross bracing.
    for(const [x,w,h,c,z] of [[-5.5,1.74,4.43,jade,-.61],[-3.55,1.8,8.52,glass,.39],[-1.84,1.15,4.85,ink,-.78],[.41,1.71,5.76,'#517e83',-.63],[2.43,1.84,6.32,glass,.06],[4.6,1.84,4.34,jade,-.34],[5.88,.87,3.17,ink,.54]]){
      putAt(x,.34,z,()=>{
        B(0,h/2,0,w,h,1.59,c);
        for(let i=0;i<h*3;i++){
          F(0,.27+i*.31,.804,w-.03,.046,sky);
          for(let j=0;j<3;j++)if((j+i*3+Math.floor(x))%5===0)F((j-1)*w*.29,.19+i*.31,.814,w*.18,.074,d>.4?milk:gold)
        }
        if(x===-3.55){
          for(const s of pair)for(let i=0;i<4;i++)B((.78-i*.205)*s,h/2+.19*i,0,.095,h+.38*i,1.72,sky);
          for(let i=1;i<=3;i++)B(0,h+i*.34,0,1.74-.398*i,.39,1.49-.13*i,c)
        }else if(x===2.43){
          for(let i=0;i<3;i++)for(const s of pair){
            beam([w*.5*s,h*i/3,.857],[-w*.5*s,h*(i+1)/3,.857],.057,milk);
            beam([w*.5*s,0,.856],[w*.5*s,h,.856],.068,milk)
          }
          T([-w/2,h,.8],[w/2,h,.8],[w/2,h+1.67,.8],sky);
          T([-w/2,h,-.8],[w/2,h,-.8],[w/2,h+1.67,-.8],sky);
          Q([w/2,h,-.8],[w/2,h,.8],[w/2,h+1.67,.8],[w/2,h+1.67,-.8],glass);
          Q([-w/2,h,-.8],[-w/2,h,.8],[w/2,h+1.67,.8],[w/2,h+1.67,-.8],glass);
          for(const s of pair)post(w*.48,h+1.55,s*.74,.043,.88,milk)
        }else B(0,h+.088,0,w*.85,.18,1.42,stone)
      })
    }
    for(let i=0;i<5;i++){
      const x=-4.98+i*2.5;
      B(x,.97,1.14,2.45,1.26,.93,ink);
      B(x,1.58,1.14,2.53,.114,1.06,milk);
      row(6,2.29,u=>F(x+u,1.06,1.63,.21,.52,sand))
    }
  });
  make('澳门大三巴牌坊',d=>{
    // The remnants are a detached stone façade with pierced portals.
    steps(7.08,.66,.63,6);B(0,.33,0,7.06,.66,.69,stone);
    for(let i=0;i<4;i++){
      const y=.66+i*1.95,w=i<2?7.09:7.09-(i-1)*1.72;
      B(0,y+1.86,0,w+.29,.18,.91,sand);
      B(0,y+2,0,w+.12,.105,.79,milk);
      for(const x of [-.48,-.38,-.176,-.108,.108,.176,.38,.48]){
        if(i>1&&Math.abs(x)===.38)continue;
        B(x*w,y+.88,0,.29,1.8,.65,stone);
        for(const s of pair){
          post(x*w,y+.12,s*.379,.093,1.47,sand,.089,6);
          B(x*w,y+1.62,s*.37,.247,.139,.236,milk)
        }
      }
      for(const s of pair){
        B(.432*w*s,y+.92,0,.09*w,1.79,.55,stone);
        B(.138*w*s,y+.92,0,.076*w,1.79,.55,stone)
      }
      row(3,w*.851,(x,j)=>{
        const opening=j===1?w*.196:w*.164;
        B(x,y+1.595,0,opening+.11,.38,.53,stone);
        if(i===0){
          for(let k=0;k<10;k++){
            const a=k*PI/10,b=(k+1)*PI/10,p=t=>[x+opening*.5*C(t),y+1.07+.412*S(t),.328];
            Q(p(a),p(b),[p(b)[0],y+1.63,.328],[p(a)[0],y+1.63,.328],k%2?stone:milk)
          }
        }else{
          B(x,y+.83,0,opening+.05,1.66,.51,stone);
          arch(x,y+.18,.29,opening*.87,1.31,ink,milk);
          post(x,y+.21,.415,.164,.627,jade,.073,8);
          post(x,y+.84,.415,.088,.147,jade,.084,8);
          F(x,y+1.295,.393,.133,.133,d>.45?gold:sand)
        }
      })
    }
    for(const s of pair){
      T([-1.94,8.5,.31*s],[0,9.94,.31*s],[1.94,8.5,.31*s],sand);
      beam([-1.94,8.51,.33*s],[0,9.94,.33*s],.095,milk);
      beam([1.94,8.51,.33*s],[0,9.94,.33*s],.095,milk);
      for(const i of [0,1,2])post((3.47-i*.84)*s,4.59+i*1.95,0,.16,.69,stone,.018,6)
    }
    rod([0,9.05,.31],[0,9.05,.43],.32,milk,16);
    rod([0,9.05,.43],[0,9.05,.47],.24,jade,16);
    B(0,10.11,0,.117,1,.13,wood);B(0,10.24,0,.639,.118,.13,wood)
  });
  make('厦门鼓浪屿',d=>{
    const terra='#b85136';
    post(0,0,0,4.77,.62,'#8fa476',4.39,14);
    for(const [x,y,z,k] of [[-2.14,.31,1.28,.71],[1.98,.42,1.57,.57],[-.48,.58,-.42,1]]){
      putAt(x,y,z,()=>size(k,k,k,()=>{
        B(0,1.64,0,4.48,3.28,2.21,sand);
        for(const a of [0,PI])putAt(0,0,0,()=>{
          for(let i=0;i<2;i++){
            row(5,4.31,v=>arch(v,.19+1.58*i,1.123,.694,1.21,ink,milk));
            row(6,5.12,v=>post(v,1.58*i,1.42,.077,1.64,milk,.069,7));
            B(0,1.58*i+.083,1.24,4.64,.144,.68,milk)
          }
        },a);
        B(0,3.21,0,4.82,.17,3.18,milk);
        putAt(0,3.3,0,()=>post(0,0,0,2.63,1.06,terra,.085,4),PI/4);
        if(k===1){
          post(0,3.67,0,1.19,1.09,stone,1.17,12);
          wheel(12,()=>putAt(0,0,0,()=>arch(0,3.995,1.157,.486,.705,ink,milk),PI/12));
          post(0,4.74,0,1.26,.22,milk,1.26,16);
          post(0,4.94,0,1.24,.69,terra,.99,16);post(0,5.63,0,.99,.39,terra,.51,16);
          post(0,6,0,.51,.159,terra,.141,16);post(0,6.07,0,.106,.53,gold,.021)
        }
      }),x*.087)
    }
    for(const s of pair){
      putAt(s*3.47,.36,-.72,()=>{
        beam([0,0,0],[s*.33,3.52,0],.131,wood);
        putAt(s*.33,3.52,0,()=>wheel(9,i=>{
          const h=i%2?.45:.77;
          Q([0,0,0],[-.21,h,.6],[d*.119,-.19,1.36],[.21,h,.6],i%2?jade:'#799651')
        }))
      })
    }
  });
  make('长沙橘子洲',d=>{
    size(1,.82,.46,()=>{
      post(0,0,0,6.43,.56,stone,6.14,18);
      post(0,.54,0,6.14,.13,'#84995e',6.07,18)
    });
    putAt(-2.13,.55,-.17,()=>{
      B(0,.091,0,4.62,.18,2.47,milk);
      for(const a of pair)row(5,4.84,x=>post(x,.17,a*.92,.071,1.61,red,.067,7));
      B(0,1.76,0,4.39,.18,2.09,red);roof(1.81,5.41,2.94,.94,jade,.56,sand);
      roof(2.33,3.54,2.12,.973,jade,.44,sand)
    });
    for(const [x,z,k] of [[.58,.78,.76],[1.94,-.96,1.13],[3.12,.81,.86],[4.49,-.58,.76],[-4.65,.89,.72]]){
      putAt(x,.51,z,()=>size(k,k,k,()=>{
        post(0,0,0,.124,1.21,wood,.08,7);
        post(0,.67,0,.47,.86,'#567643',1.01,9);post(0,1.52,0,1.01,.66,'#73905b',.52,9);
        wheel(9,i=>post(0,i%2?1.31:1.7,.958,.126,.217,i%3?'#eb8732':gold,.13,7))
      }))
    }
    for(const [x,y,r,n,c] of [[-1.44,4.29,1.39,12,coral],[2.12,5.48,2.15,16,gold],[4.53,3.69,1.07,10,coral]]){
      beam([x,.49,-1.19],[x,y,-1.19],.039,sand);
      for(let i=0;i<n;i++){
        const a=tau*i/n,h=r*(i%2?.74:1)*(.91+.09*d);
        const p=k=>[x+h*S(a)*k,y+h*C(a)*k,-1.19-.12*C(3*a)*k];
        beam(p(.05),p(.82),.031,c);beam(p(.83),p(1),.069,i%2?c:milk)
      }
    }
  });
  make('天津之眼',d=>{
    B(0,.24,0,11.67,.48,2.59,stone);
    for(const s of pair){
      B(0,.58,1.26*s,11.79,.17,.176,red);
      for(const j of pair){
        beam([2.84*s,.38,j*1.031],[0,5.72,j*.69],.199,milk);
        beam([5.4*s,.61,j*1.031],[0,5.72,j*.69],.048,sky)
      }
    }
    rod([0,5.72,-1.06],[0,5.72,1.06],.519,red,16);
    rod([0,5.72,1.047],[0,5.72,1.091],.337,milk,16);
    for(let i=0;i<32;i++){
      const p=(k,z,r=4.356)=>[r*S((k+d)*tau/32),5.72+r*C((k+d)*tau/32),z];
      for(const s of pair){
        beam(p(i,.27*s),p(i+1,.27*s),.085,milk);
        beam(p(i,.27*s),[0,5.72,.29*s],.024,sky);
        beam(p(i,.27*s),p(i+1,-.27*s),.037,stone)
      }
      const [x,y]=p(i,0,4.61);
      B(x,y,0,.516,.466,.83,glass);
      B(x,y+.23,0,.536,.091,.84,red);
      B(x,y-.23,0,.51,.092,.84,milk);
      F(x,y,.424,.34,.255,i%4===0?gold:sky)
    }
  });
  make('哈尔滨圣索菲亚教堂',d=>{
    const russet='#a34933',patina='#418170';
    function cupola(y,r){
      const profile=[[0,.77],[.21,.95],[.52,1],[.83,.89],[1.11,.62],[1.41,.26],[1.79,.051]];
      for(let i=0;i<profile.length-1;i++){
        const [a,b]=profile[i],[e,f]=profile[i+1];
        post(0,y+a*r,0,b*r,(e-a)*r,patina,f*r,16);
        for(let j=0;j<8;j++)beam(polar(j*PI/4,y+a*r,b*r),polar(j*PI/4,y+e*r,f*r),.022,celadon)
      }
      B(0,y+1.96*r,0,.069,.64*r,.069,gold);B(0,y+2.079*r,0,.31*r,.065,.06,gold)
    }
    B(0,1.96,0,5.08,3.92,4.21,russet);
    for(const y of [.29,2.41,3.92])B(0,y,0,5.18,.122,4.33,sand);
    post(0,3.81,0,2.42,.71,patina,1.56,12);
    post(0,4.31,0,1.64,1.87,russet,1.64,12);
    wheel(12,()=>putAt(0,0,0,()=>arch(0,4.62,1.606,.65,1.37,ink,sand),PI/12));
    post(0,6.16,0,1.77,.19,sand,1.77,16);
    cupola(6.31,2.03);
    for(const s of pair)for(const j of pair)putAt(2.11*s,0,1.77*j,()=>{
      post(0,0,0,.71,4.15,russet,.71,8);
      post(0,4.07,0,.81,.154,sand,.81,8);
      for(const a of [0,PI])putAt(0,0,0,()=>{
        for(const y of [.66,2.44])arch(0,y,.693,.743,1.39,ink,sand)
      },a);
      cupola(4.22,.78)
    });
    B(0,2.04,2.36,2.33,4.08,1.98,russet);
    arch(0,.11,3.39,1.74,2.22,wood,sand);
    arch(0,2.55,3.39,1.05,1.35,d>.42?gold:ink,milk);
    putAt(0,4.03,2.36,()=>post(0,0,0,1.84,1.76,patina,.174,4),PI/4);
    post(0,5.67,2.36,.112,.72,gold,.035);
    steps(2.98,.47,6.72,4)
  });
}
}
