/* =========================================================
   VRAI OU IA — Mirokaï Experience
   Single-file interactive game (Three.js hero + game logic)
========================================================= */

/* ---------- DATA ---------- */
function commonsUrl(filename, width){
  return 'https://commons.wikimedia.org/wiki/Special:FilePath/' + encodeURIComponent(filename) + '?width=' + (width||1100);
}
function picsum(id){ return 'https://picsum.photos/id/'+id+'/1000/1250'; }
function commonsVideoUrl(filename){
  return 'https://commons.wikimedia.org/wiki/Special:FilePath/' + encodeURIComponent(filename);
}

const FALLBACK_IMG = 'data:image/svg+xml;utf8,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000"><rect width="100%" height="100%" fill="#131a3a"/><text x="50%" y="50%" fill="#9aa4dc" font-family="sans-serif" font-size="28" text-anchor="middle">Image indisponible</text></svg>'
);

const MISSIONS = [
  { id:'visages', name:'Visages',        icon:'🧑', desc:"Ces portraits sont-ils de vraies photos, ou des visages qui n'ont jamais existé ?" },
  { id:'nature',  name:'Nature & Lieux',  icon:'🏞️', desc:"Paysages, animaux, villes... vrai décor ou monde inventé ?" },
  { id:'espace',  name:'Espace & Créations', icon:'🚀', desc:"Le cosmos et l'art, vus par un télescope... ou par une IA." },
  { id:'videos',  name:'Vidéos qui bougent', icon:'🎬', desc:"Ça bouge, ça respire, ça a l'air vrai... mais l'est-ce vraiment ?" },
];

const ITEMS = [
  // --- Visages ---
  { mission:'visages', real:true,  url:'https://randomuser.me/api/portraits/women/68.jpg', credit:'Photo réelle — portrait d’archive (Randomuser.me)' },
  { mission:'visages', real:true,  url:'https://randomuser.me/api/portraits/men/32.jpg',   credit:'Photo réelle — portrait d’archive (Randomuser.me)' },
  { mission:'visages', real:true,  url:'https://randomuser.me/api/portraits/women/12.jpg', credit:'Photo réelle — portrait d’archive (Randomuser.me)' },
  { mission:'visages', real:false, url:commonsUrl('This Person Does Not Exist example.jpg'), credit:'Visage généré par IA (StyleGAN) — Wikimedia Commons' },
  { mission:'visages', real:false, url:commonsUrl("This person doesn't exist Imagined by a GAN (generative adversarial network) StyleGAN2 (Dec 2019).jpg"), credit:'Visage généré par IA (StyleGAN2) — Wikimedia Commons' },
  { mission:'visages', real:false, url:commonsUrl('Timeline-of-AI-generated-faces.png'), credit:'Visages générés par IA, 2014-2023 — Wikimedia Commons' },
  // --- Nature & lieux ---
  { mission:'nature', real:true,  url:picsum(1015), credit:'Photographie réelle — Lorem Picsum' },
  { mission:'nature', real:true,  url:picsum(1025), credit:'Photographie réelle — Lorem Picsum' },
  { mission:'nature', real:true,  url:picsum(1080), credit:'Photographie réelle — Lorem Picsum' },
  { mission:'nature', real:false, url:commonsUrl('Abandoned windmill field.png'), credit:'Image générée par IA (Midjourney) — Wikimedia Commons' },
  { mission:'nature', real:false, url:commonsUrl("'Night 898' fantasy past city by Midjourney.jpg"), credit:'Image générée par IA (Midjourney) — Wikimedia Commons' },
  { mission:'nature', real:false, url:commonsUrl('AI generated Art with Midjourney.png'), credit:'Image générée par IA (Midjourney) — Wikimedia Commons' },
  // --- Espace & créations ---
  { mission:'espace', real:true,  url:commonsUrl('Pillars of Creation (NIRCam Image).jpg'), credit:'Photo réelle — télescope spatial James Webb (NASA/ESA/CSA)' },
  { mission:'espace', real:true,  url:picsum(1043), credit:'Photographie réelle — Lorem Picsum' },
  { mission:'espace', real:true,  url:picsum(1069), credit:'Photographie réelle — Lorem Picsum' },
  { mission:'espace', real:false, url:commonsUrl('Space opera 1 – Midjourney – Jason M. Allen – Colorado State Fair Fine Arts Competition entrant.jpg'), credit:'Image générée par IA (Midjourney) — Wikimedia Commons' },
  { mission:'espace', real:false, url:commonsUrl('A mechanical dove 8274822e-52fe-40fa-ac4d-f3cde5a332ae.png'), credit:'Image générée par IA (Midjourney) — Wikimedia Commons' },
  { mission:'espace', real:false, url:commonsUrl('Midjourney artificial intelligence art.png'), credit:'Image générée par IA (Midjourney) — Wikimedia Commons' },
  // --- Vidéos ---
  { mission:'videos', type:'video', real:true,  url:commonsVideoUrl('Common Darter Dragonfly (Sympetrum striolatum).webm'), credit:'Vidéo réelle — libellule filmée en macro (Wikimedia Commons)' },
  { mission:'videos', type:'video', real:true,  url:commonsVideoUrl('Affectionate lions.webm'), credit:'Vidéo réelle — lions filmés en réserve (Wikimedia Commons, CC BY)' },
  { mission:'videos', type:'video', real:false, url:commonsVideoUrl('Wooly Mammoth by OpenAI Sora.webm'), credit:'Vidéo générée par IA (OpenAI Sora) — Wikimedia Commons' },
  { mission:'videos', type:'video', real:false, url:commonsVideoUrl('OpenAI Sora in Action- Gold Rush.webm'), credit:'Vidéo générée par IA (OpenAI Sora) — Wikimedia Commons' },
];

