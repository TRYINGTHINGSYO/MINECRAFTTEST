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
    const starCount = Math.min(220, Math.floor((width * height) / 8000));
    stars = Array.from({ length: starCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.3 + 0.15,
      base: Math.random() * 0.45 + 0.15,
      twinkle: Math.random() * Math.PI * 2,
      speed: 0.5 + Math.random() * 1.6,
      spike: Math.random() > 0.94,
    }));

    const dustCount = Math.min(90, Math.floor((width * height) / 18000));
    dust = Array.from({ length: dustCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.6 + 0.3,
      vx: (Math.random() - 0.5) * 0.22,
      vy: (Math.random() - 0.5) * 0.16,
      a: Math.random() * 0.28 + 0.05,
    }));

    shootingStars = [];
    nextShootAt = performance.now() + (reduceMotion ? 999999 : randomShootDelay());
  }

  function randomShootDelay() {
    return 10000 + Math.random() * 10000;
  }

  function spawnShootingStar() {
    const x = Math.random() * width * 0.7;
    const y = Math.random() * height * 0.35 - 20;
    const speed = 10 + Math.random() * 6;
    shootingStars.push({
      x,
      y,
      vx: speed * (0.85 + Math.random() * 0.25),
      vy: speed * (0.38 + Math.random() * 0.2),
      life: 0,
      maxLife: 42 + Math.random() * 28,
      len: 120 + Math.random() * 90,
    });
  }

  function draw(now) {
    ctx.clearRect(0, 0, width, height);

    for (const star of stars) {
      const twinkle = reduceMotion
        ? star.base
        : star.base + Math.sin(now * 0.001 * star.speed + star.twinkle) * 0.32;
      const alpha = Math.max(0.05, Math.min(1, twinkle));

      if (star.spike && alpha > 0.45) {
        ctx.strokeStyle = `rgba(220,240,255,${alpha * 0.35})`;
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.moveTo(star.x - star.r * 5, star.y);
        ctx.lineTo(star.x + star.r * 5, star.y);
        ctx.moveTo(star.x, star.y - star.r * 5);
        ctx.lineTo(star.x, star.y + star.r * 5);
        ctx.stroke();
      }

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
      ctx.fillStyle = `rgba(190,215,255,${p.a})`;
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
      const x2 = s.x - (s.vx / Math.hypot(s.vx, s.vy)) * s.len;
      const y2 = s.y - (s.vy / Math.hypot(s.vx, s.vy)) * s.len;
      const grad = ctx.createLinearGradient(s.x, s.y, x2, y2);
      grad.addColorStop(0, `rgba(255,255,255,${0.98 * fade})`);
      grad.addColorStop(0.2, `rgba(190,230,255,${0.65 * fade})`);
      grad.addColorStop(1, "rgba(255,255,255,0)");
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.beginPath();
      ctx.fillStyle = `rgba(255,255,255,${fade})`;
      ctx.arc(s.x, s.y, 1.8, 0, Math.PI * 2);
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
