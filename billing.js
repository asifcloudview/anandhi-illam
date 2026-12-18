/* Anandhi Illam — Free Billing (Phase 2). Temporary record: everything lives in memory only. */
const $$=s=>[...document.querySelectorAll(s)];
const uid=()=>Math.random().toString(36).slice(2,8);
const num=v=>parseFloat(v)||0;
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const FONTS=[['DM Sans','Modern'],['Poppins','Rounded'],['Georgia','Classic serif'],['Playfair Display','Elegant'],['Courier Prime','Typewriter']];
const INDIC="'Noto Sans Tamil','Noto Sans Malayalam','Noto Sans Telugu','Noto Sans Devanagari','Noto Sans Kannada','Noto Sans Bengali','Noto Sans Gujarati','Noto Sans Gurmukhi','Noto Sans Oriya',sans-serif";
const ICONS=['Aa','⌂','★','✦','❖','☘','◆','♥','☀','☎','✂','☕','🛒','🍴','💼','🔧','📚','💊'];
const COLORS=['#1e5bd8','#0ea5e9','#0b3a8f','#7c3aed','#16a34a','#dc2626','#f59e0b','#111827'];
const PRESETS={disc:{label:'Additional discount',type:'discount',mode:'%',val:5},gst:{label:'GST',type:'tax',mode:'%',val:18},sgst:{label:'SGST',type:'tax',mode:'%',val:9},cgst:{label:'CGST',type:'tax',mode:'%',val:9},igst:{label:'IGST',type:'tax',mode:'%',val:18},ship:{label:'Shipping / Other charge',type:'charge',mode:'₹',val:0}};
const MENU=[['disc','➖ Additional discount'],['gst','🧾 GST'],['sgst','SGST'],['cgst','CGST'],['igst','IGST'],['ship','🚚 Shipping / other charge']];
const PH=1123,PAD=40,SITE=location.origin+'/';
const today=()=>new Date().toISOString().slice(0,10);
const newItem=()=>({id:uid(),name:'',desc:'',qty:1,price:'',disc:'',x:{}});
const fresh=()=>({ui:'en',biz:{name:'',tag:'',addr:'',phone:'',gst:'',upi:'',icons:['Aa'],color:COLORS[0],shape:'circle',img:''},cust:{name:'',phone:'',addr:''},inv:{no:'INV-001',date:today()},title:'',cur:'₹',items:[newItem()],cols:[],show:{desc:true,disc:true},adj:[],notes:'Thank you for your business!',look:{font:'DM Sans',color:COLORS[0],hdr:'left',tot:'right',lang:'en',touched:false}});
let S=fresh(); /* in-memory only — never saved */
const get=(o,p)=>p.split('.').reduce((a,k)=>a[k],o);
const set=(o,p,v)=>{const k=p.split('.'),l=k.pop();k.reduce((a,x)=>a[x],o)[l]=v};
const T_=i=>tr(i,S.ui),TL=i=>tr(i,S.look.lang);

/* ---------- money ---------- */
const fmt=n=>(n<0?'-':'')+S.cur+Math.abs(n).toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2});
function words(n){n=Math.round(n);if(!n)return'Zero';const a='One Two Three Four Five Six Seven Eight Nine Ten Eleven Twelve Thirteen Fourteen Fifteen Sixteen Seventeen Eighteen Nineteen'.split(' '),t='_ _ Twenty Thirty Forty Fifty Sixty Seventy Eighty Ninety'.split(' ');
 const two=x=>x<20?a[x-1]||'':t[Math.floor(x/10)]+(x%10?' '+a[x%10-1]:''),three=x=>(x>=100?a[Math.floor(x/100)-1]+' Hundred'+(x%100?' ':''):'')+two(x%100);
 const o=[],cr=Math.floor(n/1e7),lk=Math.floor(n/1e5)%100,th=Math.floor(n/1e3)%100,r=n%1e3;
 if(cr)o.push(two(cr)+' Crore');if(lk)o.push(two(lk)+' Lakh');if(th)o.push(two(th)+' Thousand');if(r)o.push(three(r));return o.join(' ')}
