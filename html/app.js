/* ============================================================
   GÓC NHỎ DÀNH RIÊNG CHO EM — INTERACTIVE MAGIC & EFFECTS JS
   ============================================================ */

(() => {
  const cfg = window.LOVE_CONFIG;
  if (!cfg) return;

  // ------------------------------------------------------------
  // 1. Personalization & Initial Content
  // ------------------------------------------------------------
  document.querySelectorAll("[data-her-name]").forEach((el) => {
    el.textContent = cfg.herName;
  });
  document.querySelectorAll("[data-your-name]").forEach((el) => {
    el.textContent = cfg.yourName;
  });
  document.title = `Góc Nhỏ Dành Riêng Cho ${cfg.herName} 💖`;

  const openingTitle = document.getElementById("openingTitle");
  const openingBody = document.getElementById("openingBody");
  if (openingTitle) openingTitle.textContent = cfg.openingLetter.title;
  if (openingBody) openingBody.textContent = cfg.openingLetter.body;

  // Days together counter
  const daysEl = document.getElementById("daysTogether");
  if (daysEl && cfg.startDate) {
    const start = new Date(cfg.startDate + "T00:00:00");
    const now = new Date();
    const diff = Math.max(1, Math.floor((now - start) / (1000 * 60 * 60 * 24)) + 1);
    daysEl.textContent = diff.toLocaleString("vi-VN");
  }

  // ------------------------------------------------------------
  // 2. Nhạc nền "Bất Phàm" (Đoạn Điệp Khúc via YouTube API)
  //    + Fallback Hộp nhạc Web Audio API khi offline
  // ------------------------------------------------------------
  let audioCtx = null;
  let musicPlaying = false;
  let fallbackTimer = null;
  let ytPlayer = null;
  let ytReady = false;
  let pendingPlay = false;
  let chorusWatcher = null;
  let noteFloatTimer = null;

  const musicCfg = cfg.music || {
    title: "Bất Phàm — Điệp khúc ✨",
    youtubeId: "KuXBMw2nX_o",
    chorusStart: 58,
    chorusEnd: 108,
    volume: 65
  };

  const musicToggle = document.getElementById("musicToggle");
  const musicDock = document.getElementById("musicDock");
  const dockPlayBtn = document.getElementById("dockPlayBtn");
  const dockSongTitle = document.getElementById("dockSongTitle");
  const dockStatus = document.getElementById("dockStatus");
  const replayChorusBtn = document.getElementById("replayChorusBtn");

  if (dockSongTitle) dockSongTitle.textContent = musicCfg.title;

  const melody = [
    523.25, 659.25, 783.99, 1046.5,
    880.0, 783.99, 659.25, 587.33,
    523.25, 659.25, 783.99, 880.0,
    783.99, 659.25, 523.25, 0
  ];
  let noteStep = 0;

  function playChime(freq, duration = 0.55, volume = 0.038) {
    if (!freq) return;
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      audioCtx = new Ctx();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(0.0001, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(volume, audioCtx.currentTime + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration + 0.02);
  }

  function spawnFloatingMusicNote() {
    if (!musicDock || !musicPlaying) return;
    const rect = musicDock.getBoundingClientRect();
    const symbols = ["♪", "♫", "✦", "✧", "♬"];
    const el = document.createElement("span");
    el.className = "music-note-float";
    el.textContent = symbols[Math.floor(Math.random() * symbols.length)];
    el.style.left = `${rect.left + 16 + Math.random() * 55}px`;
    el.style.top = `${rect.top - 4}px`;
    el.style.setProperty("--dx", `${(Math.random() - 0.35) * 46}px`);
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 3200);
  }

  function updateMusicUI(playing, statusText) {
    musicPlaying = playing;
    if (musicToggle) musicToggle.classList.toggle("active", playing);
    if (musicDock) musicDock.classList.toggle("playing", playing);
    if (dockPlayBtn) dockPlayBtn.textContent = playing ? "❚❚" : "▶";
    if (dockStatus && statusText) dockStatus.textContent = statusText;

    if (playing) {
      if (!noteFloatTimer) {
        spawnFloatingMusicNote();
        noteFloatTimer = setInterval(spawnFloatingMusicNote, 1300);
      }
    } else if (noteFloatTimer) {
      clearInterval(noteFloatTimer);
      noteFloatTimer = null;
    }
  }

  function fadeInYTVolume(targetVol) {
    if (!ytPlayer || typeof ytPlayer.setVolume !== "function") return;
    let v = 5;
    ytPlayer.setVolume(v);
    const step = setInterval(() => {
      if (!musicPlaying || !ytPlayer) {
        clearInterval(step);
        return;
      }
      v = Math.min(targetVol, v + 6);
      ytPlayer.setVolume(v);
      if (v >= targetVol) clearInterval(step);
    }, 110);
  }

  function startChorusLoopWatcher() {
    if (chorusWatcher) clearInterval(chorusWatcher);
    chorusWatcher = setInterval(() => {
      if (!musicPlaying || !ytPlayer || typeof ytPlayer.getCurrentTime !== "function") return;
      const t = ytPlayer.getCurrentTime();
      if (t >= musicCfg.chorusEnd || t < musicCfg.chorusStart - 2) {
        ytPlayer.seekTo(musicCfg.chorusStart, true);
      }
    }, 450);
  }

  function startFallbackMusicBox() {
    if (fallbackTimer) clearInterval(fallbackTimer);
    playChime(melody[noteStep % melody.length]);
    noteStep++;
    fallbackTimer = setInterval(() => {
      playChime(melody[noteStep % melody.length]);
      noteStep++;
    }, 640);
    updateMusicUI(true, "Đang phát giai điệu nhẹ nhàng ✨");
  }

  function setMusic(on, restartChorus = false) {
    if (on) {
      if (ytReady && ytPlayer && typeof ytPlayer.playVideo === "function") {
        if (fallbackTimer) {
          clearInterval(fallbackTimer);
          fallbackTimer = null;
        }
        if (restartChorus || ytPlayer.getCurrentTime() < musicCfg.chorusStart || ytPlayer.getCurrentTime() >= musicCfg.chorusEnd) {
          ytPlayer.seekTo(musicCfg.chorusStart, true);
        }
        ytPlayer.playVideo();
        fadeInYTVolume(musicCfg.volume || 65);
        startChorusLoopWatcher();
        updateMusicUI(true, "Đang phát đoạn điệp khúc ✨");
      } else {
        // Đợi YouTube sẵn sàng hoặc phát tạm hộp nhạc nếu chưa load kịp
        pendingPlay = true;
        updateMusicUI(true, "Đang tải đoạn điệp khúc...");
        if (!window.YT) {
          startFallbackMusicBox();
        }
      }
    } else {
      pendingPlay = false;
      if (chorusWatcher) {
        clearInterval(chorusWatcher);
        chorusWatcher = null;
      }
      if (fallbackTimer) {
        clearInterval(fallbackTimer);
        fallbackTimer = null;
      }
      if (ytReady && ytPlayer && typeof ytPlayer.pauseVideo === "function") {
        ytPlayer.pauseVideo();
      }
      updateMusicUI(false, "Đã tạm dừng — chạm để phát");
    }
  }

  function initYouTubePlayer() {
    if (!window.YT || !window.YT.Player || ytPlayer) return;
    ytPlayer = new window.YT.Player("ytPlayerMount", {
      height: "1",
      width: "1",
      videoId: musicCfg.youtubeId,
      playerVars: {
        autoplay: 0,
        controls: 0,
        disablekb: 1,
        fs: 0,
        modestbranding: 1,
        playsinline: 1,
        rel: 0,
        start: musicCfg.chorusStart
      },
      events: {
        onReady: () => {
          ytReady = true;
          ytPlayer.setVolume(musicCfg.volume || 65);
          if (pendingPlay) {
            pendingPlay = false;
            setMusic(true, true);
          }
        },
        onStateChange: (ev) => {
          if (ev.data === window.YT.PlayerState.ENDED && musicPlaying) {
            ytPlayer.seekTo(musicCfg.chorusStart, true);
            ytPlayer.playVideo();
          }
        },
        onError: () => {
          ytReady = false;
          if (musicPlaying) startFallbackMusicBox();
        }
      }
    });
  }

  if (window.YT && window.YT.Player) {
    initYouTubePlayer();
  } else {
    const prevReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof prevReady === "function") prevReady();
      initYouTubePlayer();
    };
  }

  musicToggle.addEventListener("click", (e) => {
    e.stopPropagation();
    setMusic(!musicPlaying);
  });

  if (dockPlayBtn) {
    dockPlayBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      setMusic(!musicPlaying);
    });
  }

  if (replayChorusBtn) {
    replayChorusBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      setMusic(true, true);
      spawnHeartBurst(W * 0.14, H - 50, 14);
    });
  }

  // ------------------------------------------------------------
  // 3. Background Canvas (Sakura Petals / Twinkling Stars)
  //    & FX Canvas (Heart Fireworks & Confetti Bursts)
  // ------------------------------------------------------------
  const bgCanvas = document.getElementById("bgCanvas");
  const bgCtx = bgCanvas.getContext("2d");
  const fxCanvas = document.getElementById("fxCanvas");
  const fxCtx = fxCanvas.getContext("2d");

  let W = window.innerWidth;
  let H = window.innerHeight;
  function resizeCanvases() {
    W = window.innerWidth;
    H = window.innerHeight;
    bgCanvas.width = W;
    bgCanvas.height = H;
    fxCanvas.width = W;
    fxCanvas.height = H;
  }
  resizeCanvases();
  window.addEventListener("resize", resizeCanvases);

  const petals = Array.from({ length: 26 }, () => ({
    x: Math.random() * W,
    y: Math.random() * H,
    r: 4.5 + Math.random() * 6.5,
    vx: -0.25 + Math.random() * 0.55,
    vy: 0.35 + Math.random() * 0.65,
    rot: Math.random() * Math.PI * 2,
    vrot: (Math.random() - 0.5) * 0.02,
    alpha: 0.28 + Math.random() * 0.42
  }));

  // Đom đóm ánh sáng lung linh bay lơ lửng nhẹ nhàng
  const motes = Array.from({ length: 32 }, () => ({
    x: Math.random() * W,
    y: Math.random() * H,
    r: 1.8 + Math.random() * 3.8,
    vy: -0.15 - Math.random() * 0.35,
    vx: (Math.random() - 0.5) * 0.22,
    phase: Math.random() * Math.PI * 2,
    speed: 0.02 + Math.random() * 0.025,
    hue: Math.random() > 0.5 ? "255, 245, 200" : "255, 198, 232"
  }));

  const stars = Array.from({ length: 75 }, () => ({
    x: Math.random() * W,
    y: Math.random() * H,
    r: 1 + Math.random() * 2.2,
    phase: Math.random() * Math.PI * 2,
    speed: 0.018 + Math.random() * 0.03
  }));

  const fxParticles = [];
  const pixieDust = [];
  const palette = ["#ff7eb3", "#ffa6cf", "#ffd1e8", "#c4b5fd", "#ffe699", "#b8e8ff"];

  function drawFourPointStar(ctx, x, y, r, color, alpha, rot = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      const b = a + Math.PI / 4;
      ctx.lineTo(Math.cos(b) * (r * 0.32), Math.sin(b) * (r * 0.32));
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function spawnPixieDust(x, y, count = 2, burst = false) {
    const dustColors = ["#fff7b2", "#ffd6f0", "#ffffff", "#d8c4ff", "#ffe9a8"];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = burst ? (0.8 + Math.random() * 2.8) : (0.18 + Math.random() * 0.7);
      pixieDust.push({
        x: x + (Math.random() - 0.5) * 10,
        y: y + (Math.random() - 0.5) * 10,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed + (burst ? -0.3 : 0.28),
        r: (burst ? 4 : 2.5) + Math.random() * 4.2,
        color: dustColors[Math.floor(Math.random() * dustColors.length)],
        alpha: 0.92,
        decay: burst ? (0.015 + Math.random() * 0.012) : (0.018 + Math.random() * 0.014),
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 0.08,
        isStar: Math.random() > 0.35
      });
    }
  }

  // ------------------------------------------------------------
  // 3b. Cô Tiên Nhỏ Bay Theo Chuột (Smooth Spring Physics)
  // ------------------------------------------------------------
  const fairyEl = document.getElementById("fairyFollower");
  const fairyToggle = document.getElementById("fairyToggle");
  let fairyEnabled = true;
  let targetX = W * 0.72;
  let targetY = H * 0.35;
  let fairyX = targetX;
  let fairyY = targetY;
  let fairyActivated = false;
  let dustTick = 0;

  if (fairyEl) {
    fairyEl.classList.add("active");
  }

  window.addEventListener("mousemove", (e) => {
    targetX = e.clientX;
    targetY = e.clientY;
    fairyActivated = true;
  }, { passive: true });

  window.addEventListener("touchstart", (e) => {
    if (e.touches && e.touches[0]) {
      targetX = e.touches[0].clientX;
      targetY = e.touches[0].clientY;
      fairyActivated = true;
    }
  }, { passive: true });

  if (fairyToggle) {
    fairyToggle.addEventListener("click", (e) => {
      e.stopPropagation();
      fairyEnabled = !fairyEnabled;
      fairyToggle.classList.toggle("active", fairyEnabled);
      if (fairyEl) fairyEl.classList.toggle("fairy-hidden", !fairyEnabled);
      if (fairyEnabled) {
        spawnPixieDust(fairyX, fairyY, 16, true);
      }
    });
  }

  function drawHeartShape(ctx, x, y, size, color, alpha, rot = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.fillStyle = color;
    ctx.beginPath();
    const s = size;
    ctx.moveTo(0, s * 0.3);
    ctx.bezierCurveTo(-s * 0.6, -s * 0.3, -s, s * 0.45, 0, s);
    ctx.bezierCurveTo(s, s * 0.45, s * 0.6, -s * 0.3, 0, s * 0.3);
    ctx.fill();
    ctx.restore();
  }

  function spawnHeartBurst(x, y, count = 24) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const speed = 2.2 + Math.random() * 5.2;
      fxParticles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5,
        size: 7 + Math.random() * 9,
        color: palette[Math.floor(Math.random() * palette.length)],
        alpha: 1,
        decay: 0.014 + Math.random() * 0.012,
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 0.12
      });
    }
  }

  function launchFireworksShow(bursts = 5) {
    for (let i = 0; i < bursts; i++) {
      setTimeout(() => {
        const rx = W * (0.18 + Math.random() * 0.64);
        const ry = H * (0.18 + Math.random() * 0.45);
        spawnHeartBurst(rx, ry, 30);
        playChime(523.25 + i * 110, 0.4, 0.04);
      }, i * 260);
    }
  }

  function animateLoop() {
    bgCtx.clearRect(0, 0, W, H);
    const isStarry = document.body.dataset.theme === "starry";

    if (isStarry) {
      for (const s of stars) {
        s.phase += s.speed;
        const a = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(s.phase));
        bgCtx.fillStyle = `rgba(255, 240, 250, ${a})`;
        bgCtx.beginPath();
        bgCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        bgCtx.fill();
      }
    } else {
      for (const p of petals) {
        p.x += p.vx + Math.sin(p.y * 0.01) * 0.35;
        p.y += p.vy;
        p.rot += p.vrot;
        if (p.y > H + 20) {
          p.y = -20;
          p.x = Math.random() * W;
        }
        if (p.x > W + 20) p.x = -20;
        if (p.x < -20) p.x = W + 20;

        bgCtx.save();
        bgCtx.translate(p.x, p.y);
        bgCtx.rotate(p.rot);
        bgCtx.globalAlpha = p.alpha;
        bgCtx.fillStyle = "#ffacc7";
        bgCtx.beginPath();
        bgCtx.ellipse(0, 0, p.r, p.r * 0.55, 0, 0, Math.PI * 2);
        bgCtx.fill();
        bgCtx.restore();
      }
    }

    // Đom đóm ánh sáng lung linh nhẹ nhàng trong cả 2 chế độ
    for (const m of motes) {
      m.x += m.vx + Math.sin(m.phase) * 0.18;
      m.y += m.vy;
      m.phase += m.speed;
      if (m.y < -15) {
        m.y = H + 15;
        m.x = Math.random() * W;
      }
      const glowAlpha = (isStarry ? 0.55 : 0.42) * (0.4 + 0.6 * Math.sin(m.phase));
      const grad = bgCtx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.r * 3.2);
      grad.addColorStop(0, `rgba(${m.hue}, ${glowAlpha})`);
      grad.addColorStop(1, `rgba(${m.hue}, 0)`);
      bgCtx.fillStyle = grad;
      bgCtx.beginPath();
      bgCtx.arc(m.x, m.y, m.r * 3.2, 0, Math.PI * 2);
      bgCtx.fill();
    }

    // Cập nhật vị trí cô tiên bay mượt theo chuột + rắc bụi tiên
    if (fairyEl && fairyEnabled) {
      const offsetX = 24;
      const offsetY = -36;
      const desiredX = fairyActivated
        ? targetX + offsetX
        : W * 0.72 + Math.cos(performance.now() * 0.001) * 35;
      const desiredY = fairyActivated
        ? targetY + offsetY
        : H * 0.32 + Math.sin(performance.now() * 0.0014) * 22;

      const dx = desiredX - fairyX;
      const dy = desiredY - fairyY;
      fairyX += dx * 0.085;
      fairyY += dy * 0.085;

      if (Math.abs(dx) > 1.5) {
        fairyEl.classList.toggle("face-left", dx < 0);
      }

      const tilt = Math.max(-14, Math.min(14, dx * 0.18));
      fairyEl.style.transform = `translate3d(${fairyX - 34}px, ${fairyY - 34}px, 0) rotate(${tilt}deg)`;

      const speed = Math.hypot(dx, dy);
      dustTick++;
      if ((speed > 3.5 && dustTick % 2 === 0) || dustTick % 9 === 0) {
        const wandOffsetX = fairyEl.classList.contains("face-left") ? -22 : 22;
        spawnPixieDust(fairyX + wandOffsetX, fairyY - 8, speed > 14 ? 2 : 1, false);
      }
    }

    fxCtx.clearRect(0, 0, W, H);
    // Vẽ bụi tiên lấp lánh
    for (let i = pixieDust.length - 1; i >= 0; i--) {
      const d = pixieDust[i];
      d.x += d.vx;
      d.y += d.vy;
      d.rot += d.vrot;
      d.alpha -= d.decay;
      if (d.alpha <= 0) {
        pixieDust.splice(i, 1);
      } else if (d.isStar) {
        drawFourPointStar(fxCtx, d.x, d.y, d.r, d.color, d.alpha, d.rot);
      } else {
        fxCtx.save();
        fxCtx.globalAlpha = d.alpha;
        fxCtx.fillStyle = d.color;
        fxCtx.beginPath();
        fxCtx.arc(d.x, d.y, d.r * 0.55, 0, Math.PI * 2);
        fxCtx.fill();
        fxCtx.restore();
      }
    }

    for (let i = fxParticles.length - 1; i >= 0; i--) {
      const f = fxParticles[i];
      f.x += f.vx;
      f.y += f.vy;
      f.vy += 0.08;
      f.rot += f.vrot;
      f.alpha -= f.decay;
      if (f.alpha <= 0) {
        fxParticles.splice(i, 1);
      } else {
        drawHeartShape(fxCtx, f.x, f.y, f.size, f.color, f.alpha, f.rot);
      }
    }

    requestAnimationFrame(animateLoop);
  }
  animateLoop();

  // Click anywhere for cute micro-compliment + tiny heart & pixie dust burst
  document.addEventListener("click", (e) => {
    if (fairyEl && fairyEnabled) {
      fairyEl.classList.remove("twinkle");
      void fairyEl.offsetWidth;
      fairyEl.classList.add("twinkle");
      spawnPixieDust(e.clientX, e.clientY, 12, true);
    }
    if (e.target.closest("button, input, .modal-card, .envelope, .music-dock")) return;
    spawnHeartBurst(e.clientX, e.clientY, 10);
    const word = cfg.clickWords[Math.floor(Math.random() * cfg.clickWords.length)];
    const el = document.createElement("span");
    el.className = "click-pop";
    el.textContent = word;
    el.style.left = `${e.clientX}px`;
    el.style.top = `${e.clientY - 8}px`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1250);
  });

  // ------------------------------------------------------------
  // 4. Opening Envelope Surprise
  // ------------------------------------------------------------
  const envelopeOverlay = document.getElementById("envelopeOverlay");
  const envelope = document.getElementById("envelope");
  const enterSiteBtn = document.getElementById("enterSiteBtn");

  function openEnvelope() {
    if (envelope.classList.contains("opened")) return;
    envelope.classList.add("opened");
    launchFireworksShow(3);
    playChime(659.25, 0.5, 0.05);
    setTimeout(() => playChime(783.99, 0.5, 0.05), 140);
    setTimeout(() => playChime(1046.5, 0.7, 0.05), 280);
  }

  envelope.addEventListener("click", (e) => {
    if (e.target.closest("#enterSiteBtn")) return;
    openEnvelope();
  });

  envelope.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openEnvelope();
    }
  });

  enterSiteBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    envelopeOverlay.classList.add("fade-out");
    launchFireworksShow(4);
    revealVisibleSections();
    // Tự động bật đoạn điệp khúc "Bất Phàm" thật mượt khi bước vào trang
    if (!musicPlaying) {
      setMusic(true, true);
    }
  });

  // ------------------------------------------------------------
  // 5. Theme Toggle & Fireworks Button
  // ------------------------------------------------------------
  const themeToggle = document.getElementById("themeToggle");
  const themeIcon = document.getElementById("themeIcon");
  const themeLabel = document.getElementById("themeLabel");

  themeToggle.addEventListener("click", (e) => {
    e.stopPropagation();
    const isStarry = document.body.dataset.theme === "starry";
    document.body.dataset.theme = isStarry ? "pastel" : "starry";
    themeIcon.textContent = isStarry ? "🌙" : "🌸";
    themeLabel.textContent = isStarry ? "Đêm sao" : "Mộng mơ";
    spawnHeartBurst(W / 2, H / 2, 20);
  });

  document.getElementById("fireworkBtn").addEventListener("click", (e) => {
    e.stopPropagation();
    launchFireworksShow(6);
  });

  // ------------------------------------------------------------
  // 6. Typewriter Effect
  // ------------------------------------------------------------
  const typingEl = document.getElementById("typingText");
  let msgIdx = 0;
  let charIdx = 0;
  let deleting = false;

  function runTypewriter() {
    const current = cfg.typingMessages[msgIdx] || "";
    if (!deleting) {
      typingEl.textContent = current.slice(0, charIdx + 1);
      charIdx++;
      if (charIdx >= current.length) {
        deleting = true;
        setTimeout(runTypewriter, 2400);
        return;
      }
      setTimeout(runTypewriter, 45);
    } else {
      typingEl.textContent = current.slice(0, charIdx - 1);
      charIdx--;
      if (charIdx <= 0) {
        deleting = false;
        msgIdx = (msgIdx + 1) % cfg.typingMessages.length;
        setTimeout(runTypewriter, 350);
        return;
      }
      setTimeout(runTypewriter, 22);
    }
  }
  runTypewriter();

  // ------------------------------------------------------------
  // 7. Cuteness Meter
  // ------------------------------------------------------------
  const meterSteps = [
    { label: "100% — Xinh xỉu 🌸", width: 40 },
    { label: "250% — Đáng yêu quá trời 🧸", width: 65 },
    { label: "500% — Làm tim anh loạn nhịp 💓", width: 85 },
    { label: "999% — Quá tải độ dễ thương! 🚨", width: 100 },
    { label: "∞% — VƯỢT MỨC CHO PHÉP! 💥💖", width: 100 }
  ];
  let meterStep = 0;
  const meterValue = document.getElementById("meterValue");
  const meterFill = document.getElementById("meterFill");
  const boostBtn = document.getElementById("boostCutenessBtn");

  boostBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    meterStep = (meterStep + 1) % meterSteps.length;
    const state = meterSteps[meterStep];
    meterValue.textContent = state.label;
    meterFill.style.width = `${state.width}%`;
    const rect = boostBtn.getBoundingClientRect();
    spawnHeartBurst(rect.left + rect.width / 2, rect.top, 22);
    playChime(587.33 + meterStep * 95, 0.45, 0.05);
    if (meterStep === meterSteps.length - 1) {
      launchFireworksShow(4);
      boostBtn.textContent = "Máy đo nổ tung vì em quá xinh! Bấm đo lại 🔁";
    } else {
      boostBtn.textContent = "Bấm để đo thêm độ đáng yêu của em 💖";
    }
  });

  // ------------------------------------------------------------
  // 8. Love Jar (Compliment & Love Note Gacha)
  // ------------------------------------------------------------
  const loveJar = document.getElementById("loveJar");
  const drawNoteBtn = document.getElementById("drawNoteBtn");
  const noteCard = document.getElementById("noteCard");
  const noteTag = document.getElementById("noteTag");
  const noteText = document.getElementById("noteText");
  const noteProgress = document.getElementById("noteProgress");
  const unlockTarget = document.getElementById("unlockTarget");
  const secretRewardBtn = document.getElementById("secretRewardBtn");

  const openedIndices = new Set();
  let lastIndex = -1;
  const totalNotes = cfg.compliments.length;
  unlockTarget.textContent = cfg.secretUnlock.requiredCount;
  noteProgress.textContent = `0/${totalNotes}`;

  function drawCompliment() {
    loveJar.classList.remove("shake");
    void loveJar.offsetWidth;
    loveJar.classList.add("shake");

    // Prefer unopened notes first
    const unopened = [];
    for (let i = 0; i < totalNotes; i++) {
      if (!openedIndices.has(i)) unopened.push(i);
    }
    let idx;
    if (unopened.length > 0) {
      idx = unopened[Math.floor(Math.random() * unopened.length)];
    } else {
      do {
        idx = Math.floor(Math.random() * totalNotes);
      } while (idx === lastIndex && totalNotes > 1);
    }
    lastIndex = idx;
    openedIndices.add(idx);

    const item = cfg.compliments[idx];
    noteTag.textContent = `✨ ${item.tag}`;
    noteText.textContent = item.text;
    noteCard.classList.remove("pop");
    void noteCard.offsetWidth;
    noteCard.classList.add("pop");

    noteProgress.textContent = `${openedIndices.size}/${totalNotes}`;
    playChime(783.99, 0.45, 0.045);

    const rect = loveJar.getBoundingClientRect();
    spawnHeartBurst(rect.left + rect.width / 2, rect.top + 40, 20);

    if (openedIndices.size >= cfg.secretUnlock.requiredCount) {
      secretRewardBtn.classList.remove("hidden");
    }
  }

  loveJar.addEventListener("click", (e) => {
    e.stopPropagation();
    drawCompliment();
  });
  drawNoteBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    drawCompliment();
  });

  // Secret Modal
  const secretModal = document.getElementById("secretModal");
  document.getElementById("secretModalTitle").textContent = cfg.secretUnlock.title;
  document.getElementById("secretModalMessage").textContent = cfg.secretUnlock.message;

  secretRewardBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    secretModal.classList.remove("hidden");
    launchFireworksShow(5);
  });

  // ------------------------------------------------------------
  // 9. Cute Photo Gallery (Polaroid, 3D Flip, 3D Carousel + Lightbox)
  // ------------------------------------------------------------
  const galleryGrid = document.getElementById("galleryGrid");
  const carouselWrap = document.getElementById("carouselWrap");
  const carouselRing = document.getElementById("carouselRing");
  const modeBtns = document.querySelectorAll(".mode-btn");
  const lightboxModal = document.getElementById("lightboxModal");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxTitle = document.getElementById("lightboxTitle");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const lightboxSecret = document.getElementById("lightboxSecret");

  let currentMode = "polaroid";
  let carouselAngle = 0;
  let carouselTimer = null;
  let autoSpin = true;

  function openLightbox(photo) {
    lightboxImg.src = photo.src;
    lightboxImg.alt = photo.title;
    lightboxTitle.textContent = photo.title;
    lightboxCaption.textContent = photo.caption;
    lightboxSecret.textContent = photo.secretNote;
    lightboxModal.classList.remove("hidden");
    spawnHeartBurst(W / 2, H / 2, 18);
  }

  document.getElementById("lightboxHeartBtn").addEventListener("click", (e) => {
    e.stopPropagation();
    launchFireworksShow(3);
  });

  function renderGallery() {
    galleryGrid.innerHTML = "";
    carouselRing.innerHTML = "";

    const count = cfg.photos.length;
    const stepDeg = 360 / Math.max(1, count);
    const radius = Math.max(210, count * 42);

    cfg.photos.forEach((photo, idx) => {
      // Grid Card (supports both Polaroid & Flip modes)
      const card = document.createElement("div");
      card.className = "photo-card";
      card.innerHTML = `
        <div class="photo-inner">
          <div class="photo-face photo-front">
            <div class="photo-tape"></div>
            <div class="photo-img-box">
              <img src="${photo.src}" alt="${photo.title}" loading="lazy" />
            </div>
            <div class="photo-meta">
              <h4>${photo.title}</h4>
              <p>${photo.caption}</p>
              <span class="photo-hint-badge" data-card-hint>✨ Chạm để xem lớn</span>
            </div>
          </div>
          <div class="photo-face photo-back">
            <h4>Lời nhắn bí mật 💌</h4>
            <p>${photo.secretNote}</p>
          </div>
        </div>
      `;

      card.addEventListener("click", (e) => {
        e.stopPropagation();
        if (currentMode === "flip") {
          card.classList.toggle("flipped");
          playChime(659.25 + idx * 55, 0.35, 0.04);
          spawnHeartBurst(e.clientX, e.clientY, 14);
        } else {
          openLightbox(photo);
        }
      });

      galleryGrid.appendChild(card);

      // 3D Carousel Item
      const item = document.createElement("div");
      item.className = "carousel-item";
      item.style.transform = `rotateY(${idx * stepDeg}deg) translateZ(${radius}px)`;
      item.innerHTML = `
        <img src="${photo.src}" alt="${photo.title}" />
        <span>${photo.title}</span>
      `;
      item.addEventListener("click", (e) => {
        e.stopPropagation();
        openLightbox(photo);
      });
      carouselRing.appendChild(item);
    });
  }
  renderGallery();

  function updateCarouselTransform() {
    carouselRing.style.transform = `rotateY(${carouselAngle}deg)`;
  }

  function startCarouselAuto() {
    stopCarouselAuto();
    if (!autoSpin) return;
    carouselTimer = setInterval(() => {
      carouselAngle -= 360 / cfg.photos.length;
      updateCarouselTransform();
    }, 2600);
  }

  function stopCarouselAuto() {
    if (carouselTimer) {
      clearInterval(carouselTimer);
      carouselTimer = null;
    }
  }

  modeBtns.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      currentMode = btn.dataset.mode;
      modeBtns.forEach((b) => b.classList.toggle("active", b === btn));

      if (currentMode === "carousel") {
        galleryGrid.classList.add("hidden");
        carouselWrap.classList.remove("hidden");
        startCarouselAuto();
      } else {
        stopCarouselAuto();
        carouselWrap.classList.add("hidden");
        galleryGrid.classList.remove("hidden");
        galleryGrid.classList.toggle("mode-polaroid", currentMode === "polaroid");
        galleryGrid.querySelectorAll(".photo-card").forEach((c) => {
          c.classList.remove("flipped");
          const hint = c.querySelector("[data-card-hint]");
          if (hint) {
            hint.textContent = currentMode === "flip" ? "🃏 Chạm để lật bí mật" : "✨ Chạm để xem lớn";
          }
        });
      }
    });
  });

  document.getElementById("prevSlideBtn").addEventListener("click", (e) => {
    e.stopPropagation();
    carouselAngle += 360 / cfg.photos.length;
    updateCarouselTransform();
  });

  document.getElementById("nextSlideBtn").addEventListener("click", (e) => {
    e.stopPropagation();
    carouselAngle -= 360 / cfg.photos.length;
    updateCarouselTransform();
  });

  const autoSpinBtn = document.getElementById("autoSpinBtn");
  autoSpinBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    autoSpin = !autoSpin;
    autoSpinBtn.textContent = autoSpin ? "⏸️ Dừng xoay" : "▶️ Tự xoay";
    if (autoSpin) startCarouselAuto();
    else stopCarouselAuto();
  });

  // ------------------------------------------------------------
  // 10. Playful Runaway Button Mini-Game
  // ------------------------------------------------------------
  const yesBtn = document.getElementById("yesBtn");
  const noBtn = document.getElementById("noBtn");
  const gameArena = document.getElementById("gameArena");
  const certificateBox = document.getElementById("certificateBox");
  const noTexts = [
    "Bắt được mới lạ 😜",
    "Đừng bấm nút này mà 🥺",
    "Nút kia đẹp hơn đó 👉",
    "Ơ kìa, trượt rồi! 😂",
    "Thương anh đi màa 💖"
  ];
  let dodgeCount = 0;

  function dodgeNoButton() {
    const arenaRect = gameArena.getBoundingClientRect();
    const btnRect = noBtn.getBoundingClientRect();
    const maxX = Math.max(20, arenaRect.width - btnRect.width - 16);
    const maxY = Math.max(20, arenaRect.height - btnRect.height - 16);
    noBtn.style.position = "absolute";
    noBtn.style.left = `${Math.random() * maxX}px`;
    noBtn.style.top = `${Math.random() * maxY}px`;
    noBtn.textContent = noTexts[dodgeCount % noTexts.length];
    dodgeCount++;

    const scale = Math.min(1.28, 1 + dodgeCount * 0.05);
    yesBtn.style.transform = `scale(${scale})`;
  }

  noBtn.addEventListener("mouseenter", dodgeNoButton);
  noBtn.addEventListener("touchstart", (e) => {
    e.preventDefault();
    dodgeNoButton();
  }, { passive: false });
  noBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    dodgeNoButton();
  });

  yesBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    certificateBox.classList.remove("hidden");
    noBtn.classList.add("hidden");
    yesBtn.style.transform = "scale(1)";
    yesBtn.textContent = "Anh cũng thương em nhất trên đời! 💘";
    launchFireworksShow(7);
  });

  // ------------------------------------------------------------
  // 11. Virtual Hug Counter (Saved in localStorage)
  // ------------------------------------------------------------
  const hugCountEl = document.getElementById("hugCount");
  const hugStage = document.getElementById("hugStage");
  const hugMessage = document.getElementById("hugMessage");
  const hugBtn = document.getElementById("hugBtn");
  const hugLines = [
    "Ôm em một cái thật chặt nè! 🫂💖",
    "Nạp đầy 1000% năng lượng ấm áp cho em bé ✨",
    "Mọi mệt mỏi bay biến hết nha, có anh ở đây rồi 🌸",
    "Một cái ôm nữa kèm thêm nụ hôn lên trán nhé 😚💗",
    "Ôm hoài không muốn buông luôn á 🧸💞"
  ];

  let hugs = Number(localStorage.getItem("love_hug_count") || 0);
  hugCountEl.textContent = hugs;

  hugBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    hugs++;
    localStorage.setItem("love_hug_count", String(hugs));
    hugCountEl.textContent = hugs;
    hugMessage.textContent = hugLines[hugs % hugLines.length];
    hugStage.classList.remove("hugging");
    void hugStage.offsetWidth;
    hugStage.classList.add("hugging");
    const rect = hugBtn.getBoundingClientRect();
    spawnHeartBurst(rect.left + rect.width / 2, rect.top, 24);
    playChime(880, 0.5, 0.05);
  });

  // ------------------------------------------------------------
  // 12. Sky Lantern Wishes
  // ------------------------------------------------------------
  const lanternSky = document.getElementById("lanternSky");
  const lanternForm = document.getElementById("lanternForm");
  const lanternInput = document.getElementById("lanternInput");

  function releaseLantern(text) {
    const clean = (text || "").trim();
    if (!clean) return;
    const lantern = document.createElement("div");
    lantern.className = "sky-lantern";
    lantern.textContent = clean;
    lantern.style.left = `${10 + Math.random() * 75}%`;
    const dur = 9 + Math.random() * 4;
    lantern.style.setProperty("--dur", `${dur}s`);
    lanternSky.appendChild(lantern);
    playChime(659.25, 0.6, 0.045);
    setTimeout(() => lantern.remove(), dur * 1000 + 200);
  }

  lanternForm.addEventListener("submit", (e) => {
    e.preventDefault();
    releaseLantern(lanternInput.value);
    lanternInput.value = "";
  });

  document.querySelectorAll("[data-wish]").forEach((chip) => {
    chip.addEventListener("click", (e) => {
      e.stopPropagation();
      releaseLantern(chip.dataset.wish);
    });
  });

  // ------------------------------------------------------------
  // 13. Modals Close & Scroll Reveal
  // ------------------------------------------------------------
  document.querySelectorAll("[data-close-modal]").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.stopPropagation();
      el.closest(".modal").classList.add("hidden");
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      document.querySelectorAll(".modal").forEach((m) => m.classList.add("hidden"));
    }
  });

  const revealEls = document.querySelectorAll(".reveal");
  function revealVisibleSections() {
    revealEls.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight - 40) {
        el.classList.add("visible");
      }
    });
  }
  window.addEventListener("scroll", revealVisibleSections, { passive: true });
  revealVisibleSections();
})();
