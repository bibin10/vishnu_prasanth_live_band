// Main Client Script for Vishnu PRASHANTH Live Band

let currentTracks = [];
let currentTrackIndex = 0;
let isPlaying = false;

const audioElement = document.getElementById('audioElement');
const playIcon = document.getElementById('playIcon');
const playerPlayBtn = document.getElementById('playerPlayBtn');
const playerPrevBtn = document.getElementById('playerPrevBtn');
const playerNextBtn = document.getElementById('playerNextBtn');
const playerCover = document.getElementById('playerCover');
const playerTitle = document.getElementById('playerTitle');
const playerCategory = document.getElementById('playerCategory');
const currentTimeEl = document.getElementById('currentTime');
const durationTimeEl = document.getElementById('durationTime');
const progressBar = document.getElementById('progressBar');
const progressContainer = document.getElementById('progressContainer');

let currentYtVideos = [];

let isRestoringScroll = true;

document.addEventListener('DOMContentLoaded', async () => {
  try { initMobileMenu(); } catch (e) { console.error(e); }
  try { initScrollToTop(); } catch (e) { console.error(e); }
  try { initSectionTileAnimations(); } catch (e) { console.error(e); }
  try { initHero3DAngledStream(); } catch (e) { console.error(e); }
  try { initHeroMusicStrings(); } catch (e) { console.error(e); }

  const savedScrollY = !window.location.hash ? sessionStorage.getItem('vp_scrollY') : null;
  const pageLoadedPromise = document.readyState === 'complete'
    ? Promise.resolve()
    : new Promise(resolve => window.addEventListener('load', resolve, { once: true }));

  await Promise.allSettled([
    pageLoadedPromise,
    loadTracks().catch(e => console.error(e)),
    loadEvents().catch(e => console.error(e)),
    loadReviews().catch(e => console.error(e)),
    loadDynamicYoutube().catch(e => console.error(e)),
    loadDynamicReels().catch(e => console.error(e)),
    loadBandMembers().catch(e => console.error(e)),
    loadPackages().catch(e => console.error(e))
  ]);

  document.documentElement.style.visibility = '';
  if (savedScrollY !== null) {
    const targetY = parseInt(savedScrollY, 10);
    if (!isNaN(targetY) && targetY > 0) {
      document.documentElement.style.scrollBehavior = 'auto';
      window.scrollTo(0, targetY);
      requestAnimationFrame(() => {
        window.scrollTo(0, targetY);
        document.documentElement.style.scrollBehavior = '';
      });
    }
  }
  setTimeout(() => { isRestoringScroll = false; }, 100);

  try { initBookingForm(); } catch (e) { console.error(e); }
  try { initAudioControls(); } catch (e) { console.error(e); }
});

window.addEventListener('scroll', () => {
  if (!isRestoringScroll) {
    sessionStorage.setItem('vp_scrollY', String(window.scrollY));
  }
}, { passive: true });

window.addEventListener('beforeunload', () => {
  if (!isRestoringScroll) {
    sessionStorage.setItem('vp_scrollY', String(window.scrollY));
  }
});

// Scroll to Top feature
function initScrollToTop() {
  const scrollBtn = document.getElementById('scrollToTopBtn');
  if (!scrollBtn) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 400) {
      scrollBtn.classList.remove('opacity-0', 'pointer-events-none', 'translate-y-3');
      scrollBtn.classList.add('opacity-100', 'translate-y-0');
    } else {
      scrollBtn.classList.add('opacity-0', 'pointer-events-none', 'translate-y-3');
      scrollBtn.classList.remove('opacity-100', 'translate-y-0');
    }
  });

  scrollBtn.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });
}

// Mobile menu toggle
function initMobileMenu() {
  const btn = document.getElementById('mobileMenuBtn');
  const menu = document.getElementById('mobileMenu');
  if (btn && menu) {
    btn.addEventListener('click', () => {
      menu.classList.toggle('hidden');
    });

    // Close menu when clicking any link
    menu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => menu.classList.add('hidden'));
    });
  }

  // Smooth scroll for internal #section links without leaving #hash stuck in the URL bar
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        e.preventDefault();
        targetEl.scrollIntoView({ behavior: 'smooth' });
        if (window.location.hash) {
          history.replaceState(null, '', window.location.pathname + window.location.search);
        }
      }
    });
  });
}

