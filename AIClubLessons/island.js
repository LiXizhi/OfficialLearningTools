// Draw the island and palette from the same small set of isometric parts.
function islandArt(canvas){
 const c=canvas.getContext('2d'), tw=38, th=20;
 function polygon(pts,color){
    c.beginPath(); pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y)); c.closePath(); c.fillStyle=color;c.fill();
 }
 function line(pts,col,w=2){
    c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.lineWidth=w;c.lineJoin=c.lineCap='round';c.strokeStyle=col;c.stroke();
 }
 function box(x,y,z,w,d,h,colors){
    const p=(a,b,k)=>[(a-b)*tw,(a+b)*th-k];
    polygon([p(x,y+d,z),p(x+w,y+d,z),p(x+w,y+d,z+h),p(x,y+d,z+h)],colors[1]);
    polygon([p(x+w,y,z),p(x+w,y+d,z),p(x+w,y+d,z+h),p(x+w,y,z+h)],colors[2]);
    polygon([p(x,y,z+h),p(x+w,y,z+h),p(x+w,y+d,z+h),p(x,y+d,z+h)],colors[0]);
 }
 const leaf=['#a6df62','#64b45c','#328568'], fir=['#65cf91','#2caa82','#247269'], oak=['#ffda86','#cf8954','#995941'],
 cream=['#fff9da','#ffe9ae','#efbb85'], red=['#ff9271','#ec6045','#bb4240'],sky=['#c5f4fb','#6fcbe3','#5491b0'],dark=['#4b7694','#345276','#233f5b'];
 function ellipse(x,y,a,b,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,0,0,2*Math.PI);c.fill()}
 function pennant(col){
    box(-.035,-.035,0,.07,.07,62,oak);polygon([[0,-62],[30,-55],[0,-42]],col);ellipse(0,-63,4,4,'#ffe58b');
 }
 function part(type, i=0){
    if(!type)return;
    if(type==='road'){
        box(-.50,-.50,0,1,1,2,['#ffe2a3','#dfb476','#ca9955']);
        line([[-17,3],[-11,6],[-6,3]],'#efc98e',2);
        line([[10,-7],[16,-4]],'#fff2c3',3);return;
    }
    ellipse(3,2,24,10,'#326b6735');
    if(type==='tree'){
        const cl=i%3?fir:leaf;
        box(-.08,-.08,0,.16,.16,32,oak);
        for(let j=0;j<3;j++){
            let s=(.36-j*.075)*(i%4===0?.87:1);
            box(-s,-s,17+j*15,2*s,2*s,18,cl);
        }
        if(i%3===0){ellipse(-10,-28,4,4,'#ff7b4a'); ellipse(8,-39,4,4,'#ffba50')}
    }else if(type==='flower'){
        box(-.35,-.35,0,.7,.7,7,leaf);
        for(const [x,y,col] of [[0,3,'#ff775a'],[12,-5,'#fff'],[-12,-5,'#ffce4b'],[0,-10,'#fff']]){
            line([[x,y-4],[x,y-14]],fir[2],3);ellipse(x,y-16,5,5,col);ellipse(x,y-16,2,2,'#ffb323');
        }
    }else if(type==='flag'){
        box(-.22,-.22,0,.44,.44,7,cream);pennant('#ff6553');
    }else if(type==='clear'){
        box(-.36,-.22,0,.45,.44,26,red);box(.09,-.22,0,.27,.44,26,cream);
    }else if(type==='home'){
        box(-.41,-.41,0,.82,.82,42,cream);
        polygon([[-37,-41],[0,-22],[-19,-62]],cream[1]);
        polygon([[-37,-42],[-19,-68],[18,-88],[0,-62]],red[0]);
        polygon([[-19,-68],[18,-88],[37,-43],[0,-22]],red[1]);
        line([[-37,-42],[-19,-68],[0,-22],[37,-43]],red[2],4);
        box(-.32,-.28,64,.14,.14,25,oak);
        box(-.35,-.31,87,.20,.20,5,cream);
        box(-.18,.405,0,.26,.035,25,dark);
        ellipse(-14,-4,1.7,1.7,'#ffc968');
        box(.415,-.2,13,.03,.38,15,sky);
        line([[16,-19],[16,-3]],'#fff4d0',2);
        ellipse(-17,-38,4,5,dark[1]);
    }else if(type==='shop'||type==='stall'){
        const col=type==='shop'?red:['#69d3ed','#289dac','#1a778f'];
        for(const u of [-.34,.3])for(const v of [-.34,.3])box(u,v,0,.06,.06,40,oak);
        box(-.39,-.39,0,.78,.78,13,oak);
        box(-.42,-.42,12,.84,.84,5,cream);
        for(let j=0;j<5;j++)box(-.28+j*.12,.10,17,.1,.11,6,j%2?leaf:red);
        for(let j=0;j<6;j++)box(-.48+j*.16,-.48,36,.16,.96,10,j%2?cream:col);
        if(type==='shop'){box(-.17,-.24,48,.47,.085,16,dark);ellipse(10,-51,5,5,'#ffd15b')}
    }
 }
 function icon(type){
    c.clearRect(0,0,128,128); c.save(); c.translate(64,93);c.scale(1.18,1.18); part(type);c.restore();
 }
 function center(i){const a=i%10,b=Math.floor(i/10);return [460+(a-b)*tw,131+(a+b)*th]}
 function hit(e){
    const r=canvas.getBoundingClientRect(),x=((e.clientX-r.left)/r.width*920-460)/tw,y=((e.clientY-r.top)/r.height*610-131)/th;
    const a=Math.round((x+y)/2),b=Math.round((y-x)/2);
    if(a>=0&&a<10&&b>=0&&b<10)return a+b*10;
    return -1;
 }
 function tag(x,y,label,bg='#183b4d'){
    c.font='bold 16px "Microsoft YaHei",sans-serif';const w=c.measureText(label).width+26;
    c.fillStyle=bg;c.beginPath();c.roundRect(x-w/2,y-16,w,31,12);c.fill();
    polygon([[x-6,y+13],[x+6,y+13],[x,y+21]],bg);
    c.fillStyle='white';c.textAlign='center';c.fillText(label,x,y+5);
 }
 function scene(grid,hover=-1,preview='',path=[],step=-1,labels={}){
    c.clearRect(0,0,920,610);
    for(let i=0;i<74;i++){
        const x=(i*827)%925,y=(i*709)%594+10;
        line([[x-14,y],[x-6,y+4],[x+1,y+1],[x+9,y+5]],i%3?'#ffffff60':'#278dab32',3);
    }
    c.save();c.translate(460,491-9*th);
    for(let j=0;j<3;j++){
        let r=416-j*13,s=r*th/tw;
        polygon([[0,30-s],[r,30],[0,30+s],[-r,30]],['#d9fff985','#8de4d8','#42b9b9'][j]);
    }
    c.restore();
    // Dock and small sailboat
    c.save();c.translate(...center(pier));
    for(let i=0;i<6;i++)box(-.35,.41+i*.27,-28,.70,.24,12,oak);
    for(let u of [-.42,.28])for(let v of [.62,1.8])box(u,v,-39,.15,.15,35,oak);
    c.restore();
    c.save();c.translate(187,449);ellipse(3,10,38,10,'#3098b366');
    polygon([[-32,-5],[33,-5],[17,12],[-21,12]],'#ab5543');line([[-32,-5],[33,-5]],'#fff0be',5);
    line([[0,-6],[0,-63]],dark[1],4);polygon([[4,-60],[30,-14],[4,-14]],'#fffbe7');polygon([[-4,-50],[-25,-14],[-4,-14]],'#ff7657');c.restore();
    for(let k=0;k<19;k++)for(let a=0;a<10;a++){
        const b=k-a;if(b<0||b>9)continue;
        let i=a+10*b;c.save();c.translate(...center(i));
        const grass=(a+b)%2?'#98d976':'#a7e083';
        box(-.505,-.505,-27,1.01,1.01,22,['#ffe29a','#efbb74','#ce8e56']);
        box(-.505,-.505,-7,1.01,1.01,7,[grass,'#80bb58','#669e57']);
        if(!grid[i]&&i%3===0){line([[-8,1],[-9,-2],[-7,0],[-4,-4]],'#69b669',2)}
        if(i===hover&&preview){
            polygon([[0,-20],[38,0],[0,20],[-38,0]],preview==='clear'?'#ff968f':'#fff5ae');
            line([[0,-20],[38,0],[0,20],[-38,0],[0,-20]],'#fff',3);
            c.globalAlpha=.7;part(preview,i);c.globalAlpha=1;
        }else part(grid[i],i);
        if(path.includes(i))ellipse(0,-5,6,4,'#ec8840');
        if(path[step]===i){
            box(-.3,-.22,3,.6,.44,18,red);box(-.1,-.2,21,.35,.4,12,sky);
            for(const x of [-10,9])ellipse(x,0,6,6,dark[2]);
        }
        c.restore();
    }
    let [x,y]=center(pier);tag(x-55,y+67,'⚓ 码头');
    for(const [type,label] of Object.entries(labels)){
        let key=Object.keys(grid).find(k=>grid[k]===type);
        if(!key||!label)continue;
        let [xx,yy]=center(+key);tag(xx,yy-(type==='home'?111:90),Array.from(label).slice(0,10).join(''));
    }
 }
 return {icon,scene,hit,center};
}