const TIPS = [
  "Regarde les mains et les doigts : les IA ont souvent du mal à en dessiner le bon nombre.",
  "Observe les oreilles, les lunettes ou les bijoux : sur un visage généré, ils sont parfois asymétriques.",
  "Zoome (mentalement !) sur l'arrière-plan : chez une IA, il est parfois flou, répétitif ou illogique.",
  "Les dents et les yeux sont difficiles à générer parfaitement : cherche des reflets étranges.",
  "Un texte écrit dans une image (panneau, étiquette) est presque toujours déformé par une IA.",
  "Une lumière qui semble venir de partout à la fois, ou des ombres qui ne correspondent pas, c'est un indice.",
  "Les IA adorent les images trop parfaites, presque trop lisses : la vraie vie a de petits défauts.",
  "Un bon réflexe : demande-toi toujours d'où vient une image et qui l'a publiée.",
  "Une texture de peau trop uniforme, sans le moindre grain, peut trahir une image générée.",
  "Les motifs répétés (tissus, briques, feuillages) sont souvent ratés par les IA.",
];
function randomTip(){ return TIPS[Math.floor(Math.random()*TIPS.length)]; }

const MASCOT_LINES = {
  correct:["Bien vu !","Ton œil est aiguisé !","Exact, bravo !","Tu progresses !"],
  wrong:["Pas facile, hein ?","On la retient pour la prochaine !","Regarde bien l'astuce !","Même les experts se trompent parfois."],
  timeout:["Trop lent, petit robot !","On garde le rythme la prochaine fois !"],
};
function shuffle(arr){ const a=arr.slice(); for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]];} return a; }

/* ---------- STATE ---------- */
const state = {
  username: '',
  order: [], // mission ids in order
  missionIdx: 0,
  roundsByMission: {}, // shuffled items per mission
  roundIdx: 0,
  score: 0,
  streak: 0,
  missionResults: {}, // id -> correct count
  timer: null,
  timerStart: 0,
  answered: false,
};