// Distinct Per-Section Scroll-Reveal Tile Animations
function initSectionTileAnimations() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });

  const applyToChildren = (container, classFn, stepMs = 80) => {
    if (!container) return;
    Array.from(container.children).forEach((child, idx) => {
      if (child.classList.contains('animate-pulse') || child.dataset.tileAnimated) return;
      child.dataset.tileAnimated = '1';
      child.classList.add('tile-anim-ready', classFn(idx));
      child.style.setProperty('--anim-delay', `${Math.min(idx * stepMs, 560)}ms`);
      observer.observe(child);
    });
  };

  // Static section tiles
  applyToChildren(document.querySelector('#about .grid.grid-cols-1.sm\\:grid-cols-2'), (i) => (i % 2 === 0 ? 'tile-anim-about-left' : 'tile-anim-about-right'), 90);
  applyToChildren(document.querySelector('#gallery .grid'), () => 'tile-anim-gallery', 65);

  // Dynamic section containers (observed as they populate)
  const dynamicConfigs = [
    { id: 'tracksGrid', cls: () => 'tile-anim-music', step: 85 },
    { id: 'ytPlaylistContainer', cls: () => 'tile-anim-youtube', step: 75 },
    { id: 'reelsDeckContainer', cls: () => 'tile-anim-reel', step: 95 },
    { id: 'bandMembersGrid', cls: () => 'tile-anim-band', step: 90 },
    { id: 'packagesGrid', cls: () => 'tile-anim-package', step: 95 },
    { id: 'eventsContainer', cls: () => 'tile-anim-show', step: 90 },
    { id: 'reviewsContainer', cls: () => 'tile-anim-review', step: 95 }
  ];

  dynamicConfigs.forEach(({ id, cls, step }) => {
    const el = document.getElementById(id);
    if (!el) return;
    applyToChildren(el, cls, step);
    const mo = new MutationObserver(() => applyToChildren(el, cls, step));
    mo.observe(el, { childList: true });
  });
}

// 1. Fetch & Render Tracks
async function loadTracks() {
  const container = document.getElementById('tracksGrid');
  try {
    const res = await fetch('/api/tracks');
    const data = await res.json();
    if (data.success && data.tracks.length > 0) {
      currentTracks = data.tracks;
      renderTracks(data.tracks);
      // Preload first track metadata
      loadTrackIndex(0, false);
    } else {
      container.innerHTML = `<div class="col-span-2 text-center text-slate-400 py-8">No tracks uploaded yet.</div>`;
    }
  } catch (err) {
    console.error('Failed to load tracks:', err);
    container.innerHTML = `<div class="col-span-2 text-center text-red-400 py-8">Failed to load audio tracks.</div>`;
  }
}

function renderTracks(tracks) {
  const container = document.getElementById('tracksGrid');
  container.innerHTML = tracks.map((track, idx) => `
    <div class="bg-dark-850 border border-slate-800 hover:border-gold-500/50 rounded-2xl p-5 flex items-center justify-between gap-4 transition group cursor-pointer" onclick="playSelectedTrack(${idx})">
      <div class="flex items-center gap-4 min-w-0">
        <div class="relative w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 border border-slate-700">
          <img src="${track.cover_art}" alt="${track.title}" class="w-full h-full object-cover group-hover:scale-105 transition">
          <div class="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
            <i class="fa-solid fa-play text-white text-base"></i>
          </div>
        </div>
        <div class="min-w-0">
          <span class="text-[11px] font-semibold text-gold-400 uppercase tracking-wider font-cinzel">${track.category}</span>
          <h4 class="text-base font-bold text-white truncate group-hover:text-gold-300 transition font-cinzel">${track.title}</h4>
          <p class="text-xs text-slate-400 truncate mt-0.5 font-cinzel tracking-wider">${track.description || 'Violin recital by Vishnu PRASHANTH'}</p>
        </div>
      </div>
      <div class="flex items-center gap-3">
        <span class="text-xs text-slate-400 font-mono">${track.duration || '3:30'}</span>
        <button class="w-10 h-10 rounded-full bg-slate-800 group-hover:bg-gold-400 text-slate-300 group-hover:text-black flex items-center justify-center transition" title="Play">
          <i class="fa-solid fa-play text-sm"></i>
        </button>
      </div>
    </div>
  `).join('');
}

// Audio Engine Implementation
function loadTrackIndex(index, autoPlay = true) {
  if (!currentTracks[index]) return;
  currentTrackIndex = index;
  const track = currentTracks[index];

  if (playerTitle) playerTitle.textContent = track.title;
  if (playerCategory) playerCategory.textContent = track.category;
  if (playerCover) playerCover.src = track.cover_art;
  if (durationTimeEl) durationTimeEl.textContent = track.duration || '0:00';
  if (audioElement) audioElement.src = track.audio_url;

  if (autoPlay && audioElement) {
    audioElement.play().then(() => {
      isPlaying = true;
      updatePlayPauseButton();
    }).catch(e => console.log('Autoplay prevented:', e));
  }
}

window.playSelectedTrack = function(index) {
  loadTrackIndex(index, true);
};

function initAudioControls() {
  if (playerPlayBtn) playerPlayBtn.addEventListener('click', togglePlay);
  if (playerPrevBtn) playerPrevBtn.addEventListener('click', () => {
    let nextIdx = currentTrackIndex - 1;
    if (nextIdx < 0) nextIdx = currentTracks.length - 1;
    loadTrackIndex(nextIdx, true);
  });
  if (playerNextBtn) playerNextBtn.addEventListener('click', () => {
    let nextIdx = (currentTrackIndex + 1) % currentTracks.length;
    loadTrackIndex(nextIdx, true);
  });

  if (audioElement) {
    audioElement.addEventListener('timeupdate', updateProgress);
    audioElement.addEventListener('ended', () => {
      let nextIdx = (currentTrackIndex + 1) % currentTracks.length;
      loadTrackIndex(nextIdx, true);
    });
  }

  if (progressContainer) progressContainer.addEventListener('click', seekAudio);
}