function calc(){
 const rows=S.items.map(i=>{const g=num(i.qty)*num(i.price);return{...i,amt:g-g*(S.show.disc?num(i.disc):0)/100}});
 const sub=rows.reduce((s,r)=>s+r.amt,0);let ds=0;
 S.adj.forEach(a=>{if(a.type==='discount')ds+=a.mode==='%'?sub*num(a.val)/100:num(a.val)});
 const base=Math.max(sub-ds,0);let total=base;
 const lines=S.adj.map(a=>{let v=a.type==='discount'?-(a.mode==='%'?sub*num(a.val)/100:num(a.val)):(a.mode==='%'?base*num(a.val)/100:num(a.val));if(a.type!=='discount')total+=v;return{label:a.label||'—',amt:v,pct:a.mode==='%'?num(a.val)+'%':''}});
 const grand=Math.round(total);return{rows,sub,lines,total,grand,round:grand-total}}

/* ---------- logo ---------- */
const initials=n=>{const w=(n||'').trim().split(/\s+/).filter(Boolean);return(w.length>1?w[0][0]+w[1][0]:(w[0]||'B').slice(0,2)).toUpperCase()};
function mark(size){const b=S.biz,rad=b.shape==='circle'?'50%':b.shape==='round'?'22%':'4px',n=b.icons.length;
 const inner=b.img?`<img src="${b.img}" alt="">`:b.icons.map(s=>s==='Aa'?esc(initials(b.name)):s).join(' ');
 return`<span class="mk" style="width:${size}px;height:${size}px;border-radius:${rad};background:${b.img?'#fff':b.color};font-size:${size*(n>2?.24:n>1?.3:.4)}px">${inner}</span>`}

/* ---------- invoice parts ---------- */
const sty=()=>`--c:${S.look.color};font-family:'${S.look.font}',${INDIC}`;
const fdate=()=>S.inv.date?new Date(S.inv.date).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'}):'';
const headHTML=()=>{const b=S.biz;return`<div class="top h-${S.look.hdr}"><div class="bn">${mark(64)}<div><b>${esc(b.name||'Your Business')}</b>${b.tag?`<small>${esc(b.tag)}</small>`:''}<small>${esc(b.addr)}</small><small>${esc([b.phone,b.gst&&'GSTIN: '+b.gst].filter(Boolean).join(' · '))}</small></div></div><div class="ti"><h4>${esc(S.title||TL(23))}</h4><div class="meta">${TL(21)}: <b>${esc(S.inv.no)}</b><br>${TL(22)}: ${esc(fdate())}</div></div></div>`};
const billHTML=()=>`<div class="bt"><span>${TL(24)}</span><b>${esc(S.cust.name||'—')}</b><br>${esc(S.cust.phone)}<br>${esc(S.cust.addr)}</div>`;
const chead=()=>`<div class="chead"><b>${esc(S.biz.name||'Your Business')}</b><span>${esc(S.title||TL(23))} ${esc(S.inv.no)}</span></div>`;
const theadHTML=()=>`<tr><th>#</th><th>${TL(25)}</th>${S.cols.map(c=>`<th>${esc(c.label)}</th>`).join('')}<th class="r">${TL(26)}</th><th class="r">${TL(27)}</th>${S.show.disc?`<th class="r">${TL(28)}</th>`:''}<th class="r">${TL(29)}</th></tr>`;
const rowHTML=(r,i)=>`<tr><td>${i+1}</td><td>${esc(r.name||'—')}${S.show.desc&&r.desc?`<small>${esc(r.desc)}</small>`:''}</td>${S.cols.map(c=>`<td>${esc((r.x||{})[c.id]||'')}</td>`).join('')}<td class="r">${esc(r.qty)}</td><td class="r">${fmt(num(r.price))}</td>${S.show.disc?`<td class="r">${num(r.disc)?num(r.disc)+'%':'–'}</td>`:''}<td class="r">${fmt(r.amt)}</td></tr>`;
const qrHTML=c=>{const u=(S.biz.upi||'').trim();if(!u||typeof qrcode==='undefined'||(S.cur!=='₹'&&S.cur!=='Rs.'))return'';
 try{const q=qrcode(0,'M');q.addData(`upi://pay?pa=${u}&pn=${encodeURIComponent(S.biz.name||'Shop')}&am=${c.grand.toFixed(2)}&cu=INR&tn=${encodeURIComponent('Invoice '+S.inv.no)}`);q.make();
 return`<div class="upi"><img src="${q.createDataURL(4,0)}" alt="UPI QR"><div><b>${TL(40)}</b><br><small>${esc(u)}</small></div></div>`}catch(e){return''}};
