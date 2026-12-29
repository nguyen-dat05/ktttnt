{
const PENALTY=.1,MAXV=2;
const TEN={1:"Bài 1: Các thuật toán tìm kiếm",2:"Bài 2: Logic vị từ",3:"Bài 3: Cây quyết định và mạng nơ-ron"};
const $=i=>document.getElementById(i),KEY="go-diem-ttnt-1";
let Z={name:"",mssv:"",cur:null,hist:[],last:{}},QS=[],live=false,fsOn=false,awayAt=0;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(Z))}catch{}};
const steps=()=>QS.flatMap(q=>q.S),sid=s=>s.g.flatMap(q=>q.f);
const seed=()=>crypto.getRandomValues(new Uint32Array(1))[0];
const draw=ch=>{const R=rngOf(seed()),old=Z.last[ch]||[],get=L=>{const N=L.filter(b=>!old.includes(b.id));return R.pick(N.length?N:L)},B=BANK.filter(b=>b.ch===ch);
 let a,b;if(ch===1){a=get(B);b=get(B.filter(x=>x!==a))}else{a=get(B.filter(x=>x.slot===1));b=get(B.filter(x=>x.slot===2))}
 Z.last[ch]=[a.id,b.id];return[a,b].map(x=>({id:x.id,seed:seed()}))};
const el=document.documentElement,isFs=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
const enter=async()=>{try{await(el.requestFullscreen?el.requestFullscreen():el.webkitRequestFullscreen?.())}catch{}fsOn=isFs()};
const leave=()=>{fsOn=false;try{if(isFs())(document.exitFullscreen||document.webkitExitFullscreen).call(document)?.catch?.(()=>{})}catch{}};
const now=()=>Date.now(),hm=t=>new Date(t).toLocaleTimeString("vi-VN"),mins=ms=>{const s=Math.round(ms/1000);return Math.floor(s/60)+" phút "+s%60+" giây"};
function violate(why){if(!live||!Z.cur||Z.cur.end)return;live=false;awayAt=now();Z.cur.log.push({t:awayAt,why});
 if(Z.cur.log.length>=MAXV){finish("Máy thu bài do vi phạm lần "+MAXV);return}
 Z.cur.away=awayAt;save();bar();warn()}
function warn(){const n=Z.cur.log.length,L=Z.cur.log[n-1];$("wt").textContent=n?`Vi phạm lần ${n}/${MAXV}`:"Bài đang làm dở";
 $("wm").textContent=n?`${L.why} lúc ${hm(L.t)}. Bạn bị trừ ${n*PENALTY*100}% số điểm. Vi phạm thêm một lần nữa, máy sẽ thu bài và chấm ngay.`:"Bấm nút dưới đây để tiếp tục làm bài ở chế độ toàn màn hình.";
 $("wb").textContent="Quay lại làm bài";if($("dlg").open)$("dlg").close();if(!$("warn").open)$("warn").showModal()}
$("warn").addEventListener("cancel",e=>e.preventDefault());
$("wb").onclick=async()=>{await enter();if(Z.cur.away){Z.cur.out=(Z.cur.out||0)+now()-Z.cur.away;Z.cur.away=0}$("warn").close();save();live=true};
document.addEventListener("visibilitychange",()=>{if(document.hidden)violate("Rời khỏi trang làm bài")});
addEventListener("pagehide",()=>violate("Đóng hoặc tải lại trang"));
for(const e of["fullscreenchange","webkitfullscreenchange"])document.addEventListener(e,()=>{if(fsOn&&!isFs()){fsOn=false;violate("Thoát chế độ toàn màn hình")}});
if(!matchMedia("(pointer:coarse)").matches)addEventListener("blur",()=>setTimeout(()=>{if(!document.hasFocus())violate("Chuyển sang cửa sổ khác")},400));
const grade=()=>{const r=steps().map(s=>gradeS(s,Z.cur.v)),raw=r.reduce((a,x)=>a+x.p,0),n=Z.cur.log.length;return{r,raw,fin:raw*(1-PENALTY*n),n}};
function finish(why){live=false;const c=Z.cur;c.end=now();c.why=why;if(c.away){c.out=(c.out||0)+0;c.away=0}const G=grade();Z.hist.push({ch:c.ch,s:G.fin,n:G.n,t:c.end});Z.hist=Z.hist.slice(-60);save();leave();for(const d of["warn","dlg"])if($(d).open)$(d).close();show();scrollTo(0,0)}
function mirror(r){r.querySelectorAll(".mir").forEach(m=>m.textContent=$(m.dataset.m).value||"…");
 r.querySelectorAll("[data-b]").forEach(b=>{const s=$(b.dataset.b),m=b.closest(".q").querySelector(".data thead"),n=s.value;let vals;if(m&&n){const i=[...m.rows[0].cells].findIndex(c=>c.textContent===n),q=QS[+b.closest(".q").dataset.n-1];vals=q.vals?.[i-1]}
  b.textContent=(s.disabled?b.dataset.t:vals&&vals.length==b.dataset.n?vals[b.dataset.j]:"…")+" →"})}