function togglePlay() {
  if (!audioElement.src) {
    if (currentTracks.length > 0) loadTrackIndex(0, true);
    return;
  }
  if (isPlaying) {
    audioElement.pause();
    isPlaying = false;
  } else {
    audioElement.play();
    isPlaying = true;
  }
  updatePlayPauseButton();
}

function updatePlayPauseButton() {
  if (isPlaying) {
    playIcon.classList.remove('fa-play');
    playIcon.classList.add('fa-pause');
  } else {
    playIcon.classList.remove('fa-pause');
    playIcon.classList.add('fa-play');
  }
}

function updateProgress() {
  const { currentTime, duration } = audioElement;
  if (!duration) return;
  const progressPercent = (currentTime / duration) * 100;
  progressBar.style.width = `${progressPercent}%`;

  const currMinutes = Math.floor(currentTime / 60);
  const currSeconds = Math.floor(currentTime % 60);
  currentTimeEl.textContent = `${currMinutes}:${currSeconds < 10 ? '0' : ''}${currSeconds}`;
}

function seekAudio(e) {
  const width = this.clientWidth;
  const clickX = e.offsetX;
  const duration = audioElement.duration;
  if (duration) {
    audioElement.currentTime = (clickX / width) * duration;
  }
}

// 2. Fetch & Render Upcoming Events
async function loadEvents() {
  const container = document.getElementById('eventsContainer');
  try {
    const res = await fetch('/api/events');
    const data = await res.json();
    if (data.success && data.events.length > 0) {
      container.innerHTML = data.events.map(ev => {
        const dateObj = new Date(ev.event_date);
        const day = dateObj.getDate() || '20';
        const month = dateObj.toLocaleString('default', { month: 'short' }) || 'DEC';

        return `
          <div class="bg-dark-850 border border-slate-800 hover:border-gold-500/40 rounded-2xl p-6 transition flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div class="flex items-center gap-6">
              <!-- Date Box -->
              <div class="w-16 h-16 rounded-xl bg-gradient-to-b from-amber-500 to-amber-700 text-black flex flex-col items-center justify-center font-cinzel font-extrabold flex-shrink-0 shadow-lg shadow-amber-500/20">
                <span class="text-2xl leading-none">${day}</span>
                <span class="text-[10px] tracking-widest font-sans font-bold uppercase">${month}</span>
              </div>
              <div>
                <span class="inline-block text-[11px] font-bold text-gold-400 uppercase tracking-widest mb-1 font-cinzel">${ev.event_type || 'Live Concert'}</span>
                <h3 class="text-lg font-bold text-white hover:text-gold-300 transition font-cinzel">${ev.title}</h3>
                <div class="flex flex-wrap items-center gap-4 text-xs text-slate-400 mt-1 font-cinzel tracking-wider">
                  <span><i class="fa-solid fa-location-dot text-gold-400 mr-1.5"></i> ${ev.venue}, ${ev.city}</span>
                  ${ev.time ? `<span><i class="fa-regular fa-clock text-gold-400 mr-1.5"></i> ${ev.time}</span>` : ''}
                </div>
                ${ev.description ? `<p class="text-xs text-slate-400 mt-2 line-clamp-1 font-cinzel tracking-wider">${ev.description}</p>` : ''}
              </div>
            </div>

            <!-- Booking / Entry Action -->
            <div class="flex items-center gap-3 self-end md:self-center">
              <a href="#booking" class="px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider text-black bg-gradient-to-r from-yellow-400 to-amber-500 hover:brightness-110 transition shadow-lg shadow-amber-500/20">
                Enquire Tickets / Entry
              </a>
            </div>
          </div>
        `;
      }).join('');
    } else {
      container.innerHTML = `<div class="text-center text-slate-400 py-8 bg-dark-850 rounded-2xl">No upcoming public events scheduled right now. Check back soon!</div>`;
    }
  } catch (err) {
    console.error('Failed to load events:', err);
    container.innerHTML = `<div class="text-center text-red-400 py-8">Failed to load events.</div>`;
  }
}

// 3. Fetch & Render Testimonials
async function loadReviews() {
  const container = document.getElementById('reviewsContainer');
  try {
    const res = await fetch('/api/reviews');
    const data = await res.json();
    if (data.success && data.reviews.length > 0) {
      container.innerHTML = data.reviews.map(rev => `
        <div class="bg-dark-850 border border-slate-800 p-6 rounded-2xl flex flex-col justify-between hover:border-slate-700 transition">
          <div>
            <div class="flex items-center gap-1 text-gold-400 text-xs mb-3">
              ${'<i class="fa-solid fa-star"></i>'.repeat(rev.rating || 5)}
            </div>
            <p class="text-xs sm:text-sm text-slate-300 italic leading-relaxed font-cinzel tracking-wide">"${rev.comment}"</p>
          </div>
          <div class="mt-6 pt-4 border-t border-slate-800">
            <h5 class="text-sm font-bold text-white font-cinzel">${rev.author}</h5>
            <span class="text-[11px] text-gold-400/90">${rev.role || 'Concert Organizer'}</span>
          </div>
        </div>
      `).join('');
    }
  } catch (err) {
    console.error('Failed to load reviews:', err);
  }
}