const tailHTML=c=>`<div class="tot t-${S.look.tot}"><div><span>${TL(30)}</span><span>${fmt(c.sub)}</span></div>${c.lines.map(l=>`<div><span>${esc(l.label)} ${l.pct}</span><span>${fmt(l.amt)}</span></div>`).join('')}${c.round?`<div><span>±</span><span>${fmt(c.round)}</span></div>`:''}<div class="g"><span>${TL(31)}</span><span>${fmt(c.grand)}</span></div></div>
${S.look.lang==='en'&&(S.cur==='₹'||S.cur==='Rs.')?`<div class="words" style="text-align:${S.look.tot==='left'?'left':S.look.tot==='center'?'center':'right'}">Rupees ${words(c.grand)} Only</div>`:''}${qrHTML(c)}${S.notes?`<div class="nt"><b>${TL(32)}</b><br>${esc(S.notes)}</div>`:''}`;

/* ---------- A4 pagination ---------- */
let PAGES=1;
function renderPreview(){
 const c=calc(),m=$('#measure');
 m.innerHTML=`<div class="sheet meas" style="${sty()}"><div id="m1">${headHTML()}${billHTML()}</div><table><thead id="mh">${theadHTML()}</thead><tbody id="mb">${c.rows.map(rowHTML).join('')}</tbody></table><div id="m3">${tailHTML(c)}</div><div id="mc">${chead()}</div></div>`;
 const h1=$('#m1').offsetHeight+40,th=$('#mh').offsetHeight,hc=$('#mc').offsetHeight+16,h3=$('#m3').offsetHeight+30,rh=[...$('#mb').children].map(r=>r.offsetHeight);
 const U=PH-2*PAD-34,pg=[];let cur=[],used=h1+th,first=true;
 rh.forEach((h,i)=>{if(cur.length&&used+h>U-24){pg.push({first,rows:cur});cur=[];first=false;used=hc+th}cur.push(i);used+=h});
 if(used+h3>U){pg.push({first,rows:cur});pg.push({first:false,rows:[],last:true})}else pg.push({first,rows:cur,last:true});
 PAGES=pg.length;
 $('#pages').innerHTML=pg.map((p,i)=>{let h=p.first?headHTML()+billHTML():chead();
  if(p.rows.length)h+=`<table><thead>${theadHTML()}</thead><tbody>${p.rows.map(j=>rowHTML(c.rows[j],j)).join('')}</tbody></table>`;
  h+=p.last?tailHTML(c):`<div class="cont">${TL(34)}</div>`;
  return`<div class="sheet" style="${sty()}">${h}<div class="pf"><span>${esc(S.biz.name)}</span><span>${TL(33)} ${i+1} / ${pg.length}</span></div></div>`}).join('');
 $('#logoPrev').innerHTML=mark(72);updSums(c);fit()}
function fit(){const w=$('#pwrap'),p=$('#pages');if(!w.clientWidth)return;p.style.transform='none';const k=Math.min(1,w.clientWidth/794);p.style.transform=`scale(${k})`;w.style.height=p.offsetHeight*k+'px'}
addEventListener('resize',fit);

