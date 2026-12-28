/* Keep the original section-based portfolio, with focused, accessible enhancements. */
(function () {
  'use strict';
  var header = document.getElementById('header');
  var sections = Array.from(document.querySelectorAll('body > section'));
  var nav = document.querySelector('.nav-menu');
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  var mobile, toggle, overlay, current = 'header', selectedSkill = 'frontend';
  var projectGrid = document.querySelector('#portfolio .portfolio-container');
  var certGrid = document.querySelector('#education .portfolio-container');
  var projectCards = projectGrid ? Array.from(projectGrid.querySelectorAll('.portfolio-item')) : [];
  var search = document.getElementById('project-search-old'), count = document.getElementById('project-count-old');
  var filters = Array.from(document.querySelectorAll('#portfolio-flters li'));
  var category = '*', projectIsotope = null, certIsotope = null;

  function initGrid(grid, known) {
    if (!grid || !window.Isotope) return null;
    if (known) { known.layout(); return known; }
    return new Isotope(grid, {itemSelector: '.portfolio-item',layoutMode:'fitRows',isJQueryFiltering:false,transitionDuration:reduced.matches ? 0 : '0.25s'});
  }
  function matchesProject(card) {
    var q = search ? search.value.trim().toLowerCase() : '';
    var title = card.querySelector('h4');
    var text = (title ? title.textContent : card.textContent).toLowerCase() + ' ' + Array.from(card.querySelectorAll('a')).map(function(a){return a.getAttribute('href') || '';}).join(' ').toLowerCase();
    return (category === '*' || card.matches(category)) && q.split(/\s+/).every(function(term){return text.includes(term);});
  }
  function updateProjects() {
    var n = projectCards.filter(matchesProject).length;
    if (projectIsotope) projectIsotope.arrange({filter:matchesProject});
    else projectCards.forEach(function(card){card.hidden = !matchesProject(card);});
    if(count) count.textContent = n === 0 ? 'No matching projects' : n + ' of ' + projectCards.length + ' projects';
  }
  function refreshLayout() {
    if(current === 'portfolio' && projectGrid) {
      projectCards.forEach(function(card){card.hidden=false;});
      projectIsotope = initGrid(projectGrid,projectIsotope);
      updateProjects();
    }
    if(current === 'education') certIsotope = initGrid(certGrid,certIsotope);
  }
  if(search) search.addEventListener('input',updateProjects);
  filters.forEach(function(li){
    li.querySelector('button').addEventListener('click',function(){
      category = li.dataset.filter;
      filters.forEach(function(f){var active=f===li;f.classList.toggle('filter-active',active);f.querySelector('button').setAttribute('aria-pressed',String(active));});
      updateProjects();
    });
  });

  function setMobile(open) {
    document.body.classList.toggle('mobile-nav-active',open);
    if(toggle){toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Close navigation':'Open navigation');toggle.querySelector('i').className=open?'icofont-close':'icofont-navigation-menu';}
    if(overlay) overlay.style.display=open?'block':'none';
    if(mobile){mobile.inert=!open;mobile.setAttribute('aria-hidden',String(!open));}
  }
  if(nav){
    mobile=nav.cloneNode(true);mobile.className='mobile-nav d-lg-none';mobile.id='mobile-navigation';
    overlay=document.createElement('div');overlay.className='mobile-nav-overly';
    toggle=document.createElement('button');toggle.type='button';toggle.className='mobile-nav-toggle d-lg-none';
    toggle.setAttribute('aria-controls','mobile-navigation');toggle.innerHTML='<i class="icofont-navigation-menu" aria-hidden="true"></i>';
    document.body.appendChild(mobile);document.body.appendChild(overlay);document.body.prepend(toggle);
    toggle.addEventListener('click',function(){setMobile(!document.body.classList.contains('mobile-nav-active'));});
    overlay.addEventListener('click',function(){setMobile(false);});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&document.body.classList.contains('mobile-nav-active')){setMobile(false);toggle.focus();}});
    setMobile(false);
  }
  function knownSection(id){return id==='header'||sections.some(function(s){return s.id===id;});}
  function show(id,push,highlight) {
    if(!knownSection(id)) id='header';
    current=id;header.classList.toggle('header-top',id!=='header');
    sections.forEach(function(s){var active=s.id===id;s.classList.toggle('section-show',active);s.inert=!active;s.setAttribute('aria-hidden',String(!active));});
    document.querySelectorAll('.nav-menu a,.mobile-nav a').forEach(function(a){
      var active=a.getAttribute('href')==='#'+id;
      a.closest('li').classList.toggle('active',active);
      if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
    });
    setMobile(false);
    if(push && location.hash!=='#'+id)history.pushState(null,'','#'+id);
    window.scrollTo(0,0);
    requestAnimationFrame(function(){refreshLayout();if(highlight&&id==='skills'){
      var h=document.getElementById('skill-'+selectedSkill+'-old');
      if(h){document.querySelectorAll('.skill-highlight').forEach(function(el){el.classList.remove('skill-highlight');});var box=h.closest('.icon-box');box.classList.add('skill-highlight');box.scrollIntoView({block:'center',behavior:reduced.matches?'auto':'smooth'});}
    }});
  }
  document.addEventListener('click',function(e){
    var a=e.target.closest('a[href^="#"]');if(!a)return;
    var id=a.getAttribute('href').slice(1);if(!knownSection(id))return;
    e.preventDefault();show(id,true,a.classList.contains('play-skills'));
  });
  window.addEventListener('popstate',function(){show(location.hash.slice(1)||'header',false,false);});
  window.addEventListener('hashchange',function(){var id=location.hash.slice(1)||'header';if(id!==current)show(id,false,false);});
  window.addEventListener('resize',function(){if(window.innerWidth>=992)setMobile(false);refreshLayout();});
  window.addEventListener('load',refreshLayout);
  if(projectGrid)projectGrid.addEventListener('load',function(e){if(e.target.tagName==='IMG'&&current==='portfolio'&&projectIsotope)projectIsotope.layout();},true);
  if(certGrid)certGrid.addEventListener('load',function(e){if(e.target.tagName==='IMG'&&current==='education'&&certIsotope)certIsotope.layout();},true);
  show(location.hash.slice(1)||'header',false,false);

  // Preserve the original typing introduction and project lightboxes.
  var typing=document.querySelector('.typing');
  if(typing && window.Typed && !reduced.matches){typing.textContent='';new Typed('.typing',{strings:['Software Engineer','Full-Stack Developer','AI Enthusiast'],loop:true,typeSpeed:65,backSpeed:45});}
  if(window.jQuery && jQuery.fn.venobox)jQuery('.venobox').venobox();
  if(window.jQuery && jQuery.fn.counterUp && !reduced.matches)jQuery('[data-toggle="counter-up"]').counterUp({delay:10,time:750});

  // A CSS perspective cube, deliberately small and in the original green/blue palette.
  var playground=document.querySelector('.tech-playground'), motion=document.getElementById('play-motion');
  var labels=Array.from(document.querySelectorAll('.play-chip')), faces=Array.from(document.querySelectorAll('.cube-face'));
  var stacks={
    frontend:{color:'#12d640',rgb:'18,214,64',labels:['React','Next.js','TypeScript'],faces:['</>','{ }','JS','CSS','+','_']},
    backend:{color:'#70c5ff',rgb:'112,197,255',labels:['Node.js','Strapi','Express'],faces:['API','{ }','JS','CMS','+','_']},
    ai:{color:'#ffc107',rgb:'255,193,7',labels:['Python','scikit-learn','OpenCV'],faces:['AI','ML','Py','NLP','+','_']},
    data:{color:'#35e888',rgb:'53,232,136',labels:['PostgreSQL','MongoDB','MySQL'],faces:['SQL','DB','{ }','DATA','+','_']}
  };
  if(playground){
    var desc=document.getElementById('play-description'), choices=Array.from(playground.querySelectorAll('[data-play]'));
    function selectStack(id){
      var stack=stacks[id];if(!stack)return;selectedSkill=id;
      playground.style.setProperty('--glow',stack.color);playground.style.setProperty('--glow-rgb',stack.rgb);
      labels.forEach(function(label,i){label.textContent=stack.labels[i];});
      faces.forEach(function(face,i){face.textContent=stack.faces[i];});
      choices.forEach(function(btn){btn.setAttribute('aria-pressed',String(btn.dataset.play===id));});desc.textContent=stack.labels.join(' · ');
    }
    choices.forEach(function(btn){btn.addEventListener('click',function(){selectStack(btn.dataset.play);});});
    var paused=reduced.matches;
    function updateMotion(){playground.classList.toggle('is-paused',paused);motion.setAttribute('aria-pressed',String(paused));motion.setAttribute('aria-label',paused?'Play 3D animation':'Pause 3D animation');motion.title=paused?'Play animation':'Pause animation';motion.textContent=paused?'▶':'Ⅱ';}
    if(motion){updateMotion();motion.addEventListener('click',function(){paused=!paused;updateMotion();});}
    var view=playground.querySelector('.play-viewport');
    view.addEventListener('pointermove',function(e){if(paused||reduced.matches||e.pointerType==='touch')return;var r=view.getBoundingClientRect();view.style.setProperty('--pointer-x',((e.clientX-r.left)/r.width-.5)*30+'deg');view.style.setProperty('--pointer-y',((e.clientY-r.top)/r.height-.5)*-25+'deg');});
    view.addEventListener('pointerleave',function(){view.style.setProperty('--pointer-x','0deg');view.style.setProperty('--pointer-y','0deg');});
  }
  if(window.matchMedia('(hover: hover) and (pointer: fine)').matches){
    document.querySelectorAll('#portfolio .portfolio-wrap').forEach(function(card){
      card.addEventListener('pointermove',function(e){if(reduced.matches)return;var r=card.getBoundingClientRect();card.style.setProperty('--tilt-y',((e.clientX-r.left)/r.width-.5)*10+'deg');card.style.setProperty('--tilt-x',((e.clientY-r.top)/r.height-.5)*-10+'deg');});
      card.addEventListener('pointerleave',function(){card.style.setProperty('--tilt-x','0deg');card.style.setProperty('--tilt-y','0deg');});
    });
  }
})();