// Fetch & Render Band Members
async function loadBandMembers() {
  const container = document.getElementById('bandMembersGrid');
  if (!container) return;
  try {
    const res = await fetch('/api/band');
    const data = await res.json();
    if (data.success && data.members && data.members.length > 0) {
      container.innerHTML = data.members.map((m, idx) => `
        <div class="bg-dark-900 rounded-2xl p-6 border border-slate-800 hover:border-gold-500/40 transition group">
          <div class="w-24 h-24 mx-auto rounded-full overflow-hidden border-2 ${idx === 0 ? 'border-gold-400' : 'border-slate-700'} mb-4 shadow-lg group-hover:scale-105 transition">
            <img src="${escapeHtml(m.image_url || '/img/vishnu-prashanth.jpg')}" alt="${escapeHtml(m.name)}" class="w-full h-full object-cover object-top">
          </div>
          <div class="text-center">
            <h3 class="text-lg font-bold text-white font-cinzel">${escapeHtml(m.name)}</h3>
            <span class="text-xs text-gold-400 uppercase tracking-wider font-semibold">${escapeHtml(m.role)}</span>
            <p class="text-xs text-slate-400 mt-2 leading-relaxed">${escapeHtml(m.description || '')}</p>
          </div>
        </div>
      `).join('');
    }
  } catch (err) {
    console.error('Failed to load band members:', err);
  }
}

// Fetch & Render Performance Packages
async function loadPackages() {
  const container = document.getElementById('packagesGrid');
  if (!container) return;
  try {
    const res = await fetch('/api/packages');
    const data = await res.json();
    if (data.success && data.packages && data.packages.length > 0) {
      container.innerHTML = data.packages.map(p => `
        <div class="bg-dark-900/80 p-5 rounded-2xl border ${p.is_featured ? 'border-amber-500/40 shadow-lg' : 'border-slate-800'}">
          <div class="text-gold-400 text-2xl mb-2"><i class="${escapeHtml(p.icon || 'fa-solid fa-music')}"></i></div>
          <h4 class="font-bold text-white text-base">${escapeHtml(p.title)}</h4>
          <p class="text-xs text-slate-400 mt-2">${escapeHtml(p.description || '')}</p>
        </div>
      `).join('');
    } else {
      container.innerHTML = `<div class="col-span-3 text-center text-slate-400 py-6">No performance packages configured.</div>`;
    }
  } catch (err) {
    console.error('Failed to load packages:', err);
  }
}

// 4. Booking Form Submission
function initBookingForm() {
  const form = document.getElementById('bookingForm');
  const alertBox = document.getElementById('bookingAlert');
  const submitBtn = document.getElementById('submitBookingBtn');

  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin mr-2"></i> Submitting...`;

    const formData = new FormData(form);
    const payload = Object.fromEntries(formData.entries());

    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (data.success) {
        alertBox.className = 'p-4 rounded-xl text-xs font-semibold bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 block mb-4';
        alertBox.innerHTML = `
          <div class="flex items-start gap-2">
            <i class="fa-solid fa-circle-check text-base mt-0.5"></i>
            <div>
              <p class="font-bold text-emerald-200">Enquiry Confirmed!</p>
              <p class="mt-1 font-normal">${data.message}</p>
            </div>
          </div>
        `;
        form.reset();
      } else {
        alertBox.className = 'p-4 rounded-xl text-xs font-semibold bg-red-950/80 border border-red-500/40 text-red-300 block mb-4';
        alertBox.textContent = data.error || 'Failed to submit booking. Please try again or WhatsApp us directly.';
      }
    } catch (err) {
      alertBox.className = 'p-4 rounded-xl text-xs font-semibold bg-red-950/80 border border-red-500/40 text-red-300 block mb-4';
      alertBox.textContent = 'Network error. Please try again or reach out on WhatsApp.';
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = `<i class="fa-solid fa-paper-plane mr-2"></i> Submit Booking Enquiry`;
    }
  });
}