function initState(){
  state.order = MISSIONS.map(m=>m.id);
  state.missionIdx = 0;
  state.roundsByMission = {};
  MISSIONS.forEach(m=>{
    state.roundsByMission[m.id] = shuffle(ITEMS.filter(i=>i.mission===m.id));
  });
  state.roundIdx = 0;
  state.score = 0;
  state.streak = 0;
  state.missionResults = {};
}
initState();

/* ---------- SCREEN NAV ---------- */
function showScreen(id){
  document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));
  const el = document.getElementById(id);
  el.classList.add('active');
  el.classList.remove('fade-in'); void el.offsetWidth; el.classList.add('fade-in');
  window.scrollTo({top:0,behavior:'smooth'});
}

function showMascot(text){
  const b = document.getElementById('mascot-bubble');
  document.getElementById('mascot-text').textContent = text;
  b.classList.add('show');
  clearTimeout(showMascot._t);
  showMascot._t = setTimeout(()=>b.classList.remove('show'), 2600);
}

/* ---------- MISSIONS SCREEN ---------- */
function renderMissions(){
  const grid = document.getElementById('mission-grid');
  grid.innerHTML = '';
  MISSIONS.forEach((m,idx)=>{
    const done = state.missionResults[m.id] !== undefined;
    const locked = idx > 0 && state.missionResults[MISSIONS[idx-1].id] === undefined && !done;
    const card = document.createElement('div');
    card.className = 'mission-card' + (locked?' locked':'') + (done?' done':'');
    card.innerHTML = `
      <span class="m-icon">${m.icon}</span>
      <h3>${m.name}</h3>
      <p>${m.desc}</p>
      <div class="m-meta">
        <span>4 images</span>
        <span class="m-go">${done ? ('✓ '+state.missionResults[m.id]+'/4') : (locked ? 'Verrouillée' : 'Commencer →')}</span>
      </div>`;
    if(!locked){
      card.addEventListener('click', ()=> startMission(idx));
    }
    grid.appendChild(card);
  });
}

/* ---------- GAME ---------- */
function startMission(idx){
  state.missionIdx = idx;
  state.roundIdx = 0;
  showScreen('screen-game');
  renderRound();
}

function currentMission(){ return MISSIONS[state.missionIdx]; }
function currentItem(){ return state.roundsByMission[currentMission().id][state.roundIdx]; }

function renderHud(){
  document.getElementById('hud-mission-name').textContent = currentMission().name;
  document.getElementById('hud-score').textContent = state.score;
  document.getElementById('hud-streak').textContent = state.streak;
  const dots = document.getElementById('progress-dots');
  dots.innerHTML = '';
  const total = state.roundsByMission[currentMission().id].length;
  for(let i=0;i<total;i++){
    const d = document.createElement('span');
    d.className = 'pdot' + (i<state.roundIdx?' done':'') + (i===state.roundIdx?' now':'');
    dots.appendChild(d);
  }
}

function renderRound(){
  state.answered = false;
  renderHud();
  const item = currentItem();
  const frame = document.getElementById('scanner-frame');
  frame.classList.remove('scanning','correct','incorrect');

  const mediaWrap = document.getElementById('round-media');
  mediaWrap.innerHTML = '';
  const tag = document.getElementById('media-type-tag');
  if(item.type === 'video'){
    tag.textContent = '🎬 Vidéo';
    const vid = document.createElement('video');
    vid.src = item.url;
    vid.autoplay = true; vid.loop = true; vid.muted = true; vid.playsInline = true;
    vid.preload = 'metadata';
    vid.onerror = ()=>{ mediaWrap.innerHTML=''; const img=document.createElement('img'); img.src=FALLBACK_IMG; mediaWrap.appendChild(img); };
    mediaWrap.appendChild(vid);
  } else {
    tag.textContent = '📷 Photo';
    const img = document.createElement('img');
    img.alt = 'Image à analyser';
    img.src = item.url;
    img.onerror = ()=>{ img.onerror=null; img.src = FALLBACK_IMG; };
    mediaWrap.appendChild(img);
  }

  const badge = document.getElementById('verdict-badge');
  badge.classList.remove('show','is-real','is-ai');
  badge.textContent = '';

  document.getElementById('reveal-panel').classList.remove('show');
  document.querySelectorAll('.choice-btn').forEach(b=>{
    b.disabled = false;
    b.classList.remove('picked');
  });

  startTimer();
}

