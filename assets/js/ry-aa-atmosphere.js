/* Beyond the Big Book. Decorative light, coffee vapour and snow. */
(() => {
  'use strict';
  const article = document.querySelector('.v3.fellowship');
  if (!article || !window.IntersectionObserver || !window.ResizeObserver) return;
  const control = article.querySelector('.aa-switch');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let noMotion = reduced.matches;
  const narrow = matchMedia('(max-width: 800px)');
  const clamp = n => Math.min(1, Math.max(0, n));
  const tau = 2 * Math.PI;
  const nodes = new Map();
  const active = new Set();
  const key = 'ry-aa-motion';
  let paused = false, frame = 0, last = 0, time = 0;
  try { paused = localStorage.getItem(key) === 'paused'; } catch {}

  function sprite(colour, focus) {
    const dot = document.createElement('canvas');
    dot.width = dot.height = 64;
    const pen = dot.getContext('2d');
    const g = pen.createRadialGradient(32,32,0,32,32,32);
    const stops = focus ? [[0,1],[.15,.95],[.23,.56],[.37,.2],[.64,.07],[1,0]]
                        : [[0,.9],[.28,.64],[.64,.17],[1,0]];
    for (const [r,a] of stops) g.addColorStop(r,'rgba('+colour+','+a+')');
    pen.fillStyle=g;
    pen.fillRect(0,0,64,64);
    return dot;
  }
  const light = {
    gold: sprite('255,195,108',true), pearl: sprite('255,242,213',true),
    blue: sprite('186,219,241',true), red: sprite('255,136,94',true),
    soft: sprite('255,185,87',false), frost: sprite('201,225,255',false),
    mist: sprite('255,245,221',false)
  };
  function geometry(item) {
    const {el,canvas,ctx,kind}=item;
    const box=el.getBoundingClientRect(), w=box.width, h=box.height;
    if (!w || !h) return;
    const scale=Math.min(devicePixelRatio || 1,1.6,Math.sqrt(3300000/(w*h)));
    canvas.width=Math.ceil(w*scale);
    canvas.height=Math.ceil(h*scale);
    ctx.setTransform(scale,0,0,scale,0,0);
    item.w=w; item.h=h;
    const photo=el.querySelector('.aa-photo');
    item.photo=null;
    item.cup=null;
    if (photo) {
      const p=photo.getBoundingClientRect();
      item.photo={x:p.x-box.x,y:p.y-box.y,w:p.width,h:p.height};
      if (kind==='coffee') {
        const k=Math.max(p.width/1122,p.height/1402);
        const x=item.photo.x+(p.width-1122*k)*.5+447*k;
        const y=item.photo.y+(p.height-1402*k)*(narrow.matches ? .52 : .48)+631*k;
        item.cup={x,y,size:202*k};
      }
    }
    if (kind==='hall') {
      // Same crop/position as the four responsive cover styles.
      const vw=window.innerWidth;
      let size=Math.max(.74*vw,935), x=w-size;
      if (vw>=1660) { size=1350; x=(w-size)/2+300; }
      if (vw<=1100) { size=.94*vw; x=.22*vw; }
      if (narrow.matches) { size=w; x=0; }
      const y=narrow.matches?50:(h-size*2/3)/2;
      item.cup={x:x+size*769/1536,y:y+size*505/1536,size:size*137/1536};
      item.photo={x,y,w:size,h:size*2/3};
    }
    const count=Math.min(w<700?118:285,Math.max(64,Math.round(w*h/6100)));
    if (item.particles.length!==count) {
      let seed=kind.charCodeAt(0)*7919+kind.length;
      const rand=()=> (seed=seed*16807%2147483647)/2147483647;
      item.particles=Array.from({length:count},()=>{
        const z=rand();
        return {x:rand(),y:rand(),z,phase:rand()*tau,rate:.6+rand(),warm:rand()>.38,
          size:1.9+z*z*5.8,soft:rand()<.17};
      });
    }
    draw(item);
  }
  function stamp(c,texture,x,y,r,opacity) {
    c.globalAlpha=clamp(opacity);
    c.drawImage(texture,x-r,y-r,r*2,r*2);
  }
  function steam(c,cup) {
    const {x,y,size}=cup;
    // Parcels rise together, widen and disperse as they cool.
    for (let j=0;j<3;j++) {
      for (let i=0;i<55;i++) {
        const age=((i/55+time*(.158+j*.022))%1);
        const wave=age*8-time*1.65+j*1.7;
        const drift=.29*age*age+(.04+.14*age)*Math.sin(wave)+.066*Math.sin(wave*1.67+j);
        const px=x+size*((j-1)*.16+drift);
        const py=y-size*(age*(1.38+.18*j)+.04);
        const width=size*(.052+.22*age+.018*Math.sin(wave*1.9));
        const alpha=.12*Math.sin(Math.PI*Math.sqrt(age))*(1-age)*(.8+.2*Math.cos(wave));
        stamp(c,light.mist,px,py,width,alpha);
      }
    }
  }
  function draw(item) {
    const {w,h,ctx:c,kind,photo:p}=item;
    if (!w || !h) return;
    c.clearRect(0,0,w,h);
    c.globalCompositeOperation='lighter';
    const winter=kind==='doorway', cool=winter||kind==='slate';
    const small=narrow.matches;
    const textSide=(w-Math.min(720,w*.88))/2;
    for (const b of item.particles) {
      const depth=.42+b.z;
      const speed=(winter?39:14)*depth*b.rate;
      const y=((b.y*h+(winter?1:-1)*time*speed%h+h)%h);
      const sway=16*Math.sin(time*.61*b.rate+b.phase)+7*Math.cos(time*.32+b.phase*5);
      const x=(b.x*w+((winter?time*10*depth:0)+sway)%w+w)%w;
      const edge=clamp(Math.min(y,h-y)/46)*clamp(Math.min(x,w-x)/24);
      const flicker=.75+.25*Math.sin(time*b.rate+b.phase*2);
      let weight=.14+.73*clamp((Math.abs(x-w/2)-w/2+textSide+24)/Math.min(92,textSide+25));
      let lit=false;
      if (p && y>=p.y && y<=p.y+p.h) {
        const u=(x-p.x)/p.w,v=(y-p.y)/p.h;
        let inner=kind==='coffee'?clamp((.9-u)*4):clamp((u-.24)*5);
        if (small) inner=1;
        if (kind==='hall' && !small) inner=clamp((x/w-.37)*6);
        const mix=inner*clamp(Math.min(v,1-v)*9);
        weight=weight*(1-mix)+mix;
        lit=winter && Math.hypot(u-.64,v-.38)<.32;
      } else if (kind==='coffee' || kind==='slate') weight*=.8;
      const texture=cool&&!lit?light.blue:kind==='rose'&&b.warm?light.red:b.warm?light.gold:light.pearl;
      const a=edge*weight*flicker*(.54+.42*b.z);
      const r=b.size*(small ? .78 : 1);
      if (b.soft) stamp(c,cool&&!lit?light.frost:light.soft,x,y,r*(winter?1.15:1.85),a*.38);
      else stamp(c,texture,x,y,r,a);
    }
    if (item.cup) steam(c,item.cup);
    c.globalAlpha=1;
  }
  function schedule() {
    if (!frame && active.size && !document.hidden && !paused && !noMotion)
      frame=requestAnimationFrame(tick);
  }
  function tick(now) {
    frame=0;
    if (paused || document.hidden || noMotion) return;
    if (!last || now-last>=32) {
      if(last) time+=Math.min(.09,(now-last)/1000);
      last=now;
      for (const item of active) draw(item);
    }
    schedule();
  }
  function stop() {
    if (frame) cancelAnimationFrame(frame);
    frame=last=0;
  }
  const resize=new ResizeObserver(entries=>{
    for (const entry of entries) {
      const item=nodes.get(entry.target);
      if (active.has(item)) geometry(item);
    }
  });
  const view=new IntersectionObserver(entries=>{
    for (const e of entries) {
      const item=nodes.get(e.target);
      if (!item || noMotion) continue;
      if (e.isIntersecting) {
        active.add(item);
        geometry(item);
      } else {
        active.delete(item);
        item.canvas.width=item.canvas.height=1;
      }
    }
    if (active.size) schedule(); else stop();
  },{rootMargin:'90px 0px'});
  function update() {
    stop();
    control.hidden=noMotion;
    control.querySelector('span').textContent=paused?'Play motion':'Pause motion';
    control.querySelector('path').setAttribute('d',paused?'M3 2L14 8 3 14Z':'M4 2h3v12H4zM10 2h3v12h-3z');
    if (noMotion) {
      view.disconnect(); resize.disconnect(); active.clear();
      for (const item of nodes.values()) item.canvas.remove();
      nodes.clear();
      return;
    }
    if (!nodes.size) {
      for(const el of article.querySelectorAll('.aa-field')) {
        const canvas=document.createElement('canvas');
        canvas.className='aa-dust';
        canvas.width=canvas.height=1;
        canvas.setAttribute('aria-hidden','true');
        const ctx=canvas.getContext('2d');
        if(!ctx) continue;
        el.prepend(canvas);
        nodes.set(el,{el,canvas,ctx,kind:el.dataset.air,particles:[]});
        view.observe(el); resize.observe(el);
      }
    }
    schedule();
  }
  control.addEventListener('click',()=>{
    paused=!paused;
    try { localStorage.setItem(key,paused?'paused':'playing'); } catch {}
    update();
  });
  document.addEventListener('visibilitychange',()=>document.hidden?stop():schedule());
  reduced.addEventListener('change',event=>{ noMotion=event.matches; update(); });
  update();
})();