// ------------------------------------------------------------------------------------------
// 3D ANGLED PERSPECTIVE MOTION (Pattern inspired by EJ website V2)
// A 3D WebGL space angled at ~32 degrees toward the viewer, streaming golden musical notes,
// violin wave arcs, harmonic chords, and glowing light particles from left-to-right into 3D depth.
// ------------------------------------------------------------------------------------------
function initHero3DAngledStream() {
  const canvas = document.getElementById('hero-3d-canvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const parent = canvas.parentElement;
  let width = parent.clientWidth || window.innerWidth;
  let height = parent.clientHeight || window.innerHeight;

  const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(width, height, false);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 100);
  camera.position.set(0, 0, 9);

  // Soft warm ambient and golden point lights
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
  scene.add(ambientLight);

  const goldLight = new THREE.PointLight(0xf59e0b, 3.0, 15);
  goldLight.position.set(3, 2, 4);
  scene.add(goldLight);

  // 1. The Angled 3D Plane Group (Tilted across the 3D axes so motion flows across from Left-to-Right)
  const angledGroup = new THREE.Group();
  angledGroup.rotation.y = -0.48; // ~28 degrees angled perspective toward viewer
  angledGroup.rotation.x = 0.14;  // Slight pitch downward for depth
  angledGroup.rotation.z = -0.06; // Dynamic diagonal slant
  angledGroup.position.set(-0.5, 0, -1.2);
  scene.add(angledGroup);

  // 2. 3D Angled Kinetic Violin Harmonic String Rays & Light Beams
  const lineMat = new THREE.LineBasicMaterial({
    color: 0xf59e0b,
    transparent: true,
    opacity: 0.38,
    blending: THREE.AdditiveBlending
  });

  const linePositions = [];
  for (let i = 0; i < 45; i++) {
    const sx = Math.random() * 32 - 16;
    const sy = Math.random() * 18 - 9;
    const sz = Math.random() * 6 - 3;

    const mx = sx + (2.0 + Math.random() * 3.5);
    const my = sy + (Math.random() > 0.5 ? 1 : -1) * (1.0 + Math.random() * 2.0);
    const ex = mx + (2.5 + Math.random() * 3.5);
    const ey = my;

    linePositions.push(sx, sy, sz, mx, sy, sz);
    linePositions.push(mx, sy, sz, mx, my, sz);
    linePositions.push(mx, my, sz, ex, ey, sz);
  }

  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
  const circuitLines = new THREE.LineSegments(lineGeo, lineMat);
  angledGroup.add(circuitLines);

  // 3D Floating Particle Stream (Golden notes/stardust flowing left-to-right)
  const PARTICLES = 220;
  const pPositions = new Float32Array(PARTICLES * 3);
  const pData = [];

  for (let i = 0; i < PARTICLES; i++) {
    const x = Math.random() * 34 - 17;
    const y = Math.random() * 18 - 9;
    const z = Math.random() * 8 - 4;

    pPositions[i * 3] = x;
    pPositions[i * 3 + 1] = y;
    pPositions[i * 3 + 2] = z;

    pData.push({
      x: x,
      y: y,
      z: z,
      vx: 1.2 + Math.random() * 1.5,
      vy: (Math.random() - 0.5) * 0.3,
      pulse: Math.random() * Math.PI * 2
    });
  }

  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));

  // Soft glowing particle dot
  const dotCanvas = document.createElement('canvas');
  dotCanvas.width = 32;
  dotCanvas.height = 32;
  const dCtx = dotCanvas.getContext('2d');
  const dGrad = dCtx.createRadialGradient(16, 16, 0, 16, 16, 16);
  dGrad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  dGrad.addColorStop(0.3, 'rgba(251, 191, 36, 0.9)');
  dGrad.addColorStop(0.7, 'rgba(217, 119, 6, 0.4)');
  dGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  dCtx.fillStyle = dGrad;
  dCtx.fillRect(0, 0, 32, 32);

  const dotTex = new THREE.CanvasTexture(dotCanvas);
  const pMat = new THREE.PointsMaterial({
    size: 0.16,
    map: dotTex,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  const pSystem = new THREE.Points(pGeo, pMat);
  angledGroup.add(pSystem);

  // 6. Interactive Mouse Parallax
  let targetTiltX = 0;
  let targetTiltY = 0;
  window.addEventListener('mousemove', (e) => {
    const normX = (e.clientX / window.innerWidth) * 2 - 1;
    const normY = (e.clientY / window.innerHeight) * 2 - 1;
    targetTiltY = normX * 0.08;
    targetTiltX = -normY * 0.08;
  }, { passive: true });

  // 7. Resize handling
  window.addEventListener('resize', () => {
    if (!parent) return;
    width = parent.clientWidth;
    height = parent.clientHeight;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  });

  // 8. Animation Loop
  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const delta = clock.getDelta();
    const elapsed = clock.getElapsedTime();

    // Smooth subtle mouse responsiveness on top of base 3D angle
    angledGroup.rotation.y += ((-0.48 + targetTiltY) - angledGroup.rotation.y) * 0.05;
    angledGroup.rotation.x += ((0.14 + targetTiltX) - angledGroup.rotation.x) * 0.05;

    // A. Move particles Left to Right
    const pArr = pGeo.attributes.position.array;
    for (let i = 0; i < PARTICLES; i++) {
      const p = pData[i];
      p.x += (p.vx * delta);
      p.y += (p.vy * delta);

      if (p.x > 18.0) {
        p.x = -18.0;
        p.y = Math.random() * 18 - 9;
      }

      pArr[i * 3] = p.x;
      pArr[i * 3 + 1] = p.y;
      pArr[i * 3 + 2] = p.z;
    }
    pGeo.attributes.position.needsUpdate = true;

    // Line pulse
    lineMat.opacity = 0.28 + Math.sin(elapsed * 2.0) * 0.12;

    renderer.render(scene, camera);
  }

  animate();
}

