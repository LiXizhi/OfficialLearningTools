// Only finite, flat geometry crosses into the renderer. All coordinates are
// local to the model. Neither source IDs nor executable builders travel with it.
const check=ok=>{if(!ok)throw Error('自定义造型或布局无效，请核对部件、引用和数量。');};
const fields=(item,keys)=>item&&Object.getPrototypeOf(item)===Object.prototype&&
 Object.keys(item).length===keys.length&&keys.every(k=>Object.hasOwn(item,k));
const range=(n,lo,hi)=>Number.isFinite(n)&&n>=lo&&n<=hi;
const color=v=>typeof v==='string'&&/^#[0-9a-fA-F]{6}$/.test(v);
const identity=v=>typeof v==='string'&&/^a(?:[1-9]|1\d|2[0-4])$/.test(v);
const header=['id','version','kind'];
const maxParts=64,maxAssetsPerPage=4,pageLimit=24000;
// A rod is the most expensive encoded primitive. Even if every other slot
// uses 64 rods, this slot can still draw up to 5,568 vertices. An asset with
// a higher original cost keeps its original allowance and gets no extras.
const detailLimit=pageLimit-(maxAssetsPerPage-1)*maxParts*96;
function partCost(part){
 check(Array.isArray(part)&&part.length<=11&&color(part.at(-1)));
 const [type,x,y,z,u,v,w,r,s,t]=part;
 for(const n of part.slice(1,-1))check(range(n,-10,10));
 if(type==='box'){
  check(part.length===8&&Math.min(u,v,w)>=.01);
  return 36;
 }
 const a=u-x,b=v-y,c=w-z;
 if(type==='rod'){
  check(part.length===9&&Math.hypot(a,b,c)>=.01&&range(r,.01,2));
  return 96;
 }
 check(type==='tri'&&part.length===11);
 check(Math.hypot(b*(t-z)-c*(s-y),c*(r-x)-a*(t-z),a*(s-y)-b*(r-x))>.0001);
 return 3;
}
export function validateAsset(asset){
 check(identity(asset?.id)&&Number.isSafeInteger(asset.version)&&asset.version>0);
 if(asset.kind==='factory'){
  check(fields(asset,[...header,'bays','stacks','wall','door','roof'])&&
   Number.isInteger(asset.bays)&&range(asset.bays,1,6)&&Number.isInteger(asset.stacks)&&range(asset.stacks,0,2)&&
   [asset.wall,asset.door,asset.roof].every(color));
  return 6000;
 }
 check(fields(asset,[...header,'parts'])&&['building','prop'].includes(asset.kind)&&
  Array.isArray(asset.parts)&&range(asset.parts.length,1,maxParts));
 let vertices=0;
 for(const p of asset.parts)vertices+=partCost(p);
 return vertices;
}
export function validateAssets(assets,pages){
 check(Array.isArray(assets)&&assets.length<=24);
 const records=new Map(),used=new Set();
 for(const asset of assets){
  const vertices=validateAsset(asset);
  check(!records.has(asset.id));
  records.set(asset.id,{vertices,building:asset.kind!=='prop'});
 }
 // Validated payloads are entirely ASCII, of bounded depth, and cannot recurse.
 check(JSON.stringify(assets).length<=98304);
 for(const {items,layout} of pages){
  check(Array.isArray(items)&&items.length<=20&&Array.isArray(layout)&&layout.length<=items.length);
  const present=new Set(),placed=new Set();
  let vertices=0,buildings=0;
  for(const id of items){
   if(Number.isInteger(id)&&range(id,0,1391))continue;
   const record=records.get(id);
   check(record&&!present.has(id));
   present.add(id);used.add(id);
   vertices+=record.vertices;
   if(record.building)buildings++;
  }
  check(buildings<=2&&present.size<=maxAssetsPerPage&&vertices<=pageLimit);
  for(const pos of layout){
   check(fields(pos,['id','x','z','yaw','scale'])&&items.filter(id=>id===pos.id).length===1&&!placed.has(pos.id)&&
    range(pos.x,-7.5,7.5)&&range(pos.z,-3.5,3.5)&&range(pos.yaw,-45,45)&&range(pos.scale,.4,1.3));
   placed.add(pos.id);
  }
 }
 check(records.size===used.size);
}

