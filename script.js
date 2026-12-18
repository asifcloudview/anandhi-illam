/* Shared: year, copy buttons, visitor counter, map-page helpers */
const $=s=>document.querySelector(s);
(function(){
const y=$('#year');if(y)y.textContent=new Date().getFullYear();
document.addEventListener('click',async e=>{const b=e.target.closest('[data-copy]');if(!b)return;const t=b.dataset.copy,o=b.textContent;
 try{await navigator.clipboard.writeText(t);b.textContent='✓ Copied'}catch(x){prompt('Copy',t)}setTimeout(()=>b.textContent=o,1800)});
const tb=$('#theme'),root=document.documentElement,paint=()=>{const d=root.dataset.theme==='dark';if(tb){tb.textContent=d?'☀️':'🌙';tb.setAttribute('aria-label',d?'Switch to light mode':'Switch to dark mode');tb.title=d?'Light mode':'Dark mode (northern lights)'}const m=document.querySelector('meta[name=theme-color]');if(m)m.content=d?'#050b1a':'#1e5bd8'};
paint();if(tb)tb.onclick=()=>{const t=root.dataset.theme==='dark'?'light':'dark';root.dataset.theme=t;try{localStorage.setItem('ai-theme',t)}catch(e){}paint()};
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('/sw.js').catch(()=>{});
const loc=$('#copyLoc');
if(loc)loc.onclick=async()=>{const u=$('#mapLink').href;try{await navigator.clipboard.writeText(u);loc.textContent='Copied ✓'}catch(e){prompt('Copy link',u)}setTimeout(()=>loc.textContent='Copy link',1800)};
const wl=$('#waLoc');if(wl)wl.href='https://wa.me/?text='+encodeURIComponent('📍 Anandhi Illam – find us on Google Maps: '+$('#mapLink').href);
/* Visitor counter — tries several free services; the first that answers wins */
(async()=>{
  const box=$('#counter');if(!box)return;
  const show=n=>{box.innerHTML=String(n).padStart(6,'0').split('').map(d=>`<i>${d}</i>`).join('')};
  const K='anandhi-illam-in-visits',seen=sessionStorage.getItem('ai_seen');
  const call=async(u,pick)=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),6000);
    try{const r=await fetch(u,{signal:c.signal});if(!r.ok)throw 0;const n=Number(pick(await r.json()));if(!Number.isFinite(n))throw 0;return n}finally{clearTimeout(t)}};
  const P=[['https://abacus.jasoncameron.dev','/hit/'+K+'/site','/get/'+K+'/site',d=>d.value],['https://countapi.mileshilliard.com/api/v1','/hit/'+K,'/get/'+K,d=>d.value],['https://api.counterapi.dev/v1','/'+K+'/visits/up','/'+K+'/visits/',d=>d.count]];
  for(let round=0;round<2;round++){
    for(const [b,h,g,p] of P){
      try{let n;if(seen){try{n=await call(b+g,p)}catch(e){n=await call(b+h,p)}}else n=await call(b+h,p);sessionStorage.setItem('ai_seen','1');show(n);return}catch(e){}
    }
    await new Promise(r=>setTimeout(r,3000));
  }
  box.innerHTML='<i>—</i>';
})();
})();
