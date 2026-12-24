import {postBridgeMessage,listenBridgeMessages} from '../../../js/bridge/iframe_bridge.js';
import {stripStreamingQuickReplies} from '../../../js/chat/chat_quick_replies.js';

export function embedTutor(frame, onTurn, onReset, onVoice) {
    const pending=new Map();
    let available=false;
    function post(type,detail) {
        return postBridgeMessage(frame.contentWindow,type,detail,location.origin);
    }
    listenBridgeMessages(({event,message:m})=>{
        if (event.source!==frame.contentWindow || event.origin!==location.origin) return;
        if (m.type==='host:ready') {
            for (const request of pending.values()) request.end({error:'连接已重置，请确认当前课堂状态'});
            available=Array.isArray(m.capabilities) && m.capabilities.includes('tutor-world-v1');
            post('host:init',{});
            onReset(available);
        } else if (available && m.type==='host:tutor-world-result') {
            pending.get(m.requestId)?.end(m);
        } else if (available && m.type==='host:tutor-world-voice') {
            onVoice(m);
        } else if (available && m.type==='host:chat-io' && m.role==='assistant' && m.messageType!=='observer') {
            if (m.phase==='done' && typeof m.text==='string') {
                onTurn({...m,text:stripStreamingQuickReplies(m.text)});
            } else onTurn(m);
        }
    });
    frame.src='../../../AIChat.html?skill=local-one-to-one-language-tutor&chat=new&tutorWorld=1&noLocal=1&localSDK=0&layout=embed';
    return (course,action,detail={})=>{
        if (!available) return Promise.reject(Error('请等待 AIChat 连接'));
        return new Promise((resolve,reject)=>{
            const requestId=crypto.randomUUID();
            const timeout=setTimeout(()=>end({error:'AIChat 未确认，请在课堂记录中核实'}),['say','start','select','hint','review'].includes(action)?180000:18000);
            function end(msg) {
                clearTimeout(timeout);
                pending.delete(requestId);
                if (msg.ok && msg.result?.convId) resolve(msg.result);
                else reject(Error(msg.error || 'AIChat 未确认'));
            }
            pending.set(requestId,{end});
            if (!post('host:tutor-world',{...detail,course,action,requestId})) end({error:'AIChat 连接失败'});
        });
    };
}
