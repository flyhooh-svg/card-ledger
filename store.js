/* 기록을 이 기기 안에만 저장한다. 인터넷으로 보내는 것은 없다. */
{
const KEY='card-ledger-v1';
let mem=null;
/* 읽지 못하는 내용이 있으면 오류를 내서, 빈 기록으로 덮어쓰지 않게 한다. */
const load=()=>{ const s=localStorage.getItem(KEY); const d=s?JSON.parse(s):{docs:{}}; if(!d||typeof d.docs!=='object'||!d.docs) throw new Error('bad data'); return d.docs; };
const subs=new Set(), copy=x=>JSON.parse(JSON.stringify(x)), meta={fromCache:false};
function commit(next){
  try{ localStorage.setItem(KEY,JSON.stringify({docs:next})); }
  catch(e){ e=new Error('storage'); e.code='quota_exceeded'; throw e; }
  mem=next; subs.forEach(f=>f());
}
const snap=p=>({id:p.slice(p.lastIndexOf('/')+1),exists:p in mem,data:()=>p in mem?copy(mem[p]):undefined,metadata:meta});
const watch=(make,cb,fail)=>{ const f=()=>{ try{ cb(make()); }catch(e){ fail?.(e); } }; subs.add(f); queueMicrotask(f); return ()=>subs.delete(f); };
const doc=p=>({
  id:p.slice(p.lastIndexOf('/')+1),
  set:async d=>commit({...load(),[p]:copy(d)}),
  delete:async()=>{ const n={...load()}; delete n[p]; commit(n); },
  onSnapshot:(cb,fail)=>watch(()=>snap(p),cb,fail)
});
const newId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,10);
const db={
  doc,
  collection:c=>({doc:i=>doc(c+'/'+(i||newId())),onSnapshot:(cb,fail)=>watch(()=>({docs:Object.keys(mem).filter(k=>k.startsWith(c+'/')).map(snap),metadata:meta}),cb,fail)})
};
window.store={open:async()=>{ mem=load(); navigator.storage?.persist?.().catch(()=>{}); return db; },
  all:()=>copy(load()), replace:docs=>commit(copy(docs))};
addEventListener('storage',e=>{ if(e.key===KEY&&mem){ try{ mem=load(); subs.forEach(f=>f()); }catch{} } });
}
