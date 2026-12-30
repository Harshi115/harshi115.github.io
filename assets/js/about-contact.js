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

  const studio = document.querySelector('[data-product-studio]');
  if (studio) {
    const selectors = Array.from(studio.querySelectorAll('[data-product-select]'));
    const panels = Array.from(studio.querySelectorAll('[data-product-preview]'));
    selectors.forEach(button => button.addEventListener('click', () => {
      const id = button.dataset.productSelect;
      selectors.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      panels.forEach(panel => { panel.hidden = panel.dataset.productPreview !== id; });
    }));
    const saves = Array.from(studio.querySelectorAll('[data-preview-save]'));
    saves.forEach(button => button.addEventListener('click', () => {
      const saved = button.getAttribute('aria-pressed') !== 'true';
      button.setAttribute('aria-pressed', String(saved));
      button.querySelector('i').className = saved ? 'ri-bookmark-fill' : 'ri-bookmark-line';
      let label = button.getAttribute('aria-label');
      button.setAttribute('aria-label', label.replace(/^(Save|Unsave)/, saved ? 'Unsave' : 'Save'));
      studio.querySelector('[data-preview-saved]').textContent = saves.filter(item => item.getAttribute('aria-pressed') === 'true').length;
    }));
    const tools = {
      article: ['Article writer', 'Choose a topic and length, then generate a structured article in the app.', 'ri-quill-pen-line'],
      image: ['Image generator', 'Describe an image and choose a style to create a visual in the app.', 'ri-image-add-line'],
      resume: ['Résumé reviewer', 'Upload a text-based PDF for feedback on structure, skills and clarity.', 'ri-file-text-line']
    };
    studio.querySelectorAll('[data-preview-tool]').forEach(button => button.addEventListener('click', () => {
      const values = tools[button.dataset.previewTool];
      studio.querySelectorAll('[data-preview-tool]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      studio.querySelector('[data-tool-title]').textContent = values[0];
      studio.querySelector('[data-tool-text]').textContent = values[1];
      studio.querySelector('[data-tool-icon]').className = values[2];
    }));
    const genres = {
      scifi: [['Interstellar','2014'],['Arrival','2016'],['Inception','2010']],
      comedy: [['The Intern','2015'],['Paddington 2','2017'],['School of Rock','2003']],
      thriller: [['Prisoners','2013'],['Knives Out','2019'],['The Prestige','2006']]
    };
    studio.querySelectorAll('[data-preview-genre]').forEach(button => button.addEventListener('click', () => {
      studio.querySelectorAll('[data-preview-genre]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      const results = studio.querySelector('[data-preview-films]');
      results.replaceChildren(...genres[button.dataset.previewGenre].map(([movie,year]) => {
        const card = document.createElement('div');
        const icon = document.createElement('i');
        icon.className = 'ri-film-line'; icon.setAttribute('aria-hidden','true');
        const title = document.createElement('strong'); title.textContent = movie;
        const date = document.createElement('small'); date.textContent = year;
        card.append(icon,title,date); return card;
      }));
    }));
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
