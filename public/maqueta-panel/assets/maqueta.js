// Interacciones de la maqueta (sin conexión con el panel real).
document.querySelectorAll('[data-tabs]').forEach((group) => {
  const buttons = group.querySelectorAll('[data-tab]');
  buttons.forEach((btn) =>
    btn.addEventListener('click', () => {
      buttons.forEach((b) => {
        b.classList.toggle('is-active', b === btn);
        b.setAttribute('aria-selected', String(b === btn));
      });
      document.querySelectorAll(`[data-view-of="${group.dataset.tabs}"]`).forEach((v) => {
        v.classList.toggle('is-active', v.dataset.view === btn.dataset.tab);
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }),
  );
});

document.querySelectorAll('.switch-ui').forEach((s) =>
  s.addEventListener('click', () => {
    const on = s.getAttribute('aria-checked') !== 'true';
    const others = document.querySelectorAll('.switch-ui[aria-checked="true"]');
    if (!on && others.length === 1) return; // tiene que quedar al menos una app marcada
    s.setAttribute('aria-checked', String(on));
  }),
);

document.querySelectorAll('.grilla-pill').forEach((p) =>
  p.addEventListener('click', () => {
    document.querySelectorAll('.grilla-pill').forEach((o) => o.classList.toggle('is-active', o === p));
  }),
);

function updateProgress() {
  const items = document.querySelectorAll('.att li');
  if (!items.length) return;
  const done = [...items].filter((li) => li.querySelector('[aria-pressed="true"]')).length;
  const bar = document.querySelector('[data-progress]');
  const txt = document.querySelector('[data-progress-text]');
  const send = document.querySelector('[data-send]');
  if (bar) bar.style.width = `${(done / items.length) * 100}%`;
  if (txt) txt.textContent = `${done} de ${items.length} marcados`;
  if (send) send.disabled = done < items.length;
}
document.querySelectorAll('.seg').forEach((seg) =>
  seg.querySelectorAll('button').forEach((b) =>
    b.addEventListener('click', () => {
      seg.querySelectorAll('button').forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
      const li = seg.closest('li');
      if (li) li.classList.toggle('show-obs', b.dataset.v === 'no');
      updateProgress();
    }),
  ),
);
updateProgress();

document.querySelectorAll('.rowlink').forEach((r) =>
  r.addEventListener('click', () => {
    document.querySelectorAll('.rowlink').forEach((o) => o.classList.toggle('is-active', o === r));
    const name = r.dataset.name;
    document.querySelectorAll('[data-ficha-name]').forEach((el) => (el.textContent = name));
    document.querySelectorAll('[data-ficha-initial]').forEach((el) => (el.textContent = name.charAt(0)));
  }),
);

const pw = document.querySelector('[data-pw]');
const pwBtn = document.querySelector('[data-pw-toggle]');
if (pw && pwBtn) {
  pwBtn.addEventListener('click', () => {
    const show = pw.type === 'password';
    pw.type = show ? 'text' : 'password';
    pwBtn.textContent = show ? 'Ocultar' : 'Mostrar';
  });
}
const loginForm = document.querySelector('[data-login]');
if (loginForm) {
  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const user = loginForm.querySelector('#username').value.trim();
    const err = loginForm.querySelector('.error');
    if (!user || !pw.value) {
      err.textContent = 'Ingresá usuario y contraseña.';
      err.classList.add('is-on');
      return;
    }
    err.classList.remove('is-on');
    location.href = 'administracion.html';
  });
}

const start = document.querySelector('[data-start]');
if (start) {
  start.addEventListener('click', () => {
    const status = document.querySelector('[data-trip-status]');
    const chip = document.querySelector('[data-trip-chip]');
    const started = start.dataset.state === 'on';
    if (!started) {
      start.dataset.state = 'on';
      start.textContent = 'Finalizar recorrido';
      start.classList.remove('btn--primary');
      start.classList.add('btn--danger');
      status.textContent = 'Inicio: 07:12 · En curso';
      chip.textContent = 'Iniciada';
    } else {
      start.dataset.state = 'done';
      start.textContent = 'Completar informe';
      start.classList.remove('btn--danger');
      start.classList.add('btn--primary');
      status.textContent = 'Inicio 07:12 · Fin 09:04 · Duración 1 h 52 min';
      chip.textContent = 'Pendiente informe';
    }
  });
}

// Arrastrar recursos a la zona (solo demostración visual)
let dragged = null;
document.querySelectorAll('.token').forEach((t) => {
  t.setAttribute('draggable', 'true');
  t.addEventListener('dragstart', () => (dragged = t));
});
document.querySelectorAll('.bucket').forEach((b) => {
  b.addEventListener('dragover', (e) => {
    e.preventDefault();
    b.classList.add('is-over');
  });
  b.addEventListener('dragleave', () => b.classList.remove('is-over'));
  b.addEventListener('drop', (e) => {
    e.preventDefault();
    b.classList.remove('is-over');
    if (dragged) {
      const empty = b.querySelector('.empty');
      if (empty) empty.remove();
      b.querySelector('.tokens').appendChild(dragged);
    }
  });
});