/* ---------- summaries ---------- */
function updSums(c){
 const b=S.biz,L=LANGS.find(l=>l[0]===S.look.lang)[1];
 $('#sm1').textContent=`✓ ${b.name||'—'} · ${b.img?'Logo ✔':'Logo '+b.icons.join(' ')}`;
 $('#sm2').textContent=`✓ ${TL(21)} ${S.inv.no} · ${fdate()} · ${S.cust.name||'—'}`;
 $('#sm3').textContent=`✓ ${S.items.length} ${T_(4)} · ${T_(39).replace('＋ ','')}: ${S.cols.length} · ${TL(30)} ${fmt(c.sub)}`;
 $('#sm4').textContent=`✓ ${S.adj.length?S.adj.map(a=>`${a.label} ${a.val}${a.mode}`).join(', '):'—'}  →  ${TL(31)} ${fmt(c.grand)}`;
 $('#sm5').textContent=`✓ ${S.notes?S.notes.length+' chars':'—'} · UPI ${b.upi||'—'}`;
 $('#sm6').textContent=`✓ ${S.look.font} · ${L} · ${S.look.hdr}/${S.look.tot}`;
 $('#final').innerHTML=[[T_(2),b.name||'—'],[TL(24),S.cust.name||'—'],[TL(21)+' / '+TL(22),S.inv.no+' · '+fdate()],[T_(4),S.items.length],[TL(30),fmt(c.sub)],...c.lines.map(l=>[l.label+' '+l.pct,fmt(l.amt)]),[TL(33),PAGES+' (A4)'],[T_(38)+' / '+T_(37),S.look.font+' / '+L]].map(([a,v])=>`<li><span>${esc(a)}</span><b>${esc(v)}</b></li>`).join('')+`<li class="big"><span>${TL(31)}</span><b>${fmt(c.grand)}</b></li>`}

/* ---------- editor wiring ---------- */
const applyLang=()=>{document.documentElement.lang=S.ui;$$('[data-i]').forEach(e=>e.textContent=T_(+e.dataset.i))};
function bindFields(){$$('[data-k]').forEach(i=>{i.value=get(S,i.dataset.k)??'';i.oninput=()=>{set(S,i.dataset.k,i.value);renderPreview()}})}
function swatches(el,cur,setf){el.innerHTML=COLORS.map(c=>`<button type="button" class="sw ${cur()===c?'on':''}" data-c="${c}" style="background:${c}" aria-label="${c}"></button>`).join('')+`<input type="color" class="pick" value="${cur()}" aria-label="Custom colour">`;
 el.onclick=e=>{const b=e.target.closest('[data-c]');if(b){setf(b.dataset.c);swatches(el,cur,setf)}};el.querySelector('.pick').oninput=e=>setf(e.target.value)}
function renderChips(){
 $('#syms').innerHTML=ICONS.map(s=>`<button type="button" data-s="${s}" class="${S.biz.icons.includes(s)&&!S.biz.img?'on':''}">${s}</button>`).join('');
 swatches($('#cols'),()=>S.biz.color,v=>{S.biz.color=v;renderPreview()});swatches($('#icol'),()=>S.look.color,v=>{S.look.color=v;renderPreview()});$('#shape').value=S.biz.shape}
$('#syms').onclick=e=>{const b=e.target.closest('[data-s]');if(!b)return;const s=b.dataset.s,ic=S.biz.icons;S.biz.img='';
 if(ic.includes(s)){if(ic.length>1)ic.splice(ic.indexOf(s),1)}else{ic.push(s);if(ic.length>3)ic.shift()}renderChips();renderPreview()};
$('#shape').onchange=e=>{S.biz.shape=e.target.value;renderPreview()};
$('#logoClear').onclick=()=>{S.biz.img='';renderChips();renderPreview()};
$('#logoFile').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,300/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);S.biz.img=c.toDataURL('image/png');renderChips();renderPreview()};im.src=r.result};r.readAsDataURL(f)};

/* look & layout */
$('#font').innerHTML=FONTS.map(([f,n])=>`<option value="${f}">${n} — ${f}</option>`).join('');
$('#ilang').innerHTML=$('#ui').innerHTML=LANGS.map(([k,n])=>`<option value="${k}">${n}</option>`).join('');
$('#font').onchange=e=>{S.look.font=e.target.value;renderPreview()};
$('#hdr').onchange=e=>{S.look.hdr=e.target.value;renderPreview()};
$('#tot').onchange=e=>{S.look.tot=e.target.value;renderPreview()};
$('#ilang').onchange=e=>{S.look.lang=e.target.value;S.look.touched=true;renderPreview()};
$('#ui').onchange=e=>{S.ui=e.target.value;if(!S.look.touched){S.look.lang=S.ui;$('#ilang').value=S.ui}applyLang();renderItems();renderPreview()};