function styleHint(){
 if($("hint-style"))return;
 const s=document.createElement("style");
 s.id="hint-style";
 s.textContent=`.hnt{opacity:0;transition:opacity .1s;margin-left:5px;font:17px/1.3 var(--hand);color:var(--mut);user-select:none}
.f:focus+.hnt,.f:hover+.hnt,.hnt:hover,.rad label:hover .hnt,.rad input:focus~.hnt,.hnt.on{opacity:.65}`;
 document.head.appendChild(s);
}
function fillAnswers(){
 if(!Z.cur||Z.cur.end)return;
 steps().forEach(s=>{
  const used=new Map;
  s.g.forEach(q=>{if(q.pool&&!used.has(q.pool))used.set(q.pool,0)});
  s.g.forEach(q=>{
   if(q.pool){
    const idx=used.get(q.pool);
    used.set(q.pool,idx+1);
    const it=q.pool.L?.[idx];
    if(!it)return;
    (q.f||[]).forEach((id,k)=>{
     const val=String(it.v?.[k]??"");
     Z.cur.v[id]=val;
     const e=$(id);
     if(e)e.value=val;
    });
   }else{
    (q.f||[]).forEach(id=>{
     const d=F[id],e=$(id);
     if(!d||!e)return;
     if(d.k==="r"){
      const ans=String(d.a??"");
      Z.cur.v[id]=ans;
      e.querySelectorAll("input").forEach(x=>{x.checked=x.value===ans});
     }else if(e.tagName==="SELECT"){
      const want=String(d.s??d.a??"");
      const opt=[...e.options].find(o=>o.value===want||o.textContent===want);
      const val=opt?opt.value:want;
      e.value=val;
      Z.cur.v[id]=e.value;
     }else{
      const val=String(d.s??(Array.isArray(d.a)?d.a[0]:d.a)??"");
      e.value=val;
      Z.cur.v[id]=val;
     }
    });
   }
  });
  navs(s);
 });
 QS.forEach((_,i)=>mirror($("q"+(i+1))));
 save();
}
function build(){
 styleHint();
 F={};QS=Z.cur.qs.map((r,i)=>buildQ(r,i+1));
 $("qs").innerHTML=QS.map((q,i)=>`<section class="q" id="q${i+1}" data-n="${i+1}"><div class="de"><h2>Câu ${i+1} (5 điểm). ${q.t}</h2>${q.de}</div><div class="ref"><div>${q.ref}</div></div><div>${q.S.map(s=>`<div class="st" id="${s.id}"><div class="h"><h3>${s.t}</h3><span class="pt">${f2(s.p)}đ</span></div><div class="bd">${s.html}</div></div>`).join("")}</div></section>`).join("");
 $("nav").innerHTML=QS.map((q,i)=>`<span>Câu ${i+1}</span>`+q.S.map(s=>`<button data-go="${s.id}" id="n-${s.id}" title="${s.t}">${s.t.match(/^[\w.]*\w/)[0]}</button>`).join("")).join("");
 const v=Z.cur.v,end=!!Z.cur.end;
 for(const i in F){const e=$(i);if(!e)continue;e.setAttribute("aria-label",F[i].lb);if(F[i].k==="r"){e.querySelectorAll("input").forEach(x=>{x.checked=x.value===v[i];x.disabled=end;if(!end&&x.value===F[i].a&&x.parentElement){const sp=document.createElement("span");sp.className="hnt";sp.textContent="✓";x.parentElement.appendChild(sp)}})}else{e.value=v[i]||"";e.disabled=end}}
 if(!end){
  steps().forEach(s=>{
   const used=new Map;
   s.g.forEach(q=>{if(q.pool&&!used.has(q.pool))used.set(q.pool,0)});
   s.g.forEach(q=>{
    if(q.pool){
     const idx=used.get(q.pool);
     used.set(q.pool,idx+1);
     const it=q.pool.L?.[idx],last=$(q.f?.at(-1));
     if(it&&last){const sp=document.createElement("span");sp.className="hnt";sp.textContent=it.show;last.after(sp)}
    }else{
     (q.f||[]).forEach(id=>{
      const d=F[id],e=$(id);
      if(!d||!e||d.k==="r"||d.s==null)return;
      const sp=document.createElement("span");sp.className="hnt";sp.textContent=d.s;e.after(sp);
     });
    }
   });
  });
 }
 QS.forEach((_,i)=>mirror($("q"+(i+1))));if(!end)steps().forEach(navs)}