function startTimer(){
  clearTimeout(state.timer);
  const bar = document.getElementById('timer-bar');
  bar.style.transition = 'none';
  bar.style.width = '100%';
  void bar.offsetWidth;
  bar.style.transition = 'width 10s linear';
  bar.style.width = '0%';
  state.timer = setTimeout(()=>{
    if(!state.answered) handleAnswer(null, true);
  }, 10000);
}
function stopTimer(){
  clearTimeout(state.timer);
  const bar = document.getElementById('timer-bar');
  const cs = getComputedStyle(bar).width;
  bar.style.transition = 'none';
  bar.style.width = cs;
}

document.querySelectorAll('.choice-btn').forEach(btn=>{
  btn.addEventListener('click', ()=>{
    if(state.answered) return;
    handleAnswer(btn.dataset.choice, false);
    btn.classList.add('picked');
  });
});

function handleAnswer(choice, timedOut){
  if(state.answered) return;
  state.answered = true;
  stopTimer();
  document.querySelectorAll('.choice-btn').forEach(b=> b.disabled = true);

  const item = currentItem();
  const truthIsReal = item.real;
  const guessedReal = choice === 'real';
  const correct = !timedOut && (guessedReal === truthIsReal);

  const frame = document.getElementById('scanner-frame');
  frame.classList.add('scanning');

  setTimeout(()=>{
    frame.classList.remove('scanning');
    frame.classList.add(correct ? 'correct' : 'incorrect');

    const badge = document.getElementById('verdict-badge');
    badge.classList.add('show', truthIsReal ? 'is-real' : 'is-ai');
    badge.textContent = truthIsReal ? '✅  RÉELLE' : '🤖 GÉNÉRÉE PAR IA';

    const resultEl = document.getElementById('reveal-result');
    const missionKey = currentMission().id;
    state.missionResults[missionKey] = state.missionResults[missionKey] || 0;

    if(timedOut){
      resultEl.textContent = '⏱️ Temps écoulé';
      resultEl.className = 'reveal-result ko';
      state.streak = 0;
      showMascot(MASCOT_LINES.timeout[Math.floor(Math.random()*MASCOT_LINES.timeout.length)]);
    } else if(correct){
      const bonus = 10 * state.streak;
      state.score += 100 + bonus;
      state.streak += 1;
      state.missionResults[missionKey] += 1;
      resultEl.textContent = state.streak >= 3 ? `🎯 Bien vu ! Série de ${state.streak} !` : '🎯 Bonne réponse !';
      resultEl.className = 'reveal-result ok';
      showMascot(MASCOT_LINES.correct[Math.floor(Math.random()*MASCOT_LINES.correct.length)]);
      if(state.streak>0 && state.streak % 3 === 0) burstConfetti();
    } else {
      state.streak = 0;
      resultEl.textContent = '❌ Raté, ce n’était pas ça.';
      resultEl.className = 'reveal-result ko';
      showMascot(MASCOT_LINES.wrong[Math.floor(Math.random()*MASCOT_LINES.wrong.length)]);
    }

    document.getElementById('reveal-credit').textContent = item.credit;
    document.getElementById('reveal-tip').textContent = '💡 ' + randomTip();
    document.getElementById('reveal-panel').classList.add('show');
    renderHud();
  }, 950);
}

document.getElementById('btn-next').addEventListener('click', ()=>{
  const total = state.roundsByMission[currentMission().id].length;
  if(state.roundIdx < total - 1){
    state.roundIdx += 1;
    renderRound();
  } else {
    endMission();
  }
});

