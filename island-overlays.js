(() => {
  'use strict';

  const LEVELS = [
    { name: 'Costa Dorada' },
    { name: 'Selva Esmeralda' },
    { name: 'Atardecer Mango' },
    { name: 'Cueva de Cristal' },
    { name: 'Nubes de Vainilla' },
    { name: 'Volcán Picante' },
    { name: 'Bosque Nocturno' },
    { name: 'Ruinas del Sol' },
    { name: 'Tormenta Tropical' },
    { name: 'Templo Banana' },
  ];

  let overlay;
  let title;
  let current = { status: 'menu', level: 1, levelName: LEVELS[0].name };
  let resizeFrame = 0;

  const ensureOverlay = () => {
    if (overlay?.isConnected) return true;
    overlay = document.createElement('div');
    overlay.id = 'banana-island-overlay';
    overlay.className = 'banana-island-overlay';
    overlay.setAttribute('aria-hidden', 'true');
    overlay.innerHTML = `
      <div class="island-screen-title">
        <span></span>
        <strong></strong>
      </div>`;
    document.body.appendChild(overlay);
    title = overlay.querySelector('.island-screen-title');
    return true;
  };

  const placeOverlay = () => {
    resizeFrame = 0;
    if (!ensureOverlay()) return;
    const frame = document.querySelector('.canvas-frame');
    if (!frame) {
      overlay.hidden = true;
      return;
    }
    const rect = frame.getBoundingClientRect();
    overlay.style.left = `${Math.round(rect.left)}px`;
    overlay.style.top = `${Math.round(rect.top)}px`;
    overlay.style.width = `${Math.round(rect.width)}px`;
    overlay.style.height = `${Math.round(rect.height)}px`;
  };

  const schedulePlacement = () => {
    if (!resizeFrame) resizeFrame = requestAnimationFrame(placeOverlay);
  };

  const render = (detail = current) => {
    current = { ...current, ...detail };
    if (!ensureOverlay()) return;

    const level = Math.max(1, Math.min(10, Number(current.level) || 1));
    const item = LEVELS[level - 1];
    const visible = ['playing', 'paused', 'levelcomplete'].includes(current.status);
    overlay.hidden = !visible;
    if (!visible) return;

    title.querySelector('span').textContent = `ISLA ${level}`;
    title.querySelector('strong').textContent = current.levelName || item.name;
    overlay.dataset.level = String(level);
    schedulePlacement();
  };

  window.addEventListener('banana-rush-status', (event) => render(event.detail || {}));
  window.addEventListener('banana-rush-home', () => render({ status: 'menu' }));
  window.addEventListener('resize', schedulePlacement, { passive: true });
  window.addEventListener('orientationchange', () => setTimeout(schedulePlacement, 120), { passive: true });
  document.addEventListener('fullscreenchange', () => setTimeout(schedulePlacement, 80));

  const start = () => {
    ensureOverlay();
    render({
      status: window.__BANANA_RUSH_STATE__?.status || 'menu',
      level: window.__BANANA_RUSH_STATE__?.levelNumber || 1,
      levelName: window.__BANANA_RUSH_STATE__?.level?.name || LEVELS[0].name,
    });
    schedulePlacement();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();
