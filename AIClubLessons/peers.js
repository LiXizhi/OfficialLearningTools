// A single, manually paired DataChannel. Only a layout and tile operations
// travel between the desks. The owner serializes edits, including collisions.
let room=null;
function peerActive(){return !!room}
function sendTile(i,type){
    const p=room;
    if(p?.live&&p.dc?.readyState==='open')p.dc.send(JSON.stringify({i,type}));
}
function personalState(){
    return room?.draft?{...state,...room.draft}:state;
}
function disconnect(text='已结束联机'){
    const p=room;if(!p)return;
    room=null;clearTimeout(p.timer);p.dc?.close();p.rtc.close();
    if(p.draft)Object.assign(state,p.draft);
    clearRoute();undo=[];redo=[];select(state.week);
    $('#pair').textContent='同桌联机';closeSheet();showMessage(text);
}
function watch(p,dc){
    p.dc=dc;
    dc.onopen=()=>{
        if(p!==room)return;
        if(p.owner)dc.send(JSON.stringify({grid:state.grid}));
        p.live=p.owner;clearTimeout(p.timer);closeSheet();
        log('peer',p.owner?'邀请同桌':'加入同桌');persist();
        $('#pair').textContent='同桌在线 · 退出';showMessage('已连上同桌，试着一起搭建吧');
    };
    dc.onclose=()=>{if(p===room)disconnect('同桌已离开')};
    dc.onmessage=e=>{
        if(p!==room||typeof e.data!=='string'||e.data.length>2500)return;
        try{
            const {i,type,grid}=JSON.parse(e.data);
            if(!p.owner&&!p.live&&validGrid(grid)){
                const {grid:own,home,product,price,rule,fair}=state;
                p.draft={grid:own,home,product,price,rule,fair};p.live=true;
                Object.assign(state,{grid,home:'',product:'',price:5,rule:'',fair:''});
                undo=[];redo=[];clearRoute();refresh();return;
            }
            if(!p.live||!Number.isInteger(i)||i<0||i>=100||i===pier||typeof type!=='string'||!Object.hasOwn(tiles,type))return;
            if(p.owner)sendTile(i,type);
            if((state.grid[i]||'clear')===type)return;
            if(type==='clear')delete state.grid[i];else state.grid[i]=type;
            clearRoute();undo=undo.filter(x=>x.i!==i);redo=[];
            log('visit','伙伴放置'+tiles[type]);refresh();persist();
        }catch{/* Ignore malformed packets. */}
    };
}
async function pairWith(owner,input){
    if(!window.RTCPeerConnection)throw Error('浏览器不支持联机，请轮流试玩');
    const rtc=new RTCPeerConnection({iceServers:[]});
    const p=room={rtc,owner};
    $('#pair').textContent='联机中…';
    p.timer=setTimeout(()=>{if(room===p)disconnect('邀请已过期，请重新邀请或轮流试玩')},180000);
    rtc.onconnectionstatechange=()=>{if(room===p&&['failed','closed','disconnected'].includes(rtc.connectionState))disconnect('连接断开，请重新邀请')};
    function description(code,type){
        const sdp=atob(code.trim());
        if(sdp.length>12000||!sdp.includes('m=application ')||/^m=(?!application )/m.test(sdp))throw Error();
        return {type,sdp};
    }
    try{
        if(owner)watch(p,rtc.createDataChannel('wind-isle'));
        else{
            rtc.ondatachannel=e=>{if(p===room&&!p.dc&&e.channel.label==='wind-isle')watch(p,e.channel);else e.channel.close()};
            await rtc.setRemoteDescription(description(input,'offer'));
        }
        await rtc.setLocalDescription(owner?await rtc.createOffer():await rtc.createAnswer());
        if(rtc.iceGatheringState!=='complete')await new Promise(r=>{
            const t=setTimeout(r,5000);
            rtc.onicegatheringstatechange=()=>{if(rtc.iceGatheringState==='complete'){clearTimeout(t);r()}};
        });
        if(p!==room)return;
        p.code=btoa(rtc.localDescription.sdp);
        p.join=async code=>{await rtc.setRemoteDescription(description(code,'answer'));p.wait=true};
        pairDialog();
    }catch{if(p===room)disconnect('未能建立连接，请检查邀请码和网络')}
}
function pairDialog(){
    const p=room;
    if(!p){
        modal('邀请一位同桌','<p>默认自己玩。两台电脑在同一网络时，可互换连接码。只交给身边认识的同桌，连接码可能包含网络地址。只共享岛上布局，双方可修改，名字、记录和评价各自保留。</p><button id="offer" class="primary">邀请同桌来我的岛</button><label>或粘贴同桌的邀请码<textarea id="code" maxlength="18000"></textarea></label><button id="join">去同桌的岛</button><p>网络不支持时，可以在两台电脑间交换座位，轮流试玩。</p>');
        const begin=owner=>{
            if(room)return;
            const code=$('#code').value;
            if(!owner&&!code.trim())return showMessage('请粘贴同桌的邀请码');
            modal('准备联机','<p>正在收集局域网连接信息…</p>');
            pairWith(owner,code).catch(e=>showMessage(e.message));
        };
        $('#offer').onclick=()=>begin(true);$('#join').onclick=()=>begin(false);return;
    }
    modal(p.live?'正在一起搭建':'同桌联机',(!p.live&&p.code?
        '<label>'+(p.owner?'把邀请码交给同桌':'把回执码交还给邀请人')+'<textarea id="out" readonly>'+esc(p.code)+'</textarea></label><button id="copy">选中连接码，按 Ctrl+C 复制</button>'+
        (p.owner&&!p.wait?'<label>同桌的回执码<textarea id="code" maxlength="18000"></textarea></label><button id="answer" class="primary">连接</button>':'<p>等待连接…</p>'):'')+
        '<p>'+(p.owner?'同桌对布局的修改会留在你的岛上。':'离开前可以保存共同作品。离开后恢复自己的岛。')+'</p><button id="leave">结束联机</button>');
    if($('#copy'))$('#copy').onclick=()=>$('#out').select();
    if($('#answer'))$('#answer').onclick=async()=>{
        try{await p.join($('#code').value);if(p===room&&!p.live)pairDialog()}catch{showMessage('请检查回执码是否完整')}
    };
    $('#leave').onclick=()=>disconnect();
}
$('#pair').onclick=pairDialog;
window.addEventListener('pagehide',()=>{if(room)disconnect()});
