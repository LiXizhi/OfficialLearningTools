// Comparison is local and optional. A reference never enters the observation
// prompt, a teacher's official record, a sample export or the child's grades.
let referencePack=null;
const normTasks=['家旁地标齐备','定价在预算内','码头与小店连通','摊位和彩旗齐备'];
const normContext={individual:'未记录联机或 AI 求助',pair:'同桌参与',ai:'向 AI 求助','pair-ai':'同桌与 AI 参与'};
function normDescription(r){
    const {week,context,metric,value,rate,low,high}=r;
    const contextLabel=normContext[context.replace(/-explained$/,'')]+(context.endsWith('-explained')?' · 有补充自述':'');
    const source='第 '+week+' 周 · '+contextLabel+' · '+r.n+' 人 / '+r.sites+' 校';
    let label,result,typical;
    if(metric==='first'||metric==='retry'){
        label=normTasks[week-1]+' · '+(metric==='first'?'首次尝试':'首次未达成后的下一次尝试');
        result=value===2?'本次达成':'本次未达成';
        typical='同组在这次尝试中达成的比例约 '+rate+'%';
    }else if(metric.startsWith('tag')){
        label=indicators[+metric.slice(3)];
        result=value===2?'做到':'正在做到';
        typical='同组有相关证据的观察中，约 '+rate+'% 记录为“做到”';
    }else{
        const firstLayer=metric.startsWith('ability');
        const labels=firstLayer?clubStages:['','认知阶','实践阶','创造阶'];
        label=firstLayer?clubSkills[+metric.slice(7)-1]:forces[+metric.slice(5)-1];
        result='本次观察 · '+labels[value];
        typical='同组中间一半的表现范围 · '+labels[low]+(high!==low?' 至 '+labels[high]:'');
    }
    return '<article class="aiNote"><b>'+label+'</b><p>'+result+'。'+typical+'</p><small>'+source+'</small></article>';
}
function normReport(s,mode){
    const rows=ClubNorms.compare(s,referencePack);
    const header='<h3>常模参照 · 首月试点</h3>';
    if(!rows.length)return header+'<p>'+(referencePack?'当前版本 '+esc(referencePack.version)+' 没有与本次观察匹配的有效组。':'尚未载入合格的参考样本。')+
        '仅呈现个人成长，不推算群体位置。</p>';
    const groups=[['第一层 · 综合能力',r=>r.metric.startsWith('ability')],
        ['第二层 · 四力与素养指标',r=>r.metric.startsWith('force')||r.metric.startsWith('tag')],
        ['第三层 · 任务行为',r=>['first','retry'].includes(r.metric)]];
    return header+'<p>本地参考版本 '+esc(referencePack.version)+' · 仅对照同一周、同一观察条件的样本。比例描述群体行为，不代表个人百分位。单次表现不改变稳定等级。</p>'+
        groups.map(([label,keep])=>{
            const selected=rows.filter(keep);
            return '<details '+(mode==='me'?'':'open')+'><summary>'+label+'</summary>'+
                (selected.length?selected.map(normDescription).join(''):'<p>暂无可比证据，继续观察。</p>')+'</details>';
        }).join('');
}
function referenceControls(){
    return `<details id="study"><summary>常模研究与本机参照</summary>
        <p>默认不上传。每周只记录第一次尝试及未达成后的第一次复试。样本按参与条件分开，缺少证据时留空。每组至少 ${ClubNorms.minN} 人、${ClubNorms.minSites} 校，且任一学校不超过一半。</p>
        <p id="refState">${referencePack?'当前本机版本 '+esc(referencePack.version):'暂无参考包'}。只载入来源可信、适用本课程的汇总文件。</p>
        <div class="row"><button id="loadRef">载入常模包</button><button id="forgetRef">移除本机参照</button></div>
        <input id="refFile" type="file" hidden style="display:none" accept=".json">
        <p>样本文件包含本人的任务结果、参与条件及有证据的能力和指标编码。不含姓名、账号、作品、聊天、日期或自述。请按个人学习资料保管。</p>
        <label><input id="studyConsent" type="checkbox" style="display:inline;width:auto"> 已获授权，导出用于本次研究</label>
        <button id="sampleOut" disabled>仅下载本人的研究样本</button></details>`;
}
function bindReferenceControls(){
    $('#loadRef').onclick=()=>$('#refFile').click();
    $('#forgetRef').onclick=()=>{
        referencePack=null;persist(false);$('#refState').textContent='已移除本机参照，个人成长记录保留。';
    };
    $('#refFile').onchange=async e=>{
        const input=e.target,f=input.files[0];
        input.value='';
        if(!f)return;
        try{
            if(f.size>100000)throw Error();
            const pack=ClubNorms.reference(JSON.parse(await f.text()));
            if(!input.isConnected||!$('#sheet').open)return;
            referencePack=pack;persist(false);$('#refState').textContent='已载入 '+pack.version+' · 可在成长册查看匹配结果。';
        }catch{if(input.isConnected)$('#refState').textContent='文件不匹配或样本不满足门槛，原有设置未变。'}
    };
    $('#studyConsent').onchange=e=>$('#sampleOut').disabled=!e.target.checked;
    $('#sampleOut').onclick=()=>{
        if(!$('#studyConsent').checked)return;
        const data=ClubNorms.sample(state);
        if(!Object.keys(data.cells).length)return showMessage('暂无可用的本次研究记录。');
        file('风屿小镇-研究样本.json',JSON.stringify(data,null,2),'application/json');
        $('#studyConsent').checked=false;$('#sampleOut').disabled=true;
    };
}
