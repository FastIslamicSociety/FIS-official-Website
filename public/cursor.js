(() => {
  // off on phones and for people who prefer reduced motion
  if (!matchMedia('(pointer: fine)').matches) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const COLORS = ['#d9a441', '#f2cf7a', '#b8862b'];
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:9999';
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  function resize() {
    const d = window.devicePixelRatio || 1;
    canvas.width = innerWidth * d;
    canvas.height = innerHeight * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
  }
  addEventListener('resize', resize);
  resize();

  let stars = [], last = null, running = false, count = 0;

  function add(x, y) {
    const big = ++count % 6 === 0; // every 6th one is a bigger star
    stars.push({
      x: x + (Math.random() - 0.5) * 10,
      y: y + (Math.random() - 0.5) * 10,
      vx: (Math.random() - 0.5) * 0.8,
      vy: Math.random() * 0.8 + 0.1,
      size: big ? 7 + Math.random() * 3 : 2 + Math.random() * 3,
      angle: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 0.12,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      life: 1
    });
  }

  // eight-point star
  function drawStar(s) {
    const r = s.size * (0.4 + s.life * 0.6);
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.rotate(s.angle);
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      const rad = i % 2 ? r * 0.45 : r;
      const a = i * Math.PI / 8;
      ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath();
    ctx.globalAlpha = s.life;
    ctx.fillStyle = s.color;
    ctx.shadowColor = s.color;
    ctx.shadowBlur = 8;
    ctx.fill();
    ctx.restore();
  }

  function frame() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    stars = stars.filter(s => s.life > 0);
    for (const s of stars) {
      drawStar(s);
      s.x += s.vx;
      s.y += s.vy;
      s.angle += s.spin;
      s.life -= 0.022;
    }
    running = stars.length > 0;
    if (running) requestAnimationFrame(frame);
  }

  addEventListener('pointermove', e => {
    const x = e.clientX, y = e.clientY;
    if (last && Math.hypot(x - last.x, y - last.y) < 9) return;
    add(x, y);
    last = { x, y };
    if (!running) { running = true; requestAnimationFrame(frame); }
  });
})();