function endMission(){
  const mKey = currentMission().id;
  const total = state.roundsByMission[mKey].length;
  const correct = state.missionResults[mKey] || 0;
  document.getElementById('mend-score').textContent = correct;
  document.querySelector('#screen-mission-end .result-score').innerHTML = '<span id="mend-score">'+correct+'</span>/'+total;
  const ratio = correct/total;
  const stars = ratio===1 ? '★★★' : ratio>=0.66 ? '★★☆' : ratio>0 ? '★☆☆' : '☆☆☆';
  document.getElementById('mend-stars').textContent = stars;
  document.getElementById('mend-title').textContent =
    ratio===1 ? 'Mission parfaite !' : ratio>=0.5 ? 'Mission réussie' : 'Mission terminée';

  const tipsWrap = document.getElementById('mend-tips');
  tipsWrap.innerHTML = '';
  shuffle(TIPS).slice(0,2).forEach(t=>{
    const d = document.createElement('div'); d.textContent = '💡 '+t; tipsWrap.appendChild(d);
  });

  const isLast = state.missionIdx === MISSIONS.length - 1;
  const btn = document.getElementById('btn-next-mission');
  btn.textContent = isLast ? 'Voir mes résultats' : 'Mission suivante';
  showScreen('screen-mission-end');
}

document.getElementById('btn-next-mission').addEventListener('click', ()=>{
  const isLast = state.missionIdx === MISSIONS.length - 1;
  if(isLast){
    endGame();
  } else {
    state.missionIdx += 1;
    state.roundIdx = 0;
    showScreen('screen-game');
    renderRound();
  }
});

function endGame(){
  const totalQuestions = MISSIONS.reduce((sum,m)=> sum + state.roundsByMission[m.id].length, 0);
  const totalCorrect = Object.values(state.missionResults).reduce((a,b)=>a+b,0);
  const ratio = totalCorrect/totalQuestions;

  document.getElementById('final-eyebrow').textContent = 'Bilan de ' + state.username;
  document.getElementById('final-score').textContent = totalCorrect;
  document.querySelector('#screen-final .result-score').innerHTML = '<span id="final-score">'+totalCorrect+'</span>/'+totalQuestions;

  let badge = 'Apprenti Détective';
  if(ratio >= 0.9) badge = 'Détective IA Expert';
  else if(ratio >= 0.65) badge = 'Détective IA Confirmé';
  else if(ratio >= 0.4) badge = 'Détective IA en Formation';
  document.getElementById('final-badge').textContent = badge;
  document.getElementById('final-label').textContent = 'bonnes réponses sur ' + totalQuestions + ' — score total : ' + state.score + ' pts';

  const barsWrap = document.getElementById('final-bars');
  barsWrap.innerHTML = '';
  MISSIONS.forEach(m=>{
    const t = state.roundsByMission[m.id].length;
    const c = state.missionResults[m.id] || 0;
    const pct = t ? Math.round((c/t)*100) : 0;
    const row = document.createElement('div');
    row.className = 'result-bar-row';
    row.innerHTML = `
      <div class="result-bar-label"><span>${m.icon} ${m.name}</span><span>${c}/${t}</span></div>
      <div class="result-bar-track"><div class="result-bar-fill" style="width:${pct}%"></div></div>`;
    barsWrap.appendChild(row);
  });

  const tipsWrap = document.getElementById('final-tips');
  tipsWrap.innerHTML = '';
  shuffle(TIPS).slice(0,3).forEach(t=>{
    const d = document.createElement('div'); d.textContent = '💡 '+t; tipsWrap.appendChild(d);
  });
  showScreen('screen-final');
  burstConfetti(28);
}

document.getElementById('btn-replay').addEventListener('click', ()=>{
  initState();
  showScreen('screen-hero');
});
document.getElementById('btn-missions-again').addEventListener('click', ()=>{
  renderMissions();
  showScreen('screen-missions');
});
document.getElementById('btn-start').addEventListener('click', ()=>{
  const input = document.getElementById('input-username');
  input.value = state.username || '';
  showScreen('screen-name');
  setTimeout(()=>input.focus(), 300);
});

