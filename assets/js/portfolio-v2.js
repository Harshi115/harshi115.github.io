(() => {
  "use strict";
  document.documentElement.classList.add("js");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

  // Navigation
  const navToggle = document.querySelector(".nav-toggle");
  const navLinks = document.getElementById("nav-links");
  const closeNav = () => {
    navLinks.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
  };
  navToggle.addEventListener("click", () => {
    const open = navLinks.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(open));
  });
  navLinks.querySelectorAll("a").forEach(link => link.addEventListener("click", closeNav));
  document.addEventListener("keydown", event => { if (event.key === "Escape") closeNav(); });
  if ("IntersectionObserver" in window) {
    const links = Array.from(navLinks.querySelectorAll("a"));
    const navObserver = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        for (const link of links) {
          const active = link.hash === "#" + entry.target.id;
          link.classList.toggle("current", active);
          if (active) link.setAttribute("aria-current", "location");
          else link.removeAttribute("aria-current");
        }
      }
    }, { rootMargin: "-23% 0px -55% 0px" });
    links.forEach(link => {
      const section = document.getElementById(link.hash.slice(1));
      if (section) navObserver.observe(section);
    });
  }

  // Search and category filters work together. Static cards remain readable without JS.
  const cards = Array.from(document.querySelectorAll(".project-card"));
  const filters = Array.from(document.querySelectorAll("[data-filter]"));
  const search = document.getElementById("project-search");
  const more = document.getElementById("show-more");
  const result = document.getElementById("result-count");
  const empty = document.getElementById("empty-projects");
  let activeCategory = "all", expanded = false, exactSkill = "";
  const setCategory = category => {
    activeCategory = category;
    filters.forEach(button => {
      const active = button.dataset.filter === category;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });
  };
  function renderProjects() {
    const term = search.value.trim().toLowerCase();
    const matched = cards.filter(card => {
      const allowed = activeCategory === "all" || card.dataset.category.split(" ").includes(activeCategory);
      const text = (card.dataset.name + " " + card.dataset.tech + " " + card.dataset.detail + " " + card.textContent).toLowerCase();
      const matches = exactSkill ? card.dataset.tech.split(", ").some(skill => skill.toLowerCase() === exactSkill) : text.includes(term);
      return allowed && matches;
    });
    const limited = activeCategory === "all" && !term;
    const visible = limited && !expanded ? matched.slice(0, 6) : matched;
    const visibleSet = new Set(visible);
    cards.forEach(card => { card.hidden = !visibleSet.has(card); });
    result.textContent = "Showing " + visible.length + " of " + matched.length + " projects";
    empty.hidden = matched.length > 0;
    more.hidden = !limited || matched.length <= 6;
    more.innerHTML = expanded ? 'Show fewer projects <span aria-hidden="true">↑</span>' : 'Show all ' + matched.length + ' projects <span aria-hidden="true">↓</span>';
    more.setAttribute("aria-expanded", String(expanded));
  }
  filters.forEach(button => button.addEventListener("click", () => {
    setCategory(button.dataset.filter);
    renderProjects();
  }));
  search.addEventListener("input", () => { exactSkill = ""; renderProjects(); });
  more.addEventListener("click", () => { expanded = !expanded; renderProjects(); });
  document.querySelectorAll("[data-skill]").forEach(button => {
    button.addEventListener("click", event => {
      event.preventDefault();
      exactSkill = button.dataset.skill.toLowerCase();
      search.value = button.dataset.skill;
      setCategory("all");
      renderProjects();
      document.getElementById("portfolio").scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth" });
      search.focus({ preventScroll: true });
    });
  });
  renderProjects();

  // Details dialog: use textContent and known project links, not injected markup.
  const dialog = document.getElementById("project-dialog");
  const closeDialog = document.getElementById("dialog-close");
  let priorFocus = null;
  if (typeof dialog.showModal === "function") {
    document.querySelectorAll("[data-project-open]").forEach(button => {
      button.addEventListener("click", () => {
        const card = button.closest(".project-card");
        priorFocus = button;
        document.getElementById("dialog-title").textContent = card.dataset.name;
        document.getElementById("dialog-description").textContent = card.dataset.detail;
        document.getElementById("dialog-category").textContent = card.querySelector(".project-category").textContent;
        const img = document.getElementById("dialog-image");
        img.src = card.dataset.image;
        img.alt = card.dataset.name + " project visual";
        const tags = document.getElementById("dialog-tags");
        tags.replaceChildren(...card.dataset.tech.split(", ").map(skill => {
          const li = document.createElement("li");
          li.textContent = skill;
          return li;
        }));
        document.getElementById("dialog-repo").href = card.dataset.repo;
        const demo = document.getElementById("dialog-demo");
        demo.hidden = !card.dataset.demo;
        if (card.dataset.demo) demo.href = card.dataset.demo;
        else demo.removeAttribute("href");
        dialog.showModal();
        closeDialog.focus();
      });
    });
    closeDialog.addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", event => {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener("close", () => {
      if (priorFocus && document.contains(priorFocus)) priorFocus.focus();
    });
  } else {
    document.querySelectorAll("[data-project-open]").forEach(button => { button.hidden = true; });
  }

  // Pointer-driven CSS 3D project card depth; keyboard and touch users retain standard cards.
  if (finePointer.matches && !reduceMotion.matches) {
    for (const card of cards) {
      card.addEventListener("pointermove", event => {
        if (!finePointer.matches || reduceMotion.matches || event.pointerType === "touch") return;
        const rect = card.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        card.style.setProperty("--ry", (x * 9).toFixed(2) + "deg");
        card.style.setProperty("--rx", (-y * 9).toFixed(2) + "deg");
      });
      const reset = () => {
        card.style.setProperty("--rx", "0deg");
        card.style.setProperty("--ry", "0deg");
      };
      card.addEventListener("pointerleave", reset);
      card.addEventListener("pointercancel", reset);
    }
  }

  // Credentials can be expanded without losing access to the original links.
  const certCards = Array.from(document.querySelectorAll(".cert-card"));
  const certButton = document.getElementById("show-certs");
  let certExpanded = false;
  function renderCerts() {
    certCards.forEach((card, index) => { card.hidden = !certExpanded && index >= 6; });
    certButton.setAttribute("aria-expanded", String(certExpanded));
    certButton.innerHTML = certExpanded ? 'Show fewer certifications <span aria-hidden="true">↑</span>' : 'View all ' + certCards.length + ' certifications <span aria-hidden="true">↓</span>';
  }
  certButton.addEventListener("click", () => { certExpanded = !certExpanded; renderCerts(); });
  renderCerts();

  // Interactive 3D stack: perspective-projected geometry in a native Canvas.
  // No remote WebGL engine, no heavy runtime dependency. Layers are accessible buttons.
  const canvas = document.getElementById("stack-canvas");
  const wrap = document.getElementById("canvas-wrap");
  const motion = document.getElementById("motion-toggle");
  const motionIcon = document.getElementById("motion-icon");
  const layerButtons = Array.from(document.querySelectorAll("[data-layer]"));
  const layerNames = {
    frontend: { name: "Frontend", tools: "React · Next.js · TypeScript", color: "#c5b0ff", labels: ["React", "Next.js", "TypeScript"] },
    backend: { name: "Backend", tools: "Node.js · Strapi · Express", color: "#82e5c8", labels: ["Node.js", "Strapi", "Express"] },
    ai: { name: "AI & machine learning", tools: "Python · scikit-learn · Gemini", color: "#f5b0cb", labels: ["Python", "scikit-learn", "Gemini"] },
    data: { name: "Databases", tools: "PostgreSQL · MongoDB · MySQL", color: "#8ebdff", labels: ["PostgreSQL", "MongoDB", "MySQL"] }
  };
  let activeLayer = "frontend";
  let ctx;
  try { ctx = canvas.getContext("2d"); } catch (_) { ctx = null; }
  let animationFrame = 0, width = 0, height = 0, phase = 0.34, previousTime = 0;
  let paused = reduceMotion.matches, visible = true;
  let pointerX = 0, pointerY = 0, hoverX = 0, hoverY = 0;

  function updateLayer(layer) {
    if (!layerNames[layer]) return;
    activeLayer = layer;
    layerButtons.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.layer === layer)));
    const item = layerNames[layer];
    document.getElementById("layer-name").textContent = item.name;
    document.getElementById("layer-tools").textContent = item.tools;
    const link = document.getElementById("layer-link");
    link.href = "#skill-" + layer;
    link.setAttribute("aria-label", "Explore " + item.name + " skills");
    if (ctx) draw();
  }
  layerButtons.forEach(button => button.addEventListener("click", () => updateLayer(button.dataset.layer)));

  if (!ctx) {
    motion.hidden = true;
    return;
  }
  wrap.classList.add("canvas-ready");

  const layers = [
    { id: "frontend", y: -66, color: "#c5b0ff" },
    { id: "backend", y: -22, color: "#82e5c8" },
    { id: "ai", y: 22, color: "#f5b0cb" },
    { id: "data", y: 66, color: "#8ebdff" }
  ];
  function rgba(hex, opacity) {
    const value = parseInt(hex.slice(1), 16);
    return "rgba(" + ((value >> 16) & 255) + "," + ((value >> 8) & 255) + "," + (value & 255) + "," + opacity + ")";
  }
  function rotate(point, ax, ay) {
    const cy = Math.cos(ay), sy = Math.sin(ay), cx = Math.cos(ax), sx = Math.sin(ax);
    const x = point[0] * cy + point[2] * sy;
    const z = -point[0] * sy + point[2] * cy;
    return [x, point[1] * cx - z * sx, point[1] * sx + z * cx];
  }
  function projection(point) {
    const q = rotate(point, 0.37 + hoverY * 0.24, phase + hoverX * 0.47);
    const perspective = 540 / (540 + q[2]);
    const scale = Math.min(width / 510, height / 330);
    return { x: width / 2 + q[0] * perspective * scale, y: height / 2 + q[1] * perspective * scale, z: q[2], scale: perspective * scale };
  }
  function path(points, closed) {
    ctx.beginPath();
    points.forEach((point, index) => { if (index === 0) ctx.moveTo(point.x, point.y); else ctx.lineTo(point.x, point.y); });
    if (closed) ctx.closePath();
  }
  function boxVertices(y, size, thickness) {
    return [[-size,y-thickness,-size],[size,y-thickness,-size],[size,y-thickness,size],[-size,y-thickness,size],
            [-size,y+thickness,-size],[size,y+thickness,-size],[size,y+thickness,size],[-size,y+thickness,size]].map(projection);
  }
  function roundedRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r);
    ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath();
  }
  function drawOrbit(radius, tilt, color, offset) {
    const points = [];
    for (let i = 0; i <= 100; i++) {
      const t = i / 100 * Math.PI * 2;
      const x = radius * Math.cos(t), z = radius * Math.sin(t);
      points.push(projection([x * Math.cos(tilt) - offset * Math.sin(tilt), x * Math.sin(tilt) + offset * Math.cos(tilt), z]));
    }
    path(points, false); ctx.strokeStyle = rgba(color, 0.25); ctx.lineWidth = 0.85; ctx.stroke();
    ctx.setLineDash([3, 9]); path(points, false); ctx.strokeStyle=rgba(color,0.65); ctx.stroke(); ctx.setLineDash([]);
  }
  function draw() {
    if (!width || !height) return;
    ctx.clearRect(0,0,width,height);
    const active = layerNames[activeLayer];
    const size = Math.min(width / 510, height / 330);
    const glow = ctx.createRadialGradient(width/2,height/2,5,width/2,height/2,Math.min(width,height)*0.47);
    glow.addColorStop(0,rgba(active.color,0.16)); glow.addColorStop(0.55,rgba(active.color,0.03)); glow.addColorStop(1,rgba(active.color,0));
    ctx.fillStyle=glow;ctx.fillRect(0,0,width,height);
    drawOrbit(157,0.12,"#99a7d9",0);
    drawOrbit(146,0.91,active.color,0);
    drawOrbit(137,-0.8,"#82e5c8",0);
    // Perspective floor grid for spatial depth.
    ctx.strokeStyle="rgba(147,166,218,0.13)";ctx.lineWidth=0.65;
    for(let i=-140;i<=140;i+=28){
      path([projection([i,105,-145]),projection([i,105,145])],false);ctx.stroke();
      path([projection([-145,105,i]),projection([145,105,i])],false);ctx.stroke();
    }
    // Draw central rod and glass plates, sorted by camera depth.
    path([projection([0,-90,0]),projection([0,95,0])],false);
    ctx.strokeStyle=rgba(active.color,0.55);ctx.lineWidth=1.8;ctx.stroke();
    const faces=[];
    const faceIndices=[[0,1,2,3],[4,7,6,5],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]];
    for (const layer of layers) {
      const selected=layer.id===activeLayer;
      const vertices=boxVertices(layer.y, selected?66:59, selected?9:6);
      faceIndices.forEach((indices,face) => {
        const points=indices.map(index=>vertices[index]);
        faces.push({points,depth:points.reduce((sum,p)=>sum+p.z,0)/4,color:layer.color,selected,face});
      });
    }
    faces.sort((a,b)=>b.depth-a.depth);
    for(const face of faces){
      path(face.points,true);
      const mainAlpha=face.selected?0.29:0.12;
      ctx.fillStyle=rgba(face.color,mainAlpha+(face.face===0?0.1:0));ctx.fill();
      ctx.strokeStyle=rgba(face.color,face.selected?0.95:0.53);ctx.lineWidth=face.selected?1.3:0.8;ctx.stroke();
    }
    // Small etched patterns on the upper plate make the layer look like a circuit.
    const top=layers[0].y-11;
    for(let i=-45;i<=45;i+=30){
      for(let j=-45;j<=45;j+=30){
        const p=projection([i,top,j]);
        ctx.fillStyle=rgba("#e4d9ff",0.7);ctx.beginPath();ctx.arc(p.x,p.y,1.35*Math.max(.65,size),0,Math.PI*2);ctx.fill();
      }
    }
    // Node lines and labels rotate in 3D around the selected layer.
    const selectedY=layers.find(layer=>layer.id===activeLayer).y;
    const core=projection([0,selectedY,0]);
    const nodes=active.labels.map((text,i)=>{
      const t=i*Math.PI*2/3+.68;
      return {text, p:projection([151*Math.cos(t), -32+35*Math.sin(t*1.4),151*Math.sin(t)])};
    }).sort((a,b)=>b.p.z-a.p.z);
    const rectangles=[];
    for(const node of nodes){
      const p=node.p;ctx.setLineDash([3,5]);path([core,p],false);ctx.strokeStyle=rgba(active.color,.42);ctx.lineWidth=.8;ctx.stroke();ctx.setLineDash([]);
      ctx.shadowBlur=13;ctx.shadowColor=active.color;ctx.fillStyle=active.color;ctx.beginPath();ctx.arc(p.x,p.y,3.1,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
      if (width<280) continue;
      ctx.font="600 11px system-ui, sans-serif";
      const w=ctx.measureText(node.text).width+18,h=22;
      let x=p.x>=width/2?p.x+8:p.x-w-8;
      let y=p.y-h/2;
      x=Math.max(5,Math.min(width-w-5,x));y=Math.max(25,Math.min(height-h-30,y));
      if(rectangles.some(r=>x<r.x+r.w+4&&x+w+4>r.x&&y<r.y+r.h+4&&y+h+4>r.y)) y+=28;
      y=Math.min(height-h-9,y);
      rectangles.push({x,y,w,h});
      roundedRect(x,y,w,h,6);ctx.fillStyle="rgba(11,14,25,.94)";ctx.fill();ctx.strokeStyle=rgba(active.color,.55);ctx.stroke();
      ctx.fillStyle="#f0edf9";ctx.textAlign="left";ctx.textBaseline="middle";ctx.fillText(node.text,x+9,y+h/2);
    }
  }
  function resize() {
    const rect=wrap.getBoundingClientRect();
    width=rect.width;height=rect.height;
    const dpr=Math.min(window.devicePixelRatio||1,2);
    canvas.width=Math.max(1,Math.round(width*dpr));canvas.height=Math.max(1,Math.round(height*dpr));
    ctx.setTransform(dpr,0,0,dpr,0,0);draw();
  }
  function tick(time) {
    animationFrame=0;
    const delta=previousTime?Math.min((time-previousTime)/1000,.05):0;
    previousTime=time;
    if(!paused) phase+=delta*.32;
    hoverX+=(pointerX-hoverX)*.09;hoverY+=(pointerY-hoverY)*.09;draw();
    if(visible&&!paused&&!document.hidden) animationFrame=requestAnimationFrame(tick);
  }
  function schedule() {
    if(!animationFrame&&visible&&!paused&&!document.hidden){previousTime=0;animationFrame=requestAnimationFrame(tick);}
  }
  function syncMotion() {
    motion.setAttribute("aria-pressed",String(paused));
    motion.setAttribute("aria-label",paused?"Play 3D rotation":"Pause 3D rotation");
    motionIcon.textContent=paused?"▶":"Ⅱ";
    if(paused&&animationFrame){cancelAnimationFrame(animationFrame);animationFrame=0;}
    if(!paused)schedule();else draw();
  }
  motion.addEventListener("click",()=>{paused=!paused;syncMotion();});
  if(typeof reduceMotion.addEventListener==="function") reduceMotion.addEventListener("change",event=>{paused=event.matches;syncMotion();});
  canvas.addEventListener("pointermove",event=>{
    if(reduceMotion.matches || event.pointerType==="touch")return;
    const rect=canvas.getBoundingClientRect();
    pointerX=(event.clientX-rect.left)/rect.width-.5; pointerY=(event.clientY-rect.top)/rect.height-.5;
    if(paused){hoverX=pointerX;hoverY=pointerY;draw();}
  });
  canvas.addEventListener("pointerleave",()=>{pointerX=0;pointerY=0;if(paused){hoverX=0;hoverY=0;draw();}});
  if("ResizeObserver" in window)new ResizeObserver(resize).observe(wrap);
  else window.addEventListener("resize",resize);
  if("IntersectionObserver" in window)new IntersectionObserver(entries=>{
    visible=entries[0].isIntersecting;
    if(!visible&&animationFrame){cancelAnimationFrame(animationFrame);animationFrame=0;}else schedule();
  }).observe(wrap);
  document.addEventListener("visibilitychange",()=>{if(document.hidden&&animationFrame){cancelAnimationFrame(animationFrame);animationFrame=0;}else schedule();});
  resize();syncMotion();
})();