/* columns */
function renderCols(){$$('[data-sh]').forEach(c=>{c.checked=S.show[c.dataset.sh];c.onchange=()=>{S.show[c.dataset.sh]=c.checked;renderItems();renderPreview()}});
 $('#ccols').innerHTML=S.cols.map(c=>`<span class="cc"><input data-cl="${c.id}" value="${esc(c.label)}" aria-label="Column name"><button class="cx" type="button" data-cd="${c.id}" aria-label="Remove column">×</button></span>`).join('')}
$('#ccols').oninput=e=>{const id=e.target.dataset.cl;if(!id)return;S.cols.find(c=>c.id===id).label=e.target.value;renderPreview()};
$('#ccols').onclick=e=>{const id=e.target.dataset.cd;if(!id)return;S.cols=S.cols.filter(c=>c.id!==id);renderCols();renderItems();renderPreview()};
$('#addCol').onclick=()=>{const v=$('#newCol').value.trim();if(!v)return $('#newCol').focus();if(S.cols.length>=4)return toast('Max 4 extra columns');S.cols.push({id:uid(),label:v});$('#newCol').value='';renderCols();renderItems();renderPreview()};

/* items */
function renderItems(){
 $('#items').innerHTML=S.items.map((it,i)=>`<div class="item" data-id="${it.id}">
 <label class="n"><span>${T_(4)} ${i+1} · ${TL(25)}</span><input data-f="name" value="${esc(it.name)}"></label>
 <span class="ctl"><button type="button" class="dh" data-drag aria-label="Drag to reorder">⠿</button><button type="button" data-up aria-label="Move up">▲</button><button type="button" data-dn aria-label="Move down">▼</button><button class="x" type="button" data-del aria-label="Remove">×</button></span>
 ${S.show.desc?`<label class="d"><span>Description</span><input data-f="desc" value="${esc(it.desc)}"></label>`:''}
 ${S.cols.map(c=>`<label><span>${esc(c.label)}</span><input data-cx="${c.id}" value="${esc((it.x||{})[c.id]||'')}"></label>`).join('')}
 <label><span>${TL(26)}</span><input data-f="qty" inputmode="decimal" value="${esc(it.qty)}"></label>
 <label><span>${TL(27)}</span><input data-f="price" inputmode="decimal" value="${esc(it.price)}" placeholder="0"></label>
 ${S.show.disc?`<label><span>${TL(28)} %</span><input data-f="disc" inputmode="decimal" value="${esc(it.disc)}" placeholder="0"></label>`:''}
 <div class="amt" data-amt></div></div>`).join('');updAmts()}
function updAmts(){const c=calc();$$('#items .item').forEach((el,i)=>el.querySelector('[data-amt]').textContent=TL(29)+': '+fmt(c.rows[i].amt))}
$('#items').oninput=e=>{const el=e.target.closest('.item');if(!el)return;const it=S.items.find(i=>i.id===el.dataset.id);
 if(e.target.dataset.f)it[e.target.dataset.f]=e.target.value;else if(e.target.dataset.cx){it.x=it.x||{};it.x[e.target.dataset.cx]=e.target.value}updAmts();renderPreview()};
$('#items').onclick=e=>{const el=e.target.closest('.item');if(!el)return;const id=el.dataset.id,i=S.items.findIndex(x=>x.id===id),a=S.items;
 if(e.target.closest('[data-del]')){a.splice(i,1);if(!a.length)a.push(newItem())}
 else if(e.target.closest('[data-up]')&&i>0)[a[i-1],a[i]]=[a[i],a[i-1]];
 else if(e.target.closest('[data-dn]')&&i<a.length-1)[a[i+1],a[i]]=[a[i],a[i+1]];else return;
 renderItems();renderPreview()};
