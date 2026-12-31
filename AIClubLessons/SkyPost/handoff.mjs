// A separate mock observation protocol. These rows are not retroactive
// engine logs and do not change the original semester sample or rubric.
import {group,pct} from './study.mjs';
export const protocol='HANDOFF-SIM-02';
export const scenes=[
 ['E01','岛背面的旗','换到背面，缺口会不会消失','给另一个码头也加了背面标记'],
 ['E03','北线起雾','哪段路不能走','把禁飞段留在脑子里，交出的图只有近路','在岔口加上雾天走南线'],
 ['E04','三步航图','信封到了岔口怎么办','标了取信、选线和签收，没画封路时怎么选','给岔口补了封路标志和绕行箭头'],
 ['E05','形状交接台','不看颜色还认得门吗','给接班用的副本保留三角门和配对标志'],
 ['E06','空地址信封','没地址的信会掉进哪个箱','交接卡只有普通件的去向','给空地址画了通往退件槽的线'],
 ['E10','逆风的北线','电量表里少了什么','只写了今天走南线','标出逆风多花四格，超过八格就改线'],
 ['E12','退件申诉牌','误退的信交给谁','交的是没有值班人位置的第一稿','在副本上标明人工复核入口'],
 ['E13','双灯泊位','灯没有亮是谁先查','约好了绿灯出发，没有约定失联动作','只把灯放大，仍没有约定谁先检查']
];
export const sample=scenes.map(([source,title,condition,first,change],i)=>({
 source,title,condition,first,change,order:i%2?'先交图':'先查错',review:i!==7,
 published:i===0||i===3,repair:!change?null:i!==7
}));
export function simulateHandoffs(){
 let seed=52177;
 const draw=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 return Array.from({length:360},(_,i)=>{
   const baseline=draw()*.38-.19, gap=draw()*.42-.12;
   return {id:'H'+i,site:'校'+(1+i%6),rows:scenes.map(([source],j)=>{
     if(draw()<.023)return null;
     const review=draw()<.66+baseline+gap*.5;
     const published=draw()<.55+baseline-gap*.5;
     return {source,order:j%2?'先交图':'先查错',review,published,repair:published?null:draw()<.55+baseline};
   })};
 });
}
export function measures(rows){
 if(!Array.isArray(rows)||rows.length!==8||rows.some((r,i)=>!r||r.source!==scenes[i][0]||
    r.order!==sample[i].order||typeof r.review!=='boolean'||typeof r.published!=='boolean'||
    (r.published?r.repair!==null:typeof r.repair!=='boolean')))return null;
 const count=key=>rows.filter(r=>r[key]).length;
 const found=count('review'),ready=count('published');
 return {found,ready,repaired:count('repair'),chances:8-ready,gap:found-ready};
}
export function comparison(cohort=simulateHandoffs(),rows=sample){
 const me=measures(rows);
 if(!me)return null;
 const by=k=>group(cohort,p=>measures(p.rows)?.[k]);
 const review=by('found'),write=by('ready'),delta=by('gap');
 if(!review||!write||!delta)return null;
 const unusual=delta.values.filter(d=>d>=me.gap).length;
 const describe=g=>({low:g.low,high:g.high,median:g.values[Math.ceil(g.n/2)-1]});
 return {protocol,synthetic:true,me,review:describe(review),write:describe(write),delta:describe(delta),n:delta.n,
  sites:delta.sites,largest:delta.largest,unusual,rate:pct(unusual,delta.n)};
}
export const routes=[
 ['first','没等别人卡住就补了条件','把“需要先看到别人卡住”改成“在新场景已能提前补条件一次”。','隔周换成借书机，换一个接手的人，观察能否再次主动补上例外。'],
 ['after','看到对方停下才补上','保留“看到使用结果后能改”的判断。暂不推断他已能提前想到。','下次只给一次预览，先不演出失败，看他会不会自己试走。'],
 ['spoken','说得清楚，图上没留下','保留口头解释这项优势。优先核对从口述到图示这一步，暂缓对协作作判断。','给一枚可以直接放下的条件图标，看他能否不用画图完成交接。'],
 ['miss','看到停顿仍没能改好','降低对“看一次就能修好”的把握。先检查他是否知道例外会造成什么结果。','让孩子扮演接收者亲自走一遍，再选一个可行办法。'],
 ['skip','没玩、有人提示或结果不清楚','没有新增可判的独立证据，保留原记录。','等孩子自己想继续时再玩。不提醒补做。']
];
export function nextObservation(id){
 const row=routes.find(r=>r[0]===id);
 if(!row)throw Error('未知观察');
 return {protocol,synthetic:true,state:'演示预览，未写回',event:'N01',result:row[1],revision:row[2],next:row[3],
    referenceEligible:false,updateLevel:false};
}
