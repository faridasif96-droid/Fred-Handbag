// Shared by the case study and its notes page; each piece runs only where its markup is present
{
const still=matchMedia('(prefers-reduced-motion: reduce)');
const touch=matchMedia('(hover: none) and (pointer: coarse)').matches; // no pointer or arrow keys to mention
const lum=h=>{const c=[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255).map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]};
const ratio=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const fmt=r=>(Math.floor(r*10)/10).toFixed(1)+':1';
document.querySelectorAll('[data-sw]').forEach(g=>{
  const dark=g.hasAttribute('data-dark'),ground=dark?'#15110e':'#f7f3ee',text=dark?'#f2ece5':'#1d1714';
  g.innerHTML=JSON.parse(g.dataset.sw).map(([n,h,r])=>{
    const onG=ratio(h,ground),withW=ratio(h,'#ffffff'),withT=ratio(h,text);
    const note=h===ground?'the ground itself':(onG>=1.6?fmt(onG)+' on '+(dark?'the dark page':'cream'):fmt(withT)+' with '+(dark?'light text':'ink'));
    return `<div class="sw"><i style="background:${h}"></i><div><b>${n}</b><code>${h}</code><span>${r}</span><span>${note}</span></div></div>`}).join('');
});
const fix=document.getElementById('fix');
if(fix){const fx=[['#d65600','Design file'],['#b34700','Shipped']];
fix.innerHTML=fx.map(([h,l],i)=>{const r=ratio(h,'#ffffff');return `<div class="chip" style="background:${h}">${l} ${h}<small>White text ${fmt(r)} · ${r>=4.5?'passes':'fails'} AA</small></div>`}).join('<span class="arrow" aria-hidden="true">→</span>');}
const rp=document.getElementById('replay');
if(rp)rp.onclick=()=>{const t=document.querySelectorAll('.track');t.forEach(x=>x.classList.remove('go'));void rp.offsetWidth;t.forEach(x=>x.classList.add('go'));rp.textContent='Replay'};

const lb=document.getElementById('lb'),lbc=document.getElementById('lbc');
const open=(node,cap)=>{lbc.replaceChildren(node);if(cap){const p=document.createElement('p');p.textContent=cap;lbc.append(p)}lb.showModal()};
document.getElementById('lbx').onclick=()=>lb.close();
lb.addEventListener('click',e=>{if(e.target===lb)lb.close()});
lb.addEventListener('close',()=>{if(!lb.open)lbc.replaceChildren()}); // already reopened: keep the new picture
const capOf=el=>el.closest('figure')?.querySelector('figcaption,.lab')?.textContent.trim()||'';
document.querySelectorAll('img.shot,.phones img,.browser img,img.phone').forEach(img=>{
  img.classList.add('zoom');img.tabIndex=0;img.setAttribute('role','button');img.setAttribute('aria-label','Enlarge: '+img.alt);
  const go=()=>{const big=new Image();big.src=img.currentSrc||img.src;big.alt=img.alt;const cap=capOf(img)||img.alt;
    // On a phone a desktop screenshot opens tall enough to read, and pans sideways
    if(innerWidth<=760&&img.naturalWidth>img.naturalHeight){const pan=document.createElement('div');pan.className='pan';pan.tabIndex=0;pan.setAttribute('role','group');pan.setAttribute('aria-label','Enlarged picture, scrolls sideways');pan.append(big);open(pan,'Swipe sideways to see it all. '+cap)}
    else open(big,cap)};
  img.addEventListener('click',go);img.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}});
});
document.querySelectorAll('.clip').forEach(c=>{
  const v=c.querySelector('video'),b=document.createElement('button');b.type='button';b.className='enl';b.textContent='Enlarge';
  b.setAttribute('aria-label','Enlarge '+c.querySelector('b').textContent);
  b.onclick=()=>{const big=document.createElement('video');big.src=v.currentSrc||v.src;big.muted=true;big.loop=true;big.playsInline=true;big.controls=true;big.setAttribute('aria-label',v.getAttribute('aria-label'));open(big,c.querySelector('figcaption span').textContent);if(!still.matches)big.play().catch(()=>{})};
  c.querySelector('.v').append(b);
});
document.querySelectorAll('.clip video').forEach(v=>{
  const b=document.createElement('button');b.type='button';
  const label=()=>{b.textContent=v.paused?'Play':'Pause';b.setAttribute('aria-label',(v.paused?'Play ':'Pause ')+v.closest('.clip').querySelector('b').textContent)};
  b.onclick=()=>{v.dataset.user=v.paused?'play':'pause';v.paused?v.play():v.pause()};
  v.addEventListener('play',label);v.addEventListener('pause',label);label();
  v.parentNode.append(b);
  new IntersectionObserver(([e])=>{
    if(e.isIntersecting){if(v.dataset.user==='play'||(!still.matches&&v.dataset.user!=='pause'))v.play().catch(()=>{})}else v.pause();
  },{threshold:.5}).observe(v);
});