/* drag to reorder (mouse + touch) */
let drag=null;
$('#items').addEventListener('pointerdown',e=>{const h=e.target.closest('[data-drag]');if(!h)return;drag=h.closest('.item');drag.classList.add('drag');e.preventDefault()});
addEventListener('pointermove',e=>{if(!drag)return;const t=document.elementFromPoint(e.clientX,e.clientY),o=t&&t.closest('.item');if(o&&o!==drag){const r=o.getBoundingClientRect();o.parentNode.insertBefore(drag,e.clientY>r.top+r.height/2?o.nextSibling:o)}});
addEventListener('pointerup',()=>{if(!drag)return;const ids=$$('#items .item').map(x=>x.dataset.id);S.items.sort((a,b)=>ids.indexOf(a.id)-ids.indexOf(b.id));drag=null;renderItems();renderPreview()});
$('#addItem').onclick=()=>{S.items.push(newItem());renderItems();renderPreview();const l=$$('#items .item:last-child input')[0];l&&l.focus()};

/* adjustments */
function renderAdj(){$('#adjs').innerHTML=S.adj.map(a=>`<div class="adj" data-id="${a.id}"><input data-f="label" value="${esc(a.label)}" aria-label="Label"><input data-f="val" inputmode="decimal" value="${esc(a.val)}" aria-label="Value"><select data-f="mode" aria-label="Type"><option ${a.mode==='%'?'selected':''}>%</option><option ${a.mode!=='%'?'selected':''}>₹</option></select><button class="x" type="button" data-del aria-label="Remove">×</button></div>`).join('')}
$('#adjs').oninput=$('#adjs').onchange=e=>{const f=e.target.dataset.f;if(!f)return;S.adj.find(x=>x.id===e.target.closest('.adj').dataset.id)[f]=e.target.value;renderPreview();updAmts()};
$('#adjs').onclick=e=>{if(!e.target.closest('[data-del]'))return;const id=e.target.closest('.adj').dataset.id;S.adj=S.adj.filter(a=>a.id!==id);renderAdj();renderPreview();updAmts()};
$('#adjMenu').innerHTML=MENU.map(([k,l])=>`<button type="button" data-p="${k}">${l}</button>`).join('');
$('#addAdj').onclick=e=>{e.stopPropagation();$('#adjMenu').hidden=!$('#adjMenu').hidden};
document.addEventListener('click',e=>{if(!e.target.closest('.addwrap'))$('#adjMenu').hidden=true});
$('#adjMenu').onclick=e=>{const b=e.target.closest('[data-p]');if(!b)return;S.adj.push({id:uid(),...PRESETS[b.dataset.p]});$('#adjMenu').hidden=true;renderAdj();renderPreview();updAmts()};

/* tabs / reset / toast / leave warning */
$$('.tabs button').forEach(b=>b.onclick=()=>{$$('.tabs button').forEach(x=>x.classList.toggle('on',x===b));$('.app').dataset.tab=b.dataset.t;scrollTo(0,0);setTimeout(fit,30)});
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('on'),2600)};
$('#reset').onclick=()=>{if(!confirm('New bill? Items & customer will be cleared (business & style kept).'))return;
 const o=S,n=fresh();n.ui=o.ui;n.biz=o.biz;n.look=o.look;n.cols=o.cols;n.show=o.show;n.cur=o.cur;n.title=o.title;n.inv.no=o.inv.no.replace(/\d+$/,m=>String(+m+1).padStart(m.length,'0'));S=n;init()};
addEventListener('beforeunload',e=>{if(S.cust.name||S.items.some(i=>i.name||i.price)){e.preventDefault();e.returnValue=''}});

/* ---------- export ---------- */
const fname=()=>`Invoice-${(S.inv.no||'bill').replace(/[^\w-]+/g,'_')}`;
async function snap(i,wm){
 const w=document.createElement('div');w.style.cssText='position:fixed;left:-9999px;top:0;width:794px';
 const c=$$('#pages .sheet')[i].cloneNode(true);if(wm)c.insertAdjacentHTML('beforeend',`<div class="wm">${esc(SITE)}</div>`);
 w.appendChild(c);document.body.appendChild(w);try{return await html2canvas(c,{scale:2,backgroundColor:'#fff',useCORS:true})}finally{w.remove()}}
