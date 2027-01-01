import {stance,pagePoint} from './stance.js';
// Adapted from Keepwork apps @15570b1d, official/apps/YanwuBiography.
// Source: index.html freeData (4c1882434a2c + 30ce7af2ae2e). Only the
// procedural library, rendering and page geometry are used in this reader.

export function createAvatar({C,PI,S,block,clamp,ease,front,minus,mix,mul,plus,quad,rod,scope,shade,size,tri,unit,localPoint}){
// The figure stands on the fold at (0,0,0). All colour and relief are cut
// into the geometry, so the same clothes work in the book and in the editor.
const outfits=['随年代','蓝布长衫','盘扣棉袄','青花旗袍','月白衫裙','灰呢中山装','蓝布工装','红领巾校服','海魂衫','的确良衬衫','碎花连衣裙','毛线背心','运动校服','牛仔夹克','西装领带','卡其风衣','针织开衫','连帽卫衣','立领唐装','羽绒服','背带裤',
 '民国学生装','邮递员制服','铁路制服','医生白大褂','护士服','厨师服','工程师工装','蓝布围裙','橙色环卫服','毕业学士服','新春绣袄','中式喜服'];
const fashion=[["雾蓝通勤卫衣",17,["#7198ab","#243748","#fff5d1"],0],["甜橙连帽衫",17,["#e58340","#363335","#fff3be"],1],["草莓牛奶卫衣",17,["#eab4b9","#475476","#a43744"],2],["山野抽绳衫",17,["#497873","#2b3e36","#dfc16e"],3],["夜跑反光服",12,["#293b55","#2a343e","#dbf266"],4],["晨练运动装",12,["#73bab1","#365553","#fffdf5"],5],["篮球热身服",12,["#a73b34","#393346","#f9c645"],6],["海岸骑行服",12,["#3764a3","#27375e","#82e6ce"],7],["奶杏开衫",16,["#f4d6a3","#3c5a71","#4c5f3f"],8],["鼠尾草针织衫",16,["#87a78b","#635243","#ffeeaf"],9],["葡萄紫外搭",16,["#77517b","#464054","#f4ccaa"],10],["海盐针织衫",16,["#b4d9e6","#30536a","#555ca4"],11],["向日葵裙",10,["#ebb13d","#796437","#fff8d7"],12],["雨蓝连衣裙",10,["#517d9e","#3b5274","#eef2cd"],13],["樱桃碎花裙",10,["#b44350","#4e4448","#ffe8c0"],14],["薄荷花园裙",10,["#66ae9f","#355e50","#fffcd8"],15],["浅蓝牛仔服",13,["#9bc0d5","#566274","#fff5d7"],16],["深靛夹克",13,["#334568","#323449","#daad6c"],17],["灰绿工装夹克",13,["#758876","#40493d","#ebf1c2"],18],["砂岩短外套",13,["#c3a078","#48576d","#813d3b"],19],["伦敦雾风衣",15,["#929da6","#535954","#e2dacc"],20],["栗色大衣",15,["#934c41","#3e3340","#d2a352"],21],["松绿长外套",15,["#345956","#302e34","#e3cb93"],22],["燕麦色大衣",15,["#e1d3b5","#514350","#7a503b"],23],["商务蓝西服",14,["#2c465e","#1d364b","#a65648"],24],["炭灰正装",14,["#4c535f","#454653","#82b3b8"],25],["浅色通勤西服",14,["#b7ad96","#505453","#aa513b"],26],["婚礼礼服",14,["#252536","#2a2532","#f0b86a"],27],["咖啡师围裙",28,["#734833","#454042","#eed2a2"],28],["花艺师围裙",28,["#456657","#36433b","#ffcb96"],29],["甜点师围裙",28,["#d49b98","#4c5153","#fff5ce"],30],["陶艺围裙",28,["#46627b","#313e51","#edce9b"],31],["海岛假日衫",8,["#faf4e8","#54849b","#4ba19a"],32],["西瓜撞色衫",8,["#e98078","#435d5a","#345c45"],33],["姜黄色短袖",8,["#f2bd56","#635346","#ffefcc"],34],["靛蓝条纹衫",8,["#394d6a","#555167","#e6e5d6"],35],["极光滑雪服",19,["#6464ac","#414166","#78eee1"],36],["雪松羽绒服",19,["#2d6253","#36403d","#fbe2ba"],37],["雪莓棉服",19,["#c3585d","#4b4245","#f5e3cb"],38],["城市短羽绒",19,["#bdcadb","#34475b","#bb4d33"],39],["春游背带裤",20,["#7fb999","#455d4d","#ebf3be"],40],["蓝莓背带裤",20,["#5f79af","#475980","#f8d98a"],41],["芥黄连体裤",20,["#d69b3a","#885d32","#ffedc5"],42],["营地背带裤",20,["#a8825b","#4a4f45","#f4ce87"],43],["配送骑行服",27,["#edb338","#444553","#334d6d"],44],["摄影工装",27,["#5b645a","#434742","#ebd9a3"],45],["科技展工作服",27,["#38699a","#283c62","#bce9ee"],46],["志愿者马甲",27,["#ca594d","#374257","#ffefcd"],47]];
fashion.push(...[["陆军军装",6,["#4f6540","#35462d","#eac974"],48],["海军常服",6,["#fff9e8","#193856","#23436a"],49],["空军常服",6,["#5b82a0","#2b476c","#e8c98b"],50],["迷彩训练服",6,["#6a784c","#4a5a3c","#baa879"],51],["复古军装",6,["#687441","#4e5c37","#b74129"],52],["老式工人服",6,["#3c5976","#293f57","#dec48e"],53],["车间工装",6,["#3d7585","#2e4353","#ffb461"],54],["焊工防护服",6,["#414d59","#2d3944","#d09253"],55],["建筑工装",6,["#f5893d","#435562","#fecc49"],56],["电力检修服",6,["#2f6087","#21394c","#e4e9ec"],57],["消防救援服",6,["#b83b26","#293341","#e1ec64"],58],["快递员工装",6,["#178478","#273846","#f4be4c"],59],["学士服",30,["#202534","#2f3546","#e68d9f"],60],["硕士服",30,["#255193","#152950","#7db5cf"],61],["博士服",30,["#971f2a","#161823","#222535"],62],["白衬衫黑长裤",9,["#fffcf3","#1d2b35","#b5b4a8"],63],["红色连衣裙",10,["#c92533","#552529","#f6d3b4"],64],["白色连衣裙",10,["#fffdf4","#536066","#c8ab98"],65],["蓝色连衣裙",10,["#285bab","#273e61","#cbe9ef"],66],["黄色连衣裙",10,["#f9bd2d","#584616","#fff1c9"],67],["绿色上衣",9,["#2b9667","#293851","#beecd5"],68],["红色上衣",9,["#d83336","#343e55","#f8cba2"],69],["蓝色上衣",9,["#2e64be","#423949","#aed4ff"],70],["白色上衣",9,["#fffdf2","#57728d","#9fbaae"],71],["黑色上衣",9,["#232630","#534739","#c2a17e"],72],["黄色上衣",9,["#f3b631","#415677","#fdeabd"],73],["黑色连衣裙",10,["#252330","#212431","#c7bdaf"],74],["绿色连衣裙",10,["#41936a","#2a453a","#dfe9b4"],75]]);
fashion.push(...[["民航机长制服",14,["#26354b","#1d2839","#f3c366"],76],["空乘丝巾制服",14,["#a93749","#652537","#f9d7a2"],77],["车站值班制服",9,["#8ec4cd","#1b324a","#213952"],78],["小区安保制服",6,["#35485a","#293845","#abbec9"],79],["汽修技师服",6,["#355f82","#30415b","#e4923d"],80],["物流反光背心",17,["#f09b31","#244456","#e5edcb"],81],["园艺工作围裙",16,["#a8c783","#424f33","#3a6b52"],82],["烘焙师夹克",9,["#fff3db","#413638","#92392c"],83],["医用洗手衣",9,["#268b86","#206662","#d0eeeb"],84],["实验室白袍",15,["#fbfcfa","#455c72","#73a8c5"],85],["美发师围裙",9,["#d8b39a","#282b36","#37394b"],86],["餐厅侍者马甲",11,["#343543","#181922","#902744"],87],["救生员短袖",8,["#e34e3b","#9e2923","#ffda40"],88],["骑行反光衣",12,["#228091","#27394c","#b7e540"],89],["网球训练衫",9,["#fffcea","#b5d7d0","#218578"],90],["球场条纹队服",12,["#2f58a2","#132f62","#eef7ed"],91],["徒步冲锋衣",17,["#bf582e","#373e3d","#f6cb71"],92],["观鸟摄影马甲",11,["#998154","#4b5640","#d8c492"],93],["绣花新中式裙",4,["#92bfb4","#406257","#f8dabb"],94],["灯会汉服",4,["#c63436","#f2cd87","#ffbf47"],95]]);
outfits.push(...fashion.map(r=>r[0]));
const hairChoices=['随年龄','清爽短发','齐耳短发','双麻花辫','高马尾','低发髻'];

function avatar(style={},d=0){
 const pose=style.pose,side=style.facing||1;
 const reading=pose==='read',study=pose==='inspect',plant=pose==='tend';
 const held=reading||study||plant,travel=pose==='carry'||pose==='walk';
 const year=+style.year||1985, woman=style.gender==='女', kid=style.age==='孩童', mid=style.age==='中年', elder=style.age==='长者';
 const prime=style.age==='壮年',young=!kid&&!mid&&!elder&&!prime, lift=ease(0,.92,d), turn=ease(.05,.95,d);
 // Pick a wardrobe only when the reader hasn't chosen a particular garment.
 function byYear(){
  if(kid)return year<1950?2:year<1988?7:year<1996?20:year<2010?12:17;
  if(year<1930)return woman?4:1;
  if(year<1950)return woman?(young?4:3):1;
  if(year<1965)return woman?2:5;
  if(year<1979)return young&&year>=1970?8:elder?5:6;
  if(year<1989)return elder?5:woman?(young?10:16):young?9:11;
  if(year<2000)return elder?11:young?13:woman?15:14;
  if(year<2010)return elder?18:young?12:woman?16:14;
  if(year<2020)return elder?16:young?17:15;
  return elder?19:young?17:woman?16:13;
 }
 const choice=outfits.indexOf(style.dress), custom=fashion[choice-33],suit=custom?custom[1]:choice>0?choice:byYear();
 const [cloth,bottom,accent]=custom?custom[2]:[
  null,
  ['#355877','#304455','#c4c9bb'], ['#ac4339','#454057','#f1c884'],
  ['#275b72','#d39a77','#fee6b8'], ['#c0ddda','#375c6b','#29616b'],
  ['#707773','#58625f','#4b4a40'], ['#457184','#365668','#dec697'],
  ['#fff4d8','#355675','#c83626'], ['#f5f0db','#414a61','#305374'],
  ['#dce6d9','#735641','#bc9955'], ['#cf6b4a','#e3a774','#ffe7b1'],
  prime?['#3b3434','#3f434e','#685958']:['#9f543f','#504b42','#edc077'], ['#2a6595','#315583','#fff0d3'],
  ['#4b7999','#344455','#edc786'], ['#324557','#2d3946','#ad392c'],
  ['#c79c61','#544840','#6a4229'], ['#6d9683','#4f4841','#fae5b3'],
  ['#df9a44','#435c70','#fef2d8'], ['#8f2e32','#4a3834','#f1c074'],
  ['#b95239','#39434c','#f3dbac'], ['#50869a','#456e85','#f3bf68'],
  [woman?'#9bced5':'#31465a','#252e42',woman?'#285473':'#e5bf70'], ['#357454','#2e523f','#f4c679'],
  ['#283955','#232f46','#f4bd56'], ['#faf6e9','#415863','#297578'],
  ['#86c9da','#6994a7','#fff9e8'], ['#f7ecdb','#3d3941','#b72722'],
  ['#3f6878','#375364','#f8b540'], ['#32557d','#493e36','#f7dab3'],
  ['#e76524','#da5819','#e5f389'], ['#252636','#282635','#cf7792'],
  ['#ca2925','#4f3741','#ffe3a7'], [woman?'#c92625':'#721a22','#522d34','#f5bc52']
 ][suit];
 const silk=[1,2,3,4,18,31].includes(suit)||(suit===21&&woman), skirt=[1,3,4,10,30,32].includes(suit)||(suit===21&&woman), wide=suit===4||suit===10||(suit===21&&woman);
 const sport=[8,12,17,19,20].includes(suit), jacket=suit===13||suit===14||suit===15;
 const vest=suit===11||suit===16, short=[3,7,8,9,10,20,25,28].includes(suit);
 const haircut=Math.max(0,hairChoices.indexOf(style.hair));
 const crop=haircut?haircut===1:!woman, bob=haircut?haircut===2:woman&&(mid||young&&year>=1980);
 const plaits=haircut?haircut===3:woman&&(kid||young&&year<1980);
 const service=choice>=81&&choice<=95,formal=choice>=81&&choice<=83,grade=choice>=93&&choice<=95,newCap=[109,111,112,113,114,115,116,122,123,125,126].includes(choice),headwear=newCap||service||[22,23,25,26,27,29,30].includes(suit), carried=suit>=21&&suit<=31;
 const grown=pose&&!kid&&!young;
 const ink='#2d2524', ivory='#fff1d5', brass='#e2b873', flesh=kid?'#ffd0a2':grown?'#eab384':'#f7bf91', shadow=grown?'#cc805e':'#e79d72';
 const hair=elder?'#a7a59d':mid?'#413937':woman?'#392c2b':grown?'#28272a':'#302a29', streak=elder?'#e1dbc9':mid?(pose?'#998e80':'#847568'):'#644b3b';
 const tau=2*PI,sides=[-1,1],tone=(c,r)=>shade(c,r);
 // Concentric folds of cardstock, with the colour of each band given by its upper edge.
 function shell(rows,col,n=12){
  let lower;
  for(const [y,rx,rz,z=0,x=0,paint=col] of rows){
   const upper=[];
   for(let i=0;i<n;i++)upper.push([x+rx*S(tau*i/n),y,z+rz*C(tau*i/n)]);
   if(lower)for(let i=0;i<n;i++){
    const j=(i+1)%n;
    if(rx===0)tri(lower[i],lower[j],upper[i],paint);
    else if(lower[i][0]===lower[j][0]&&lower[i][2]===lower[j][2])tri(lower[i],upper[j],upper[i],paint);
    else quad(lower[i],lower[j],upper[j],upper[i],paint);
   }
   lower=upper;
  }
 }
 function bead([x,y,z],w,h,r,c,n=8){
  shell([[y-h,0,0,z,x],[y-.53*h,w*.82,r*.82,z,x],[y+.17*h,w,r,z,x],[y+.72*h,w*.7,r*.7,z,x],[y+h,0,0,z,x]],c,n);
 }
 // Flat printed features tilted with the cut paper. Separate layers catch light at their edges.
 function spot(x,y,z,w,h,c,n=10){
  let last=[x+w,y,z];
  for(let i=1;i<=n;i++){
   let a=tau*i/n,p=[x+w*C(a),y+h*S(a),z];
   tri([x,y,z],last,p,c);last=p;
  }
 }
 function ribbon(points,width,c){
  let l,r;
  for(let i=0;i<points.length;i++){
   const p=points[i],a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)];
   const dx=b[0]-a[0],dy=b[1]-a[1],k=(p[3]??width)/Math.max(.0001,Math.hypot(dx,dy));
   const u=[p[0]-dy*k,p[1]+dx*k,p[2]],v=[p[0]+dy*k,p[1]-dx*k,p[2]];
   if(i)quad(l,r,v,u,c);
   l=u;r=v;
  }
 }
 function cord(pts,r,c){for(let i=1;i<pts.length;i++)rod(pts[i-1],pts[i],r,c,5)}
 function blossom(x,y,z,w,c,centre){
  for(let i=0;i<5;i++){
   const a=i*tau/5+.2,b=S(a)*w,f=C(a)*w;
   quad([x,y,z],[x+.61*b+.34*f,y+.61*f-.34*b,z],[x+b,y+f,z],[x+.61*b-.34*f,y+.61*f+.34*b,z],c);
  }
  spot(x,y,z+.002,w*.19,w*.19,centre,6);
 }
 function hairdo(){
  // The hairline climbs over the temples, then drops behind the ears to the nape.
  const n=20, sweep=pose&&crop&&!headwear, crown=elder&&crop?.417:kid?.487:sweep?(young?.49:mid?.428:.448):.466;
  let prev;
  for(let row=0;row<6;row++){
   const ring=[];
   for(let i=0;i<n;i++){
    const a=i*tau/n,s=S(a),c=C(a);
    const fore=sweep&&grown?(mid||elder?.263:.228)+.049*Math.abs(s)+.018*s:
     .174+.05*s+(elder&&crop?.111:mid&&crop?.059:prime&&crop?.022:0);
    const line=mix(bob?(haircut?-.308:-.505):crop?-.144:-.221,fore,ease(-.32,.63,c))-.09*ease(.65,.95,Math.abs(s))*(c>0?1:0);
    const y=sweep&&grown?[line,mix(line,.337,.31),mix(line,.337,.65),.337,crown-.033,crown][row]:
     [line,line+.044,mix(.249,line,.38),.309,crown-.051,crown][row];
    const w=[.359,.382,.394,.329,.202,.0][row]+(bob&&c<0&&row<2?.026:crop&&c<0&&row===0?-.043:0)+(sweep&&row===4?.028:0);
    const depth=[.327,.354,.366,.326,.222,0][row]-(row===0&&crop&&c<0?.048:0)+(sweep&&row===4?.036:0);
    const shift=(sweep&&young?-.092:crop?-.04:.016)*ease(.17,.46,y);
    ring.push([w*s+shift,y,depth*c-.039+.048*ease(.02,.4,c)]);
   }
   if(!prev)for(let i=0;i<n;i++)tri(ring[i],ring[(i+1)%n],[0,.08,-.06],tone(hair,.83));
   if(prev)for(let i=0;i<n;i++){
    const j=(i+1)%n, hue=i%4===0?tone(hair,1.085):hair;
    if(row===5)tri(prev[i],prev[j],ring[j],hue);
    else quad(prev[i],prev[j],ring[j],ring[i],hue);
   }
   prev=ring;
  }
  // A side part built from overlapping curved locks, each with a folded ridge.
  function lock(pts,c){
   let l,r,k;
   for(let i=0;i<pts.length;i++){
    const [x,y,z,w]=pts[i],a=pts[Math.max(i-1,0)],b=pts[Math.min(pts.length-1,i+1)];
    const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||1;
    const dz=(elder&&crop?.043:0)+(headwear&&suit!==25?.066*ease(.125,.212,y):0);
    const u=[x-dy/len*w,y+dx/len*w,z-dz],v=[x+dy/len*w,y-dx/len*w,z-dz],m=[x,y,z+w*.43-dz];
    if(i){quad(l,k,m,u,c);quad(k,r,v,m,tone(c,.86))}
    l=u;r=v;k=m;
   }
  }
 const recess=!crop||kid?0:elder?.095:mid?.049:prime&&pose?.041:prime?.018:0;
  if(sweep&&(young||grown)){
   // Follow the same side part throughout the book. A high fringe clears
   // the brows in adulthood, leaving the temples and jaw in silhouette.
   if(young){
    lock([[.157,.339,.256,.063],[.043,.309,.344,.117],[-.147,.213,.37,.092],[-.244,.117,.318,.047],[-.28,.058,.251,.002]],tone(hair,1.18));
    lock([[.132,.351,.273,.054],[-.062,.388,.322,.068],[-.256,.314,.31,.084],[-.357,.145,.194,.006]],tone(hair,1.32));
    lock([[.145,.327,.313,.024],[.271,.267,.292,.078],[.358,.102,.127,.004]],tone(hair,1.21));
    ribbon([[.112,.361,.353,.002],[-.039,.387,.367],[-.178,.354,.364],[-.267,.286,.359,.001]],.012,streak);
   }else{
    lock([[.132,.365,.251,.03],[-.015,.334,.348,.066],[-.143,.326,.342,.067],[-.291,.25,.24,.026],[-.337,.116,.17,.002]],tone(hair,1.25));
    lock([[.148,.351,.262,.027],[.286,.289,.236,.058],[.354,.102,.124,.004]],tone(hair,1.13));
    ribbon([[.099,.351,.341,.002],[-.027,.359,.38],[-.149,.348,.371],[-.258,.292,.291,.001]],.011,mid||elder?streak:'#544c46');
    for(const s of sides){
     lock([[s*.303,.214,.183,.033],[s*.358,.114,.166,.048],[s*.346,-.064,.116,.024]],mid||elder?streak:tone(hair,1.12));
     if(mid||elder)lock([[s*.273,.287,.236,.009],[s*.335,.177,.2,.021],[s*.354,.012,.134,.005]],'#d3c8b1');
    }
   }
  }else if(haircut?bob||plaits&&kid:woman&&kid){
   for(let j=-3;j<=3;j++){
    const x=j*.082,z=.36-x*x*.96,f=.153+.017*(1+j%2);
    lock([[x*.66,.366-.06*Math.abs(j/3),z-.084,.035],[x-.014,.257,z-.008,.053],[x-.012,f,z,.047],[x-.005,f-.019,z-.009,.023]],tone(hair,j%2?1.11:1));
   }
  }else if(haircut?haircut===4||haircut===5:woman&&year>=1980&&!elder){
   for(let s of sides){
    lock([[.012,.353,.258,.037],[s*.08,.277,.343,.054],[s*.206,.214,.308,.079],[s*.297,.107,.214,.043],[s*.326,.022,.136,.013]],tone(hair,1.11));
    lock([[.008,.347,.277,.017],[s*.116,.337,.303,.053],[s*.226,.306,.263,.052],[s*.34,.176,.124,.008]],tone(hair,1.14));
    if(!headwear)ribbon([[s*.065,.363,.31,.001],[s*.137,.339,.326],[s*.25,.279,.263,.002]],.01,streak);
   }
  }else{
  lock([[.15,.319,.253,.043],[.038,.28+recess*.71,.332,.093],[-.136,.216+recess,.323,.078],[-.278,.174+recess,.23,.057],[-.337,.082+recess,.163,.005]],tone(hair,1.12));
  lock([[.126,.342,.244,.024],[.231,.259+recess*.45,.29,.058],[.316,.163+recess*.53,.215,.046],[.345,.049,.118,.004]],hair);
  lock([[.1,.351,.263,.018],[-.056,.347,.298,.056],[-.21,.31,.268,.051],[-.326,.216,.173,.008]],tone(hair,1.17));
  if(!headwear&&(!elder||!crop))ribbon([[.062,.347,.32,.003],[-.09,.329,.33],[-.209,.294,.29,.004]],.011,streak);
  }
  for(let s of sides){
   const t=mid||elder?streak:tone(hair,1.21);
   lock([[s*.304,.241,.148,.03],[s*.34,.118,.15,.039],[s*.342,-.027,.086,.012]],t);
   if(woman&&!kid)bead([s*.36,-.121,.029],.021,.026,.019,ivory,6);
   if(bob){
    const y=haircut?-.281:-.431;
    lock([[s*.315,.247,.154,.026],[s*.36,-.041,.12,.051],[s*.356,y*.65,.027,.048],[s*.295,y,-.108,.003]],hair);
    if(haircut)bead([s*.352,-.104,.003],.077,.195,.118,hair,7);
   }
   if(plaits){
    // Two small plaits, a red silk knot and a folded swallowtail ribbon.
    for(let j=0;j<5;j++)bead([s*(.318+.033*j),-.139-.09*j,-.112+.032*j],.093-.008*j,.108-.008*j,.086-.008*j,j%2?hair:tone(hair,1.15),7);
    scope([s*.439,-.427,.047],s*.22,0,-s*.24,()=>{
     for(let m of sides){
      tri([0,0,.053],[m*.11,.064,.05],[m*.087,-.045,.048],'#bd3127');
      quad([0,0,.046],[m*.04,.01,.045],[m*.071,-.108,.037],[m*.036,-.086,.038],'#ed6640');
     }
     bead([0,0,.069],.037,.038,.021,'#ef8852',6);
    })
   }
  }
  if(haircut===4){
   // High tied ponytail curves to one side so its paper silhouette reads from the front.
   const y=headwear?.149:.352;
   shell([[y-.724,0,0,-.361,-.408],[y-.597,.074,.063,-.398,-.433],
    [y-.362,.137,.125,-.457,-.389],[y-.121,.166,.156,-.456,-.335],
    [y+.041,.183,.147,-.395,-.23],[y+.115,.115,.097,-.344,-.176],
    [y+.138,0,0,-.325,-.157]],hair,10);
   rod([-.07,y-.054,-.24],[-.154,y+.029,-.362],.127,'#bf3230',8,.106);
   for(let s of sides)tri([-.11,y,-.28],[-.16+.128*s,y+.053,-.239],[-.16+.126*s,y+.162,-.258],'#ed5f45');
  }
  if(haircut?haircut===5:woman&&elder){
   bead([0,.074,-.367],.216,.186,.173,hair,12);
   rod([-.243,.139,-.39],[.256,.105,-.355],.018,brass,6);
   bead([.25,.105,-.355],.054,.053,.049,'#53766c');
  }
  if(haircut===5){
   rod([-.436,.03,-.068],[-.229,-.063,-.263],.014,brass,5);
   scope([-.39,.012,-.021],-.43,0,.1,()=>blossom(0,0,0,.085,'#d74f3f',ivory));
  }
  if(kid&&crop&&!headwear)lock([[-.061,.394,.174,.039],[-.105,.494,.136,.036],[-.175,.507,.07,.008]],hair);
 }
 function hat(){
  if(newCap){
    const c=choice===115||choice===126?'#ba8953':choice===111?bottom:cloth;
    if(choice===116){
     shell([[.205,.428,.417],[.542,.414,.393],[.623,.443,.418],[.649,0,0]],ivory,12);
     for(let j=0;j<5;j++)bead([(j-2)*.154,.542,0],.159,.159,.39,ivory,10);
     shell([[.25,.436,.423],[.289,.437,.423]],accent,14)
    }else{
     const flat=choice===109||choice===111||choice===112;
     shell([[.217,.428,.407],[.294,.432,.425],[.428,flat?.487:.361,flat?.44:.334],[.492,.246,.248],[.494,0,0]],c,14);
     if(flat||choice===115||choice===126)shell([[.21,.432,.421],[.258,.442,.421]],flat?accent:bottom,14);
     if(choice===115||choice===126)rod([0,.207,0],[0,.232,0],.624,c,16,.57);
     else bead([0,.235,.389],.342,.024,.198,flat?ink:c,10);
     if(flat)spot(0,.341,.448,.061,.038,brass)
    }
    return
  }
  if(service){
   if(grade){
    shell([[.169,.425,.414],[.277,.436,.417],[.423,.364,.356],[.511,.251,.233],[.515,0,0]],'#212332',12);
    scope([0,.524,0],PI/4,0,0,()=>block(0,0,0,.84,.045,.84,'#181b2b'));
    const hue=choice===93?'#353541':choice===94?'#1f4488':'#b8352e',x=-.567-.022*turn;
    const pin=[0,.562,0],edge=[-.523,.557,.014];
    cord([pin,edge,[x,.249,.041]],.011,brass);
    bead(pin,.041,.024,.041,hue);
    rod([x,.25,.042],[x-.01,-.023,.047],.022,hue,8,.062);
    bead([x,.224,.041],.041,.036,.046,brass);
    return
   }
   if(formal){
    const band=choice===83?'#314966':choice===82?'#18304a':'#283f2b';
    shell([[.18,.411,.401],[.247,.428,.42,0,0,band],[.263,.435,.428,0,0,brass],[.409,.482,.464,.024],[.452,.467,.451,.026],[.511,.362,.344],[.535,0,0]],cloth,16);
    bead([0,.19,.362],.338,.039,.201,'#21262a',12);
    for(const s of sides)bead([s*.326,.24,.282],.027,.027,.03,brass,6);
   }else if(choice===84||choice===85||choice===86||choice===87||choice===92){
    const bill=choice===84?'#4b553c':tone(cloth,.83);
    shell([[.175,.416,.401],[.237,.428,.42,0,0,bill],[.353,.386,.376],[.448,.307,.302],[.493,.174,.182],[.505,0,0]],cloth,14);
    bead([0,.185,.33],.333,.036,.229,bill,10);
    if(choice===84)for(let i=-2;i<=2;i++){
     let a=i*.65;
     scope([.391*S(a),.32,.4*C(a)],a,0,.33*i,()=>block(0,0,0,.153,.081,.01,i%2?'#3c4d39':accent))
    }
    if(choice===86)ribbon([[-.166,.257,.379],[0,.261,.428],[.166,.257,.379]],.012,accent);
    if(choice===92)ribbon([[-.103,.31,.402],[0,.31,.417],[.103,.31,.402]],.03,accent);
   }else if(choice===88){
    shell([[.183,.416,.398],[.311,.404,.399],[.454,.308,.317],[.516,.172,.211],[.525,0,0]],'#263343');
    for(const s of sides)bead([.411*s,.172,.031],.057,.072,.081,accent);
    scope([0,.172,.033],0,-1.04,0,()=>{
     for(const s of sides)block(.342*s,-.06,.16,.046,.131,.365,'#263344');
     block(0,-.106,.363,.708,.491,.119,'#3b4651');
     block(0,-.097,.445,.602,.306,.067,'#171f2b');
     block(0,-.097,.483,.524,.205,.013,'#395c6b');
     for(let s of sides)tri([s*.234,-.032,.494],[s*.055,-.032,.494],[s*.14,-.131,.494],'#9bc8cd')
    });
   }else{
    const hard=choice===89?'#ffbf2e':choice===90?'#f5f4e6':'#e34020';
    shell([[.16,.469,.486],[.195,.474,.493],[.215,.441,.436],[.32,.429,.417],[.471,.339,.333],[.567,.191,.184],[.598,0,0]],hard,16);
    bead([0,.184,.296],.391,.034,.284,hard,12);
    for(const s of sides)cord([[s*.083,.253,.427],[s*.081,.433,.375],[s*.079,.569,.191],[s*.079,.607,0],[s*.078,.569,-.19],[s*.076,.449,-.372]],.024,tone(hard,.92));
    if(choice===91){
     shell([[.205,.451,.457],[.271,.449,.452]],accent,16);
     block(0,.324,.443,.172,.126,.054,'#293546');
     spot(0,.324,.478,.059,.051,ivory)
    }
   }
   return
  }
  if(suit===22||suit===23||suit===29){
   const band=suit===23?'#92232c':suit===22?'#22493d':cloth;
   shell([[.202,.419,.404],[.254,.424,.409,0,0,band],[.269,.429,.413,0,0,accent],
    [.381,.449,.423,.022],[.437,.422,.393,.024],[.51,.22,.228],[.518,0,0]],cloth,14);
   bead([0,.216,.338],.312,.028,.193,suit===29?'#c84716':ink,10);
   if(suit===29){
    ribbon([[-.113,.329,.423],[0,.329,.446],[.113,.329,.423]],.029,accent);
   }else{
    spot(0,.345,.451,.069,.064,brass);
    spot(0,.345,.455,.049,.045,band);
    for(let s of sides)tri([0,.316,.462],[s*.019,.359,.462],[s*.124,.376,.42],accent);
   }
  }
  if(suit===25){
   const tint='#e3f0ec';
   for(let s of sides){
    quad([0,.35,.323],[s*.259,.296,.242],[s*.369,.533,.22],[0,.566,.265],ivory);
    tri([s*.259,.296,.242],[s*.369,.533,.22],[s*.27,.27,-.132],tint);
    quad([s*.369,.533,.22],[0,.566,.265],[0,.477,-.159],[s*.27,.27,-.132],tint);
    ribbon([[0,.516,.29],[s*.344,.488,.235]],.011,cloth);
   }
  }
  if(suit===26){
   shell([[.221,.421,.405],[.248,.427,.414,0,0,'#e6d5b7'],[.432,.38,.391],[.524,.451,.431],
    [.687,.396,.382],[.721,.304,.294],[.729,0,0]],'#fff9ec',16);
   for(let i=0;i<12;i++){
    const a=i*tau/12;
    tri([.392*S(a),.429,.392*C(a)],[.465*S(a-.051),.553,.442*C(a-.051)],[.42*S(a+.048),.689,.388*C(a+.048)],'#eadfcc');
   }
  }
  if(suit===27){
   shell([[.191,.422,.4],[.218,.447,.424],[.296,.422,.403],[.435,.341,.349],[.53,.19,.197],[.555,0,0]],accent,14);
   bead([0,.207,.27],.369,.033,.248,accent,10);
   for(let s of sides)quad([s*.047,.293,.416],[s*.044,.466,.349],[s*.041,.56,.15],[s*.047,.376,.398],'#ffcf61');
   front(0,.329,.409,.134,.064,'#305369');
  }
  if(suit===30){
   shell([[.185,.421,.414],[.345,.406,.399],[.483,.283,.299],[.503,0,0]],cloth,12);
   scope([0,.505,0],.785,0,0,()=>block(0,0,0,.817,.039,.817,'#212334'));
   rod([0,.529,0],[-.515,.529,0],.011,brass,5);
   const x=-.543-.035*turn;
   rod([-.515,.532,0],[x,.21,.027],.013,brass,6);
   rod([x,.246,.027],[x-.009,.026,.051],.02,'#cb342a',7,.044);
   bead([x,.214,.027],.036,.034,.041,brass,6);
  }
  if(suit===32&&woman){
   scope([-.32,.162,.205],-.52,0,.1,()=>{
    for(let [x,y,r] of [[0,0,.128],[.086,.093,.082],[-.045,-.103,.068]]){
     blossom(x,y,.009,r,brass,'#af2024');
     blossom(x,y,.018,r*.72,'#d53628',ivory);
    }
    for(let j=0;j<2;j++){
     const x=-.069-.05*j;
     rod([x,-.038,.006],[x,-.198+j*.046,.006],.009,brass,5);
     bead([x,-.213+j*.046,.006],.021,.032,.023,ivory,6);
    }
   });
  }
 }
 function face(){
  const jaw=grown&&!woman;
  shell([[jaw?-.421:-.374,0,0,.068],[jaw?-.382:-.342,jaw?.183:.142,.177,.065],
   [jaw?-.29:-.265,jaw?.304:.253,.252,.043],[-.152,.333,.295,.024],[-.038,.354,.315,.013],[.103,.36,.322],[.224,.334,.296],[.334,.24,.201],[.378,0,0]],flesh,20);
  hairdo();
  if(headwear||suit===32)hat();
  for(let s of sides){
   bead([s*.34,-.047,-.002],.067,.098,.06,shadow);
   bead([s*.365,-.053,.04],.027,.048,.02,'#d58263',6);
   scope([s*.145,-.02,.30],s*.372,0,0,()=>{
   const eyeY=kid?-.018:grown?.011:0, pupil=kid?.045:elder?.03:grown?.032:pose?.04:.038;
    const gaze=held?-.012*s:style.aim?.028*side:pose?.013*side:.008-.016*turn;
    scope([0,eyeY-(held?.008:0),0],0,0,0,()=>{
     spot(0,0,.012,.065,pupil*.96,'#fff3d8',12);
     const dy=held?-.012:0;
     spot(gaze,dy,.015,pupil,pupil*1.15,ink,12);
     spot(gaze,dy-.016,.017,pupil*.67,pupil*.57,'#734632');
     spot(gaze-.009,dy+.013,.02,.011,.012,'#fff9e8',7);
     ribbon([[-s*.072,-.003,.019,.003],[-s*.033,pupil*.86,.022],[.01*s,pupil*1.07,.023],[s*.052,pupil*.75,.023],[s*(woman?.086:.069),woman?.036:.011,.024,.003]],woman?.011:.008,ink);
    });
    const brow=elder?'#796856':hair;
    ribbon(grown?[[-s*.083,.073,.019,.014],[-s*.026,.092,.021],[s*.045,.103,.021],[s*.097,.084,.021,.004]]:
     [[-s*.073,.082,.014,.008],[-s*.035,.101+(s===1?.015*turn:0),.018],[s*.023,.103,.019],[s*.074,.082,.016,.003]],woman?.011:grown?.021:.016,brow);
    if(elder||mid)ribbon([[s*.041,-.056,.011,.002],[s*.066,-.05,.01],[s*.095,-.039,.005,.002]],pose?.007:.005,'#c67d5c');
    if(grown&&elder)ribbon([[s*.046,-.075,.012,.001],[s*.087,-.067,.012],[s*.111,-.054,.008,.001]],.006,'#bd7758');
    if(!grown)scope([s*.058,-.105,.004],s*.21,.11,0,()=>spot(0,0,0,kid?.062:.043,kid?.03:.021,kid?'#ee8b72':'#ea9877'));
    if(style.glasses){
     const rim=(elder||year<1980)?'#725037':'#3f3933', pow=k=>Math.sign(k)*Math.pow(Math.abs(k),kid||year<1980?1:.76);
     const frame=[];
     for(let i=0;i<=24;i++)frame.push([.125*pow(C(i*tau/24)),eyeY-.009+.091*pow(S(i*tau/24)),.064]);
     ribbon(frame,.011,rim);
     for(let j=0;j<24;j++){
      const a=frame[j],b=frame[j+1];
      quad(a,b,[b[0],b[1],.053],[a[0],a[1],.053],rim);
     }
     ribbon(frame.slice(3,8).map(([x,y,z])=>[x,y+.005,z+.002]),.0035,brass);
     rod([.117*s,eyeY+.007,.064],[.146*s,eyeY+.006,.058],.013,brass,5);
    }
   });
   if(style.glasses)cord([[s*.293,-.021,.302],[s*.345,-.008,.227],[s*.37,.005,.02]],.011,'#574232');
  }
  if(style.glasses)cord([[-.049,-.026,.373],[0,-.009,.387],[.049,-.026,.373]],.011,'#705039');
  shell([[grown?-.157:-.137,0,0,.325],[-.115,grown?.049:.037,.033,.332],[-.091,.035,grown?.057:.037,.335],[grown?.018:-.034,.009,.01,.323]],shadow,8);
  const smile=(study?.008:.021)+.015*turn+(kid?.012:grown&&elder?.011:0);
  ribbon([[-.092,-.218+smile,.307,.005],[-.045,-.214,.316],[0,-.219,.321],[.045,-.213,.316],[.092,-.217+smile,.307,.005]],woman?.012:.01,woman?'#ac4339':'#964d39');
  if(elder)for(let s of sides)ribbon([[s*.093,-.162,.311,.002],[s*.112,-.177,.307],[s*.119,-.197,.299,.002]],.004,'#c97f5d');
 }
 const hem=({1:.257,2:.83,3:.377,4:.314,9:1.016,10:.478,15:.661,21:woman?.412:.91,24:.536,25:.711,28:.516,30:.361,31:.817,32:.253})[suit]||.943;
 const waist=wide?.243:skirt?.269:elder||mid?.308:prime?.295:.281, hip=skirt?.334:.302;
 const puff=suit===19, tee=suit===20?'#fff0cb':suit===11?'#f6e8cc':suit===28?'#cd7655':cloth;
 const stanceOf=stance(pose,side,style.seat,hem);
 const {sitting,low,walking,hip:hipY}=stanceOf;
 const joint=(a,b,f)=>plus(a,mul(minus(b,a),f));
 function stool(){
  const wood='#915339',dark='#603825';
  for(const s of sides){
   for(const k of sides){
    block(.319*s,k<0?.596:.249,k*.184,.066,k<0?1.192:.498,.073,dark);
    block(.319*s,.039,k*.184,.074,.078,.081,'#44332c');
   }
   block(.319*s,.197,0,.059,.052,.392,wood);
   block(0,.19,s*.184,.626,.063,.049,wood);
   block(0,.983+s*.079,-.191,.719,.129,.054,wood);
  }
  block(0,.433,0,.763,.104,.503,dark);
  block(0,.492,0,.801,.058,.521,'#c7864c');
 }
 function trousers({ankle,knee,thigh},s){
  const edge=shade(bottom,.74),lit=shade(bottom,1.13);
  rod(thigh,knee,.151,bottom,10,.122);
  bead(knee,.122,.127,.124,bottom,10);
  rod(knee,ankle,.122,bottom,10,.102);
  rod(joint(ankle,knee,.03),joint(ankle,knee,.19),.111,edge,10,.115);
  rod(joint(ankle,knee,.18),joint(ankle,knee,.22),.115,lit,10,.109);
  const seam=(p,r)=>plus(p,[s*r,0,0]);
  if(suit===12||formal)cord([seam(thigh,.15),seam(knee,.121),seam(ankle,.106)],.011,formal?brass:ivory);
  if(suit===29||[89,90,91].includes(choice))rod(joint(ankle,knee,.46),joint(ankle,knee,.63),.12,choice===89?ivory:accent,9);
  tri(plus(knee,[-.075,.028,.095]),plus(knee,[.08,.052,.091]),plus(knee,[.007,-.007,.13]),edge);
 }
 function shoesAndLegs(){
  if(sitting)stool();
  const bent=sitting||low||walking||study&&hem>=.9;
  for(let s of sides){
   const toe=(hem<.9?.023:travel?-.24*side:.083)*s, x=(hem<.9?.152:.166)*s, boot=sport?'#e9d7b5':silk?'#352c2b':'#493328';
   const leg=bent&&stanceOf.leg(s);
   scope(leg?leg.origin:[x,0,toe],leg?leg.yaw:s*.154,leg?leg.pitch:0,0,()=>{
    shell([[0,.112,.195,.051],[.043,.12,.202,.051,0,sport?'#f7eee0':'#201e1d'],[.089,.117,.197,.043],[.131,.096,.134,.012],[.166,.088,.083],[.168,0,0]],boot,10);
    if(sport){
     for(let j=0;j<3;j++)rod([-.063,.109+.014*j,.183-.031*j],[.063,.109+.014*j,.183-.031*j],.007,bottom,4);
     rod([.098*s,.052,.154],[.108*s,.106,.04],.014,cloth,4);
    }
   });
   if(leg)trousers(leg,s);
   else if(skirt){
    rod([x,.113,toe],[s*.137,hem+.062,toe*.6],.086,suit===1||suit===4||suit>=30?bottom:flesh,9,.095);
    if(kid||suit===4||suit===21)rod([x,.111,toe],[x,.231,toe*.8],.091,ivory,9,.098);
   }else{
    const leg=[[.126,.101,.095,toe,x],[.184,.111,.104,toe,x],[.224,.114,.108,toe,x,shade(bottom,.83)],[.56,.117,.12,toe*.6,x*.96],[.624,.13,.13,toe*.63,x*.96],[.94,.145,.151,.006,x*.855],[1.088,.142,.125,0,x*.845]];
    shell(leg,bottom,10);
    if(suit===29)rod([x,.307,toe*.9],[x,.38,toe*.78],.121,accent,9,.124);
    if(choice===84){
     for(let j=0;j<4;j++){const y=.29+j*.162;
      scope([x*.95,y,toe*.56+.116],s*.09,0,s*(j%2?.31:-.26),()=>block(0,0,0,.133,.068,.018,j%2?'#2e422c':accent))
     }
    }
    if([89,90,91].includes(choice))rod([x,.331,toe*.9],[x,.411,toe*.78],.126,choice===89?ivory:accent,10,.129);
    if(formal)cord([[s*.268,.221,toe],[s*.277,.558,toe*.6],[s*.285,.639,toe*.64],[s*.282,.936,.005]],.011,choice===82?'#edd08b':tone(cloth,.65));
    if(suit===12)cord([[s*.264,.177,toe],[s*.271,.56,toe*.59],[s*.275,.62,toe*.63],[s*.278,.944,0]],.013,ivory);
    tri([x-.043,.566,.11+toe*.63],[x+.075,.598,.104+toe*.63],[x,.623,.135+toe*.63],shade(bottom,.78));
   }
  }
  if(!skirt)shell([[hipY-.154,.084,.089],[hipY-.054,.269,.147],[hipY+.04,.28,.17]],bottom);
 }
 function body(){
  const hemW=wide?.423:skirt?.352:suit===15||suit>=21&&hem<.9?.356:suit===2?.332:hip, hemC=suit===4||suit===21&&woman?bottom:cloth;
  const profile=[[hem,hemW,.214,0,0,hemC],[hem+.045,hemW+.004,.215,0,0,silk?accent:shade(hemC,.83)]];
  if(hem<.85)profile.push([.948,Math.max(.329,hip),.218,0,0,hemC]);
  profile.push([1.144,waist,.195,0,0,hemC],[1.354,.299,.205],[1.564,.318,.205],[1.649,.294,.18],[1.731,.155,.137],[1.752,.111,.105]);
  if(suit===20||suit===28)for(let row of profile)if(row[0]>1.144)row[5]=tee;
  shell(profile,cloth);
  // Project embroidered details to the actual twelve folded faces of the torso.
  function point(x,y,lift=.008){
   let i=1;
   while(i<profile.length-1&&profile[i][0]<y)i++;
   const a=profile[i-1],b=profile[i],f=clamp((y-a[0])/(b[0]-a[0]));
   const u=Math.abs(x)/mix(a[1],b[1],f),v=u<.5?1-.268*u:u<.866?1.366-u:3.732*(1-u);
   return [x,y,mix(a[2],b[2],f)*v+lift];
  }
  function trim(x1,y1,x2,y2,r,c,h=.012){
   const t=[],n=Math.max(4,Math.ceil(Math.hypot(x2-x1,y2-y1)*15));
   for(let i=0;i<=n;i++)t.push(point(mix(x1,x2,i/n),mix(y1,y2,i/n),h));
   ribbon(t,r,c);
  }
  function panel(x1,x2,y1,y2,p,q,c,z=.014){
   const n=4;
   const at=(i,j)=>{
    const f=i/n,t=j/n;
    return point(mix(mix(x1,p,f),mix(x2,q,f),t),mix(y1,y2,f),z);
   };
   for(let i=0;i<n;i++)for(let j=0;j<n;j++){
    const a=at(i,j),b=at(i,j+1),u=at(i+1,j+1),v=at(i+1,j);
    if(x1===x2&&i===0)tri(a,u,v,c);
    else if(p===q&&i===n-1)tri(a,b,u,c);
    else quad(a,b,u,v,c);
   }
  }
  function band(y1,y2,col){
   const row=y=>{
    let i=1;
    while(i<profile.length-1&&profile[i][0]<y)i++;
    const a=profile[i-1],b=profile[i],t=clamp((y-a[0])/(b[0]-a[0]));
    return [y,mix(a[1],b[1],t)+.007,mix(a[2],b[2],t)+.006];
   }
   shell([row(y1),row(y2)],col);
  }
  function button(x,y,c=brass,r=.015){
   const p=point(x,y,.019);
   rod(p,plus(p,[0,0,.012]),r,c,7);
  }
  function pocket(s,y,h=.134){
   const u=.086*s,v=.216*s, m=.151*s, pale=shade(cloth,1.16);
   quad(point(u,y),point(v,y),point(v,y-h),point(u,y-h),pale);
   tri(point(u,y-h),point(v,y-h),point(m,y-h-.03),pale);
   quad(point(u,y,.013),point(v,y,.013),point(v,y-.036,.013),point(u,y-.036,.013),shade(cloth,.85));
   tri(point(u,y-.036,.013),point(v,y-.036,.013),point(m,y-.055,.013),shade(cloth,.89));
   button(m,y-.032,suit===6?'#e7d2a2':brass,.012);
  }
  rod([0,1.696,0],[0,1.93,.017],.115,shadow,10,.133);
  if(choice>=81&&choice<=108){
   const lapel=(c,lining=ivory)=>{
    panel(0,0,1.369,1.702,-.125,.125,lining,.024);
    for(let s of sides){
     quad([0,1.689,.189],[s*.113,1.734,.147],[s*.171,1.639,.191],[s*.061,1.551,.236],lining);
     quad([s*.119,1.667,.179],[s*.206,1.589,.183],[s*.14,1.534,.216],[0,1.349,.24],c);
     tri([s*.125,1.543,.211],[s*.192,1.507,.194],[0,1.302,.239],tone(c,.92))
    }
   };
   if(formal){
    lapel(tone(cloth,.9));
    quad([0,1.651,.227],[-.048,1.49,.253],[0,1.392,.246],[.048,1.49,.253],choice===81?'#283e2d':'#263f60');
    for(let s of sides){
     trim(s*.155,1.681,s*.289,1.621,.032,choice===82?'#2b4465':tone(cloth,.63),.037);
     trim(s*.155,1.694,s*.28,1.636,.007,brass,.046);
     pocket(s,1.441,.11);
     trim(s*.106,1.099,s*.239,1.099,.012,tone(cloth,.72))
    }
    for(let j=0;j<3;j++){
     const y=1.282-j*.106;
     if(choice===82){button(-.079,y,brass,.022);button(.079,y,brass,.022)}
     else button(0,y,brass,.021)
    }
   }else if(grade){
    panel(0,0,1.312,1.709,-.189,.189,ivory,.017);
    for(let s of sides){
     trim(.067*s,1.343,.157*s,.411,.047,choice===93?'#31313e':'#20283b',.028);
     trim(.208*s,1.656,.009*s,1.317,.062,accent,.032);
     trim(.251*s,1.622,.033*s,1.247,.012,brass,.047);
     tri([s*.19,1.646,.198],[s*.231,1.572,.196],[s*.319,1.606,.079],accent)
    }
    for(let j=0;j<choice-92;j++){
     const h=.542+.082*j;
     for(let s of sides)trim(.067*s,h,.197*s,h+.043,.015,accent,.05)
    }
    tri([0,1.645,.221],[-.042,1.492,.247],[.042,1.492,.247],'#752639');
    spot(0,1.29,.257,.033,.033,brass)
   }else if(service){
    shell([[1.653,.177,.158],[1.723,.178,.156],[1.752,.151,.143],[1.759,.11,.105]],tone(cloth,.92));
    trim(0,1,0,1.713,.012,tone(cloth,.59),.019);
    if(choice===84){
     const shades=['#3f5238','#aeaa73','#536947','#262f2b'];
     for(let j=0;j<5;j++)for(let i=0;i<4;i++){
      const x=-.219+i*.119+.048*(j%2),y=1.027+j*.129+.027*(i%2),p=shades[(i*3+j*j+j)%4];
      panel(x-.03,x+.051,y,y+.047,x-.039,x+.025,p,.008);
      panel(x+.012,x+.086,y+.034,y+.076,x+.017,x+.055,p,.009)
     }
    }
    for(let s of sides){
     if(choice!==88&&choice!==89)pocket(s,1.476,.123);
     if(choice===85)trim(s*.074,1.629,s*.18,1.593,.031,accent,.032);
     if(choice===86)trim(s*.139,1.678,s*.031,1.536,.035,tone(cloth,1.26),.031);
     if(choice===87||choice===92){
      trim(s*.031,1.57,s*.24,1.58,.026,accent,.026);
      trim(s*.026,1.2,s*.235,1.246,.012,tone(cloth,1.28),.031)
     }
     if(choice===89||choice===90||choice===91)trim(.171*s,1.667,.171*s,1.226,.028,choice===89?ivory:accent,.036)
    }
    if(choice===85||choice===86){
     for(let j=0;j<5;j++)button(0,1.561-j*.101,choice===85?'#48392c':brass);
     band(1.006,1.079,'#614832');block(0,1.045,.225,.118,.088,.028,brass)
    }
    if(choice===88){
     panel(-.219,.219,.984,1.52,-.157,.157,'#a1643f',.039);
     for(let s of sides)trim(s*.165,1.668,s*.128,1.503,.024,accent,.035);
     panel(-.114,.114,1.148,1.291,-.12,.12,'#bd8457',.051);
     trim(-.115,1.283,.115,1.283,.011,accent,.062)
    }
    if(choice===89||choice===90||choice===91){
     band(1.15,1.215,choice===89?ivory:accent);
     band(1.046,1.084,choice===91?'#dbdada':tone(cloth,.68));
     block(0,1.066,.221,.135,.088,.023,'#334353')
    }
    if(choice===92){
     trim(-.187,1.662,.204,1.062,.032,'#293d41',.065);
     scope([.238,1.008,.204],.4,0,.056,()=>{
      block(0,0,0,.273,.211,.144,tone(cloth,.75));
      block(0,.068,.066,.286,.133,.056,'#364f51');block(0,.027,.104,.04,.07,.019,accent)
     })
    }
   }else if(choice===96){
    for(let s of sides)quad([0,1.693,.197],[s*.113,1.731,.155],[s*.172,1.617,.195],[s*.061,1.564,.247],tone(cloth,.9));
    trim(0,1.045,0,1.636,.011,accent);pocket(1,1.483);
    for(let j=0;j<5;j++)button(0,1.568-.112*j,accent);
    band(1.018,1.085,'#34363c');block(0,1.053,.227,.119,.083,.018,brass)
   }else if(suit===10){
    band(1.071,1.156,accent);
    for(let j=-3;j<=3;j++){
     const x=j*.097;panel(x-.031,x+.017,.527,1.07,x*.56,x*.56,tone(cloth,.82),.01)
    }
    for(let s of sides){
     trim(s*.137,1.709,0,1.572,.021,accent,.023);
     tri([.114,1.11,.224],[.114+s*.078,1.161,.215],[.114+s*.078,1.071,.211],accent)
    }
    button(.113,1.119,brass,.023)
   }else{
    shell([[1.646,.199,.171],[1.693,.178,.156],[1.719,.118,.122]],tone(cloth,.82));
    band(1.036,1.068,tone(cloth,.87));
    trim(.079,1.417,.207,1.43,.012,accent,.015);
    panel(.09,.193,1.328,1.412,.074,.212,tone(cloth,1.1),.015)
   }
   return
  }
  if(choice>=109){
   const n=choice-109, stripe=(y,c,x=.213)=>trim(-x,y,x,y,.019,c,.047), tag=(c=ivory)=>{block(.135,1.489,.202,.117,.085,.036,c);block(.135,1.487,.222,.086,.014,.006,tone(cloth,.63))};
   if(n<=3){
    for(const s of sides){trim(.115*s,1.692,.264*s,1.634,.025,accent,.033);if(n===0)for(let j=0;j<3;j++)trim(s*(.152+.034*j),1.659-j*.014,s*(.177+.034*j),1.711-j*.014,.009,brass,.034)}
    if(n===1){for(const s of sides)trim(.154*s,1.706,0,1.554,.046,accent,.058);tri([0,1.584,.295],[.163,1.488,.266],[.107,1.382,.245],accent)}
    if(n>1){trim(0,1.683,0,1.326,.052,accent,.064);band(1.036,1.097,bottom)}
    tag()
   }else if(n===4||n===5||n===16||n===17){
    for(let s of sides){trim(.146*s,1.666,s*.207,1.184,n===5?.039:.024,accent,.04);pocket(s,1.464,.152);if(n===17)pocket(s,1.227,.152)}
    if(n!==17)for(let h of [1.079,1.18])stripe(h,accent);
    if(n===16)trim(0,1.138,0,1.697,.018,bottom,.058)
   }else if(n===6||n===10){
    panel(-.197,.197,.918,1.469,-.137,.137,accent,.06);
    for(let s of sides)trim(.13*s,1.42,s*.124,1.706,.031,accent,.058);
    panel(-.157,.157,1.058,1.212,-.149,.149,tone(accent,1.34),.079);
    if(n===10)for(let j=0;j<3;j++)trim(.042*j,1.167,.06*j,1.319,.012,brass,.103);
    else blossom(0,1.347,.274,.059,ivory,brass)
   }else if(n===7){
    for(const j of sides)for(let i=0;i<5;i++)button(j*.103,1.569-i*.11,bottom,.018);trim(.136,1.071,.136,1.648,.011,accent,.064);band(1.058,1.128,accent)
   }else if(n===8||n===9){
    for(const j of sides)trim(j*.141,1.69,0,1.485,.028,accent,.056);tag();pocket(-1,1.212);
    if(n===9){trim(-.132,1.692,-.147,1.475,.018,bottom,.05);trim(-.147,1.475,.018,1.352,.019,bottom,.052);button(.018,1.353,bottom,.043)}
   }else if(n===11){
    for(const j of sides)tri([0,1.606,.263],[j*.13,1.684,.222],[j*.13,1.547,.225],accent);for(let i=0;i<3;i++)button(0,1.319-i*.101,brass);tag()
   }else if(n===12||n===13||n===14||n===15){
    if(n===15){for(let j=-2;j<=2;j++)trim(j*.083,1.592,j*.088,1.057,.019,accent,.04)}
    else for(let j=0;j<(n===14?1:3);j++)stripe(1.335+j*.061,accent);
    if(n===12){block(0,1.504,.245,.126,.038,.01,ivory);block(0,1.51,.244,.038,.126,.012,ivory)}
    if(n===13)trim(0,1.088,0,1.688,.013,bottom,.058)
   }else{
    for(let s of sides)trim(s*.134,1.694,-s*.137,1.379,.026,accent,.058);
    band(1.094,1.183,accent);for(let j=0;j<3;j++)blossom(.101-j*.071,1.301+j*.11,.25,.032+j*.005,n===18?ivory:brass,cloth)
   }
  }
  if(silk||suit===5){
   shell([[1.678,.166,.151],[1.76,.159,.146],[1.78,.16,.147,0,0,accent],[1.782,.103,.101]],cloth);
   const side=suit===3||suit===4||suit===2||suit===21;
   if(side){
    trim(0,1.731,-.18,1.535,.013,accent);
    trim(-.18,1.535,-.215,1.009,.01,accent);
   }else trim(0,1.728,0,hem+.04,.009,accent);
   if(suit!==5)for(let i=0;i<4;i++){
    const y=1.573-i*.136,x=side?-.156-.013*i:0;
    trim(x-.067,y,x+.069,y,.01,accent,.019);
    button(x,y,accent,.021);
   }
   if(suit===2||suit===3||suit===18){
    for(const [x,y,w] of [[.158,1.491,.057],[.093,1.433,.042],[.184,1.388,.028]]){
     scope(point(x,y,.016),x*3,0,0,()=>blossom(0,0,0,w,accent,suit===3?'#c24a34':cloth));
    }
    if(suit===3){
     trim(-.097,.432,.155,.784,.007,accent);
     for(const [x,y,w] of [[-.101,.475,.042],[.059,.598,.08],[.025,.726,.047],[.126,.78,.052]]){
      scope(point(x,y,.022),x*2,0,0,()=>blossom(0,0,0,w,accent,'#c3543b'));
     }
    }
   }
  }
  if(wide){
   band(1.098,1.16,suit===4||suit===21?'#294656':'#923630');
   for(let j=-3;j<=3;j++){
    const x=j*.097;
    panel(x-.034,x+.019,hem+.046,1.096,x*.56,x*.56,tone(hemC,.82),.009);
   }
   if(suit===10){
    for(let j=0;j<4;j++)for(let k=-2;k<=2;k++){
     const x=k*.114+(j%2?.015:-.021),y=.612+.131*j+.018*(k%2);
     scope(point(x,y,.019),x*2.41,0,.4*k,()=>blossom(0,0,0,.036,accent,'#8e422c'));
    }
    for(let s of sides)tri([0,1.123,.219],[s*.087,1.19,.201],[s*.085,1.088,.198],accent);
    button(0,1.12,cloth,.023);
   }
  }
  if(suit===5||suit===6||suit===13||suit===9){
   trim(0,1.017,0,1.616,.014,tone(cloth,.88));
   for(let i=0;i<5;i++)button(0,1.083+.127*i,suit===9?brass:accent);
   for(let s of sides){
    if(suit!==9||s===1)pocket(s,1.497);
    if(suit===5||suit===6)pocket(s,1.19,.105);
    if(suit===13)trim(s*.083,1.018,s*.083,1.551,.004,accent);
   }
   if(suit===6||suit===9){
    rod(point(.133,1.466,.018),point(.133,1.576,.018),.011,ink,5);
    trim(.131,1.47,.131,1.548,.006,brass,.035);
   }
   if(suit===9){
    band(1.016,1.074,'#5a3828');
    block(0,1.044,.227,.095,.064,.018,brass);
    block(0,1.044,.238,.062,.036,.008,'#39504c');
   }
  }
  if(suit===8)for(let i=0;i<7;i++)band(1.007+i*.089,1.048+i*.089,accent);
  if(suit===20){
   panel(-.191,.191,1.125,1.495,-.166,.166,cloth);
   for(let s of sides){
    trim(s*.166,1.69,s*.13,1.436,.033,cloth,.021);
    const a=point(s*.166,1.69,.021);
    quad(plus(a,[-.033,-.016,0]),plus(a,[.033,-.016,0]),[s*.166+.033,1.744,-.007],[s*.166-.033,1.744,-.007],cloth);
    quad([s*.166+.033,1.744,-.007],[s*.166-.033,1.744,-.007],[s*.166-.033,1.608,-.147],[s*.166+.033,1.608,-.147],cloth);
    quad([s*.166-.033,1.608,-.147],[s*.166+.033,1.608,-.147],[s*.126+.033,1.141,-.181],[s*.126-.033,1.141,-.181],cloth);
    button(s*.13,1.44,accent,.019);

   }
   front(0,1.338,.224,.18,.126,bottom);
   front(0,1.395,.228,.178,.012,accent);
   tri([-.09,1.279,.219],[0,1.24,.218],[.09,1.279,.219],bottom);
  }
  if(suit===12||suit===17||puff){
   if(suit===12){
    for(let s of sides){
     trim(0,1.36,.222*s,1.565,.031,accent,.018);
     trim(0,1.316,.211*s,1.537,.009,'#bc432f',.022);
    }
    scope(point(.136,1.556,.027),.399,0,0,()=>spot(0,0,0,.033,.033,brass));
   }
   if(puff)for(let i=0;i<5;i++)band(1.047+i*.128,1.064+i*.128,tone(cloth,.72));
   if(suit===17){
    shell([[1.416,.259,.19,-.062],[1.633,.346,.248,-.067],[1.755,.234,.191,-.044],[1.75,.136,.104]],tone(cloth,.86));
    for(let s of sides){
     quad(point(0,1.07),point(s*.192,1.07),point(s*.106,1.245),point(0,1.245),tone(cloth,.9));
     cord([[s*.048,1.67,.208],[s*.072,1.576,.208],[s*.061,1.412+s*.027,.227]],.009,ivory);
    }
   }else trim(0,.987,0,1.719,.012,accent,.022);
   if(puff||suit===12)shell([[1.676,.192,.166],[1.779,.166,.148],[1.779,.11,.104]],cloth);
  }
  if(suit<21&&!silk&&![5,12,17,19,20].includes(suit)){
   const undershirt=suit===14?'#f6eeda':suit===15?'#31585d':ivory;
   const depth=vest||suit===14||suit===15?1.332:1.538;
   panel(0,0,depth,1.718,-.136,.136,undershirt,.012);
   for(let s of sides){
    const lapel=jacket||suit===6;
    const c=lapel?tone(cloth,1.23):suit===8?accent:ivory;
    quad([0,1.691,.192],[s*.115,1.766,.131],[s*.193,1.666,.181],[s*.081,1.565,.232],suit===14||suit===15?undershirt:c);
    if(suit===14||suit===15){
     quad([s*.143,1.72,.149],[s*.221,1.625,.162],[s*.146,1.57,.198],[0,1.308,.23],c);
     tri([s*.182,1.59,.185],[s*.217,1.553,.174],[0,1.295,.229],tone(cloth,1.155));
    }
    if(vest||suit===8||suit===7)ribbon([[s*.164,1.688,.166],[s*.101,1.562,.224],[0,depth,.235]],.017,accent);
   }
  }
  if(suit===11){
   band(.962,1.01,accent);
   if(!prime)for(let i=-1;i<=1;i++){
    let x=.143*i;
    quad(point(x,1.301),point(x+.061,1.192),point(x,1.078),point(x-.061,1.192),i===0?'#513e36':accent);
    trim(x-.062,1.269,x+.062,1.129,.005,ivory,.018);
   }
  }
  if(suit===14||suit===7){
   if(suit===7){
    for(let s of sides){
     ribbon([[s*.196,1.694,.168],[s*.108,1.584,.249],[0,1.521,.254]],.024,accent);
     tri([0,1.562,.257],[s*.12,1.285-.053*s,.215],[s*.015,1.313,.24],accent);
    }
    bead([0,1.514,.26],.049,.044,.041,'#df4733');
   }else{
    quad([0,1.674,.21],[-.047,1.449,.228],[0,1.342,.227],[.047,1.449,.228],accent);
    bead([0,1.634,.216],.043,.045,.034,'#962f27');
    trim(.121,1.46,.212,1.47,.01,ivory);
   }
  }
  if(suit===14||suit===15||suit===16){
   trim(0,.999,0,1.341,.015,tone(cloth,.82));
   for(let i=0;i<3;i++)button(0,1.06+i*.115,brass);
   for(let s of sides)trim(.119*s,1.061,.222*s,1.177,.014,tone(cloth,.76));
   if(suit===15){
    band(1.127,1.201,'#9f713d');
    block(0,1.163,.221,.117,.081,.021,brass);
    block(0,1.163,.235,.08,.047,.011,accent);
    trim(.101,1.128,.134,.856,.029,accent);
   }
  }
  if(suit<21)return;
  if(suit===21&&!woman||suit===27||suit===29){
   shell([[1.687,.168,.149],[1.768,.157,.139],[1.768,.111,.105]],cloth);
   trim(0,1.008,0,1.717,.011,tone(cloth,.71));
   if(suit===21)for(let i=0;i<5;i++)button(0,1.038+.133*i,brass);
   if(suit===27||suit===21)for(let s of sides)pocket(s,1.464);
  }
  if(suit===21){
   scope(point(.134,1.517,.015),.42,0,0,()=>{
    block(0,0,0,.144,.05,.007,ivory);
    for(let j=-2;j<=2;j++)front(j*.022,0,.006,.012,.024,ink);
   });
  }
  if(suit>=22&&suit<=25){
   const medical=suit>=24, tie=suit===23, lining=medical?suit===24?accent:ivory:'#f9edd2';
   panel(0,0,1.345,1.723,-.132,.132,lining);
   for(let s of sides){
    const flap=suit===25?ivory:suit===24?'#dbded8':tone(cloth,1.29);
    quad([0,1.701,.171],[s*.119,1.754,.133],[s*.193,1.668,.183],[s*.077,1.55,.234],lining);
    if(suit!==25){
     quad([s*.144,1.701,.165],[s*.214,1.626,.171],[s*.155,1.568,.2],[0,1.331,.233],flap);
     tri([s*.137,1.581,.205],[s*.209,1.543,.179],[0,1.304,.233],flap);
    }
    if(medical)trim(s*.113,1.039,s*.232,1.039,.013,suit===25?ivory:'#b8c5bf');
    else trim(s*.102,1.124,s*.231,1.124,.012,brass);
   }
   trim(0,hem+.055,0,1.336,.009,tone(cloth,.82));
   for(let i=0;i<(medical?4:3);i++)button(0,1.303-.127*i,medical?'#79a6a9':brass);
   if(suit===22){
    trim(-.193,1.68,.117,1.243,.032,'#905430',.048);
    trim(.117,1.243,.259,1.082,.032,'#905430',.048);
    scope([.278,.931,.158],.65,0,.02,()=>{
     block(0,0,0,.312,.233,.128,'#6b4125');
     block(0,.052,.073,.323,.154,.044,'#ae7139');
     block(0,.006,.108,.063,.051,.018,brass);
    });
   }
   if(tie){
    quad([0,1.658,.225],[-.046,1.472,.235],[0,1.362,.236],[.046,1.472,.235],'#ae2727');
    for(let s of sides)tri([.167,1.49,.201],[.168+.088*s,1.52,.2-.047*s],[.168,1.454,.202],brass);
    spot(.167,1.489,.213,.031,.03,ivory);
   }
   if(medical){
    scope(point(.142,1.395,.033),.391,0,0,()=>{
     block(0,0,0,.144,.099,.014,ivory);
     front(0,.031,.012,.144,.023,'#308288');
     front(-.047,-.011,.012,.033,.044,'#498297');
     for(let y of [0,-.023])front(.022,y,.012,.067,.008,'#785440');
    });
   }
   if(suit===24){
    const tube='#354957';
    cord([[-.141,1.72,.117],[-.192,1.551,.216],[-.172,1.393,.231],[-.121,1.32,.236],[-.063,1.372,.246],[-.029,1.555,.24]],.012,tube);
    cord([[.145,1.71,.123],[.127,1.556,.231],[.07,1.49,.239]],.014,tube);
    rod([.067,1.472,.225],[.067,1.472,.259],.052,tube,10);
    spot(.067,1.472,.262,.039,.039,'#b0c5ba');
   }
  }
  if(suit===26){
   trim(-.143,1.721,.017,1.425,.038,accent,.028);
   trim(.138,1.713,-.016,1.442,.036,accent,.023);
   for(let s of sides)for(let i=0;i<3;i++)button(.11*s,1.392-i*.111,ink,.022);
   band(1.023,1.105,'#4a3730');
   trim(-.179,1.074,-.105,.954,.021,accent,.026);
  }
  if(suit===27||suit===29){
   const reflective=suit===29;
   for(let s of sides)trim(.174*s,1.668,.161*s,reflective?1.192:1.53,reflective?.032:.02,accent,.023);
   band(1.157,reflective?1.228:1.192,accent);
   if(reflective)band(1.047,1.094,ivory);
   else trim(0,1.23,0,1.72,.007,ivory,.02);
  }
  if(suit===28){
   panel(-.199,.199,1.122,1.504,-.154,.154,cloth,.023);
   for(let s of sides)trim(.184*s,1.679,.113*s,1.458,.032,cloth,.028);
   band(1.112,1.153,accent);
   panel(-.128,.128,.811,1.003,-.143,.143,'#527b99');
   trim(-.142,.998,.142,.998,.013,accent,.022);
   blossom(0,1.348,.235,.071,accent,'#dd7750');
   for(let i=0;i<7;i++){
    const x=(i-3)*.089;
    scope(point(x,.631,.013),x*2,0,0,()=>blossom(0,0,0,.034,accent,'#ef803b'));
   }
  }
  if(suit===30){
   panel(0,0,1.33,1.706,-.177,.177,ivory,.015);
   for(let s of sides){
    trim(.194*s,1.674,.009*s,1.341,.051,accent,.028);
    trim(.215*s,1.682,.023*s,1.28,.009,'#dfb957',.042);
    trim(.059*s,1.396,.161*s,.411,.021,'#373344',.018);
   }
   tri([0,1.677,.212],[-.038,1.52,.232],[.038,1.52,.232],'#613044');
   spot(0,1.311,.254,.028,.028,brass,8);
  }
  if(suit===31){
   shell([[1.64,.219,.184],[1.716,.198,.165],[1.768,.132,.135]],ivory);
   band(.833,.907,ivory);
   for(let s of sides)for(let i=0;i<3;i++){
    const x=s*(.151+.032*(i%2)),y=1.432-.198*i;
    scope(point(x,y,.012),x*2,0,0,()=>blossom(0,0,0,.056,brass,ivory));
   }
  }
  if(suit===32){
   for(let s of sides){
    trim(s*.179,1.69,0,1.28,woman?.058:.067,woman?accent:'#e83224',.032);
    trim(s*.208,1.687,s*.024,1.23,.011,brass,.04);
    trim(s*.119,1.12,s*.181,.308,.016,accent,.022);
    for(let i=0;i<3;i++){
     const x=s*(.069+.089*(i%2)),y=.929-.212*i;
     scope(point(x,y,.014),x*2,0,0,()=>blossom(0,0,0,.061,accent,ivory));
    }
   }
   band(1.055,1.128,'#9f2222');
   band(1.132,1.155,accent);
   band(.261,.323,accent);
   if(!woman){
    for(let s of sides)tri([0,1.329,.236],[s*.112,.984,.22],[s*.028,1.04,.24],'#ea2c23');
    blossom(0,1.328,.246,.142,'#c73324',brass);
    blossom(0,1.328,.269,.103,'#f44b2b',brass);
   }
  }
  if(custom){
   const pattern=custom[3]%4;
   if(pattern===0){
    for(const s of [-1,1])trim(s*.21,1.44,s*.034,1.32,.013,accent,.036);
    trim(-.16,1.12,.16,1.12,.008,accent,.031)
   }else if(pattern===1){
    for(const h of [1.16,1.206])trim(-.197,h,.197,h,.011,accent,.035);
    panel(.08,.161,1.31,1.388,.08,.161,accent,.04)
   }else if(pattern===2){
    for(let j=0;j<3;j++)trim(-.16+j*.04,1.31,-.126+j*.04,1.391,.009,accent,.033);
    trim(.08,1.158,.186,1.166,.013,accent,.033)
   }else{
    trim(-.167,1.45,.167,1.149,.021,accent,.035);
    trim(-.171,1.39,.16,1.09,.006,accent,.035);
    panel(-.177,-.065,1.095,1.194,-.177,-.065,accent,.033)
   }
  }
 }
 // The prop and the relaxed hand share a wrist transform. The other hand is free to wave.
 function keepsake(){
  if(suit===21||suit===24||suit===25){
   const school=suit===21, b=school?'#85502d':'#a27545';
   scope([-.048,.03,.076],-.36,-.14,.096,()=>{
    block(0,0,0,.242,.347,.027,b);
    block(0,0,.027,.214,.312,.024,ivory);
    if(school){
     block(0,0,.05,.244,.348,.014,'#576074');
     front(.059,.087,.06,.053,.129,ivory);
     for(let i=0;i<3;i++)front(.058,.117-i*.034,.062,.023,.016,ink);
     for(let i=-2;i<=2;i++)front(-.105,i*.061,.06,.029,.009,brass);
    }else{
     for(let i=0;i<5;i++)front(-.016,.084-i*.04,.041,.127+(i%2)*.043,.008,'#677873');
     block(0,.16,.044,.097,.048,.019,'#627e76');
    }
   });
  }else if(suit===22){
   scope([-.049,.045,.074],-.22,.03,-.147,()=>{
    block(0,0,0,.34,.218,.025,'#f1ce8a');
    tri([-.169,.109,.014],[0,-.019,.014],[.169,.109,.014],ivory);
    spot(0,.018,.016,.026,.027,'#b93325');
   });
  }else if(suit===23){
   rod([-.013,-.164,.022],[-.038,.22,.024],.017,'#bd803c',7);
   for(let j=0;j<4;j++){
    const u=j*.074,z=.024+.037*S(j*2);
    quad([-.034-u,.213-u*.2,z],[-.108-u,.198-u*.2,.024+.037*S((j+1)*2)],
     [-.108-u,.016-u*.2,.024+.037*S((j+1)*2)],[-.034-u,.03-u*.2,z],'#218263');
   }
  }else if(suit===26){
   rod([.034,-.166,.011],[-.124,.254,.034],.023,'#8c6743',6);
   bead([-.148,.258,.041],.106,.133,.039,'#9faead',10);
   spot(-.148,.258,.081,.082,.108,'#667c7b');
  }else if(suit===27||suit===30){
   const scroll=suit===30;
   scope([-.03,.025,.049],-.21,0,-.289,()=>{
    const len=scroll?.238:.317;
    rod([0,-len,0],[0,len,0],.062,scroll?ivory:'#d6e8df',10);
    rod([0,.04,0],[0,.103,0],.067,scroll?'#b41c1e':'#285473',10);
    if(scroll){
     for(let s of sides)tri([0,.078,.074],[s*.104,.122,.063],[s*.085,.033,.073],'#de4036');
    }else{
     for(let a of [-len,len-.031])rod([0,a,0],[0,a+.03,0],.064,'#50849a',10);
    }
   });
  }else if(suit===28){
   cord([[.106,-.187,0],[.092,-.073,0],[0,.015,0],[-.085,-.056,0],[-.119,-.197,0]],.015,'#9e6b33');
   shell([[-.355,0,0],[-.351,.128,.107],[-.248,.183,.126],[-.198,.192,.136,0,0,'#be8843'],[-.174,.201,.144,0,0,'#794825']], '#c99851');
   for(let i=-1;i<=1;i++)bead([i*.092,-.172+.013*i,0],.072,.077,.075,['#cd5338','#e8aa40','#8aa04d'][i+1]);
  }else if(suit===29){
   rod([.011,.345,.001],[-.072,-.562,.02],.016,'#926031',6);
   for(let j=-3;j<=3;j++)rod([-.074+j*.011,-.526,.02],[-.107+j*.037,-.839,.043],.015,j%2?'#ba883f':'#946531',5,.026);
   block(-.077,-.617,.023,.161,.037,.062,'#6f4b27');
  }else if(suit===31){
   rod([0,0,0],[-.065,-.142,0],.01,brass,5);
   scope([-.065,-.3,0],0,0,-.132*turn,()=>{
    shell([[-.169,0,0],[-.166,.094,.094,0,0,brass],[-.132,.096,.096,0,0,brass],
     [-.08,.151,.151],[.048,.165,.165],[.13,.108,.108],[.16,.094,.094,0,0,brass],[.162,0,0,0,0,brass]],'#eb3020',10);
    for(let j=-2;j<=2;j++){
     const a=j*tau/10;
     ribbon([[.098*S(a),-.131,.098*C(a)],[.155*S(a),-.079,.155*C(a)],[.17*S(a),.05,.17*C(a)],[.111*S(a),.13,.111*C(a)]],.006,brass);
    }
    rod([0,-.158,0],[0,-.231,0],.012,brass,6);
    rod([0,-.228,0],[0,-.363,0],.018,'#c62d20',7,.042);
   });
  }
 }
 // The hands, prop and torso share a local frame, including when the
 // reader tilts the page. No separate sprite or floating world anchor.
 function sheet(){
  const width=reading?.365:.44,depth=reading?.238:.263;
  for(const s of sides){
   const at=(x,y,z)=>pagePoint(reading,s,x,y,z);
   function panel(x1,x2,y,z1,z2,c){
    quad(at(x1,y,z1),at(x2,y,z1),at(x2,y,z2),at(x1,y,z2),c);
   }
   if(reading){
    panel(0,width,0,-depth,depth,'#1e5958');
    panel(.023,.328,-.002,-.204,.204,'#d8aa65');
    panel(.029,.322,-.004,-.198,.198,'#276560');
    if(s===1){
     panel(.075,.274,-.006,.069,.147,'#ffe3a1');
     panel(.11,.241,-.006,.029,.04,'#ffcc6d');
    }
    // Keep the ivory page block and the cover in the same hinge frame.
    const w=width-.015,h=depth-.014;
    for(const k of sides){
     quad(at(0,0,h*k),at(w,0,h*k),at(w,.045,h*k),at(0,.045,h*k),ivory);
     panel(.017,w,.046,k*.124,k*.135,'#806e57');
    }
    quad(at(w,0,h),at(w,.045,h),at(w,.045,-h),at(w,0,-h),'#d9bc8e');
    panel(0,w,.045,-h,h,ivory);
    for(let j=-2;j<=2;j++)panel(.061,.298,.047,j*.051,j*.051+.009,'#98795c');
    if(s===1)panel(.073,.11,.049,-.315,.032,'#c9482a');
   }else{
    panel(0,width,0,-depth,depth,'#236386');
    panel(.012,.41,.004,-.223,.223,'#b8dbde');
    panel(.022,.4,.007,-.211,.211,'#307494');
    for(let i=-2;i<=2;i++)panel(.041,.38,.011,i*.07,i*.07+.007,'#97c5d2');
    for(let i=1;i<=4;i++)panel(i*.084,i*.084+.008,.012,-.2,.2,'#b0dddf');
    const x=.216;
    for(let i=0;i<12;i++){
     const p=a=>at(x+.088*C(a),.015,.086*S(a));
     rod(p(i*PI/6),p((i+1)*PI/6),.0065,ivory,4);
    }
    rod(at(width,.008,-.268),at(width,.008,.268),.034,ivory,10);
    rod(at(0,0,depth),at(width,0,depth),.012,ivory,6);
   }
  }
 }
 function activity(){
  if(reading||study)sheet();
  if(plant)scope([.066*side,1.19,.511],0,0,.228*side,()=>{
   bead([0,-.045,0],.156,.126,.129,'#845134');
   for(const s of sides)cord([[s*.057,-.137,0],[s*.043,-.188,-.015],[s*.085,-.227,0]],.009,'#bc8746');
   for(let i=0;i<7;i++){
    const r=i*2.4,h=.232+(i%3)*.085;
    const t=[.2*S(r),h,.18*C(r)],e=[t[0]*1.75,h+.079,t[2]*1.75];
    const stem=[t[0]*.59,h*.71,t[2]*.59],tip=plus(t,[0,.111,0]);
    rod([0,.007,0],stem,.014,'#759739');
    for(let s of sides){
     const p=[t[0]+s*.125*C(r),h+.072,t[2]-s*.125*S(r)];
     tri(stem,p,tip,s===1?'#99ca37':'#287241');
     tri(tip,p,e,s===1?'#bbdc48':'#4fa441');
    }
    cord([stem,tip,e],.006,'#d9e578');
   }
  });
 }
 function satchel(){
  const leather='#9a4728';
  cord([[-.127,0,0],[-.127,.13,0],[.127,.13,0],[.127,0,0]],.025,'#54362c');
  block(0,-.22,0,.66,.46,.171,'#662f21');
  block(0,-.22,.06,.63,.42,.085,leather);
  block(0,-.108,.116,.66,.237,.045,'#be6431');
  for(const s of sides){
   block(.202*s,-.186,.147,.072,.388,.027,'#733c21');
   block(.202*s,-.21,.168,.085,.072,.029,brass);
   block(.202*s,-.211,.184,.054,.034,.018,'#603226');
   block(s*.324,-.23,.004,.02,.399,.129,'#904323');
   rod([s*.32,-.43,.107],[s*.32,-.017,.107],.009,'#dd9852',5);
  }
  block(0,-.027,.149,.562,.013,.013,'#e5a058');
  block(0,-.181,.149,.101,.044,.012,'#e7bf75');
 }
 function arm(s){
  // Rotate the two cut sleeves independently, carrying the wrist and palm.
  const carrying=!pose&&carried&&s<0, wave=!pose&&s===1?lift:0, sleeve=tee, w=puff||suit===30?1.15:1;
  const shoulder=[s*.293,1.568,0];
  const bag=pose==='carry'&&s===-side,point=pose==='guide'&&s===side;
  const pencil=study&&s===-side,cup=plant&&s===side;
  const grasp=reading?pagePoint(true,s,.291,-.033,-.078):
   pencil?[-side*.291,1.344,.468]:study?pagePoint(false,s,.356,-.043,-.061):
   plant?(cup?[side*.17,1.065,.508]:[-side*.07,1.204,.567]):null;
  const elbow=held?[s*(plant?.337:.402),pencil?1.294:cup?1.22:1.262,.133]:
   point?[s*.59,1.45,.114]:bag?[s*.378,1.239,-.17]:walking?[s*.363,1.235,s*side*.129]:
   plus(shoulder,[s*.342*S(.267+1.237*wave),-.342*C(.267+1.237*wave),travel?.13*s*side:.037+.044*wave]);
  const angle=-.028+3.004*wave+.186*wave*S(5*PI*d);
  const goal=point&&style.aim&&localPoint(style.aim);
  const aim=point&&(goal?unit(minus(goal,elbow)):[s*.933,.201,.3]);
  const wrist=held?plus(grasp,[s*.043,-.013,-.086]):point?plus(elbow,mul(aim,.306)):bag?[s*.476,.967,-.16]:
   walking?[s*.36,1.038,s*side*.361]:
   plus(elbow,carrying?[-.022,-.182,.223]:[s*.278*S(angle),-.278*C(angle),travel?.15*s*side:.095+.025*wave]);
  bead(shoulder,.111*w,.112*w,.119*w,sleeve);
  rod(shoulder,elbow,.113*w,sleeve,9,.095*w);
  if(short){
   rod(joint(shoulder,elbow,.74),elbow,.11,suit===8?accent:tone(sleeve,.89),9,.113);
  }
  const fore=short?flesh:sleeve;
  bead(elbow,.095*w,.096*w,.097*w,fore);
  rod(elbow,suit===30?joint(elbow,wrist,.945):wrist,.096*w,fore,9,(suit===30?.138:.063)*w);
  if(!short){
   const cuff=([12,23,26,29,32].includes(suit)||silk)?accent:suit===14?ivory:tone(sleeve,.84);
   if(suit===30)rod(joint(elbow,wrist,.81),wrist,.163,accent,9,.174);
   else rod(joint(elbow,wrist,.79),wrist,.089*w,cuff,8,.078*w);
  }
  if(suit===29||suit===27)rod(joint(shoulder,elbow,.51),joint(shoulder,elbow,.67),.113,accent,8,.11);
  if(formal||choice===84||choice>=87&&choice<=92){
   const hue=formal?brass:choice===84?'#2c442f':choice===89?ivory:accent;
   rod(joint(shoulder,elbow,.398),joint(shoulder,elbow,.534),.117,hue,10,.113);
   if(formal||choice===91)rod(joint(elbow,wrist,.633),joint(elbow,wrist,.721),.092,hue,10,.09)
  }
  if(carrying)scope(plus(wrist,[-.025,-.068,.025]),0,0,0,keepsake);
  if(suit===12){
   cord([plus(shoulder,[s*.069,.064,.068]),plus(elbow,[s*.022,0,.095]),plus(wrist,[s*.016,0,.062])],.014,accent);
  }
  if(suit===8)for(let j of [.2,.51])rod(joint(shoulder,elbow,j),joint(shoulder,elbow,j+.117),.119,accent,8,.111);
  if(bag)scope(plus(wrist,[s*.025,-.185,.009]),s*1.355,0,s*.042,satchel);
  if(held||bag||point){
   const palm=grasp||plus(wrist,point?mul(aim,.071):[s*.021,-.068,0]);
   bead(palm,.075,.062,.075,flesh);
   if(pencil){
    const tip=pagePoint(false,s,.119,.02,.026);
    const top=joint(palm,tip,-.811);
    rod(top,joint(palm,tip,.84),.018,'#e6a332',6);
    rod(joint(palm,tip,.83),tip,.019,ink,6,.002);
    rod(top,joint(palm,tip,-.62),.02,'#b83e29',6);
   }
   if(point)rod(palm,plus(palm,mul(aim,.171)),.032,flesh,7,.019);
   const thumb=held&&!plant&&!pencil?pagePoint(reading,s,reading?.301:.362,reading?.071:.045,-.035):
    plus(palm,[s*.032,.054,.043]);
   rod(plus(palm,[s*.045,0,0]),thumb,.032,flesh,6,.028);
   bead(thumb,.033,.029,.041,flesh,6);
   for(let i=0;i<3;i++){
    const a=plus(palm,held?[-s*.022,-.033+i*.027,.042]:[0,-.038,.04*(i-1)]);
    const end=plus(a,held?[-s*.053,.01,.026]:[s*.049,.014,.009]);
    rod(a,end,.021,flesh,6,.016);
   }
   return;
  }
  scope(wrist,s*(.97-.97*wave),-.25*C(angle),s*(angle-PI)+.146*wave*S(5*PI*d),()=>{
   bead([0,.051,0],.079,.097,.052,flesh);
   const spread=.23+.77*wave;
   for(let i=0;i<4;i++){
    const x=.036*(i-1.5),y=[.184,.201,.194,.169][i]-(1-wave)*.056;
    rod([x,.096,.005],[x*(1+.55*spread),y,.015+.041*(1-wave)],.022,flesh,6,.016);
   }
   rod([-.051*s,.04,.019],[-s*(.079+.048*wave),.116,.036],.029,flesh,7,.018);
  });
 }
 // Body and head use different age proportions but share the same two-unit footprint.
 const hatHeight=newCap?(choice===116?.2:.075):service?(choice===88?.24:grade||choice>=89&&choice<=91?.15:.071):({22:.064,23:.064,25:.091,26:.251,27:.083,29:.064,30:.125})[suit]||0;
 const head=(pose?(kid?.921:young?.665:prime?.582:mid?.595:.644):
  (kid?.91:young?.671:prime?.678:mid?.692:.718))*(headwear?.945:1);
 const tall=(2-head*(kid?.836:.806))/1.744;
 const broad=pose?(kid?.74:young?(woman?.656:.684):woman?.752:prime?.858:mid?.876:.802):
  (kid?.768:mid||elder?.775:woman?.682:prime?.76:.731);
 const heightFactor=2/(2+head*hatHeight);
 size(broad*heightFactor,tall*heightFactor,broad*heightFactor,()=>{
  shoesAndLegs();
  const lean=stanceOf.lean+(elder?(pose?.103:.068):.005);
  scope([0,hipY,0],stanceOf.twist+.122*turn,lean,stanceOf.roll-.03*turn,()=>scope([0,-1,0],0,0,0,()=>{
   body();
   if(held)activity();
   for(let s of sides)arm(s);
   const direction=style.aim?.449:pose==='guide'?.228:travel?.076:study?-.047:plant?.05:0;
   scope([0,1.749+(grown?.39:.334)*head/tall,.038],pose?side*direction+.1*turn:-.095+.302*turn,
    (held?.297-lean:walking?-.163:style.aim?.071:-.083)-.097*turn,(study?-.102:plant?.031:-.035)+.117*turn,()=>{
    size(head/broad,head/tall,head/broad,face);
   });
  }));
 });
}
 return {outfits,hairChoices,avatar};
}