export function drawBudget(asset){
 const base=validateAsset(asset);
 return asset.kind==='prop'?Math.max(base,detailLimit):base;
}

// Clip a box's edges inwards. The six central faces remain on the original
// planes, so the footprint, picking coordinates and fit to the page stay put.
function cutBox({quad,tri,shade},part,cut,spare){
 const [,x,y,z,w,h,d,color]=part,c=[x,y,z],size=[w,h,d];
 const point=(signs,axis)=>size.map((n,j)=>c[j]+signs[j]*(n/2-(j===axis?0:cut)));
 const tone=[[1.03,.82],[.64,1.04],[.83,.96]];
 for(let i=0;i<3;i++){
  const j=(i+1)%3,k=(i+2)%3;
  for(const side of [-1,1]){
   const corner=(a,b)=>{
    const signs=[];signs[i]=side;signs[j]=a;signs[k]=b;
    return signs;
   };
   const face=(a,b)=>point(corner(a,b),i);
   const tint=tone[i][side>0?1:0];
   if(spare>=12&&cut&&side>0&&i>0&&Math.min(size[j],size[k])>.3){
    // A faint, sloping wash across the sheet, on the very same plane.
    const a=face(-.73,-1),b=face(-.14,1),u=face(-.34,-1),v=face(.25,1);
    quad(face(-1,-1),a,b,face(-1,1),shade(color,tint));
    quad(a,u,v,b,shade(color,tint*1.058));
    quad(u,face(1,-1),face(1,1),v,shade(color,tint*.97));
    spare-=12;
   }else quad(face(-1,-1),face(1,-1),face(1,1),face(-1,1),shade(color,tint));
   if(!cut)continue;
   for(const dir of [-1,1]){
    const a=corner(dir,-1),b=corner(dir,1);
    const bright=i===1?side>0:j===1?dir>0:dir<0;
    quad(point(a,i),point(b,i),point(b,j),point(a,j),shade(color,bright?1.16:.76));
    if(!i)for(const p of [a,b])tri(point(p,0),point(p,1),point(p,2),shade(color,p[1]>0?1.13:.77));
   }
  }
 }
 return spare;
}

// Narrow pools of shade on the receiving paper. Clip the shadows to its
// inset face, and only use a depth bias when the joint itself extends above it.
function contact({quad,shade},boxes,spare){
 for(const {part:p,cut} of boxes)for(const axis of [2,3]){
  const u=5-axis,plane=p[axis]+p[axis+3]/2,span=Math.min(p[4],p[u+3]);
  if(span<.15)continue;
  for(const {part:q} of boxes){
   if(spare<12)return;
   const gap=q[axis]-q[axis+3]/2-plane;
   if(q===p||Math.abs(gap)>span*.075||q[axis]+q[axis+3]/2<=plane+.006)continue;
   for(const f of [1,.5]){
    const pad=span*.045*f;
    const edge=(n,s)=>p[n]+s*Math.min(p[n+3]/2-cut,s*(q[n]-p[n])+q[n+3]/2+pad);
    const l=edge(1,-1),r=edge(1,1),a=edge(u,-1),b=edge(u,1);
    if(l>=r||b<=a)continue;
    const depth=plane+.005-.004*f;
    const point=(x,t)=>axis===2?[x,depth,t]:[x,t,depth];
    quad(point(l,a),point(r,a),point(r,b),point(l,b),shade(p[7],f===1?.86:.67));
    spare-=6;
   }
  }
 }
}