// Interactive Canvas renderer: produces rising musical symbols ONLY when cursor touches/moves over strings
function initHeroMusicStrings() {
  const canvas = document.getElementById('hero-notes-canvas');
  const stringsContainer = document.getElementById('hero-music-strings');
  if (!canvas || !stringsContainer) return;

  const ctx = canvas.getContext('2d');
  let width = (canvas.width = canvas.offsetWidth || window.innerWidth);
  let height = (canvas.height = canvas.offsetHeight || window.innerHeight);

  function resizeCanvas() {
    width = canvas.width = canvas.offsetWidth || window.innerWidth;
    height = canvas.height = canvas.offsetHeight || window.innerHeight;
  }
  window.addEventListener('resize', resizeCanvas);

  // Musical symbols set
  const symbols = ['♩', '♪', '♫', '♬', '𝄞', '𝄢', '𝅘𝅥𝅯', '𝅘𝅥𝅮', '♭', '♯', '𝄐', '𝄪'];
  let notes = [];

  class MusicalNote {
    constructor(spawnX, spawnY) {
      this.symbol = symbols[Math.floor(Math.random() * symbols.length)];
      this.x = spawnX + (Math.random() - 0.5) * 36;
      this.y = spawnY + (Math.random() - 0.5) * 16;
      this.size = 18 + Math.random() * 18; // 18px to 36px
      this.speedY = 1.6 + Math.random() * 2.2; // Rises nicely upwards
      this.speedX = (Math.random() - 0.5) * 1.0;
      this.swayAngle = Math.random() * Math.PI * 2;
      this.swaySpeed = 0.03 + Math.random() * 0.04;
      this.swayAmplitude = 1.0 + Math.random() * 1.8;
      this.rotation = (Math.random() - 0.5) * 0.5;
      this.rotSpeed = (Math.random() - 0.5) * 0.02;

      // Golden glow palette
      const goldPalette = [
        'rgba(251, 191, 36, ',   // amber-400
        'rgba(253, 230, 138, ',  // amber-200
        'rgba(245, 158, 11, ',   // amber-500
        'rgba(255, 255, 255, '   // pure white highlight
      ];
      this.colorBase = goldPalette[Math.floor(Math.random() * goldPalette.length)];
      this.alpha = 1.0;
      this.life = 0;
      this.maxLife = 180 + Math.random() * 120; // Lasts ~3-5 seconds floating up
    }

    update() {
      this.life++;
      this.y -= this.speedY;
      this.swayAngle += this.swaySpeed;
      this.x += Math.sin(this.swayAngle) * this.swayAmplitude + this.speedX;
      this.rotation += this.rotSpeed;

      // Smooth fade out as it ascends
      this.alpha = Math.max(0, 1 - (this.life / this.maxLife));
      return this.alpha > 0 && this.y > 20;
    }

    draw() {
      if (this.alpha <= 0.01) return;
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.rotation);

      // Multi-layered golden glow
      ctx.shadowColor = 'rgba(245, 158, 11, 0.9)';
      ctx.shadowBlur = 12;
      ctx.fillStyle = `${this.colorBase}${this.alpha})`;
      ctx.font = `900 ${this.size}px serif, Arial, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(this.symbol, 0, 0);

      ctx.restore();
    }
  }

  // Trigger musical note bursts when cursor touches or moves over strings
  function spawnNotesAtCursor(e) {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.clientX - rect.left;
    const clientY = e.clientY - rect.top;

    // Release 2 to 4 glowing notes per string touch
    const count = 2 + Math.floor(Math.random() * 3);
    for (let k = 0; k < count; k++) {
      notes.push(new MusicalNote(clientX, clientY));
    }
  }

  let lastMove = 0;
  stringsContainer.addEventListener('mousemove', (e) => {
    const now = Date.now();
    if (now - lastMove > 35) { // Responsive responsive throttle
      lastMove = now;
      spawnNotesAtCursor(e);
    }
  });

  stringsContainer.addEventListener('mouseenter', (e) => {
    spawnNotesAtCursor(e);
  });

  // Touch device support for mobile / tablet
  stringsContainer.addEventListener('touchmove', (e) => {
    if (e.touches && e.touches[0]) {
      spawnNotesAtCursor(e.touches[0]);
    }
  }, { passive: true });

  // Animation loop running only when notes exist
  function renderNotes() {
    ctx.clearRect(0, 0, width, height);

    if (notes.length > 0) {
      notes = notes.filter(note => {
        const alive = note.update();
        if (alive) note.draw();
        return alive;
      });
    }

    requestAnimationFrame(renderNotes);
  }

  renderNotes();
}

// -------------------------------------------------------------
// IN-PAGE YOUTUBE CONCERT THEATER CONTROLLER & DYNAMIC LOADER
// -------------------------------------------------------------
async function loadDynamicYoutube() {
  const container = document.getElementById('ytPlaylistContainer');
  if (!container) return;

  try {
    const res = await fetch('/api/youtube?t=' + Date.now());
    const data = await res.json();
    if (data.success && data.videos && data.videos.length > 0) {
      currentYtVideos = data.videos;
      const vids = data.videos;
      const countEl = document.getElementById('ytVideoCount');
      if (countEl) countEl.textContent = `${vids.length} Performances`;

      // Set first video in the main screen
      const first = vids[0];
      const iframe = document.getElementById('youtubeMainIframe');
      const titleEl = document.getElementById('ytCurrentTitle');
      const descEl = document.getElementById('ytCurrentDesc');
      if (iframe) iframe.src = `https://www.youtube-nocookie.com/embed/${first.video_id}?enablejsapi=1&rel=0&modestbranding=1`;
      if (titleEl) titleEl.textContent = first.title;
      if (descEl) descEl.textContent = first.description || '';

      container.innerHTML = vids.map((v, idx) => {
        // Safe thumbnail calculation (if user passed watch link, get official HQ thumb)
        let thumb = v.thumbnail_url;
        if (!thumb || thumb.includes('watch?v=') || thumb.includes('youtu.be/')) {
          thumb = `https://img.youtube.com/vi/${v.video_id}/hqdefault.jpg`;
        }

        return `
        <button type="button" onclick="playYtByIndex(${idx}, this)"
                class="yt-playlist-item ${idx === 0 ? 'active-yt border-red-500/50 bg-red-950/20' : 'border-slate-800 bg-dark-850 hover:bg-dark-800'} w-full text-left p-3 rounded-2xl border transition flex items-center gap-3.5 group">
          <div class="relative w-20 h-14 rounded-xl overflow-hidden flex-shrink-0 bg-dark-800 border border-slate-700">
            <img src="${thumb}" alt="${escapeHtml(v.title)}" class="w-full h-full object-cover">
            <div class="absolute inset-0 bg-black/40 flex items-center justify-center">
              <i class="fa-solid fa-play ${idx === 0 ? 'text-red-400' : 'text-slate-300 group-hover:text-red-400'} text-xs group-hover:scale-125 transition"></i>
            </div>
          </div>
          <div class="min-w-0">
            <span class="text-[10px] uppercase font-bold text-red-400">${escapeHtml(v.category)}</span>
            <h4 class="text-xs font-bold text-white truncate font-cinzel group-hover:text-red-300 transition">${escapeHtml(v.title)}</h4>
            <p class="text-[11px] text-slate-400 truncate mt-0.5">${v.duration || 'Live'} • Concert Stream</p>
          </div>
        </button>
      `;
      }).join('');
    }
  } catch (err) {
    console.error('Failed to load dynamic YouTube videos:', err);
  }
}