function confirmName(){
  const input = document.getElementById('input-username');
  const val = input.value.trim();
  state.username = val || 'Détective';
  document.getElementById('missions-greeting').textContent = 'Choisis ta mission, ' + state.username + ' !';
  renderMissions();
  showScreen('screen-missions');
}
document.getElementById('btn-confirm-name').addEventListener('click', confirmName);
document.getElementById('input-username').addEventListener('keydown', (e)=>{
  if(e.key === 'Enter') confirmName();
});

/* ---------- FLYING SPACESHIPS ---------- */
const SHIP_EMOJIS = ['🚀','🛸','🛰️'];
function spawnSpaceship(){
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduceMotion) return;
  const s = document.createElement('div');
  s.className = 'spaceship';
  s.textContent = SHIP_EMOJIS[Math.floor(Math.random()*SHIP_EMOJIS.length)];
  const top = 6 + Math.random()*70;
  const duration = 9 + Math.random()*8;
  s.style.top = top + 'vh';
  s.style.animation = `flyAcross ${duration}s linear forwards`;
  document.body.appendChild(s);
  setTimeout(()=> s.remove(), duration*1000 + 200);
}
setTimeout(spawnSpaceship, 1800);
setInterval(()=> spawnSpaceship(), 11000 + Math.random()*6000);

/* ---------- BUDDY EASTER EGGS ---------- */
const FUN_FACTS = [
  "Le mot « robot » vient du tchèque « robota », qui veut dire travail forcé !",
  "La première IA capable de battre un champion d'échecs s'appelait Deep Blue, en 1997.",
  "Une IA n'a pas d'yeux : elle « regarde » une image sous forme de chiffres.",
  "Le mot « intelligence artificielle » a été inventé en 1956, bien avant les ordinateurs modernes !",
  "Certaines IA génèrent une image en quelques secondes, alors qu'un peintre met des heures.",
];
['buddy-astro','buddy-sat'].forEach(id=>{
  const el = document.getElementById(id);
  if(el) el.addEventListener('click', ()=>{
    showMascot('🛸 Le savais-tu ? ' + FUN_FACTS[Math.floor(Math.random()*FUN_FACTS.length)]);
  });
});

/* ---------- CONFETTI ---------- */
function burstConfetti(n){
  n = n || 16;
  const colors = ['#43E8CB','#FF5C89','#FFC94D','#F4F2FF'];
  for(let i=0;i<n;i++){
    const p = document.createElement('div');
    p.className = 'confetti-piece';
    p.style.left = Math.random()*100+'vw';
    p.style.background = colors[Math.floor(Math.random()*colors.length)];
    p.style.animationDelay = (Math.random()*0.3)+'s';
    p.style.animationDuration = (1+Math.random()*0.8)+'s';
    document.body.appendChild(p);
    setTimeout(()=>p.remove(), 2200);
  }
}

