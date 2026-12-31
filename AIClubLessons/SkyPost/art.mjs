// Small vector scene for the fictional postal world. No outside assets.
export function island(){
 const rect=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>';
 const poly=(points,c)=>'<polygon points="'+points+'" fill="'+c+'"/>';
 const cube=(x,y,w,d,h,t,l,r)=>{
    const a=x+w,b=y+w/2,c=x-d,e=y+d/2,m=a-d,n=b+d/2;
    return poly([x,y,a,b,m,n,c,e].join(' '),t)+poly([c,e,m,n,m,n+h,c,e+h].join(' '),l)+poly([m,n,a,b,a,b+h,m,n+h].join(' '),r);
 };
 const grass=(x,y,n=1)=>'<g transform="translate('+x+' '+y+') scale('+n+')">'+
 cube(0,0,65,57,19,'#aade62','#885857','#573e5d')+cube(0,-3,65,57,8,'#c6ee70','#7bc657','#419d77')+
 cube(7,70,20,17,8,'#8a6653','#704c55','#453856')+'</g>';
 const tree=(x,y,n=1)=>'<g transform="translate('+x+' '+y+') scale('+n+')">'+cube(0,0,5,5,10,'#754852','#9b5745','#623d40')+
 [0,1,2].map(i=>cube(0,-11-i*11,14-3*i,14-3*i,11,['#5edb8e','#8be78c','#bcf67a'][i],'#31af76','#158273')).join('')+'</g>';
 const cloud=(x,y,s)=>'<g transform="translate('+x+' '+y+') scale('+s+')" opacity=".7">'+rect(0,0,53,6,'#fff')+rect(9,-6,35,6,'#fff')+rect(17,-12,16,6,'#fff')+'</g>';
 return '<svg viewBox="0 0 360 240" xmlns="http://www.w3.org/2000/svg" aria-label="云上邮局概念图，旗塔和小小的邮递飞船">'+
 cloud(44,71,1.1)+cloud(290,42,.8)+cloud(130,16,.7)+cloud(274,187,1.8)+
 grass(310,82,.62)+tree(300,96,.6)+tree(319,99,.76)+grass(68,145,.58)+tree(76,163,.75)+
 '<path d="M73 144 Q93 87 175 114 T306 77" fill="none" stroke="#fff" stroke-dasharray="5 5" stroke-width="2"/>'+
 '<g transform="translate(-105 -56) scale(1.6)">'+grass(190,97)+tree(150,118,.75)+tree(225,123,.88)+
 cube(190,80,27,29,35,'#fff','#fff1c5','#ffc56b')+cube(190,77,28,30,7,'#ffbe58','#e45739','#bc403d')+
 cube(190,70,23,24,8,'#ffdf79','#ff8850','#d85342')+cube(190,65,16,17,9,'#ffe28a','#ff9d4e','#eb6941')+
 rect(184,40,2,30,'#28476b')+rect(186,40,16,10,'#ff6841')+
 '<g transform="translate(167 108) skewY(26)">'+rect(0,0,14,18,'#234778')+rect(3,3,8,6,'#84dbef')+'</g>'+
 '<g transform="translate(194 111) skewY(-26)">'+rect(0,0,18,10,'white')+'<path d="M0 0L9 6L18 0" fill="none" stroke="#ee6947" stroke-width="1.4"/></g>'+
 cube(166,135,11,9,3,'#ffefae','#d7ba77','#c99860')+tree(211,139,.62)+'</g>'+
 '<g transform="translate(77 83) rotate(-9)">'+rect(0,0,38,6,'#173668')+rect(-6,-3,17,3,'#fff')+rect(28,-3,17,3,'#fff')+rect(8,4,23,12,'#ffac42')+rect(13,7,13,4,'#28628b')+
 rect(11,16,17,11,'#fff')+'<path d="M11 16L19 22L28 16" stroke="#f86a47" stroke-width="2" fill="none"/></g>'+
 cloud(67,211,1.1)+cloud(269,217,.9)+'</svg>';
}
export function map(){
 return `<svg viewBox="0 0 660 210" aria-label="第十周的两条测试航路示意图">
 <defs><pattern id="dots" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="#c4dfeb"/></pattern></defs>
 <rect width="660" height="210" fill="url(#dots)"/>
 <path d="M75 103L301 42L584 103" stroke="#ed7742" stroke-dasharray="7 5" stroke-width="4" fill="none"/>
 <path d="M75 103L289 160L584 103" stroke="#098579" stroke-width="5" fill="none"/>
 <g font-size="14" font-weight="700" text-anchor="middle" fill="#183753">
 ${[[75,103,'邮局'],[301,42,'北岛'],[584,103,'灯塔'],[289,160,'南岛']].map(([x,y,t])=>`<circle cx="${x}" cy="${y}" r="27" fill="#1c4e80"/><text x="${x}" y="${y+5}" fill="white">${t}</text>`).join('')}
 <text x="176" y="57">2 格</text><text x="457" y="54" fill="#ad441f">3 格 + 逆风 4 格</text>
 <text x="175" y="164">3 格</text><text x="456" y="160">4 格</text>
 <text x="324" y="108" fill="#1a6482">本单电量上限 8 格</text></g></svg>`;
}
