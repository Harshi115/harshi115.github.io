/* Focus explorer, direct-email actions and local draft preparation. */
(function () {
  'use strict';

  const explorer = document.querySelector('[data-ac-focus]');
  if (explorer) {
    const controls = Array.from(explorer.querySelectorAll('[data-about-focus]'));
    const panels = Array.from(explorer.querySelectorAll('[data-about-panel]'));
    function selectFocus(id) {
      if (!panels.some(panel => panel.dataset.aboutPanel === id)) return;
      explorer.dataset.focus = id;
      controls.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.aboutFocus === id)));
      panels.forEach(panel => { panel.hidden = panel.dataset.aboutPanel !== id; });
    }
    controls.forEach(button => button.addEventListener('click', () => selectFocus(button.dataset.aboutFocus)));
  }

  const address = document.getElementById('contact-email');
  const copy = document.getElementById('copy-contact-email');
  const copyStatus = document.getElementById('contact-copy-status');
  if (address && copy && copyStatus) {
    copy.disabled = false;
    copy.addEventListener('click', async () => {
      const email = address.textContent.trim();
      try {
        if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
        await navigator.clipboard.writeText(email);
        copyStatus.textContent = 'Email address copied.';
      } catch {
        const range = document.createRange();
        range.selectNodeContents(address);
        const selection = window.getSelection();
        if (selection) { selection.removeAllRanges(); selection.addRange(range); }
        copyStatus.textContent = 'Address selected. Use your device’s copy command.';
      }
    });
  }

  const form = document.getElementById('contact-draft-form');
  const subject = document.getElementById('contact-subject');
  const message = document.getElementById('contact-message');
  const count = document.getElementById('contact-message-count');
  const status = document.getElementById('contact-draft-status');
  if (form && address && subject && message && count && status) {
    form.querySelector('button[type="submit"]').disabled = false;
    message.addEventListener('input', () => { count.textContent = message.value.length + ' / ' + message.maxLength; });
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const title = subject.value.trim().replace(/[\r\n]/g, ' ');
      const body = message.value.trim();
      if (!title || !body) {
        status.textContent = 'Please enter a subject and a message.';
        return;
      }
      const mail = address.getAttribute('href') + '?subject=' + encodeURIComponent(title) + '&body=' + encodeURIComponent(body.replace(/\r?\n/g, '\r\n'));
      status.textContent = 'Opening your email app. If it does not open, use the direct email link or copy the address.';
      window.location.href = mail;
    });
  }
})();