export function drawAsset(asset,tools){
 if(asset.kind==='factory')return factory(asset,tools);
 const boxes=[];
 for(const p of asset.parts){
  if(p[0]==='box'){
   if(asset.kind==='building')tools.block(...p.slice(1));
   else boxes.push({part:p,area:p[4]*p[5]+p[5]*p[6]+p[4]*p[6]});
  }else if(p[0]==='rod')tools.rod(p.slice(1,4),p.slice(4,7),p[7],p[8]);
  else tools.tri(p.slice(1,4),p.slice(4,7),p.slice(7,10),p[10]);
 }
 if(!boxes.length)return;
 let spare=detailLimit-validateAsset(asset);
 for(const box of boxes.sort((a,b)=>b.area-a.area)){
  const [w,h,d]=box.part.slice(4,7);
  // Twelve edge strips and eight triangular corners, largest surfaces first.
  box.cut=spare>=96?Math.min(w,h,d)*.095:0;
  if(box.cut)spare-=96;
  spare=cutBox(tools,box.part,box.cut,spare);
 }
 contact(tools,boxes,spare);
}

// A folded clerestory, a painted double gate and tapered brick chimneys.
// The façade faces +Z. The left edge stays fixed when a later wing is added.
function factory({wall,door,roof,bays,stacks},{block,front,tri,quad,rod,shade}){
 const pitch=1.55,end=bays*pitch,trim='#f5dec0',sill='#514f4b';
 const deep=shade(wall,.69),light=shade(wall,1.22);
 // Leave a cavity in front of the backing sheet for the inset joinery.
 block(end/2,1.07,-.13,end,2.14,1.88,wall);
 const gate=Math.floor((bays-1)/2),centre=(gate+.5)*pitch;
 for(const [l,r] of [[-.05,centre-.61],[centre+.61,end+.05]])
  block((l+r)/2,.125,0,r-l,.25,2.21,sill);
 for(const x of [0,end])quad([x,0,.81],[x,2.14,.81],[x,2.14,1.07],[x,0,1.07],deep);
 quad([0,2.14,.81],[end,2.14,.81],[end,2.14,1.07],[0,2.14,1.07],deep);
 block(end/2,2.08,0,end+.06,.084,2.25,trim);
 front(end/2,2.024,1.075,end,.045,deep);
 const bricks=[.83,1.12,.94,1.18,.89,1.05,.79].map(f=>shade(wall,f));
 for(let i=0;i<bays;i++){
  const a=i*pitch,b=a+pitch,x=(a+b)/2;
  for(const z of [-1.07,1.07])tri([a,2.14,z],[b,3,z],[b,2.14,z],wall);
  quad([a-.06,2.14,-1.14],[b+.03,3.05,-1.14],[b+.03,3.05,1.14],[a-.06,2.14,1.14],roof);
  quad([b,2.14,-1.07],[b,3,-1.07],[b,3,1.07],[b,2.14,1.07],'#a3bfbc');
  for(let j=0;j<4;j++){
   const z=.24+j*.263;
   quad([a-.06,2.15,z],[b+.03,3.06,z],[b+.03,3.06,z+.03],[a-.06,2.15,z+.03],shade(roof,1.35));
   front(b-.3,2.25+j*.092,1.081,.36,.044,deep);
  }
  rod([a-.06,2.14,1.14],[b+.03,3.05,1.14],.045,trim,5);
  block(b,2.58,1.07,.075,.95,.13,deep);
  block(b,1.04,1.081,.116,2.05,.12,light);
  front(b-.043,1.04,1.143,.018,2.05,shade(wall,1.45));
  const entry=i===gate,r=entry?.61:.546,top=entry?1.742:1.903,bottom=entry?0:.674;
  const l=x-r,h=x+r;
  // Recesses have actual returns on the four edges. Keep the mortar off
  // the recessed glass so parallax reveals a deep sill from either side.
  for(const side of [-1,1]){
   const edge=x+side*r;
   front(x+side*(pitch/2+r)/2,1.07,1.07,pitch/2-r,2.14,wall);
   quad([edge,bottom,.82],[edge,top,.82],[edge,top,1.07],[edge,bottom,1.07],side<0?deep:light);
   for(let j=0;j<14;j++){
    const width=(j%2?.89:.56)*(pitch/2-r-.042);
    front(edge+side*(.012+width/2),.34+j*.123,1.078,width,.099,bricks[(j*3+side+i+7)%7]);
   }
  }
  front(x,(top+2.14)/2,1.07,2*r,2.14-top,wall);
  quad([l,top,.82],[h,top,.82],[h,top,1.07],[l,top,1.07],deep);
  front(x,(top+bottom)/2,.842,2*r,top-bottom,'#393633');
  quad([l,bottom,.82],[h,bottom,.82],[h,bottom,1.071],[l,bottom,1.071],sill);
  if(entry){
   for(const side of [-1,1]){
    const u=x+side*.292;
    block(u,.85,.904,.565,1.7,.094,door);
    front(u,1.324,.957,.46,.405,shade(door,.53));
    front(u,1.32,.964,.403,.319,'#9fc0c3');
    tri([u-.201,1.478,.97],[u-.201,1.24,.97],[u+.105,1.478,.97],'#cbe2dd');
    for(let j=0;j<2;j++){
     const y=.343+.451*j;
     front(u,y,.957,.437,.372,shade(door,.63));
     front(u,y-.019,.962,.386,.31,shade(door,.89));
     front(u,y-.177,.969,.435,.026,shade(door,1.36));
    }
    block(x+side*.075,.838,.991,.043,.214,.079,trim);
    for(const y of [.31,1.23])front(x+side*.55,y,.99,.127,.047,sill);
   }
   block(x,1.8,1.264,1.44,.118,.48,trim);
   block(x,1.875,1.264,1.47,.056,.5,roof);
   front(x,1.864,1.519,1.45,.02,shade(roof,1.48));
  }else{
   front(x,bottom/2,1.07,2*r,bottom,wall);
   for(let j=0;j<10;j++)front(l+.12+j%5*.214+(j>=5?.031:0),j<5?.341:.484,1.078,.193,.119,bricks[(j+i)%7]);
   const wood='#344748';
   front(x,1.29,.88,1.068,1.2,wood);
   for(const side of [-1,1])for(let j=0;j<3;j++){
    const u=x+side*.25,v=.92+j*.365;
    front(u,v,.892,.455,.306,['#648a94','#87b4b9','#c4d8d2'][j]);
    tri([u-.226,v+.152,.899],[u-.226,v-.092,.899],[u+.112,v+.152,.899],
     ['#79a1ab','#98c8c9','#dcebe0'][j]);
   }
   for(const y of [1.105,1.468]){
    front(x,y,.934,1.075,.054,wood);
    quad([l,y+.027,.885],[h,y+.027,.885],[h,y+.027,.934],[l,y+.027,.934],'#87a4a1');
   }
   block(x,1.29,.93,.053,1.19,.085,wood);
   block(x,.652,1.04,1.23,.095,.39,trim);
   front(x,.569,1.078,1.21,.063,deep);
   front(x,1.946,1.088,1.189,.043,light);
  }
 }
 for(let i=0;i<stacks;i++){
  const x=.13-.72*i,z=-.49-.22*i,h=i?4.11:4.62;
  rod([x,0,z],[x,h-.07,z],.353,deep,10,.176);
  for(const v of [.25,.48])rod([x,h-v-.1,z],[x,h-v,z],.208+v*.04,trim,10);
  for(let j=0;j<3;j++){
   const y=h-.88-j*.42,r=.36-.177*y/h;
   rod([x,y-.035,z],[x,y,z],r,shade(wall,.89),8);
  }
  // A turned lip around the dark flue, within the original chimney cap.
  for(let j=0;j<10;j++){
   const p=(k,r,y)=>[x+Math.sin(k*Math.PI/5)*r,h-y,z+Math.cos(k*Math.PI/5)*r];
   quad(p(j,.208,.108),p(j+1,.208,.108),p(j+1,.208,0),p(j,.208,0),sill);
   quad(p(j,.208,0),p(j+1,.208,0),p(j+1,.143,0),p(j,.143,0),shade(sill,1.38));
   quad(p(j,.143,0),p(j+1,.143,0),p(j+1,.143,.056),p(j,.143,.056),'#392e2b');
   tri(p(j,.143,.056),p(j+1,.143,.056),[x,h-.056,z],'#241f1b');
  }
 }
}
