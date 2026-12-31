const text=(x,y,s,c='#1d3446',sz=15,b=600)=>`<text x="${x}" y="${y}" fill="${c}" font-size="${sz}" font-weight="${b}" text-anchor="middle">${s}</text>`;
const open=(w,h,title)=>`<svg xmlns="http://www.w3.org/2000/svg" role="group" aria-label="${title}" viewBox="0 0 ${w} ${h}" font-family="Segoe UI,Microsoft YaHei,sans-serif">`;
const jump=(id,title,body)=>`<g data-jump="${id}" tabindex="0" role="link" aria-label="${title}"><title>${title}</title>${body}</g>`;
export function radar(axes,previous=null){
 const unified=axes.length===10;
 const order=unified?[2,6,7,8,9,5,4,3,0,1]:[2,1,3,4,5,0],r=order.map(i=>axes[i]);
 const labels=unified?[[335,21],[500,64],[570,145],[570,245],[500,326],[335,369],[170,326],[100,245],[100,145],[170,64]]:[[335,20],[526,108],[526,239],[335,327],[144,239],[144,108]];
 const cy=unified?195:173,unit=unified?24:21;
 const p=(i,v)=>[335+Math.sin(i*2*Math.PI/r.length)*v*unit,cy-Math.cos(i*2*Math.PI/r.length)*v*unit].map(Math.round);
 const pts=vs=>vs.map((v,i)=>p(i,v).join(',')).join(' ');
 let art=open(670,cy*2+4,'点击维度查看测评依据');
 for(let j=6;j>=1;j--)art+='<polygon points="'+pts(r.map(()=>j))+'" fill="'+(j%2?'#f7fafb':'#fff')+'" stroke="#d5e0e8"/>';
 for(let i=0;i<r.length;i++)art+='<path d="M335 '+cy+' L'+p(i,6).join(' ')+'" stroke="#cedae5"/>';
 art+='<polygon points="'+pts(r.map(t=>t.stable))+'" fill="#14a793" fill-opacity=".23" stroke="#058a7c" stroke-width="2.8" stroke-linejoin="round"/>';
 if(previous!==null){
   const values=r.map(a=>a.history[previous]);
   for(const [i,v] of values.entries()){
     if(!v)continue;
     const [x,y]=p(i,v),next=(i+1)%r.length;
     if(values[next])art+='<path d="M'+x+' '+y+' L'+p(next,values[next]).join(' ')+'" stroke="#6572c3" stroke-width="2.2" stroke-dasharray="5 3" fill="none"/>';
     art+='<circle cx="'+x+'" cy="'+y+'" r="7.6" fill="white" stroke="#6572c3" stroke-width="2"/>';
   }
 }
 r.forEach((a,i)=>{
  const [x,y]=p(i,a.stable),[u,v]=p(i,a.peak),[l,b]=labels[i];
  const subject=a.group==='学科应用',ink=subject?'#514ca8':'#007a6e';
  const ring=previous===null&&a.peak>a.stable?`<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="#cd7822" stroke-width="1.8" stroke-dasharray="3 3"/><circle cx="${u}" cy="${v}" r="5" fill="#fff" stroke="#d98226" stroke-width="2.5"/>`:'';
  const size=unified?18:16;
  art+=jump(a.axis,a.axis+'，查看测评依据',ring+`<line x1="${x}" y1="${y}" x2="${l}" y2="${b}" stroke="transparent" stroke-width="${unified?38:26}"/><circle cx="${x}" cy="${y}" r="5.6" fill="${ink}" stroke="#fff" stroke-width="1.7"/><rect x="${l-71}" y="${b-17}" width="142" height="34" rx="9" fill="${subject?'#f4f3ff':'#fff'}" stroke="${subject?'#d9d6f5':'#e3e9ec'}"/>`+text(l-17,b+6,a.axis,subject?ink:'#203849',size)+text(l+43,b+6,'L'+a.stable,ink,size,700));
 });
 for(let j=1;j<=6;j++)art+=text(324,cy+4-unit*j,j,'#718698',11,500);
 return art+'</svg>';
}
export function network(files){
 const dims=files.filter(f=>f.level===2);
 const sources=files.filter(f=>f.level===3);
 let graph=open(790,540,'六项核心能力与第三层信源'),nodes='';
 const dimY=i=>51+87*i,srcY=i=>21+31*i;
 dims.forEach((d,i)=>{
   const y=dimY(i);
   nodes+=jump(d.id,d.name,`<rect x="15" y="${y-21}" width="142" height="42" rx="11" fill="#116f63"/>`+text(86,y+6,d.name,'white',17));
   d.sources.forEach((path,j)=>{
     const z=srcY(sources.findIndex(f=>f.path===path));
     graph+=`<path d="M157 ${y} C310 ${y} 390 ${z} 529 ${z}" data-edge="${d.id}|${sources.find(f=>f.path===path).id}" fill="none" stroke="${j<d.evidence.length?'#4a998d':'#a2b5cd'}" stroke-width="${j<d.evidence.length?2:1.4}" ${j<d.evidence.length?'':'stroke-dasharray="5 4"'}/>`;
   });
 });
 sources.forEach((s,i)=>{
   const y=srcY(i);
   nodes+=jump(s.id,s.name,`<rect x="529" y="${y-13}" width="246" height="26" rx="6" fill="#fff9f1" stroke="#edd4b5"/>`+text(652,y+5,s.name.replace('-',' · '),'#814824',15,500));
 });
 return graph+nodes+'</svg>';
}
// One representative observation for each grade and ability. An empty
// position indicates no designated observation, never a score of zero.
export function yearMap(axes,files,marks){
 let graph=open(820,43+axes.length*60,'每个学年各维度的代表证据');
 const x=j=>166+j*118;
 for(const [j,g] of Array.from('一二三四五六').entries())graph+=text(x(j),23,g+'年级','#617387',14);
 axes.forEach((a,i)=>{
  const y=63+i*60;
  graph+='<path d="M80 '+y+'H760" stroke="#c8dcd7" stroke-width="2"/>';
  graph+=jump(a.axis,a.axis,`<rect x="5" y="${y-17}" width="89" height="34" rx="9" fill="${a.group==='学科应用'?'#514ca8':'#126c61'}"/>`+text(49,y+5,a.axis,'white',15));
  for(let j=0;j<6;j++){
    const m=marks.filter(t=>t.grade===j+1&&t.axis===i).sort((a,b)=>b.level-a.level)[0];
    if(!m){graph+=text(x(j),y-4,'—','#899ea2');continue}
    const f=files.find(f=>f.id===m.id);
    graph+=jump(m.id,f.name,`<rect x="${x(j)-55}" y="${y-17}" width="110" height="34" rx="7" fill="#fff9ef" stroke="#eccfa5"/>`+text(x(j),y+5,f.name.split('-').slice(1).join('-').slice(0,8),'#824f2b',13));
  }
 });
 return graph+'</svg>';
}
