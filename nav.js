/* Global tool search (all pages) + tools hub filters. Needs tools-index.js (TOOLS_INDEX) */
(function(){
const i=document.getElementById('gs'),box=document.getElementById('gsr');
if(i&&box&&window.TOOLS_INDEX){let hl=-1;const show=()=>{const t=i.value.trim().toLowerCase();if(!t){box.classList.remove('on');return}
 const m=TOOLS_INDEX.filter(x=>(x[1]+' '+x[4]).toLowerCase().includes(t)).slice(0,8);
 box.innerHTML=m.length?m.map(x=>`<a href="/calculators/${x[0]}/"><span>${x[2]}</span>${x[1]}<small>${x[3]}</small></a>`).join(''):'<p>No tool found. Try “EMI”, “SIP” or “GST”.</p>';box.classList.add('on');hl=-1};
 i.addEventListener('input',show);i.addEventListener('focus',show);
 i.addEventListener('keydown',e=>{const a=[...box.querySelectorAll('a')];if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();hl=(hl+(e.key==='ArrowDown'?1:-1)+a.length)%a.length;a.forEach((x,k)=>x.classList.toggle('hl',k===hl))}else if(e.key==='Enter'&&a.length){location.href=(a[hl>=0?hl:0]).href}else if(e.key==='Escape')box.classList.remove('on')});
 document.addEventListener('click',e=>{if(!e.target.closest('.searchbox'))box.classList.remove('on')});
 document.addEventListener('keydown',e=>{if(e.key==='/'&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){e.preventDefault();i.focus()}})}
const hub=document.getElementById('hub');
if(hub){let cat='all',txt='';const cards=[...hub.querySelectorAll('.tc')],heads=[...hub.querySelectorAll('.cat-h')],cnt=document.getElementById('hubcount');
 const apply=()=>{let n=0;cards.forEach(c=>{const ok=(cat==='all'||c.dataset.c===cat)&&(!txt||c.dataset.k.includes(txt));c.hidden=!ok;if(ok)n++});
  heads.forEach(h=>{const g=hub.querySelector(`.tcards[data-g="${h.dataset.g}"]`);const any=[...g.children].some(c=>!c.hidden);h.hidden=!any;g.hidden=!any});if(cnt)cnt.textContent=n+' calculators'};
 document.querySelectorAll('.fchip').forEach(b=>b.onclick=()=>{cat=b.dataset.c;document.querySelectorAll('.fchip').forEach(x=>x.classList.toggle('on',x===b));apply()});
 const hs=document.getElementById('hs');if(hs)hs.oninput=()=>{txt=hs.value.trim().toLowerCase();apply()};
 const h=location.hash.slice(1);if(h){const b=document.querySelector(`.fchip[data-c="${h}"]`);if(b)b.click()}apply()}
})();