const busy=async(btn,fn)=>{const t=btn.textContent;btn.disabled=true;btn.textContent='…';try{await fn()}catch(e){console.error(e);toast('Something went wrong. Check your internet & try again.')}finally{btn.disabled=false;btn.textContent=t}};
$('#bPdf').onclick=e=>busy(e.currentTarget,async()=>{const pdf=new jspdf.jsPDF('p','pt','a4'),W=pdf.internal.pageSize.getWidth(),H=pdf.internal.pageSize.getHeight();
 for(let i=0;i<PAGES;i++){const cv=await snap(i);if(i)pdf.addPage();pdf.addImage(cv.toDataURL('image/jpeg',.92),'JPEG',0,0,W,H)}
 pdf.save(fname()+'.pdf');toast('PDF ✓ ('+PAGES+' A4)')});
$('#bXls').onclick=e=>busy(e.currentTarget,async()=>{
 const c=calc(),b=S.biz,L=S.look.lang,cs=S.cols,pad=n=>Array(n).fill('');
 const head=['#',TL(25),...(S.show.desc?['Description']:[]),...cs.map(x=>x.label),TL(26),TL(27),...(S.show.disc?[TL(28)+' %']:[]),TL(29)],n=head.length;
 const rows=[[b.name||'Your Business'],[b.addr],[b.phone,b.gst?'GSTIN: '+b.gst:''],[],[S.title||TL(23),S.inv.no,TL(22),S.inv.date],[TL(24),S.cust.name,S.cust.phone,S.cust.addr],[],head,
 ...c.rows.map((r,i)=>[i+1,r.name,...(S.show.desc?[r.desc]:[]),...cs.map(x=>(r.x||{})[x.id]||''),num(r.qty),num(r.price),...(S.show.disc?[num(r.disc)]:[]),+r.amt.toFixed(2)]),[],
 [...pad(n-2),TL(30),+c.sub.toFixed(2)],...c.lines.map(l=>[...pad(n-2),l.label+' '+l.pct,+l.amt.toFixed(2)]),[...pad(n-2),'±',+c.round.toFixed(2)],[...pad(n-2),TL(31),c.grand],[],[TL(32),S.notes]];
 const ws=XLSX.utils.aoa_to_sheet(rows);ws['!cols']=head.map((_,i)=>({wch:i===1?28:14}));
 const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'Invoice');XLSX.writeFile(wb,fname()+'.xlsx');toast('Excel ✓')});
$('#bWa').onclick=e=>busy(e.currentTarget,async()=>{
 const files=[];for(let i=0;i<PAGES;i++){const cv=await snap(i,true),bl=await new Promise(r=>cv.toBlob(r,'image/jpeg',.92));files.push(new File([bl],`${fname()}${PAGES>1?'-p'+(i+1):''}.jpg`,{type:'image/jpeg'}))}
 const url=location.href.replace(/[?#].*$/,''),text=`🧾 Free billing web app — Anandhi Illam Billing. Make & share invoices free. Open this page: ${url}`;
 if(navigator.canShare&&navigator.canShare({files})){try{await navigator.share({files,text,title:'Invoice'});return}catch(err){if(err.name==='AbortError')return}}
 files.forEach(f=>{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click()});
 toast('JPEG saved — attach it in WhatsApp ✓');setTimeout(()=>window.open('https://wa.me/?text='+encodeURIComponent(text),'_blank'),700)});

function init(){bindFields();applyLang();renderChips();renderCols();renderItems();renderAdj();$('#ui').value=S.ui;$('#ilang').value=S.look.lang;$('#font').value=S.look.font;$('#hdr').value=S.look.hdr;$('#tot').value=S.look.tot;renderPreview()}
init();document.fonts&&document.fonts.ready.then(renderPreview);