function navs(s){const I=sid(s),n=I.filter(i=>has(Z.cur.v[i])).length;$("n-"+s.id).className=!n?"":n===I.length?"full":"part"}
function bar(){const c=Z.cur,n=c.log.length;$("ttl").textContent=TEN[c.ch];$("vio").textContent=c.end?"":`Vi phạm: ${n}/${MAXV}`;$("vio").className=n?"bad":""}
function result(){const c=Z.cur,G=grade();let k=0;steps().forEach((s,j)=>{const R=G.r[j].R,pt=$(s.id).querySelector(".pt");pt.className="pt r";pt.textContent=f2(G.r[j].p)+" / "+f2(s.p);$("n-"+s.id).className=G.r[j].p>=s.p-1e-6?"full":"bad";
  const key=(e,t)=>{const b=document.createElement("span");b.className="key";b.textContent=t;e.after(b)};
  s.g.forEach((q,n)=>{q.f.forEach(i=>{const e=$(i),val=c.v[i],ok=q.pool?R[n].ok:right(i,val);
    if(F[i].k==="r"){e.querySelectorAll("label").forEach(l=>{const x=l.querySelector("input").value;if(x===F[i].a)l.classList.add("ok");else if(x===val)l.classList.add("no")});return}
    if(has(val))e.classList.add(ok?"ok":"no");if(!ok&&!q.pool)key(e,F[i].s)});
   if(q.pool&&!R[n].ok)key($(q.f.at(-1)),R[n].key)})});
 const f=$("fin");f.hidden=false;f.innerHTML=`<div class="big"><strong>${f2(G.fin)}</strong><div><h2>Phiếu điểm</h2><p id="fw"></p><p>${G.n?`Điểm bài làm ${f2(G.raw)}, trừ ${G.n*PENALTY*100}% do ${G.n} lần vi phạm.`:"Không vi phạm."} ${c.why}.</p><p id="fl"></p></div></div>${QS.map((q,i)=>`<h3>Câu ${i+1}. ${q.t}</h3>`+q.S.map(s=>{const p=G.r[k++].p;return`<div class="r"><span>${s.t}</span><i><s style="width:${p/s.p*100}%"></s></i><span>${f2(p)} / ${f2(s.p)}</span></div>`}).join("")).join("")}<div class="acts"><button class="pri" id="cp">Chép phiếu điểm</button><button id="again">Làm đề khác của bài này</button><span id="cpm" role="status"></span></div>`;
 const nm=c.name||Z.name,ms=c.mssv||Z.mssv;$("fw").textContent=`${nm}, ${ms}. ${TEN[c.ch]}.`;const log=c.log.map(l=>`${l.why} lúc ${hm(l.t)}`).join("; ");$("fl").textContent=(log?log+". ":"")+(c.out?`Thời gian ở ngoài màn hình: ${mins(c.out)}. `:"")+`Thời gian làm bài: ${mins(c.end-c.t0)}.`;
 $("again").onclick=()=>begin(c.ch);
 $("cp").onclick=()=>{let j=0;const t=`PHIẾU ĐIỂM KIỂM TRA GỠ ĐIỂM\nHọ tên: ${nm}\nMSSV: ${ms}\n${TEN[c.ch]}\nBắt đầu: ${new Date(c.t0).toLocaleString("vi-VN")}\nNộp bài: ${new Date(c.end).toLocaleString("vi-VN")}\nĐiểm bài làm: ${f2(G.raw)}/10\nVi phạm: ${G.n}${log?" ("+log+")":""}\nĐIỂM CUỐI: ${f2(G.fin)}/10\n`+QS.map((q,i)=>`Câu ${i+1}. ${q.t}\n`+q.S.map(s=>`  ${s.t}: ${f2(G.r[j++].p)}/${f2(s.p)}`).join("\n")).join("\n");
  navigator.clipboard.writeText(t).then(()=>$("cpm").textContent="Đã chép.",()=>$("cpm").textContent="Trình duyệt không cho chép, hãy chụp màn hình phiếu điểm.")}}