// ---- Interactive: score chart you can scrub
const box=document.getElementById('chart');
if(box){
const scores=[18,25,27,28,28,29,32,34,31,34,36,35,35,36,36,37,38,38,39,38,39,38,39,39,39,39,39,39,37,38,38,39,38,39,39,37,38,38,38,38,38,39,38,37,38,38,38,38,38,37,37,37,37,37,36,38,38,39,39];
let sel=null;
const draw=()=>{
  const W=box.clientWidth,H=box.clientHeight,l=34,r=W<520?14:56,t=24,b=30;
  const x=i=>l+i*(W-l-r)/(scores.length-1),y=v=>t+(40-v)*(H-t-b)/30;
  const pts=scores.map((v,i)=>`${x(i).toFixed(1)},${y(v).toFixed(1)}`);
  const grid=[10,20,30,40].map(v=>`<line x1="${l}" x2="${W-r}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${l-8}" y="${y(v)+5}" text-anchor="end">${v}</text>`).join('');
  const last=scores.length-1;
  box.innerHTML=`<svg viewBox="0 0 ${W} ${H}">${grid}
  <path d="M${pts[0]} L${pts.join(' L')} L${x(last)},${y(10)} L${x(0)},${y(10)}Z" fill="color-mix(in srgb,var(--accent) 14%,transparent)"/>
  <polyline points="${pts.join(' ')}" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linejoin="round"/>
  <circle cx="${x(0)}" cy="${y(18)}" r="5" fill="var(--accent)"/><circle cx="${x(last)}" cy="${y(39)}" r="5" fill="var(--accent)"/>
  <text x="${x(0)+10}" y="${y(18)+5}" style="fill:var(--ink);font-weight:700">18</text>
  <text x="${x(last)}" y="${y(39)-12}" text-anchor="end" style="fill:var(--ink);font-weight:700">39</text>
  ${sel===null?'':(()=>{const sx=x(sel),sy=y(scores[sel]),lab=`${scores[sel]}`;return `<line x1="${sx}" x2="${sx}" y1="${t}" y2="${y(10)}" stroke="var(--ink)" stroke-opacity=".35" stroke-dasharray="3 3"/><circle cx="${sx}" cy="${sy}" r="6" fill="var(--panel)" stroke="var(--accent)" stroke-width="3"/>${sel===0||sel===last?'':`<text x="${sx}" y="${sy+24}" text-anchor="middle" style="fill:var(--ink);font-weight:700">${lab}</text>`}`})()}
  <text x="${l}" y="${H-8}">Run 1</text><text x="${W-r}" y="${H-8}" text-anchor="end">Run ${scores.length}</text></svg>`;
};
const ro=new ResizeObserver(draw);ro.observe(box);
const notes={1:'First review: checkout took an order with every field blank.',14:'Past 35, with no blocking or serious issues left.',19:'First 39 of 40.'};
const readout=document.getElementById('readout');
const setSel=i=>{sel=i;box.setAttribute('aria-valuenow',i+1);
  const d=i?scores[i]-scores[i-1]:0,txt=`Run ${i+1}: ${scores[i]} of 40`+(i?` (${d>0?'+':''}${d||'no change'})`:'')+(notes[i+1]?'. '+notes[i+1]:'');
  box.setAttribute('aria-valuetext',txt);
  readout.innerHTML=`<b>Run ${i+1} · ${scores[i]} / 40</b>`+(i?` · ${d>0?'up '+d:d<0?'down '+(-d):'no change'}`:'')+(notes[i+1]?`<br>${notes[i+1]}`:'');
  draw();};
const idxAt=e=>{const r=box.getBoundingClientRect(),W=r.width,l=34,rr=W<520?14:56;return Math.max(0,Math.min(scores.length-1,Math.round((e.clientX-r.left-l)/(W-l-rr)*(scores.length-1))))};
box.addEventListener('pointermove',e=>setSel(idxAt(e)));
box.addEventListener('pointerdown',e=>setSel(idxAt(e)));
if(touch)readout.textContent='Drag along the line to read any run.';
const hint0=readout.textContent;
const clearSel=()=>{sel=null;box.setAttribute('aria-valuenow',scores.length);box.removeAttribute('aria-valuetext');readout.textContent=hint0;draw()};
box.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch'&&!box.matches(':focus-visible'))clearSel()});
box.addEventListener('blur',clearSel);
box.addEventListener('keydown',e=>{const k={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key];let i=sel??scores.length-1;
  if(k)i=Math.max(0,Math.min(scores.length-1,i+k));else if(e.key==='Home')i=0;else if(e.key==='End')i=scores.length-1;else if(e.key==='PageUp')i=Math.min(scores.length-1,i+10);else if(e.key==='PageDown')i=Math.max(0,i-10);else return;
  e.preventDefault();setSel(i)});
box.addEventListener('focus',()=>{if(sel===null)setSel(0)});
}

