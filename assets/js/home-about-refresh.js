/* Local, accessible project selector and pointer-driven depth. No external scripts or API requests. */
(function () {
  'use strict';
  const showcase = document.querySelector('[data-hero-showcase]');
  if (showcase) {
    const items = {
      talentlane: {name:'TalentLane', category:'Full-stack recruitment', img:'job-portal-preview.jpg', stack:'React · Node.js · MongoDB', href:'https://talentlane-harshita.vercel.app/'},
      grill: {name:'Grill', category:'AI career coach', img:'grill-preview.jpg', stack:'Next.js · PostgreSQL · Gemini', href:'https://grill-mu.vercel.app/'},
      quickai: {name:'QuickAI', category:'AI productivity suite', img:'quickai.jpg', stack:'React · PostgreSQL · Gemini', href:'https://quick-ai-full-stack-3npm.vercel.app/'},
      cinescope: {name:'CineScope', category:'Movie discovery', img:'movie-recommendation-system-preview.jpg', stack:'Python · Streamlit · scikit-learn', href:'https://movie-recommendation-system-yrehjy4lkuawzedbt2icug.streamlit.app/'}
    };
    const selectors = Array.from(showcase.querySelectorAll('[data-hero-project]'));
    const image = showcase.querySelector('[data-hero-image]');
    const screen = showcase.querySelector('[data-hero-screen]');
    const scene = showcase.querySelector('[data-hero-scene]');
    const links = ['[data-hero-image-link]', '[data-hero-launch]', '[data-hero-open]'].map(s => showcase.querySelector(s));
    function selectProject(key) {
      const item = items[key];
      if (!item) return;
      selectors.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.heroProject === key)));
      image.src = 'assets/img/project/' + item.img;
      image.alt = item.name + ' application screenshot';
      showcase.querySelector('[data-hero-window]').textContent = item.name;
      showcase.querySelector('[data-hero-title]').textContent = item.name;
      showcase.querySelector('[data-hero-category]').textContent = item.category;
      showcase.querySelector('[data-hero-stack]').textContent = item.stack;
      links.forEach(link => {
        link.href = item.href;
        link.setAttribute('aria-label', 'Open ' + item.name + ' live demo');
      });
    }
    selectors.forEach((button, index) => {
      button.addEventListener('click', () => selectProject(button.dataset.heroProject));
      button.addEventListener('keydown', event => {
        if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
        event.preventDefault();
        const next = event.key === 'Home' ? 0 : event.key === 'End' ? selectors.length-1 :
          (index + (event.key === 'ArrowRight' ? 1 : -1) + selectors.length) % selectors.length;
        selectors[next].focus();
        selectProject(selectors[next].dataset.heroProject);
      });
    });
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    scene.addEventListener('pointermove', event => {
      if (event.pointerType === 'touch' || reduced.matches) return;
      const r = scene.getBoundingClientRect();
      screen.style.setProperty('--scene-x', ((event.clientY-r.top)/r.height-.5)*-10+'deg');
      screen.style.setProperty('--scene-y', ((event.clientX-r.left)/r.width-.5)*14+'deg');
    });
    scene.addEventListener('pointerleave', () => {
      screen.style.removeProperty('--scene-x');
      screen.style.removeProperty('--scene-y');
    });
  }
  const grill = document.querySelector('#preview-grill');
  if (grill) {
    const workflows = {
      resume: ['Resume match','Paste a job description and attach your resume to compare requirements and identify missing keywords.','ri-file-search-line'],
      interview: ['Mock interview','Choose a role and interview round. Answer practice questions and receive feedback in the live app.','ri-chat-voice-line'],
      letter: ['Cover letter','Share a job description and your experience to draft a tailored cover letter.','ri-quill-pen-line']
    };
    const choices = Array.from(grill.querySelectorAll('[data-grill-preview]'));
    choices.forEach(button => button.addEventListener('click', () => {
      const values = workflows[button.dataset.grillPreview];
      if (!values) return;
      choices.forEach(choice => choice.setAttribute('aria-pressed', String(choice === button)));
      grill.querySelector('[data-grill-title]').textContent = values[0];
      grill.querySelector('[data-grill-text]').textContent = values[1];
      grill.querySelector('[data-grill-icon]').className = values[2];
    }));
  }
})();
