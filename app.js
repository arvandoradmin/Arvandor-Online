// 4-Elemental Ambient Particles (Fire, Ice, Solar, Arcane Void)
(() => {
  const canvas = document.getElementById('arcane-particles');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w = 0;
  let h = 0;
  const particles = [];
  const COUNT = 64;
  const ELEMENT_COLORS = [
    '255, 107, 43',   // Fire
    '56, 189, 248',   // Ice
    '250, 204, 21',   // Solar Gold
    '168, 85, 247'    // Arcane Violet
  ];

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }

  function spawn(randomY = false) {
    const color = ELEMENT_COLORS[Math.floor(Math.random() * ELEMENT_COLORS.length)];
    return {
      x: Math.random() * w,
      y: randomY ? Math.random() * h : h + 12,
      r: 1.1 + Math.random() * 2.3,
      vy: -(0.24 + Math.random() * 0.60),
      vx: (Math.random() - 0.5) * 0.35,
      alpha: 0.22 + Math.random() * 0.55,
      color
    };
  }

  resize();
  window.addEventListener('resize', resize);
  for (let i = 0; i < COUNT; i++) particles.push(spawn(true));

  function tick() {
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      if (p.y < -12) particles[i] = spawn(false);

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.color}, ${p.alpha})`;
      ctx.fill();
    }
    requestAnimationFrame(tick);
  }

  tick();
})();

// Registration form logic
(() => {
  // Aponta para o teu ArvandorAuthServer via túnel HTTPS (ou lê de version.json)
  let API_ENDPOINT = 'https://videos-greater-computing-refugees.trycloudflare.com/api/register';
  fetch('./version.json', { cache: 'no-store' })
    .then((r) => (r.ok ? r.json() : null))
    .then((cfg) => {
      if (cfg && cfg.authUrl) {
        API_ENDPOINT = cfg.authUrl.replace(/\/+$/, '') + '/api/register';
      }
    })
    .catch(() => {});

  const form = document.getElementById('register-form');
  const successBox = document.getElementById('register-success');
  const successSummary = document.getElementById('success-summary');
  const resetBtn = document.getElementById('reset-btn');

  const usernameInput = document.getElementById('username');
  const emailInput = document.getElementById('email');
  const passwordInput = document.getElementById('password');
  const confirmInput = document.getElementById('confirm-password');
  const pinInput = document.getElementById('security-pin');
  const termsInput = document.getElementById('terms');

  const strengthFill = document.getElementById('strength-fill');
  const strengthLabel = document.getElementById('strength-label');
  const elChips = document.querySelectorAll('.el-chip');

  // Visual highlight for elemental lore chips
  elChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      elChips.forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
    });
  });

  // Toggle password visibility
  document.querySelectorAll('.toggle-pass').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.dataset.target);
      if (!target) return;
      target.type = target.type === 'password' ? 'text' : 'password';
    });
  });

  // Restrict PIN input to 4 digits
  pinInput.addEventListener('input', () => {
    pinInput.value = pinInput.value.replace(/\D/g, '').slice(0, 4);
  });

  // Password strength meter
  passwordInput.addEventListener('input', () => {
    const val = passwordInput.value;
    let score = 0;
    if (val.length >= 8) score++;
    if (/[A-Z]/.test(val)) score++;
    if (/[0-9]/.test(val)) score++;
    if (/[^A-Za-z0-9]/.test(val)) score++;

    const widths = ['0%', '28%', '55%', '80%', '100%'];
    const labels = ['—', 'Fraca', 'Média', 'Forte', 'Excelente'];
    const colors = ['#f25c54', '#f25c54', '#facc15', '#38bdf8', '#38d399'];

    strengthFill.style.width = widths[score];
    strengthFill.style.background = colors[score];
    strengthLabel.textContent = `Força: ${labels[score]}`;
  });

  function setError(field, msg) {
    const el = document.querySelector(`[data-error-for="${field}"]`);
    if (el) el.textContent = msg || '';
  }

  function clearErrors() {
    document.querySelectorAll('.field-error').forEach((el) => {
      el.textContent = '';
    });
  }

  function validate() {
    clearErrors();
    let ok = true;

    const user = usernameInput.value.trim();
    if (!/^[a-zA-Z0-9_]{4,16}$/.test(user)) {
      setError('username', 'Usa 4 a 16 caracteres (apenas letras, números ou _).');
      ok = false;
    }

    const email = emailInput.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('email', 'Introduz um endereço de email válido.');
      ok = false;
    }

    const pass = passwordInput.value;
    if (pass.length < 8) {
      setError('password', 'A palavra-passe precisa de pelo menos 8 caracteres.');
      ok = false;
    }

    if (confirmInput.value !== pass || !confirmInput.value) {
      setError('confirm-password', 'As palavras-passe não coincidem.');
      ok = false;
    }

    if (!/^\d{4}$/.test(pinInput.value)) {
      setError('security-pin', 'O PIN deve ter exatamente 4 dígitos.');
      ok = false;
    }

    if (!termsInput.checked) {
      setError('terms', 'Tens de aceitar as regras do servidor para continuar.');
      ok = false;
    }

    return ok;
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      username: usernameInput.value.trim(),
      email: emailInput.value.trim()
    };

    if (API_ENDPOINT) {
      try {
        const res = await fetch(API_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...payload,
            password: passwordInput.value,
            securityPin: pinInput.value
          })
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          setError('username', data.error || 'Erro ao registar conta no servidor.');
          return;
        }
      } catch {
        setError('username', 'Servidor de contas desligado ou inacessível (porta 5080).');
        return;
      }
    }

    form.classList.add('hidden');
    successBox.classList.remove('hidden');
    successSummary.textContent = `Utilizador "${payload.username}" (${payload.email}) criado com sucesso. Já podes entrar no jogo!`;
  });

  resetBtn.addEventListener('click', () => {
    form.reset();
    strengthFill.style.width = '0%';
    strengthLabel.textContent = 'Força: —';
    clearErrors();
    successBox.classList.add('hidden');
    form.classList.remove('hidden');
  });
})();

(() => {
  const grid = document.getElementById('sector-coords-grid');
  const readout = document.getElementById('sector-coord-readout');
  if (!grid || !readout) return;

  const cols = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];
  let activeBtn = null;

  function selectSector(colIdx, rowIdx, btn) {
    const id = `${cols[colIdx]}${rowIdx + 1}`;
    const xMin = -720 + colIdx * 160;
    const xMax = xMin + 160;
    const zMin = -80 + rowIdx * 160;
    const zMax = zMin + 160;
    const cx = xMin + 80;
    const cz = zMin + 80;

    if (activeBtn) {
      activeBtn.style.borderColor = activeBtn.dataset.core === '1'
        ? 'rgba(246, 213, 120, 0.85)'
        : 'rgba(130, 165, 130, 0.35)';
      activeBtn.style.background = activeBtn.dataset.core === '1'
        ? 'rgba(212, 165, 62, 0.24)'
        : 'rgba(24, 34, 42, 0.82)';
    }
    activeBtn = btn;
    btn.style.borderColor = '#ffd56b';
    btn.style.background = 'rgba(212, 165, 62, 0.38)';

    const tag = (colIdx === 4 && rowIdx === 0) ? ' • Quadrante Inicial (Cidadela & Planícies)' : '';
    readout.innerHTML =
      `<strong style="color:#ffd56b;">Sector ${id}${tag}</strong><br/>` +
      `Limites Globais: <code>X [${xMin}, ${xMax}]</code> | <code>Z [${zMin}, ${zMax}]</code> &nbsp;•&nbsp; ` +
      `Centro: <code>(${cx}, ${cz})</code> &nbsp;•&nbsp; Origem Local (0,0): <code>(${xMin}, ${zMin})</code>`;
  }

  for (let r = 0; r < 10; r++) {
    for (let c = 0; c < 10; c++) {
      const id = `${cols[c]}${r + 1}`;
      const isCore = (c === 4 && r === 0);
      const xCenter = -720 + c * 160 + 80;
      const zCenter = -80 + r * 160 + 80;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.core = isCore ? '1' : '0';
      btn.innerHTML = `<div style="font-weight:700;font-size:0.78rem;">${id}</div><div style="font-size:0.64rem;opacity:0.78;">${xCenter},${zCenter}</div>`;
      btn.style.cssText =
        `padding:6px 4px;border-radius:6px;cursor:pointer;text-align:center;color:${isCore ? '#ffe89e' : '#dbe7dd'};` +
        `border:1px solid ${isCore ? 'rgba(246,213,120,0.85)' : 'rgba(130,165,130,0.35)'};` +
        `background:${isCore ? 'rgba(212,165,62,0.24)' : 'rgba(24,34,42,0.82)'};`;

      btn.addEventListener('click', () => selectSector(c, r, btn));
      grid.appendChild(btn);

      if (isCore) selectSector(c, r, btn);
    }
  }
})();
