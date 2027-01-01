/* Personal home sculpture and About approach selector. The rest of the site keeps its existing navigation. */
(function () {
  'use strict';
  const studio = document.querySelector('[data-identity-studio]');
  if (studio) {
    const scene = studio.querySelector('[data-identity-scene]');
    const object = studio.querySelector('[data-identity-object]');
    const turns = Array.from(studio.querySelectorAll('[data-identity-turn]'));
    const reset = studio.querySelector('[data-identity-reset]');
    const status = studio.querySelector('[data-identity-status]');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let turn = -22;
    function render(announce) {
      object.style.setProperty('--turn', turn + 'deg');
      turns.forEach(button => { button.disabled = Number(button.dataset.identityTurn) < 0 ? turn <= -62 : turn >= 62; });
      if (announce) status.textContent = turn === -22 ? 'Original view' : 'Rotated to ' + turn + ' degrees';
    }
    turns.forEach(button => button.addEventListener('click', () => {
      turn = Math.max(-62, Math.min(62, turn + Number(button.dataset.identityTurn) * 20));
      render(true);
    }));
    reset.addEventListener('click', () => {
      turn = -22;
      object.style.removeProperty('--pointer-x');
      object.style.removeProperty('--pointer-y');
      render(true);
    });
    scene.addEventListener('pointermove', event => {
      if (reduced.matches || event.pointerType === 'touch') return;
      const r = scene.getBoundingClientRect();
      object.style.setProperty('--pointer-x', ((event.clientX-r.left)/r.width-.5)*20+'deg');
      object.style.setProperty('--pointer-y', ((event.clientY-r.top)/r.height-.5)*-17+'deg');
    });
    scene.addEventListener('pointerleave', () => {
      object.style.removeProperty('--pointer-x');
      object.style.removeProperty('--pointer-y');
    });
    render(false);
  }
  const approach = document.querySelector('[data-personal-approach]');
  if (approach) {
    const buttons = Array.from(approach.querySelectorAll('[data-approach]'));
    const panels = Array.from(approach.querySelectorAll('[data-approach-panel]'));
    function select(button) {
      buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      panels.forEach(panel => { panel.hidden = panel.dataset.approachPanel !== button.dataset.approach; });
    }
    buttons.forEach((button,index) => {
      button.addEventListener('click', () => select(button));
      button.addEventListener('keydown', event => {
        if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(event.key)) return;
        event.preventDefault();
        const next = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length-1 :
          (index + (event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : -1) + buttons.length) % buttons.length;
        buttons[next].focus();select(buttons[next]);
      });
    });
  }
})();