window.playYtByIndex = function(index, element) {
  if (!currentYtVideos || !currentYtVideos[index]) return;
  const v = currentYtVideos[index];
  switchYtVideo(v.video_id, v.title, v.description || '', element);
};

function switchYtVideo(videoId, title, desc, element) {
  const iframe = document.getElementById('youtubeMainIframe');
  const titleEl = document.getElementById('ytCurrentTitle');
  const descEl = document.getElementById('ytCurrentDesc');

  if (iframe) {
    // Autoplay when clicked/switched inside the page
    iframe.src = `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&enablejsapi=1&rel=0&modestbranding=1`;
  }
  if (titleEl) titleEl.textContent = title;
  if (descEl) descEl.textContent = desc;

  // Update active card styling
  const items = document.querySelectorAll('.yt-playlist-item');
  items.forEach(item => {
    item.classList.remove('active-yt', 'border-red-500/50', 'bg-red-950/20');
    item.classList.add('border-slate-800', 'bg-dark-850');
  });

  if (element) {
    element.classList.remove('border-slate-800', 'bg-dark-850');
    element.classList.add('active-yt', 'border-red-500/50', 'bg-red-950/20');
  }
}

// -------------------------------------------------------------
// IN-PAGE INSTAGRAM REELS DYNAMIC LOADER
// -------------------------------------------------------------
async function loadDynamicReels() {
  const container = document.getElementById('reelsDeckContainer');
  if (!container) return;

  try {
    const res = await fetch('/api/reels?t=' + Date.now());
    const data = await res.json();
    if (data.success && data.reels.length > 0) {
      container.innerHTML = data.reels.map(r => `
        <div class="reel-phone-card bg-dark-850 rounded-3xl overflow-hidden border border-slate-800 hover:border-pink-500/50 transition shadow-2xl group flex flex-col">
          <div class="relative aspect-[9/16] bg-black overflow-hidden">
            <video id="reelVideo_${r.id}" 
                   class="w-full h-full object-cover" 
                   loop 
                   playsinline 
                   preload="metadata"
                   poster="${r.poster_url || '/img/vishnu-prashanth.jpg'}"
                   src="${r.video_url}">
            </video>
            
            <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30 pointer-events-none"></div>
            
            <div class="absolute top-3 left-3 right-3 flex items-center justify-between text-white text-xs">
              <div class="flex items-center gap-2">
                <img src="/img/vishnu-prashanth.jpg" alt="Vishnu" class="w-6 h-6 rounded-full border border-pink-400 object-cover object-top">
                <span class="font-bold text-[11px] drop-shadow">vishnuprasanth...</span>
              </div>
              <span class="px-2 py-0.5 rounded-full bg-pink-600/80 text-[10px] font-bold">${escapeHtml(r.badge || 'REEL')}</span>
            </div>

            <button onclick="toggleReelPlay('reelVideo_${r.id}', this)" 
                    class="reel-play-trigger absolute inset-0 m-auto w-14 h-14 rounded-full bg-pink-600/80 hover:bg-pink-500 text-white flex items-center justify-center text-xl transition transform hover:scale-110 shadow-2xl backdrop-blur-sm"
                    aria-label="Play Reel">
              <i class="fa-solid fa-play ml-1"></i>
            </button>

            <div class="absolute bottom-3 left-3 right-3 text-white pointer-events-none">
              <p class="text-xs font-semibold drop-shadow line-clamp-2">${escapeHtml(r.caption || r.title)}</p>
              <div class="flex items-center gap-2 mt-2 text-[10px] text-pink-300">
                <i class="fa-solid fa-music text-xs animate-spin" style="animation-duration: 4s;"></i>
                <span class="truncate">${escapeHtml(r.audio_label || 'Original Audio - Vishnu Prasanth')}</span>
              </div>
            </div>
          </div>

          <div class="p-3 bg-dark-900 flex items-center justify-between text-xs text-slate-400 border-t border-slate-800">
            <span class="flex items-center gap-1.5 text-pink-400 font-semibold"><i class="fa-regular fa-heart"></i> ${r.likes_count || '1.2k'}</span>
            <span class="flex items-center gap-1.5"><i class="fa-regular fa-comment"></i> ${r.comments_count || '40'}</span>
            <a href="${r.insta_link || 'https://www.instagram.com/vishnuprasanthliveband'}" target="_blank" rel="noopener" class="text-gold-400 hover:text-white font-bold text-[11px]">View on Insta</a>
          </div>
        </div>
      `).join('');
    }
  } catch (err) {
    console.error('Failed to load dynamic reels:', err);
  }
}