/* =========================================================
   THREE.JS HERO — floating scanner orb + starfield
========================================================= */
(function initHero3D(){
  const mount = document.getElementById('hero-3d');
  if(!mount || !window.THREE) return;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let w = mount.clientWidth, h = mount.clientHeight;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, w/h, 0.1, 100);
  camera.position.set(0, 0, 7);

  const renderer = new THREE.WebGLRenderer({ antialias:true, alpha:true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(w, h);
  mount.appendChild(renderer.domElement);

  // lights
  scene.add(new THREE.AmbientLight(0x8892d4, 0.6));
  const key = new THREE.PointLight(0x43e8cb, 3.2, 30);
  key.position.set(4, 3, 5);
  scene.add(key);
  const rim = new THREE.PointLight(0xff5c89, 2.4, 30);
  rim.position.set(-5, -2, -3);
  scene.add(rim);

  // core orb
  const core = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.35, 4),
    new THREE.MeshStandardMaterial({
      color: 0x141a3d, emissive: 0x43e8cb, emissiveIntensity: 0.22,
      metalness: 0.75, roughness: 0.25,
    })
  );
  scene.add(core);

  // inner glow sphere
  const glow = new THREE.Mesh(
    new THREE.SphereGeometry(0.9, 32, 32),
    new THREE.MeshBasicMaterial({ color:0x43e8cb, transparent:true, opacity:0.35 })
  );
  scene.add(glow);

  // scanner rings
  const ringGeo = new THREE.TorusGeometry(2.05, 0.012, 8, 120);
  const ring1 = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color:0x43e8cb, transparent:true, opacity:0.55 }));
  ring1.rotation.x = Math.PI/2.4;
  scene.add(ring1);
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.008, 8, 120), new THREE.MeshBasicMaterial({ color:0xff5c89, transparent:true, opacity:0.4 }));
  ring2.rotation.x = Math.PI/1.7;
  ring2.rotation.y = 0.4;
  scene.add(ring2);

  // particles
  const starCount = 260;
  const starGeo = new THREE.BufferGeometry();
  const positions = new Float32Array(starCount*3);
  for(let i=0;i<starCount;i++){
    positions[i*3]   = (Math.random()-0.5)*14;
    positions[i*3+1] = (Math.random()-0.5)*10;
    positions[i*3+2] = (Math.random()-0.5)*8 - 2;
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(positions,3));
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color:0xf4f2ff, size:0.02, transparent:true, opacity:0.6 }));
  scene.add(stars);

  let mouseX = 0, mouseY = 0;
  window.addEventListener('pointermove', (e)=>{
    mouseX = (e.clientX / window.innerWidth - 0.5);
    mouseY = (e.clientY / window.innerHeight - 0.5);
  });

  function onResize(){
    w = mount.clientWidth; h = mount.clientHeight;
    if(w===0||h===0) return;
    camera.aspect = w/h; camera.updateProjectionMatrix();
    renderer.setSize(w,h);
  }
  window.addEventListener('resize', onResize);

  let t = 0;
  function animate(){
    requestAnimationFrame(animate);
    if(reduceMotion){ renderer.render(scene, camera); return; }
    t += 0.008;
    core.rotation.y += 0.0028;
    core.rotation.x = Math.sin(t*0.4)*0.15;
    glow.scale.setScalar(1 + Math.sin(t*1.6)*0.05);
    ring1.rotation.z += 0.0016;
    ring2.rotation.z -= 0.0012;
    stars.rotation.y += 0.0003;
    const targetY = t*0.15 + mouseX*0.4;
    camera.position.x += (mouseX*1.2 - camera.position.x)*0.02;
    camera.position.y += (-mouseY*0.8 - camera.position.y)*0.02;
    camera.lookAt(0,0,0);
    const bob = Math.sin(t*0.9)*0.12;
    core.position.y = bob; glow.position.y = bob; ring1.position.y = bob; ring2.position.y = bob;
    renderer.render(scene, camera);
  }
  animate();
})();

/* ---------- ambient 2D starfield background (behind everything) ---------- */
(function initBgCanvas(){
  const canvas = document.getElementById('bg-canvas');
  const ctx = canvas.getContext('2d');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W,H,stars=[];
  function resize(){
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
    const count = Math.min(140, Math.floor((W*H)/9000));
    stars = Array.from({length:count}, ()=>({
      x:Math.random()*W, y:Math.random()*H, r:Math.random()*1.3+0.2,
      s:Math.random()*0.4+0.05, o:Math.random()*0.6+0.2
    }));
  }
  resize();
  window.addEventListener('resize', resize);
  function draw(){
    ctx.clearRect(0,0,W,H);
    ctx.fillStyle = '#080B1F';
    ctx.fillRect(0,0,W,H);
    stars.forEach(s=>{
      ctx.beginPath();
      ctx.arc(s.x,s.y,s.r,0,Math.PI*2);
      ctx.fillStyle = 'rgba(244,242,255,'+s.o+')';
      ctx.fill();
      if(!reduceMotion){ s.y += s.s; if(s.y>H) s.y=0; }
    });
    requestAnimationFrame(draw);
  }
  draw();
})();