// ---- Interactive: before/after sliders (the side-by-side pairs stay as the fallback and the "side by side" view)
document.querySelectorAll('.ba').forEach((ba,n)=>{
  const [fb,fa]=ba.querySelectorAll('figure'),ib=fb.querySelector('img'),ia=fa.querySelector('img');
  const lb_=fb.querySelector('.lab').textContent.trim(),la=fa.querySelector('.lab').textContent.trim();
  const phone=ba.classList.contains('ba--phone');
  const c=document.createElement('div');c.className='cmp'+(phone?' cmp--phone':'');
  const plain=img=>{const k=img.cloneNode();k.className='';['tabindex','role','aria-label','loading'].forEach(a=>k.removeAttribute(a));return k};
  const after=plain(ia);
  const bw=document.createElement('div');bw.className='cmp__before';const before=plain(ib);before.alt='';bw.append(before);
  const line=document.createElement('div');line.className='cmp__line';line.innerHTML='<span class="cmp__knob" aria-hidden="true">‹ ›</span>';
  const tb=document.createElement('span');tb.className='cmp__tag cmp__tag--b';tb.textContent=lb_.split('·')[0].trim();
  const ta=document.createElement('span');ta.className='cmp__tag cmp__tag--a';ta.textContent=la.split('·')[0].trim();
  const r=document.createElement('input');r.type='range';r.min=0;r.max=100;r.value=50;r.setAttribute('aria-label',`Compare before and after: ${lb_} on the left, ${la} on the right`);
  c.append(after,bw,line,tb,ta,r);
  const set=v=>{v=Math.max(0,Math.min(100,v));c.style.setProperty('--pos',v+'%');r.value=v;r.setAttribute('aria-valuetext',`${Math.round(v)}% showing before`);c.dataset.near=v<12?'before':v>88?'after':''};
  r.addEventListener('input',()=>set(+r.value));
  let drag=null;const at=e=>{const b=c.getBoundingClientRect();set((e.clientX-b.left)/b.width*100)};
  c.addEventListener('pointerdown',e=>{if(drag!==null||e.button)return;drag=e.pointerId;c.setPointerCapture(e.pointerId);at(e);r.focus({preventScroll:true})});
  c.addEventListener('mousedown',e=>e.preventDefault()); // keep focus on the range, so arrow keys work after a drag
  c.addEventListener('pointermove',e=>{if(e.pointerId===drag)at(e)});
  const end=e=>{if(e.pointerId===drag)drag=null};c.addEventListener('pointerup',end);c.addEventListener('pointercancel',end);
  // Rest where the old version's problems show. The first time it's in view, sweep across once to show it moves
  const rest=+ba.dataset.rest||50;set(rest);
  let raf=0,swept=still.matches;
  const stop=()=>{swept=true;cancelAnimationFrame(raf)};
  const ease=t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2;
  const sweep=()=>{const t0=performance.now(),far=8,out=800,hold=250,back=800;
    const step=now=>{const t=now-t0;
      if(t<out)set(rest+(far-rest)*ease(Math.max(0,t)/out));
      else if(t<out+hold)set(far);
      else if(t<out+hold+back)set(far+(rest-far)*ease((t-out-hold)/back));
      else{set(rest);return}
      raf=requestAnimationFrame(step)};
    raf=requestAnimationFrame(step)};
  c.addEventListener('pointerdown',stop,true);r.addEventListener('focus',stop);r.addEventListener('input',stop);
  if(!swept)new IntersectionObserver(([e],o)=>{if(swept)return o.disconnect();if(e.isIntersecting){swept=true;o.disconnect();sweep()}},{threshold:.6}).observe(c);
  const bar=document.createElement('div');bar.className='cmp-bar';
  const hint=document.createElement('span');hint.textContent=touch?'Drag across the picture.':'Drag across the picture, or use the arrow keys.';
  const tog=document.createElement('button');tog.type='button';tog.className='replay';tog.textContent='Side by side';
  tog.onclick=()=>{const side=ba.hidden;tog.textContent=side?'Use the slider':'Side by side';ba.hidden=!side;c.hidden=side;hint.hidden=side};
  bar.append(tog,hint);
  ba.hidden=true;ba.after(c,bar);
});

// ---- Interactive: the live shop in a phone
const dev=document.getElementById('device'),tasks=[...document.querySelectorAll('#tasks button')];
if(dev){
let frame=null;
const go=(path,bag)=>{
  if(bag){try{const cart=JSON.parse(localStorage.getItem('fred-cart')||'[]');if(!cart.length)localStorage.setItem('fred-cart',JSON.stringify([{id:'riviera-clutch__Cream',slug:'riviera-clutch',color:'Cream',qty:1}]))}catch(e){}}
  if(!frame){frame=document.createElement('iframe');frame.title='The live FRED HANDBAG shop';dev.replaceChildren(frame)}
  frame.src=path;
  const b=dev.getBoundingClientRect();
  if(b.top<60||b.bottom>innerHeight)dev.scrollIntoView({block:b.height>innerHeight-76?'start':'nearest',behavior:still.matches?'auto':'smooth'});
};
document.getElementById('loadshop').onclick=()=>{go('/');frame.focus({preventScroll:true})};
tasks.forEach(b=>b.onclick=()=>{tasks.forEach(x=>x.setAttribute('aria-pressed',x===b));go(b.dataset.go,b.hasAttribute('data-bag'))});
}
}
