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
    var text = (title ? title.textContent : card.textContent).toLowerCase() + ' ' + (card.dataset.tech || '').toLowerCase() + ' ' + Array.from(card.querySelectorAll('a')).map(function(a){return a.getAttribute('href') || '';}).join(' ').toLowerCase();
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
    // Keep previously shared Links URLs working after consolidating into Contact.
    if(id==='links'||id==='contact') {
      id='contacts';
      if(!push && location.hash!=='#contacts') history.replaceState(null,'','#contacts');
    }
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
      selectSkillGroup(selectedSkill,true);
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

  // Skills explorer: only connect technologies to the portfolio's existing project evidence.
  var skillGroups = Array.from(document.querySelectorAll('.skill-lab-card'));
  var skillButtons = Array.from(document.querySelectorAll('.skill-chip'));
  var skillFilterButtons = Array.from(document.querySelectorAll('[data-skill-filter]'));
  var skillInput=document.getElementById('skill-search'),skillCount=document.getElementById('skill-count');
  var skillFilter='all', activeSkill=null, matchingSkillProjects=[];
  var skillTitle=document.getElementById('selected-skill-title'),skillSummary=document.getElementById('selected-skill-summary');
  var skillCategory=document.getElementById('selected-skill-category'),skillSymbol=document.getElementById('skill-inspector-symbol');
  var skillWork=document.getElementById('selected-skill-work'),evidence=document.getElementById('skill-project-evidence'),projectButton=document.getElementById('skill-project-button');
  var skillEmpty=document.getElementById('skill-empty');
  function cardTechs(card){return (card.dataset.tech || '').split(',').map(function(t){return t.trim().toLowerCase();});}
  function relevantProjects(name) {
    var key=name.toLowerCase();
    if(key==='github'||key==='git')return projectCards.filter(function(card){return card.querySelector('a[title="View on GitHub"]');});
    if(key==='sql')return projectCards.filter(function(card){return cardTechs(card).some(function(t){return ['postgresql','mysql','sqlite'].includes(t);});});
    return projectCards.filter(function(card){return cardTechs(card).includes(key);});
  }
  function addTextElement(parent,tag,className,value) {
    var el=document.createElement(tag);if(className)el.className=className;el.textContent=value;parent.appendChild(el);return el;
  }
  function inspectSkill(button,scroll) {
    if(!button||!skillTitle)return;
    activeSkill=button;skillButtons.forEach(function(b){b.setAttribute('aria-pressed',String(b===button));});
    var name=button.dataset.skill,group=button.closest('.skill-lab-card');
    skillTitle.textContent=name;skillSummary.textContent=button.dataset.summary;
    skillCategory.textContent=group.querySelector('h3').textContent;
    skillSymbol.textContent=button.querySelector('.skill-logo>span').textContent;
    skillWork.replaceChildren();evidence.replaceChildren();
    if(button.dataset.work){addTextElement(skillWork,'h4','skill-evidence-title','Work experience');addTextElement(skillWork,'p','',button.dataset.work);
      var a=addTextElement(skillWork,'a','','View experience ↗');a.href='#experience';}
    skillWork.hidden=!button.dataset.work;
    matchingSkillProjects=relevantProjects(name);
    if(matchingSkillProjects.length){
      addTextElement(evidence,'h4','skill-evidence-title',matchingSkillProjects.length+' related project'+(matchingSkillProjects.length===1?'':'s'));
      var ul=addTextElement(evidence,'ul','skill-evidence-list','');
      matchingSkillProjects.slice(0,5).forEach(function(card){
        var item=addTextElement(ul,'li','',''),source=card.querySelector('a[title="View on GitHub"]'),demo=card.querySelector('a[title="Live Demo"]'),title=card.querySelector('h4');
        var link=addTextElement(item,'a','',title.textContent);link.href=source.href;link.target='_blank';link.rel='noopener noreferrer';
        if(demo){var live=addTextElement(item,'a','skill-live-link','Live ↗');live.href=demo.href;live.target='_blank';live.rel='noopener noreferrer';}
      });
      if(matchingSkillProjects.length>5)addTextElement(evidence,'p','','Showing 5 of '+matchingSkillProjects.length+' projects.');
    }else if(!button.dataset.work)addTextElement(evidence,'p','','Part of my technical toolkit; no related public project is listed yet.');
    projectButton.hidden=!matchingSkillProjects.length;
    if(scroll&&window.innerWidth<992)document.getElementById('skill-inspector').scrollIntoView({block:'start',behavior:reduced.matches?'auto':'smooth'});
  }
  function filterSkillCards() {
    var q=(skillInput?.value||'').trim().toLowerCase(),shown=[];
    skillGroups.forEach(function(group){
      var inGroup=skillFilter==='all'||group.dataset.skillGroup===skillFilter;
      var title=group.querySelector('h3').textContent.toLowerCase();
      var visible=0;group.querySelectorAll('.skill-chip').forEach(function(button){
        var matches=inGroup&&(!q||button.dataset.skill.toLowerCase().includes(q)||title.includes(q));
        button.hidden=!matches;if(matches){visible++;shown.push(button);}
      });
      group.hidden=visible===0;
    });
    if(skillCount)skillCount.textContent=shown.length+' of '+skillButtons.length+' technologies';
    if(skillEmpty)skillEmpty.hidden=shown.length!==0;
    if(shown.length&&!shown.includes(activeSkill))inspectSkill(shown[0],false);
  }
  function selectSkillGroup(group,fromHero){
    skillFilter=group;skillFilterButtons.forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.skillFilter===group));});
    if(fromHero&&skillInput)skillInput.value='';
    filterSkillCards();
  }
  skillButtons.forEach(function(b){
    var img=b.querySelector('img');if(img){img.addEventListener('error',function(){img.hidden=true;});if(img.complete&&!img.naturalWidth)img.hidden=true;}
    b.addEventListener('click',function(){inspectSkill(b,true);});
  });
  skillFilterButtons.forEach(function(b){b.addEventListener('click',function(){selectSkillGroup(b.dataset.skillFilter,false);});});
  if(skillInput)skillInput.addEventListener('input',filterSkillCards);
  if(projectButton)projectButton.addEventListener('click',function(){
    if(!activeSkill)return;
    var name=activeSkill.dataset.skill,key=name.toLowerCase();
    category='*';filters.forEach(function(f){var on=f.dataset.filter==='*';f.classList.toggle('filter-active',on);f.querySelector('button').setAttribute('aria-pressed',String(on));});
    if(search)search.value=(key==='git'||key==='github')?'':name;
    show('portfolio',true,false);
  });
  if(skillButtons.length){inspectSkill(skillButtons.find(function(b){return b.dataset.skill==='React';})||skillButtons[0],false);filterSkillCards();}

  // Academic timeline and searchable credentials. Links remain the original credentials.
  var eduButtons=Array.from(document.querySelectorAll('[data-education]'));
  eduButtons.forEach(function(b){b.addEventListener('click',function(){
    eduButtons.forEach(function(item){var selected=item===b;item.setAttribute('aria-pressed',String(selected));var detail=document.getElementById('education-detail-'+item.dataset.education);if(detail)detail.hidden=!selected;});
  });});
  var certButtons=Array.from(document.querySelectorAll('[data-cert-filter]')),certCards=Array.from(document.querySelectorAll('.credential-card'));
  var certInput=document.getElementById('cert-search'),certCount=document.getElementById('cert-count'),certEmpty=document.getElementById('cert-empty'),certFilter='all';
  function filterCertificates() {
    var q=(certInput?.value||'').trim().toLowerCase(),n=0;
    certCards.forEach(function(card){var visible=(certFilter==='all'||card.dataset.certCategory===certFilter)&&card.textContent.toLowerCase().includes(q);card.hidden=!visible;if(visible)n++;});
    if(certCount)certCount.textContent=n+' of '+certCards.length+' credentials';
    if(certEmpty)certEmpty.hidden=n!==0;
  }
  certButtons.forEach(function(b){b.addEventListener('click',function(){certFilter=b.dataset.certFilter;certButtons.forEach(function(item){item.setAttribute('aria-pressed',String(item===b));});filterCertificates();});});
  if(certInput)certInput.addEventListener('input',filterCertificates);

})();