function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/'/g, '&#039;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function switchYtVideo(videoId, title, desc, element) {
  const iframe = document.getElementById('youtubeMainIframe');
  const titleEl = document.getElementById('ytCurrentTitle');
  const descEl = document.getElementById('ytCurrentDesc');

  if (iframe) {
    // Autoplay when switched inside the page
    iframe.src = `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&enablejsapi=1&rel=0&modestbranding=1`;
  }
  if (titleEl) titleEl.textContent = title;
  if (descEl) descEl.textContent = desc;

  // Update active card styling
  const items = document.querySelectorAll('.yt-playlist-item');
  items.forEach(item => {
    item.classList.remove('active-yt', 'border-red-500/50', 'bg-red-950/20');
    item.classList.add('border-slate-800', 'bg-dark-850');
  });

  if (element) {
    element.classList.remove('border-slate-800', 'bg-dark-850');
    element.classList.add('active-yt', 'border-red-500/50', 'bg-red-950/20');
  }
}

// -------------------------------------------------------------
// IN-PAGE INSTAGRAM REELS PHONE DECK CONTROLLER
// -------------------------------------------------------------
function toggleReelPlay(videoId, btnEl) {
  const video = document.getElementById(videoId);
  if (!video) return;

  // Pause all other reels first so sound doesn't overlap
  document.querySelectorAll('video').forEach(v => {
    if (v.id !== videoId && !v.paused) {
      v.pause();
      const parentBtn = v.parentElement.querySelector('.reel-play-trigger');
      if (parentBtn) {
        parentBtn.innerHTML = '<i class="fa-solid fa-play ml-1"></i>';
        parentBtn.style.opacity = '1';
      }
    }
  });

  // Also pause background audio track if it's currently playing
  if (audioElement && !audioElement.paused) {
    audioElement.pause();
    isPlaying = false;
    updatePlayPauseButton();
  }

  if (video.paused) {
    video.play();
    btnEl.innerHTML = '<i class="fa-solid fa-pause"></i>';
    btnEl.style.opacity = '0';
    // Re-show pause button on card hover
    video.parentElement.onmouseenter = () => { btnEl.style.opacity = '0.9'; };
    video.parentElement.onmouseleave = () => { if (!video.paused) btnEl.style.opacity = '0'; };
  } else {
    video.pause();
    btnEl.innerHTML = '<i class="fa-solid fa-play ml-1"></i>';
    btnEl.style.opacity = '1';
  }
}
