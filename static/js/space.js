(() => {
  const canvas = document.getElementById("space-canvas");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let width = 0;
  let height = 0;
  let dpr = 1;
  let stars = [];
  let dust = [];
  let shootingStars = [];
  let nextShootAt = 0;
  let raf = 0;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seedField();
  }

  function seedField() {
    const starCount = Math.min(280, Math.floor((width * height) / 6500));
    stars = Array.from({ length: starCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.4 + 0.2,
      base: Math.random() * 0.55 + 0.25,
      twinkle: Math.random() * Math.PI * 2,
      speed: 0.6 + Math.random() * 1.8,
    }));

    const dustCount = Math.min(70, Math.floor((width * height) / 22000));
    dust = Array.from({ length: dustCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.8 + 0.4,
      vx: (Math.random() - 0.5) * 0.18,
      vy: (Math.random() - 0.5) * 0.18,
      a: Math.random() * 0.35 + 0.08,
    }));

    shootingStars = [];
    nextShootAt = performance.now() + (reduceMotion ? 999999 : randomShootDelay());
  }

  function randomShootDelay() {
    return 10000 + Math.random() * 10000;
  }

  function spawnShootingStar() {
    const fromTop = Math.random() > 0.35;
    const x = fromTop ? Math.random() * width * 0.75 : -40;
    const y = fromTop ? -30 : Math.random() * height * 0.45;
    const speed = 8 + Math.random() * 5;
    shootingStars.push({
      x,
      y,
      vx: speed,
      vy: speed * (0.35 + Math.random() * 0.25),
      life: 0,
      maxLife: 55 + Math.random() * 25,
      len: 90 + Math.random() * 70,
    });
  }

  function draw(now) {
    ctx.clearRect(0, 0, width, height);

    for (const star of stars) {
      const twinkle = reduceMotion
        ? star.base
        : star.base + Math.sin(now * 0.001 * star.speed + star.twinkle) * 0.35;
      const alpha = Math.max(0.08, Math.min(1, twinkle));
      ctx.beginPath();
      ctx.fillStyle = `rgba(255,255,255,${alpha})`;
      ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const p of dust) {
      if (!reduceMotion) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;
        if (p.y < -10) p.y = height + 10;
        if (p.y > height + 10) p.y = -10;
      }
      ctx.beginPath();
      ctx.fillStyle = `rgba(180,210,255,${p.a})`;
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    if (!reduceMotion && now >= nextShootAt) {
      spawnShootingStar();
      nextShootAt = now + randomShootDelay();
    }

    shootingStars = shootingStars.filter((s) => s.life < s.maxLife);
    for (const s of shootingStars) {
      s.life += 1;
      s.x += s.vx;
      s.y += s.vy;
      const fade = 1 - s.life / s.maxLife;
      const x2 = s.x - s.vx * (s.len / 10);
      const y2 = s.y - s.vy * (s.len / 10);
      const grad = ctx.createLinearGradient(s.x, s.y, x2, y2);
      grad.addColorStop(0, `rgba(255,255,255,${0.95 * fade})`);
      grad.addColorStop(0.25, `rgba(180,230,255,${0.55 * fade})`);
      grad.addColorStop(1, "rgba(255,255,255,0)");
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.beginPath();
      ctx.fillStyle = `rgba(255,255,255,${fade})`;
      ctx.arc(s.x, s.y, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }

    raf = requestAnimationFrame(draw);
  }

  document.querySelectorAll(".favorite").forEach((btn) => {
    btn.addEventListener("click", () => {
      btn.classList.toggle("active");
    });
  });

  window.addEventListener("resize", resize);
  resize();
  raf = requestAnimationFrame(draw);

  window.addEventListener("beforeunload", () => cancelAnimationFrame(raf));
})();
