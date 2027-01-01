// Each slot is either a built-in name or inert LifeStory V3 geometry.
// Never import, evaluate or resolve a path supplied by a book.
import { native } from './native.js';
const names = new Set(native);
const fail = () => { throw Error('无效的立体书造型、尺寸或模型名'); };
export function artSlots(art) {
  if (art === undefined) return [];
  if (!Array.isArray(art) || art.length !== 4) fail();
  let cost = 0;
  return art.map((mesh, i) => {
    if (typeof mesh === 'string' && names.has(mesh)) return mesh;
    if (!mesh || !['prop','building'].includes(mesh.kind) || mesh.version !== 1 ||
        !Array.isArray(mesh.parts) || !mesh.parts.length || mesh.parts.length > 64 ||
        Object.keys(mesh).some(k => !['id','kind','version','parts'].includes(k))) fail();
    const parts = mesh.parts.map(p => {
      if (!Array.isArray(p) || !['box','rod','tri'].includes(p[0]) ||
          p.length !== ({box:8,rod:9,tri:11})[p[0]] ||
          typeof p.at(-1) !== 'string' || !/^#[a-f0-9]{6}$/i.test(p.at(-1)) ||
          !p.slice(1,-1).every(n => Number.isFinite(n) && Math.abs(n)<=10)) fail();
      const [op,x,y,z,u,v,w,r,s,t] = p;
      const a=u-x, b=v-y, c=w-z;
      if (op==='box' && Math.min(u,v,w)<.01) fail();
      if (op==='rod' && (Math.hypot(a,b,c)<.01 || r<.01 || r>2)) fail();
      if (op==='tri' && Math.hypot(b*(t-z)-c*(s-y), c*(r-x)-a*(t-z), a*(s-y)-b*(r-x))<=.0001) fail();
      cost += ({box:36,rod:96,tri:3})[op];
      if (cost>24000) fail();
      return p.slice();
    });
    return {id:'a'+(11+i), kind:mesh.kind, version:1, parts};
  });
}
