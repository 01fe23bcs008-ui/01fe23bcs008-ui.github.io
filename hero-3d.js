/* Lightweight particle field + subtle pointer parallax for the 3D hero */
(() => {
  const hero = document.querySelector('.hero-visual-3d');
  if (!hero) return;
  const canvas = hero.querySelector('.hero-particle-canvas');
  const ctx = canvas && canvas.getContext('2d');
  if (!ctx) return;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let w = 0, h = 0, particles = [], raf = 0;
  const count = window.innerWidth < 600 ? 34 : 65;
  const resize = () => {
    const rect = hero.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = rect.width; h = rect.height;
    canvas.width = Math.max(1, Math.floor(w * dpr));
    canvas.height = Math.max(1, Math.floor(h * dpr));
    canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    particles = Array.from({length: count}, () => ({
      x: Math.random()*w, y: Math.random()*h, r: .6+Math.random()*1.5,
      vx: (Math.random()-.5)*.22, vy: (Math.random()-.5)*.22,
      a: .25+Math.random()*.65
    }));
  };
  const draw = () => {
    ctx.clearRect(0,0,w,h);
    for (let i=0;i<particles.length;i++) {
      const p=particles[i];
      if (!reduceMotion) { p.x+=p.vx; p.y+=p.vy; }
      if (p.x<0) p.x=w; if (p.x>w) p.x=0;
      if (p.y<0) p.y=h; if (p.y>h) p.y=0;
      ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
      ctx.fillStyle=`rgba(65,255,220,${p.a})`; ctx.shadowBlur=10; ctx.shadowColor='#27f5d0'; ctx.fill();
      for (let j=i+1;j<particles.length;j++) {
        const q=particles[j], dx=p.x-q.x, dy=p.y-q.y, d=Math.hypot(dx,dy);
        if (d<85) { ctx.beginPath(); ctx.moveTo(p.x,p.y); ctx.lineTo(q.x,q.y);
          ctx.strokeStyle=`rgba(52,225,205,${(1-d/85)*.12})`; ctx.lineWidth=.6; ctx.stroke(); }
      }
    }
    if (!reduceMotion) raf=requestAnimationFrame(draw);
  };
  const onMove = e => {
    if (window.innerWidth < 700 || reduceMotion) return;
    const r=hero.getBoundingClientRect(), x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5;
    hero.style.setProperty('--pointer-x', `${x*10}px`);
    hero.style.setProperty('--pointer-y', `${y*10}px`);
  };
  const reset = () => { hero.style.setProperty('--pointer-x','0px'); hero.style.setProperty('--pointer-y','0px'); };
  hero.addEventListener('pointermove',onMove);
  hero.addEventListener('pointerleave',reset);
  window.addEventListener('resize',resize,{passive:true});
  resize(); draw();
  if (reduceMotion) cancelAnimationFrame(raf);
  document.addEventListener('visibilitychange',()=>{ if(document.hidden) cancelAnimationFrame(raf); else if(!reduceMotion) draw(); });
})();
