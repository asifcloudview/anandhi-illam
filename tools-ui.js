/* Calculator page UI: builds the form, results, charts. Needs tools-data.js */
(function(){
const T=TOOLS.find(t=>t.id===document.body.dataset.tool),root=document.getElementById('calc');if(!T||!root)return;
const q=new URLSearchParams(location.search),cv=x=>x!==''&&!isNaN(+x)?+x:x,v={};
T.fields.forEach(f=>{const p=q.get(f.id);v[f.id]=f.type==='select'?(p!==null?cv(p):f.def):(p!==null&&p!==''&&!isNaN(+p)?+p:f.def)});
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const unitHTML=f=>f.unit==='₹'?'<span class="u">₹</span>':f.unit?`<span class="u">${esc(f.unit)}</span>`:'';
function form(){return T.fields.map(f=>{
 if(f.type==='select')return`<div class="fld"><div class="fh"><label for="f_${f.id}">${esc(f.label)}</label></div><select id="f_${f.id}" data-f="${f.id}">${f.opts.map(([k,l])=>`<option value="${k}" ${String(k)===String(v[f.id])?'selected':''}>${esc(l)}</option>`).join('')}</select></div>`;
 const pre=f.unit==='₹',pr=(f.presets||[]).map(p=>`<button type="button" data-pf="${f.id}" data-pv="${p}">${p}${f.unit==='%'?'%':''}</button>`).join('');
 return`<div class="fld"><div class="fh"><label for="f_${f.id}">${esc(f.label)}</label><div class="inp">${pre?unitHTML(f):''}<input id="f_${f.id}" data-f="${f.id}" inputmode="decimal" autocomplete="off" value="${v[f.id]}">${pre?'':unitHTML(f)}</div></div>
 ${f.min<f.max&&f.max<1e11&&f.min>=0?`<input type="range" data-r="${f.id}" min="${f.min}" max="${f.max}" step="${f.step}" value="${Math.min(Math.max(v[f.id],f.min),f.max)}" aria-label="${esc(f.label)} slider">`:''}
 ${pr?`<div class="presets">${pr}</div>`:''}<div class="fhint" data-h="${f.id}"></div></div>`}).join('')}
root.innerHTML=`<div class="calc-grid"><div class="card calc-ui"><div id="fields">${form()}</div><div class="calc-act"><button class="btn ghost sm" id="reset" type="button">↺ Reset</button><button class="btn ghost sm" id="copy" type="button">🔗 Copy link</button><button class="btn ghost sm" id="print" type="button">🖨️ Print / PDF</button><button class="btn wa sm" id="wa" type="button" style="background:#25a244;border-color:#25a244">Share on WhatsApp</button></div></div><div class="card" id="res" aria-live="polite"></div></div>`;
const ff=id=>T.fields.find(f=>f.id===id);
function donut(c){const fm=c.fmt==='pct'?(x=>x.toFixed(1)+'%'):cmp;const parts=c.parts.filter(p=>p[1]>0.0001),tot=parts.reduce((s,p)=>s+p[1],0)||1,C=2*Math.PI*52;let off=0;
 return`<div class="chartbox"><svg class="donut" viewBox="0 0 140 140" role="img" aria-label="${esc(c.parts.map(p=>p[0]).join(' vs '))}"><circle cx="70" cy="70" r="52" fill="none" style="stroke:var(--paper)" stroke-width="18"/>${parts.map(([l,x,col])=>{const len=x/tot*C,s=`<circle cx="70" cy="70" r="52" fill="none" stroke="${col}" stroke-width="18" stroke-dasharray="${len} ${C-len}" stroke-dashoffset="${-off}" transform="rotate(-90 70 70)"/>`;off+=len;return s}).join('')}<text x="70" y="68" text-anchor="middle">${esc(c.center[0])}</text><text x="70" y="82" text-anchor="middle" style="font-size:9px;fill:#5b6a86;font-weight:500">${esc(c.center[1])}</text></svg>
 <div class="legend">${c.parts.map(([l,x,col])=>`<div><i style="background:${col}"></i>${esc(l)}<b>${fm(x)}</b> <span style="color:#8896b1">(${(x/tot*100).toFixed(0)}%)</span></div>`).join('')}</div></div>`}
function line(c){const W=560,H=220,L=52,B=26,max=Math.max(...c.series.flatMap(s=>s[2]),1),n=c.x.length,X=i=>L+(n<2?0:i*(W-L-10)/(n-1)),Y=y=>H-B-y/max*(H-B-12);
 const grid=[0,.25,.5,.75,1].map(k=>`<line x1="${L}" x2="${W-6}" y1="${Y(max*k)}" y2="${Y(max*k)}" style="stroke:var(--line)"/><text x="${L-6}" y="${Y(max*k)+4}" text-anchor="end">${cmp(max*k).replace('₹','')}</text>`).join('');
 const step=Math.ceil(n/8),xl=c.x.map((x,i)=>i%step===0||i===n-1?`<text x="${X(i)}" y="${H-8}" text-anchor="middle">${x}</text>`:'').join('');
 const pl=c.series.map(([nm,col,pts],k)=>`${k?`<polygon points="${pts.map((y,i)=>X(i)+','+Y(y)).join(' ')} ${X(n-1)},${Y(0)} ${X(0)},${Y(0)}" fill="${col}" opacity=".12"/>`:''}<polyline points="${pts.map((y,i)=>X(i)+','+Y(y)).join(' ')}" fill="none" stroke="${col}" stroke-width="2.6" stroke-linejoin="round"/>`).join('');
 return`<svg class="linechart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Growth chart">${grid}${xl}${pl}</svg><div class="legend" style="display:flex;gap:16px;justify-content:center;margin-top:6px">${c.series.map(([nm,col])=>`<div><i style="background:${col}"></i>${esc(nm)}</div>`).join('')}</div>`}
let last;
function render(){const r=last=T.calc(v),[h,...rest]=r.rows;
 T.fields.forEach(f=>{const el=root.querySelector(`[data-h="${f.id}"]`);if(el)el.textContent=f.unit==='₹'&&v[f.id]>=1000?'= '+cmp(v[f.id]):(f.note||'')});
 root.querySelector('#res').innerHTML=`<div class="hero-m"><span>${esc(h[0])}</span><b>${esc(h[1])}</b></div>${rest.map(([a,b])=>a.startsWith('## ')?`<div class="rh">${esc(a.slice(3))}</div>`:`<div class="rr"><span>${esc(a)}</span><b>${esc(b)}</b></div>`).join('')}${r.note?`<div class="note">ℹ️ ${esc(r.note)}</div>`:''}${r.chart?(r.chart.type==='donut'?donut(r.chart):line(r.chart)):''}${r.table&&r.table.rows.length?`<details class="sched"><summary>📅 ${r.table.head[0]}-wise schedule (${r.table.rows.length} rows)</summary><div class="tbl"><table><thead><tr>${r.table.head.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${r.table.rows.map(row=>`<tr>${row.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div></details>`:''}`;
 const p=new URLSearchParams();T.fields.forEach(f=>{if(v[f.id]!==f.def)p.set(f.id,v[f.id])});history.replaceState(null,'',location.pathname+(p.toString()?'?'+p:''))}
root.addEventListener('input',e=>{const t=e.target,id=t.dataset.f||t.dataset.r;if(!id)return;const f=ff(id);
 if(f.type==='select'){v[id]=cv(t.value)}else{const n=parseFloat(String(t.value).replace(/,/g,''));v[id]=isNaN(n)?0:n;const o=root.querySelector(t.dataset.r?`[data-f="${id}"]`:`[data-r="${id}"]`);if(t.dataset.r){o.value=v[id]}else if(o)o.value=Math.min(Math.max(v[id],f.min),f.max)}render()});
root.addEventListener('click',e=>{const b=e.target.closest('[data-pf]');if(b){const id=b.dataset.pf;v[id]=+b.dataset.pv;root.querySelector(`[data-f="${id}"]`).value=v[id];const r=root.querySelector(`[data-r="${id}"]`);if(r)r.value=v[id];render()}});
const url=()=>location.origin+location.pathname+location.search;
document.getElementById('reset').onclick=()=>{T.fields.forEach(f=>v[f.id]=f.def);root.querySelector('#fields').innerHTML=form();render()};
document.getElementById('copy').onclick=async e=>{try{await navigator.clipboard.writeText(url());e.target.textContent='✓ Copied'}catch(x){prompt('Copy link',url())}setTimeout(()=>e.target.textContent='🔗 Copy link',1600)};
document.getElementById('print').onclick=()=>window.print();
document.getElementById('wa').onclick=()=>{const t=`${T.name}\n`+last.rows.filter(r=>!r[0].startsWith('## ')).slice(0,5).map(r=>r[0]+': '+r[1]).join('\n')+`\n\nFree calculators: ${url()}`;window.open('https://wa.me/?text='+encodeURIComponent(t),'_blank')};
render();
})();