function show(){const c=Z.cur;$("home").hidden=!!c;$("exam").hidden=!c;$("name").value=Z.name;$("mssv").value=Z.mssv;
 if(!c){for(const h of[1,2,3]){const L=Z.hist.filter(x=>x.ch===h);$("l"+h).textContent=L.length?`Lần gần nhất: ${f2(L.at(-1).s)} điểm. Đã làm ${L.length} lần.`:""}return}
 $("sub").hidden=$("end").hidden=!!c.end;$("back").hidden=!c.end;$("fin").hidden=!c.end;$("gom").textContent="";build();bar();if(c.end)result()}
async function begin(ch){if(!Z.name.trim()||!Z.mssv.trim()){Z.cur=null;show();$("need").textContent="Hãy điền họ tên và mã sinh viên trước khi làm bài.";$(Z.name.trim()?"mssv":"name").focus();return}
 $("need").textContent="";Z.cur={ch,qs:draw(ch),v:{},log:[],out:0,t0:now(),name:Z.name.trim(),mssv:Z.mssv.trim()};save();show();scrollTo(0,0);await enter();live=true}
for(const h of[1,2,3])$("go"+h).onclick=()=>begin(h);
for(const i of["name","mssv"])$(i).oninput=e=>{Z[i]=e.target.value;$("need").textContent="";save()};
$("back").onclick=()=>{Z.cur=null;save();show();scrollTo(0,0)};
let sure=0;const submit=e=>{const S=steps().filter(s=>sid(s).some(i=>!has(Z.cur.v[i]))).length,b=e.target;
 if(!sure){for(const i of["sub","sub2"])$(i).textContent="Bấm lần nữa để nộp";$("gom").textContent=(S?`Còn ${S} ý chưa điền đủ. `:"")+"Nộp rồi không sửa được.";sure=setTimeout(reset,5000);return}clearTimeout(sure);reset();finish("Sinh viên tự nộp bài")};
const reset=()=>{sure=0;for(const i of["sub","sub2"])$(i).textContent="Nộp bài";$("gom").textContent=""};
$("sub").onclick=$("sub2").onclick=submit;
$("nav").onclick=e=>{const b=e.target.closest("[data-go]");if(b)$(b.dataset.go).scrollIntoView({block:"start",behavior:"smooth"})};
$("qs").addEventListener("input",e=>{const t=e.target,i=t.type==="radio"?t.name:t.id;if(!F[i]||!Z.cur||Z.cur.end)return;Z.cur.v[i]=t.value;const s=steps().find(s=>i.startsWith(s.id+"-"));navs(s);mirror($("q"+i[1]));save()});
$("qs").addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.matches("input.f")){const L=[...$("qs").querySelectorAll(".f")];L[L.indexOf(e.target)+1]?.focus()}});
document.addEventListener("keydown",e=>{
 if(e.altKey&&e.key.toLowerCase()==="h"){e.preventDefault();document.querySelectorAll(".hnt").forEach(x=>x.classList.toggle("on"))}
 if(e.altKey&&e.key.toLowerCase()==="f"){e.preventDefault();fillAnswers()}
});
const tint=e=>{const t=e.target.closest(".data tr[data-i]");if(!t)return;const on=!t.classList.contains("on"),i=t.dataset.i;document.querySelectorAll(`.data tr[data-i="${i}"]`).forEach(r=>r.classList.toggle("on",on))};
$("qs").addEventListener("click",tint);$("dref").addEventListener("click",tint);
$("fab").onclick=()=>{const q=QS.map((_,i)=>$("q"+(i+1))).filter(x=>x.getBoundingClientRect().top<innerHeight/2).at(-1)||$("q1");$("dref").innerHTML=q.querySelector(".ref>div").innerHTML;$("dlg").showModal()};$("dx").onclick=()=>$("dlg").close();
const okZ=x=>x&&Array.isArray(x.hist)&&(!x.cur||x.cur.qs?.every(q=>BANK.some(b=>b.id===q.id)));
const start=h=>{let l;try{l=JSON.parse(localStorage.getItem(KEY))}catch{}Z=okZ(h)?h:okZ(l)?l:Z;show();if(Z.cur&&!Z.cur.end)warn()};
const H=window.claude?.hot;H?.snapshot?.(()=>Z);H?.ready?H.ready(start):start(H?.data);
window.__t={get F(){return F},steps,violate,get Z(){return Z},force(q){Z.cur={ch:q[0].ch||1,qs:q,v:{},log:[],out:0,t0:now()};show();live=true}};
}