/* Bộ máy chung: ngẫu nhiên có hạt giống, các loại ô điền, chấm điểm.
   Mỗi câu hỏi trong BANK: {id, ch, slot, name, make(R)} -> {t, de, ref, steps:[[tên, điểm, ()=>html]]} */
const BANK=[];
const rngOf=seed=>{let a=seed>>>0;const R=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 R.int=(l,h)=>l+Math.floor(R()*(h-l+1));R.pick=L=>L[Math.floor(R()*L.length)];R.shuf=L=>{L=[...L];for(let i=L.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[L[i],L[j]]=[L[j],L[i]]}return L};return R};
const vn=x=>String(Math.round(x*100)/100).replace(".",",");
const f2=x=>(Math.round(x*100+1e-7)/100).toFixed(2).replace(".",",");
let cur,grp,F={};
const reg=d=>{const id=cur.id+"-"+cur.n++;F[id]=d;grp.f.push(id);d.lb=cur.t+", ô "+cur.n;return id};
const g=(w,fn,pool)=>{grp={w,f:[],pool};cur.g.push(grp);return fn()};
const inp=(id,w,x="")=>`<input class="f" id="${id}" autocomplete="off" autocapitalize="off" spellcheck="false" style="width:${typeof w==="number"?w+"px":w}" ${x}>`;
const num=(a,w=52,tol=0)=>inp(reg({k:"n",a,tol,s:vn(a)}),w,'inputmode="decimal"');
const inf=(a,w=70)=>inp(reg({k:"inf",a,s:a===Infinity?"+∞":a===-Infinity?"−∞":a==="x"?"x":String(a)}),w);
const word=(a,w=130)=>inp(reg({k:"w",a:[].concat(a),s:[].concat(a)[0]}),w);
const set=(a,w=170)=>inp(reg({k:"set",a:[...a].sort((x,y)=>x-y).join(),s:a.join(", ")}),w,'placeholder="1, 2, …"');
const seq=(a,w=150)=>inp(reg({k:"seq",a:[...a].join(),s:a.length?[...a].join(", "):"∅ (rỗng)"}),w);
const lset=(a,w=170)=>inp(reg({k:"lset",a:[...a].sort().join(),s:[...a].sort().join(", ")}),w,'placeholder="A, B, …"');
const sel=(a,o)=>`<select class="f" id="${reg({k:"s",a,s:a})}"><option value="">Chọn…</option>${o.map(x=>`<option>${x}</option>`).join("")}</select>`;
const radio=(a,o)=>{const id=reg({k:"r",a,s:a});return`<span class="rad" id="${id}" role="radiogroup">${o.map(x=>`<label><input type="radio" name="${id}" value="${x}"><span>${x}</span></label>`).join("")}</span>`};
/* nhóm ô không kể thứ tự: nhiều nhóm dùng chung một pool, mỗi đích chỉ tính một lần */
const pool=(L,canon)=>({L:L.map(t=>({...t,c:canon(t.v)})),canon});
const bag=v=>v.filter(Boolean).sort().join("|");
const norm=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/g,"d").replace(/[^a-z0-9]+/g," ").trim();
const has=v=>!!(v||"").trim();
const right=(id,v)=>{const d=F[id];v=(v||"").trim();if(!v)return false;
 switch(d.k){case"s":case"r":return v===d.a;case"w":return d.a.some(a=>norm(a)===norm(v));
 case"set":return[...new Set(v.match(/\d+/g)||[])].sort((a,b)=>a-b).join()===d.a;
 case"seq":case"lset":{if(!d.a)return/^(-|–|∅|\{\s*\}|rỗng|rong|không|khong|0)$/i.test(v);const t=(v.toUpperCase().match(/[A-Z]/g)||[]);return(d.k==="seq"?t:[...new Set(t)].sort()).join()===d.a}
 case"inf":{const q=v.toLowerCase().replace(/[−–—]/g,"-").replace(/\s/g,"");if(d.a==="x")return q==="x";if(d.a===Infinity)return/^\+?(∞|oo|00|inf|vc)$/.test(q);if(d.a===-Infinity)return/^-(∞|oo|00|inf|vc)$/.test(q);return Number(q.replace(",","."))===d.a&&q!==""}
 default:{const q=v.replace(/\s/g,"").replace(/[−–]/g,"-").replace(/,/g,"."),m=q.match(/^(-?\d*\.?\d+)(?:\/(\d*\.?\d+))?$/);return!!m&&Math.abs(m[1]/(m[2]||1)-d.a)<=d.tol+1e-9}}};
/* dựng câu hỏi thứ n của bài */
const buildQ=(ref,n)=>{const b=BANK.find(q=>q.id===ref.id),q=b.make(rngOf(ref.seed));q.S=q.steps.map(([t,p,fn],k)=>{cur={id:`q${n}s${k+1}`,t,p,g:[],n:0};const s=cur;s.html=fn();return s});return q};
/* kết quả từng nhóm của một ý */
const gradeS=(s,v)=>{const used=new Map;s.g.forEach(q=>q.pool&&used.set(q.pool,new Set));
 const R=s.g.map(q=>{if(!q.pool)return{ok:q.f.every(i=>right(i,v[i]))};const u=used.get(q.pool),c=q.pool.canon(q.f.map(i=>v[i]||"")),n=q.pool.L.findIndex((t,j)=>t.c===c&&!u.has(j));if(n>=0)u.add(n);return{ok:n>=0}});
 for(const[P,u]of used){const rest=P.L.filter((_,j)=>!u.has(j));s.g.forEach((q,j)=>{if(q.pool===P&&!R[j].ok)R[j].key=rest.shift()?.show||""})}
 const W=s.g.reduce((a,q)=>a+q.w,0);return{R,p:s.p*s.g.reduce((a,q,j)=>a+(R[j].ok?q.w:0),0)/W}};
/* chọn n nhận định lý thuyết từ kho */
const theory=(R,L,n)=>{const P=R.shuf(L).slice(0,n);return()=>`<ul class="th">${P.map(f=>`<li class="ln">${f()}</li>`).join("")}</ul>`};
const one=(a,o)=>g(1,()=>sel(a,o));
