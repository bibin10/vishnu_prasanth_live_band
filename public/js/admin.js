// Admin Dashboard Logic for Vishnu Prasanth Live Band

document.addEventListener('DOMContentLoaded', () => {
  initTabs();
  loadStats();
  loadBookings();
  loadAdminEvents();
  loadAdminYoutube();
  loadAdminReels();
  loadAdminTracks();
  loadAdminBand();
  loadAdminPackages();
  initEventModal();
  initYoutubeModal();
  initEditYoutubeModal();
  initReelModal();
  initEditReelModal();
  initTrackModal();
  initEditTrackModal();
  initBandModal();
  initEditBandModal();
  initPackageModal();
  initEditPackageModal();
  initFilters();
});

// Tab Switcher
function initTabs() {
  const tabs = [
    { btn: document.getElementById('tabBookingsBtn'), sec: document.getElementById('tabBookingsSection') },
    { btn: document.getElementById('tabEventsBtn'), sec: document.getElementById('tabEventsSection') },
    { btn: document.getElementById('tabYoutubeBtn'), sec: document.getElementById('tabYoutubeSection') },
    { btn: document.getElementById('tabReelsBtn'), sec: document.getElementById('tabReelsSection') },
    { btn: document.getElementById('tabTracksBtn'), sec: document.getElementById('tabTracksSection') },
    { btn: document.getElementById('tabBandBtn'), sec: document.getElementById('tabBandSection') }
  ];

  tabs.forEach(t => {
    if (!t.btn) return;
    t.btn.addEventListener('click', () => {
      tabs.forEach(other => {
        if (!other.btn) return;
        other.btn.className = 'py-3 px-4 border-b-2 border-transparent text-slate-400 hover:text-white font-semibold text-xs sm:text-sm flex items-center gap-2';
        other.sec.classList.add('hidden');
      });
      t.btn.className = 'py-3 px-4 border-b-2 border-gold-400 text-gold-400 font-semibold text-xs sm:text-sm flex items-center gap-2';
      t.sec.classList.remove('hidden');
    });
  });
}

// 1. Load Stats
async function loadStats() {
  try {
    const res = await fetch('/api/admin/stats');
    const data = await res.json();
    if (data.success) {
      document.getElementById('statTotal').textContent = data.stats.totalBookings;
      document.getElementById('statPending').textContent = data.stats.pendingBookings;
      document.getElementById('statConfirmed').textContent = data.stats.confirmedBookings;
      document.getElementById('statEvents').textContent = data.stats.upcomingEvents;
      if (document.getElementById('statYt')) {
        document.getElementById('statYt').textContent = data.stats.ytVideosCount || 0;
      }
      if (document.getElementById('statReels')) {
        document.getElementById('statReels').textContent = data.stats.instaReelsCount || 0;
      }
      if (document.getElementById('statTracks')) {
        document.getElementById('statTracks').textContent = data.stats.tracksCount || 0;
      }
    }
  } catch (err) {
    console.error('Error fetching stats:', err);
  }
}

// 2. Load Bookings with Filters
async function loadBookings() {
  const status = document.getElementById('filterStatus').value;
  const search = document.getElementById('searchBookings').value.trim();
  const tbody = document.getElementById('bookingsTableBody');

  try {
    const url = `/api/admin/bookings?status=${encodeURIComponent(status)}&search=${encodeURIComponent(search)}`;
    const res = await fetch(url);
    const data = await res.json();

    if (data.success) {
      if (data.bookings.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" class="p-8 text-center text-slate-500">No bookings found for the selected filter.</td></tr>`;
        return;
      }

      tbody.innerHTML = data.bookings.map(b => {
        let statusBadge = '';
        if (b.status === 'confirmed') {
          statusBadge = `<span class="px-2.5 py-1 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800 text-[10px] font-bold uppercase">Confirmed</span>`;
        } else if (b.status === 'pending') {
          statusBadge = `<span class="px-2.5 py-1 rounded-full bg-amber-950 text-amber-400 border border-amber-800 text-[10px] font-bold uppercase">Pending</span>`;
        } else if (b.status === 'declined') {
          statusBadge = `<span class="px-2.5 py-1 rounded-full bg-red-950 text-red-400 border border-red-800 text-[10px] font-bold uppercase">Declined</span>`;
        } else {
          statusBadge = `<span class="px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 border border-slate-700 text-[10px] font-bold uppercase">${b.status}</span>`;
        }

        const rawPhone = b.phone.replace(/[^0-9]/g, '');
        const waLink = `https://wa.me/${rawPhone}?text=Hello%20${encodeURIComponent(b.name)},%20this%20is%20Vishnu%20PRASHANTH%20Live%20Band%20regarding%20your%20event%20booking%20enquiry.`;

        return `
          <tr class="hover:bg-dark-800/40 transition">
            <td class="p-4">
              <div class="font-bold text-white text-sm">${b.name}</div>
              <div class="text-slate-400 text-xs mt-0.5 flex items-center gap-2">
                <span>${b.phone}</span>
                <a href="${waLink}" target="_blank" class="text-emerald-400 hover:text-emerald-300" title="WhatsApp Chat">
                  <i class="fa-brands fa-whatsapp text-sm"></i>
                </a>
              </div>
              ${b.email ? `<div class="text-slate-500 text-[11px]">${b.email}</div>` : ''}
            </td>
            <td class="p-4">
              <span class="font-semibold text-gold-400">${b.event_type}</span>
              ${b.message ? `<p class="text-slate-400 text-[11px] mt-1 max-w-xs italic line-clamp-2">"${b.message}"</p>` : ''}
            </td>
            <td class="p-4">
              <div class="text-white font-medium">${b.event_date}</div>
              <div class="text-slate-400 text-[11px]">${b.location}</div>
            </td>
            <td class="p-4 text-slate-300">
              ${b.guest_count ? `${b.guest_count} guests` : '—'}
            </td>
            <td class="p-4">
              ${statusBadge}
            </td>
            <td class="p-4 text-right">
              <div class="flex items-center justify-end gap-2">
                ${b.status !== 'confirmed' ? `
                  <button onclick="updateBookingStatus(${b.id}, 'confirmed')" class="p-2 rounded-lg bg-emerald-950/60 hover:bg-emerald-800/60 text-emerald-400 border border-emerald-700/50" title="Confirm Booking">
                    <i class="fa-solid fa-check"></i>
                  </button>
                ` : ''}
                ${b.status !== 'declined' ? `
                  <button onclick="updateBookingStatus(${b.id}, 'declined')" class="p-2 rounded-lg bg-amber-950/60 hover:bg-amber-800/60 text-amber-400 border border-amber-700/50" title="Decline">
                    <i class="fa-solid fa-ban"></i>
                  </button>
                ` : ''}
                <button onclick="deleteBooking(${b.id})" class="p-2 rounded-lg bg-red-950/60 hover:bg-red-800/60 text-red-400 border border-red-700/50" title="Delete Entry">
                  <i class="fa-solid fa-trash-can"></i>
                </button>
              </div>
            </td>
          </tr>
        `;
      }).join('');
    }
  } catch (err) {
    console.error('Error fetching bookings:', err);
  }
}

// 3. Update Status
window.updateBookingStatus = async function(id, status) {
  try {
    const res = await fetch(`/api/admin/bookings/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    const data = await res.json();
    if (data.success) {
      loadStats();
      loadBookings();
    } else {
      alert(data.error);
    }
  } catch (err) {
    alert('Failed to update status');
  }
};

// 4. Delete Booking
window.deleteBooking = async function(id) {
  if (!confirm('Are you sure you want to permanently delete this booking record?')) return;
  try {
    const res = await fetch(`/api/admin/bookings/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (data.success) {
      loadStats();
      loadBookings();
    }
  } catch (err) {
    alert('Failed to delete booking');
  }
};

// 5. Load Public Events for Admin
async function loadAdminEvents() {
  const tbody = document.getElementById('eventsTableBody');
  try {
    const res = await fetch('/api/events');
    const data = await res.json();
    if (data.success) {
      if (data.events.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" class="p-8 text-center text-slate-500">No events listed.</td></tr>`;
        return;
      }
      tbody.innerHTML = data.events.map(ev => `
        <tr class="hover:bg-dark-800/40 transition">
          <td class="p-4 font-mono text-white">${ev.event_date}</td>
          <td class="p-4">
            <div class="font-bold text-white">${ev.title}</div>
            <div class="text-[11px] text-gold-400">${ev.event_type || 'Concert'}</div>
          </td>
          <td class="p-4 text-slate-300">${ev.venue}, ${ev.city}</td>
          <td class="p-4 text-slate-400">${ev.time || '—'}</td>
          <td class="p-4 text-right">
            <button onclick="deleteConcert(${ev.id})" class="p-2 rounded-lg bg-red-950/60 hover:bg-red-800 text-red-400 border border-red-700/50" title="Delete Concert">
              <i class="fa-solid fa-trash-can"></i>
            </button>
          </td>
        </tr>
      `).join('');
    }
  } catch (err) {
    console.error('Error fetching events:', err);
  }
}

window.deleteConcert = async function(id) {
  if (!confirm('Are you sure you want to remove this public concert?')) return;
  try {
    const res = await fetch(`/api/admin/events/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (data.success) {
      loadStats();
      loadAdminEvents();
    }
  } catch (err) {
    alert('Failed to delete event');
  }
};

// Modal handlers
function initEventModal() {
  const modal = document.getElementById('eventModal');
  const openBtn = document.getElementById('openNewEventModalBtn');
  const closeBtn = document.getElementById('closeEventModalBtn');
  const cancelBtn = document.getElementById('cancelEventModalBtn');
  const form = document.getElementById('createEventForm');

  openBtn.addEventListener('click', () => modal.classList.remove('hidden'));
  closeBtn.addEventListener('click', () => modal.classList.add('hidden'));
  cancelBtn.addEventListener('click', () => modal.classList.add('hidden'));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(form);
    const payload = Object.fromEntries(formData.entries());

    try {
      const res = await fetch('/api/admin/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        modal.classList.add('hidden');
        form.reset();
        loadStats();
        loadAdminEvents();
      } else {
        alert(data.error);
      }
    } catch (err) {
      alert('Failed to save concert');
    }
  });
}

function initFilters() {
  document.getElementById('filterStatus').addEventListener('change', loadBookings);
  document.getElementById('searchBookings').addEventListener('input', debounce(loadBookings, 300));
}

function debounce(fn, delay) {
  let timer;
  return function(...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}

// ========================================================
// YOUTUBE THEATER ADMIN CRUD
// ========================================================
async function loadAdminYoutube() {
  const tbody = document.getElementById('youtubeTableBody');
  if (!tbody) return;

  try {
    const res = await fetch('/api/youtube');
    const data = await res.json();
    if (data.success) {
      if (data.videos.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" class="p-8 text-center text-slate-500">No YouTube videos added yet.</td></tr>`;
        return;
      }

      tbody.innerHTML = data.videos.map(v => {
        // escape JSON string for onclick attribute safely
        const vJson = encodeURIComponent(JSON.stringify(v));
        return `
        <tr class="hover:bg-dark-800/40 transition">
          <td class="p-4">
            <div class="flex items-center gap-3">
              <div class="relative w-20 h-12 rounded-lg overflow-hidden border border-slate-700 flex-shrink-0 bg-black">
                <img src="${v.thumbnail_url || `https://img.youtube.com/vi/${v.video_id}/hqdefault.jpg`}" alt="${v.title}" class="w-full h-full object-cover">
              </div>
              <div class="text-[11px] font-mono text-red-400 font-semibold">${v.video_id}</div>
            </div>
          </td>
          <td class="p-4">
            <div class="font-bold text-white text-sm font-cinzel">${v.title}</div>
            <div class="text-xs text-slate-400 mt-0.5 line-clamp-1">${v.description || 'Live concert recording'}</div>
          </td>
          <td class="p-4">
            <span class="px-2.5 py-1 rounded-full bg-red-950/80 text-red-400 border border-red-800/50 text-[10px] font-bold uppercase">${v.category}</span>
          </td>
          <td class="p-4 font-mono text-slate-300 text-xs">
            ${v.duration || 'Live'}
          </td>
          <td class="p-4 text-right">
            <div class="flex items-center justify-end gap-1">
              <button onclick="openEditYoutubeModal('${vJson}')" class="text-slate-400 hover:text-amber-400 p-2 rounded-lg hover:bg-amber-950/40 transition" title="Edit Video">
                <i class="fa-solid fa-pen-to-square text-sm"></i>
              </button>
              <button onclick="deleteYoutubeVideo(${v.id})" class="text-slate-400 hover:text-red-400 p-2 rounded-lg hover:bg-red-950/40 transition" title="Delete Video">
                <i class="fa-solid fa-trash-can text-sm"></i>
              </button>
            </div>
          </td>
        </tr>
      `}).join('');
    }
  } catch (err) {
    console.error('Failed to load YouTube videos:', err);
  }
}

window.deleteYoutubeVideo = async function(id) {
  if (!confirm('Are you sure you want to remove this YouTube video from the website?')) return;
  try {
    const res = await fetch(`/api/admin/youtube/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (data.success) {
      loadStats();
      loadAdminYoutube();
    } else {
      alert(data.error || 'Failed to delete');
    }
  } catch (err) {
    alert('Failed to delete video');
  }
};

function initYoutubeModal() {
  const modal = document.getElementById('ytModal');
  const openBtn = document.getElementById('openNewYtModalBtn');
  const closeBtn = document.getElementById('closeYtModalBtn');
  const cancelBtn = document.getElementById('cancelYtModalBtn');
  const form = document.getElementById('createYtForm');
  if (!modal || !form) return;

  if (openBtn) openBtn.addEventListener('click', () => modal.classList.remove('hidden'));
  if (closeBtn) closeBtn.addEventListener('click', () => modal.classList.add('hidden'));
  if (cancelBtn) cancelBtn.addEventListener('click', () => modal.classList.add('hidden'));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(form);
    const payload = Object.fromEntries(formData.entries());

    try {
      const res = await fetch('/api/admin/youtube', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        modal.classList.add('hidden');
        form.reset();
        loadStats();
        loadAdminYoutube();
      } else {
        alert(data.error);
      }
    } catch (err) {
      alert('Failed to save YouTube video');
    }
  });
}

// 7. Edit YouTube Video
window.openEditYoutubeModal = function(encodedVideo) {
  try {
    const video = JSON.parse(decodeURIComponent(encodedVideo));
    const modal = document.getElementById('editYtModal');
    if (!modal) return;

    document.getElementById('edit_yt_id').value = video.id || '';
    document.getElementById('edit_yt_title').value = video.title || '';
    document.getElementById('edit_yt_category').value = video.category || '';
    document.getElementById('edit_yt_duration').value = video.duration || '';
    document.getElementById('edit_yt_video_id').value = video.video_id || '';
    document.getElementById('edit_yt_thumbnail_url').value = video.thumbnail_url || '';
    document.getElementById('edit_yt_description').value = video.description || '';

    modal.classList.remove('hidden');
  } catch (e) {
    console.error('Failed to open edit modal:', e);
  }
};

function initEditYoutubeModal() {
  const modal = document.getElementById('editYtModal');
  const closeBtn = document.getElementById('closeEditYtModalBtn');
  const cancelBtn = document.getElementById('cancelEditYtModalBtn');
  const form = document.getElementById('editYtForm');
  if (!modal || !form) return;

  if (closeBtn) closeBtn.addEventListener('click', () => modal.classList.add('hidden'));
  if (cancelBtn) cancelBtn.addEventListener('click', () => modal.classList.add('hidden'));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(form);
    const payload = Object.fromEntries(formData.entries());
    const id = payload.id;

    if (!id) {
      alert('Missing video ID');
      return;
    }

    try {
      const res = await fetch(`/api/admin/youtube/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        modal.classList.add('hidden');
        loadStats();
        loadAdminYoutube();
      } else {
        alert(data.error || 'Failed to update video');
      }
    } catch (err) {
      alert('Failed to update YouTube video');
    }
  });
}

// ========================================================
// INSTAGRAM REELS STUDIO ADMIN CRUD
// ========================================================
async function loadAdminReels() {
  const tbody = document.getElementById('reelsTableBody');
  if (!tbody) return;

  try {
    const res = await fetch('/api/reels');
    const data = await res.json();
    if (data.success) {
      if (data.reels.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" class="p-8 text-center text-slate-500">No Instagram reels added yet.</td></tr>`;
        return;
      }

      tbody.innerHTML = data.reels.map(r => {
        const rJson = encodeURIComponent(JSON.stringify(r));
        return `
        <tr class="hover:bg-dark-800/40 transition">
          <td class="p-4">
            <div class="relative w-12 h-16 rounded-lg overflow-hidden border border-slate-700 bg-black flex-shrink-0">
              <img src="${r.poster_url || '/img/vishnu-prashanth.jpg'}" alt="${r.title}" class="w-full h-full object-cover">
              <div class="absolute inset-0 bg-black/30 flex items-center justify-center">
                <i class="fa-solid fa-play text-white text-[10px]"></i>
              </div>
            </div>
          </td>
          <td class="p-4">
            <div class="font-bold text-white text-sm font-cinzel">${r.title}</div>
            <div class="text-xs text-slate-400 mt-0.5 line-clamp-1">${r.caption || 'Violin performance reel'}</div>
            <div class="text-[10px] text-pink-400 mt-1 flex items-center gap-1">
              <i class="fa-solid fa-music text-[9px]"></i>
              <span class="truncate max-w-xs">${r.audio_label || 'Original Audio'}</span>
            </div>
          </td>
          <td class="p-4">
            <span class="px-2.5 py-1 rounded-full bg-pink-950/80 text-pink-400 border border-pink-800/50 text-[10px] font-bold uppercase">${r.badge || 'REEL'}</span>
          </td>
          <td class="p-4 text-xs text-slate-300">
            <div class="flex items-center gap-3">
              <span class="text-pink-400 font-semibold"><i class="fa-regular fa-heart"></i> ${r.likes_count || '1.2k'}</span>
              <span><i class="fa-regular fa-comment"></i> ${r.comments_count || '50'}</span>
            </div>
          </td>
          <td class="p-4 text-right">
            <div class="flex items-center justify-end gap-1">
              <button onclick="openEditReelModal('${rJson}')" class="text-slate-400 hover:text-pink-400 p-2 rounded-lg hover:bg-pink-950/40 transition" title="Edit Reel">
                <i class="fa-solid fa-pen-to-square text-sm"></i>
              </button>
              <button onclick="deleteInstagramReel(${r.id})" class="text-slate-400 hover:text-red-400 p-2 rounded-lg hover:bg-red-950/40 transition" title="Delete Reel">
                <i class="fa-solid fa-trash-can text-sm"></i>
              </button>
            </div>
          </td>
        </tr>
      `}).join('');
    }
  } catch (err) {
    console.error('Failed to load Instagram reels:', err);
  }
}

window.deleteInstagramReel = async function(id) {
  if (!confirm('Are you sure you want to remove this Instagram reel from the website?')) return;
  try {
    const res = await fetch(`/api/admin/reels/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (data.success) {
      loadStats();
      loadAdminReels();
    } else {
      alert(data.error || 'Failed to delete');
    }
  } catch (err) {
    alert('Failed to delete reel');
  }
};

function initReelModal() {
  const modal = document.getElementById('reelModal');
  const openBtn = document.getElementById('openNewReelModalBtn');
  const closeBtn = document.getElementById('closeReelModalBtn');
  const cancelBtn = document.getElementById('cancelReelModalBtn');
  const form = document.getElementById('createReelForm');
  if (!modal || !form) return;

  if (openBtn) openBtn.addEventListener('click', () => modal.classList.remove('hidden'));
  if (closeBtn) closeBtn.addEventListener('click', () => modal.classList.add('hidden'));
  if (cancelBtn) cancelBtn.addEventListener('click', () => modal.classList.add('hidden'));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(form);
    const payload = Object.fromEntries(formData.entries());

    try {
      const res = await fetch('/api/admin/reels', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        modal.classList.add('hidden');
        form.reset();
        loadStats();
        loadAdminReels();
      } else {
        alert(data.error);
      }
    } catch (err) {
      alert('Failed to save Instagram reel');
    }
  });
}

// 9. Edit Instagram Reel
window.openEditReelModal = function(encodedReel) {
  try {
    const reel = JSON.parse(decodeURIComponent(encodedReel));
    const modal = document.getElementById('editReelModal');
    if (!modal) return;

    document.getElementById('edit_reel_id').value = reel.id || '';
    document.getElementById('edit_reel_title').value = reel.title || '';
    document.getElementById('edit_reel_badge').value = reel.badge || '';
    document.getElementById('edit_reel_likes').value = reel.likes_count || '';
    document.getElementById('edit_reel_video_url').value = reel.video_url || '';
    document.getElementById('edit_reel_poster_url').value = reel.poster_url || '';
    document.getElementById('edit_reel_caption').value = reel.caption || '';
    document.getElementById('edit_reel_audio').value = reel.audio_label || '';

    modal.classList.remove('hidden');
  } catch (e) {
    console.error('Failed to open edit reel modal:', e);
  }
};

function initEditReelModal() {
  const modal = document.getElementById('editReelModal');
  const closeBtn = document.getElementById('closeEditReelModalBtn');
  const cancelBtn = document.getElementById('cancelEditReelModalBtn');
  const form = document.getElementById('editReelForm');
  if (!modal || !form) return;

  if (closeBtn) closeBtn.addEventListener('click', () => modal.classList.add('hidden'));
  if (cancelBtn) cancelBtn.addEventListener('click', () => modal.classList.add('hidden'));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(form);
    const payload = Object.fromEntries(formData.entries());
    const id = payload.id;

    if (!id) {
      alert('Missing reel ID');
      return;
    }

    try {
      const res = await fetch(`/api/admin/reels/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        modal.classList.add('hidden');
        loadStats();
        loadAdminReels();
      } else {
        alert(data.error || 'Failed to update reel');
      }
    } catch (err) {
      alert('Failed to update Instagram reel');
    }
  });
}

// ========================================================
// MUSIC TRACKS STUDIO MANAGER (Upload, Edit, Replace, Up/Down)
// ========================================================
let adminPreviewAudio = null;
let adminPreviewBtn = null;
let adminPreviewTrackId = null;

function stopAdminTrackPreview() {
  if (adminPreviewAudio) {
    adminPreviewAudio.pause();
    adminPreviewAudio = null;
  }
  if (adminPreviewBtn) {
    adminPreviewBtn.innerHTML = '<i class="fa-solid fa-play text-xs"></i>';
    adminPreviewBtn.classList.remove('bg-gold-400', 'text-black');
    adminPreviewBtn.classList.add('bg-black/60', 'text-white');
    adminPreviewBtn = null;
  }
  adminPreviewTrackId = null;
}

window.toggleAdminTrackPreview = function(id, url, btn) {
  if (adminPreviewTrackId === id && adminPreviewAudio && !adminPreviewAudio.paused) {
    stopAdminTrackPreview();
    return;
  }
  stopAdminTrackPreview();
  adminPreviewAudio = new Audio(url);
  adminPreviewBtn = btn;
  adminPreviewTrackId = id;
  btn.innerHTML = '<i class="fa-solid fa-pause text-xs"></i>';
  btn.classList.remove('bg-black/60', 'text-white');
  btn.classList.add('bg-gold-400', 'text-black');
  adminPreviewAudio.play().catch(() => {
    alert('Unable to play this audio file in browser preview.');
    stopAdminTrackPreview();
  });
  adminPreviewAudio.onended = stopAdminTrackPreview;
};

async function loadAdminTracks() {
  const tbody = document.getElementById('tracksTableBody');
  if (!tbody) return;

  try {
    const res = await fetch('/api/tracks');
    const data = await res.json();
    if (data.success) {
      if (data.tracks.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" class="p-8 text-center text-slate-500">No music tracks uploaded yet. Click "Upload / Add Track" to add your first audio.</td></tr>`;
        return;
      }

      tbody.innerHTML = data.tracks.map((t, index) => {
        const tJson = encodeURIComponent(JSON.stringify(t));
        const isFirst = index === 0;
        const isLast = index === data.tracks.length - 1;
        const isLocal = t.audio_url && t.audio_url.startsWith('/audio/');
        return `
        <tr class="hover:bg-dark-800/40 transition">
          <td class="p-4">
            <div class="flex items-center gap-1.5">
              <span class="text-slate-500 font-mono text-[11px] w-5">#${index + 1}</span>
              <div class="flex flex-col gap-1">
                <button onclick="moveAdminTrack(${t.id}, 'up')" ${isFirst ? 'disabled' : ''} class="w-6 h-6 rounded bg-dark-900 border border-slate-700 flex items-center justify-center text-[10px] ${isFirst ? 'text-slate-700 cursor-not-allowed' : 'text-slate-300 hover:text-gold-400 hover:border-gold-400'}" title="Move Up">
                  <i class="fa-solid fa-chevron-up"></i>
                </button>
                <button onclick="moveAdminTrack(${t.id}, 'down')" ${isLast ? 'disabled' : ''} class="w-6 h-6 rounded bg-dark-900 border border-slate-700 flex items-center justify-center text-[10px] ${isLast ? 'text-slate-700 cursor-not-allowed' : 'text-slate-300 hover:text-gold-400 hover:border-gold-400'}" title="Move Down">
                  <i class="fa-solid fa-chevron-down"></i>
                </button>
              </div>
            </div>
          </td>
          <td class="p-4">
            <div class="relative w-14 h-14 rounded-xl overflow-hidden border border-slate-700 bg-black flex-shrink-0">
              <img src="${t.cover_art || '/img/vishnu-prashanth.jpg'}" alt="${t.title}" class="w-full h-full object-cover">
              <button onclick="toggleAdminTrackPreview(${t.id}, '${(t.audio_url || '').replace(/'/g, "\\'")}', this)" class="absolute inset-0 m-auto w-8 h-8 rounded-full bg-black/60 hover:bg-gold-400 hover:text-black text-white flex items-center justify-center transition" title="Preview Audio">
                <i class="fa-solid fa-play text-xs"></i>
              </button>
            </div>
          </td>
          <td class="p-4">
            <div class="font-bold text-white text-sm font-cinzel">${t.title}</div>
            <div class="text-xs text-slate-400 mt-0.5 line-clamp-1">${t.description || 'Violin recital by Vishnu Prasanth'}</div>
            <div class="text-[10px] mt-1 flex items-center gap-1.5 ${isLocal ? 'text-emerald-400' : 'text-slate-400'}">
              <i class="fa-solid ${isLocal ? 'fa-hard-drive' : 'fa-link'} text-[9px]"></i>
              <span class="truncate max-w-xs">${isLocal ? 'Uploaded File' : (t.audio_url || '')}</span>
            </div>
          </td>
          <td class="p-4">
            <span class="px-2.5 py-1 rounded-full bg-gold-500/10 text-gold-400 border border-gold-500/30 text-[10px] font-bold uppercase">${t.category}</span>
            <div class="text-xs text-slate-400 font-mono mt-1.5"><i class="fa-regular fa-clock mr-1"></i>${t.duration || '3:30'}</div>
          </td>
          <td class="p-4 text-right">
            <div class="flex items-center justify-end gap-1">
              <button onclick="openEditTrackModal('${tJson}', true)" class="text-emerald-400 hover:text-emerald-300 px-2.5 py-1.5 rounded-lg bg-emerald-950/30 hover:bg-emerald-950/60 border border-emerald-500/30 text-[11px] font-semibold flex items-center gap-1 transition" title="Replace Audio File">
                <i class="fa-solid fa-file-arrow-up"></i> Replace
              </button>
              <button onclick="openEditTrackModal('${tJson}', false)" class="text-slate-400 hover:text-gold-400 p-2 rounded-lg hover:bg-gold-500/10 transition" title="Edit Track">
                <i class="fa-solid fa-pen-to-square text-sm"></i>
              </button>
              <button onclick="deleteAdminTrack(${t.id})" class="text-slate-400 hover:text-red-400 p-2 rounded-lg hover:bg-red-950/40 transition" title="Delete Track">
                <i class="fa-solid fa-trash-can text-sm"></i>
              </button>
            </div>
          </td>
        </tr>
      `}).join('');
    }
  } catch (err) {
    console.error('Failed to load music tracks:', err);
  }
}

window.moveAdminTrack = async function(id, direction) {
  try {
    const res = await fetch(`/api/admin/tracks/${id}/move`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ direction })
    });
    const data = await res.json();
    if (data.success) {
      loadAdminTracks();
    } else {
      alert(data.error || 'Failed to reorder track');
    }
  } catch (err) {
    alert('Error reordering track');
  }
};

window.deleteAdminTrack = async function(id) {
  if (!confirm('Are you sure you want to remove this audio track from the Music section?')) return;
  stopAdminTrackPreview();
  try {
    const res = await fetch(`/api/admin/tracks/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (data.success) {
      loadStats();
      loadAdminTracks();
    } else {
      alert(data.error || 'Failed to delete track');
    }
  } catch (err) {
    alert('Failed to delete track');
  }
};

async function uploadMediaFile(file, type, statusEl) {
  if (statusEl) {
    statusEl.textContent = `Uploading ${file.name}...`;
    statusEl.className = 'text-[11px] text-amber-400 mt-2';
  }
  const res = await fetch(`/api/admin/upload-media?type=${type}`, {
    method: 'POST',
    headers: {
      'Content-Type': file.type || 'application/octet-stream',
      'x-file-name': encodeURIComponent(file.name)
    },
    body: file
  });
  const data = await res.json();
  if (!data.success) throw new Error(data.error || 'Upload failed');
  if (statusEl) {
    statusEl.textContent = `Uploaded: ${file.name}`;
    statusEl.className = 'text-[11px] text-emerald-400 mt-2 font-semibold';
  }
  return data.url;
}

function detectAudioDuration(file, durationInput) {
  const objectUrl = URL.createObjectURL(file);
  const probe = new Audio(objectUrl);
  probe.addEventListener('loadedmetadata', () => {
    if (probe.duration && isFinite(probe.duration)) {
      const mins = Math.floor(probe.duration / 60);
      const secs = Math.floor(probe.duration % 60);
      durationInput.value = `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    }
    URL.revokeObjectURL(objectUrl);
  });
}

function initTrackModal() {
  const modal = document.getElementById('trackModal');
  const openBtn = document.getElementById('openNewTrackModalBtn');
  const closeBtn = document.getElementById('closeTrackModalBtn');
  const cancelBtn = document.getElementById('cancelTrackModalBtn');
  const form = document.getElementById('createTrackForm');
  const fileInput = document.getElementById('newTrackFileInput');
  const coverInput = document.getElementById('newTrackCoverInput');
  const statusEl = document.getElementById('newTrackUploadStatus');

  if (!modal || !form) return;

  if (openBtn) {
    openBtn.addEventListener('click', () => {
      form.reset();
      statusEl.textContent = 'Select an audio file from your computer or paste a direct URL below.';
      statusEl.className = 'text-[11px] text-slate-400 mt-2';
      modal.classList.remove('hidden');
    });
  }
  if (closeBtn) closeBtn.addEventListener('click', () => modal.classList.add('hidden'));
  if (cancelBtn) cancelBtn.addEventListener('click', () => modal.classList.add('hidden'));

  if (fileInput) {
    fileInput.addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      detectAudioDuration(file, document.getElementById('new_track_duration'));
      const titleInput = document.getElementById('new_track_title');
      if (!titleInput.value.trim()) {
        titleInput.value = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ');
      }
      try {
        const url = await uploadMediaFile(file, 'audio', statusEl);
        document.getElementById('new_track_audio_url').value = url;
      } catch (err) {
        statusEl.textContent = err.message;
        statusEl.className = 'text-[11px] text-red-400 mt-2';
      }
    });
  }

  if (coverInput) {
    coverInput.addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        const url = await uploadMediaFile(file, 'cover', statusEl);
        document.getElementById('new_track_cover_art').value = url;
      } catch (err) {
        alert(err.message);
      }
    });
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = Object.fromEntries(new FormData(form).entries());
    try {
      const res = await fetch('/api/admin/tracks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        form.reset();
        modal.classList.add('hidden');
        loadStats();
        loadAdminTracks();
      } else {
        alert(data.error || 'Failed to save track');
      }
    } catch (err) {
      alert('Network error saving track');
    }
  });
}

window.openEditTrackModal = function(trackJson, focusReplace = false) {
  const t = JSON.parse(decodeURIComponent(trackJson));
  document.getElementById('edit_track_id').value = t.id;
  document.getElementById('edit_track_audio_url').value = t.audio_url || '';
  document.getElementById('edit_track_title').value = t.title || '';
  document.getElementById('edit_track_category').value = t.category || 'Carnatic Fusion';
  document.getElementById('edit_track_duration').value = t.duration || '';
  document.getElementById('edit_track_cover_art').value = t.cover_art || '';
  document.getElementById('edit_track_description').value = t.description || '';

  const preview = document.getElementById('editTrackAudioPreview');
  if (preview) preview.src = t.audio_url || '';

  const statusEl = document.getElementById('editTrackUploadStatus');
  statusEl.textContent = 'Choose a new audio file to replace the existing audio, or edit the URL below.';
  statusEl.className = 'text-[11px] text-slate-400 mt-2';

  document.getElementById('editTrackModalTitle').textContent = focusReplace ? 'Replace Audio File' : 'Edit / Replace Audio Track';
  document.getElementById('editTrackModal').classList.remove('hidden');

  if (focusReplace) {
    setTimeout(() => document.getElementById('editTrackFileInput').click(), 120);
  }
};

function initEditTrackModal() {
  const modal = document.getElementById('editTrackModal');
  const closeBtn = document.getElementById('closeEditTrackModalBtn');
  const cancelBtn = document.getElementById('cancelEditTrackModalBtn');
  const form = document.getElementById('editTrackForm');
  const fileInput = document.getElementById('editTrackFileInput');
  const coverInput = document.getElementById('editTrackCoverInput');
  const statusEl = document.getElementById('editTrackUploadStatus');

  if (!modal || !form) return;

  const closeModal = () => {
    const preview = document.getElementById('editTrackAudioPreview');
    if (preview) preview.pause();
    modal.classList.add('hidden');
  };

  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  if (cancelBtn) cancelBtn.addEventListener('click', closeModal);

  if (fileInput) {
    fileInput.addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      detectAudioDuration(file, document.getElementById('edit_track_duration'));
      try {
        const url = await uploadMediaFile(file, 'audio', statusEl);
        document.getElementById('edit_track_audio_url').value = url;
        const preview = document.getElementById('editTrackAudioPreview');
        if (preview) preview.src = url;
      } catch (err) {
        statusEl.textContent = err.message;
        statusEl.className = 'text-[11px] text-red-400 mt-2';
      }
    });
  }

  if (coverInput) {
    coverInput.addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        const url = await uploadMediaFile(file, 'cover', statusEl);
        document.getElementById('edit_track_cover_art').value = url;
      } catch (err) {
        alert(err.message);
      }
    });
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('edit_track_id').value;
    const payload = Object.fromEntries(new FormData(form).entries());
    try {
      const res = await fetch(`/api/admin/tracks/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        closeModal();
        loadStats();
        loadAdminTracks();
      } else {
        alert(data.error || 'Failed to update track');
      }
    } catch (err) {
      alert('Network error updating track');
    }
  });
}

// ========================================================
// BAND MEMBERS MANAGER (Add, Edit, Upload Photo, Up/Down)
// ========================================================
async function loadAdminBand() {
  const tbody = document.getElementById('bandTableBody');
  if (!tbody) return;

  try {
    const res = await fetch('/api/band');
    const data = await res.json();
    if (data.success) {
      if (data.members.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" class="p-8 text-center text-slate-500">No band members added yet.</td></tr>`;
        return;
      }

      tbody.innerHTML = data.members.map((m, index) => {
        const mJson = encodeURIComponent(JSON.stringify(m));
        const isFirst = index === 0;
        const isLast = index === data.members.length - 1;
        return `
        <tr class="hover:bg-dark-800/40 transition">
          <td class="p-4">
            <div class="flex items-center gap-1.5">
              <span class="text-slate-500 font-mono text-[11px] w-5">#${index + 1}</span>
              <div class="flex flex-col gap-1">
                <button onclick="moveAdminBand(${m.id}, 'up')" ${isFirst ? 'disabled' : ''} class="w-6 h-6 rounded bg-dark-900 border border-slate-700 flex items-center justify-center text-[10px] ${isFirst ? 'text-slate-700 cursor-not-allowed' : 'text-slate-300 hover:text-gold-400 hover:border-gold-400'}" title="Move Up">
                  <i class="fa-solid fa-chevron-up"></i>
                </button>
                <button onclick="moveAdminBand(${m.id}, 'down')" ${isLast ? 'disabled' : ''} class="w-6 h-6 rounded bg-dark-900 border border-slate-700 flex items-center justify-center text-[10px] ${isLast ? 'text-slate-700 cursor-not-allowed' : 'text-slate-300 hover:text-gold-400 hover:border-gold-400'}" title="Move Down">
                  <i class="fa-solid fa-chevron-down"></i>
                </button>
              </div>
            </div>
          </td>
          <td class="p-4">
            <div class="w-12 h-12 rounded-full overflow-hidden border-2 border-gold-400/50 bg-black flex-shrink-0">
              <img src="${m.image_url || '/img/vishnu-prashanth.jpg'}" alt="${m.name}" class="w-full h-full object-cover object-top">
            </div>
          </td>
          <td class="p-4">
            <div class="font-bold text-white text-sm font-cinzel">${m.name}</div>
            <div class="text-[11px] text-gold-400 uppercase tracking-wider font-semibold mt-0.5">${m.role}</div>
          </td>
          <td class="p-4 max-w-xs">
            <p class="text-xs text-slate-400 line-clamp-2">${m.description || ''}</p>
          </td>
          <td class="p-4 text-right">
            <div class="flex items-center justify-end gap-1">
              <button onclick="openEditBandModal('${mJson}')" class="text-slate-400 hover:text-gold-400 p-2 rounded-lg hover:bg-gold-500/10 transition" title="Edit Member">
                <i class="fa-solid fa-pen-to-square text-sm"></i>
              </button>
              <button onclick="deleteAdminBand(${m.id})" class="text-slate-400 hover:text-red-400 p-2 rounded-lg hover:bg-red-950/40 transition" title="Delete Member">
                <i class="fa-solid fa-trash-can text-sm"></i>
              </button>
            </div>
          </td>
        </tr>
      `}).join('');
    }
  } catch (err) {
    console.error('Failed to load band members:', err);
  }
}

window.moveAdminBand = async function(id, direction) {
  try {
    const res = await fetch(`/api/admin/band/${id}/move`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ direction })
    });
    const data = await res.json();
    if (data.success) loadAdminBand();
    else alert(data.error || 'Failed to reorder member');
  } catch (err) {
    alert('Error reordering band member');
  }
};

window.deleteAdminBand = async function(id) {
  if (!confirm('Are you sure you want to remove this band member?')) return;
  try {
    const res = await fetch(`/api/admin/band/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (data.success) {
      loadStats();
      loadAdminBand();
    } else {
      alert(data.error || 'Failed to delete member');
    }
  } catch (err) {
    alert('Failed to delete band member');
  }
};

function initBandModal() {
  const modal = document.getElementById('bandModal');
  const openBtn = document.getElementById('openNewBandModalBtn');
  const closeBtn = document.getElementById('closeBandModalBtn');
  const cancelBtn = document.getElementById('cancelBandModalBtn');
  const form = document.getElementById('createBandForm');
  const imgInput = document.getElementById('newBandImageInput');
  const urlInput = document.getElementById('new_band_image_url');
  const preview = document.getElementById('newBandPhotoPreview');
  const statusEl = document.getElementById('newBandUploadStatus');

  if (!modal || !form) return;

  if (openBtn) {
    openBtn.addEventListener('click', () => {
      form.reset();
      preview.src = '/img/vishnu-prashanth.jpg';
      statusEl.textContent = 'Or paste an image URL below.';
      statusEl.className = 'text-[11px] text-slate-400 mt-1';
      modal.classList.remove('hidden');
    });
  }
  if (closeBtn) closeBtn.addEventListener('click', () => modal.classList.add('hidden'));
  if (cancelBtn) cancelBtn.addEventListener('click', () => modal.classList.add('hidden'));

  if (urlInput) {
    urlInput.addEventListener('input', () => {
      if (urlInput.value.trim()) preview.src = urlInput.value.trim();
    });
  }

  if (imgInput) {
    imgInput.addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        const url = await uploadMediaFile(file, 'cover', statusEl);
        urlInput.value = url;
        preview.src = url;
      } catch (err) {
        statusEl.textContent = err.message;
        statusEl.className = 'text-[11px] text-red-400 mt-1';
      }
    });
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = Object.fromEntries(new FormData(form).entries());
    try {
      const res = await fetch('/api/admin/band', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        form.reset();
        modal.classList.add('hidden');
        loadStats();
        loadAdminBand();
      } else {
        alert(data.error || 'Failed to add band member');
      }
    } catch (err) {
      alert('Network error adding band member');
    }
  });
}

window.openEditBandModal = function(memberJson) {
  const m = JSON.parse(decodeURIComponent(memberJson));
  document.getElementById('edit_band_id').value = m.id;
  document.getElementById('edit_band_image_url').value = m.image_url || '';
  document.getElementById('edit_band_name').value = m.name || '';
  document.getElementById('edit_band_role').value = m.role || '';
  document.getElementById('edit_band_description').value = m.description || '';
  document.getElementById('editBandPhotoPreview').src = m.image_url || '/img/vishnu-prashanth.jpg';

  const statusEl = document.getElementById('editBandUploadStatus');
  statusEl.textContent = 'Select a new photo to replace, or edit URL below.';
  statusEl.className = 'text-[11px] text-slate-400 mt-1';

  document.getElementById('editBandModal').classList.remove('hidden');
};

function initEditBandModal() {
  const modal = document.getElementById('editBandModal');
  const closeBtn = document.getElementById('closeEditBandModalBtn');
  const cancelBtn = document.getElementById('cancelEditBandModalBtn');
  const form = document.getElementById('editBandForm');
  const imgInput = document.getElementById('editBandImageInput');
  const urlInput = document.getElementById('edit_band_image_url');
  const preview = document.getElementById('editBandPhotoPreview');
  const statusEl = document.getElementById('editBandUploadStatus');

  if (!modal || !form) return;

  if (closeBtn) closeBtn.addEventListener('click', () => modal.classList.add('hidden'));
  if (cancelBtn) cancelBtn.addEventListener('click', () => modal.classList.add('hidden'));

  if (urlInput) {
    urlInput.addEventListener('input', () => {
      if (urlInput.value.trim()) preview.src = urlInput.value.trim();
    });
  }

  if (imgInput) {
    imgInput.addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        const url = await uploadMediaFile(file, 'cover', statusEl);
        urlInput.value = url;
        preview.src = url;
      } catch (err) {
        statusEl.textContent = err.message;
        statusEl.className = 'text-[11px] text-red-400 mt-1';
      }
    });
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('edit_band_id').value;
    const payload = Object.fromEntries(new FormData(form).entries());
    try {
      const res = await fetch(`/api/admin/band/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        modal.classList.add('hidden');
        loadStats();
        loadAdminBand();
      } else {
        alert(data.error || 'Failed to update band member');
      }
    } catch (err) {
      alert('Network error updating band member');
    }
  });
}

// ========================================================
// PERFORMANCE PACKAGES MANAGER (Add, Edit, Up/Down, Delete)
// ========================================================
async function loadAdminPackages() {
  const tbody = document.getElementById('packagesTableBody');
  if (!tbody) return;

  try {
    const res = await fetch('/api/packages');
    const data = await res.json();
    if (data.success) {
      if (data.packages.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" class="p-8 text-center text-slate-500">No performance packages added yet.</td></tr>`;
        return;
      }

      tbody.innerHTML = data.packages.map((p, index) => {
        const pJson = encodeURIComponent(JSON.stringify(p));
        const isFirst = index === 0;
        const isLast = index === data.packages.length - 1;
        return `
        <tr class="hover:bg-dark-800/40 transition">
          <td class="p-4">
            <div class="flex items-center gap-1.5">
              <span class="text-slate-500 font-mono text-[11px] w-5">#${index + 1}</span>
              <div class="flex flex-col gap-1">
                <button onclick="moveAdminPackage(${p.id}, 'up')" ${isFirst ? 'disabled' : ''} class="w-6 h-6 rounded bg-dark-900 border border-slate-700 flex items-center justify-center text-[10px] ${isFirst ? 'text-slate-700 cursor-not-allowed' : 'text-slate-300 hover:text-gold-400 hover:border-gold-400'}" title="Move Up">
                  <i class="fa-solid fa-chevron-up"></i>
                </button>
                <button onclick="moveAdminPackage(${p.id}, 'down')" ${isLast ? 'disabled' : ''} class="w-6 h-6 rounded bg-dark-900 border border-slate-700 flex items-center justify-center text-[10px] ${isLast ? 'text-slate-700 cursor-not-allowed' : 'text-slate-300 hover:text-gold-400 hover:border-gold-400'}" title="Move Down">
                  <i class="fa-solid fa-chevron-down"></i>
                </button>
              </div>
            </div>
          </td>
          <td class="p-4 text-gold-400 text-lg">
            <i class="${p.icon || 'fa-solid fa-music'}"></i>
          </td>
          <td class="p-4">
            <div class="font-bold text-white text-sm font-cinzel">${p.title}</div>
            ${p.is_featured ? '<span class="inline-block mt-1 px-2 py-0.5 rounded-full bg-gold-500/15 border border-gold-500/40 text-gold-400 text-[9px] font-bold uppercase">Highlighted</span>' : ''}
          </td>
          <td class="p-4 max-w-sm">
            <p class="text-xs text-slate-400 line-clamp-2">${p.description || ''}</p>
          </td>
          <td class="p-4 text-right">
            <div class="flex items-center justify-end gap-1">
              <button onclick="openEditPackageModal('${pJson}')" class="text-slate-400 hover:text-gold-400 p-2 rounded-lg hover:bg-gold-500/10 transition" title="Edit Package">
                <i class="fa-solid fa-pen-to-square text-sm"></i>
              </button>
              <button onclick="deleteAdminPackage(${p.id})" class="text-slate-400 hover:text-red-400 p-2 rounded-lg hover:bg-red-950/40 transition" title="Delete Package">
                <i class="fa-solid fa-trash-can text-sm"></i>
              </button>
            </div>
          </td>
        </tr>
      `}).join('');
    }
  } catch (err) {
    console.error('Failed to load performance packages:', err);
  }
}

window.moveAdminPackage = async function(id, direction) {
  try {
    const res = await fetch(`/api/admin/packages/${id}/move`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ direction })
    });
    const data = await res.json();
    if (data.success) loadAdminPackages();
    else alert(data.error || 'Failed to reorder package');
  } catch (err) {
    alert('Error reordering package');
  }
};

window.deleteAdminPackage = async function(id) {
  if (!confirm('Are you sure you want to delete this performance package?')) return;
  try {
    const res = await fetch(`/api/admin/packages/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (data.success) loadAdminPackages();
    else alert(data.error || 'Failed to delete package');
  } catch (err) {
    alert('Failed to delete package');
  }
};

function initPackageModal() {
  const modal = document.getElementById('packageModal');
  const openBtn = document.getElementById('openNewPackageModalBtn');
  const closeBtn = document.getElementById('closePackageModalBtn');
  const cancelBtn = document.getElementById('cancelPackageModalBtn');
  const form = document.getElementById('createPackageForm');

  if (!modal || !form) return;

  if (openBtn) {
    openBtn.addEventListener('click', () => {
      form.reset();
      modal.classList.remove('hidden');
    });
  }
  if (closeBtn) closeBtn.addEventListener('click', () => modal.classList.add('hidden'));
  if (cancelBtn) cancelBtn.addEventListener('click', () => modal.classList.add('hidden'));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
      title: document.getElementById('new_pkg_title').value,
      icon: document.getElementById('new_pkg_icon').value,
      is_featured: document.getElementById('new_pkg_featured').checked,
      description: document.getElementById('new_pkg_description').value
    };
    try {
      const res = await fetch('/api/admin/packages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        form.reset();
        modal.classList.add('hidden');
        loadAdminPackages();
      } else {
        alert(data.error || 'Failed to add package');
      }
    } catch (err) {
      alert('Network error adding package');
    }
  });
}

window.openEditPackageModal = function(pkgJson) {
  const p = JSON.parse(decodeURIComponent(pkgJson));
  document.getElementById('edit_pkg_id').value = p.id;
  document.getElementById('edit_pkg_title').value = p.title || '';
  document.getElementById('edit_pkg_icon').value = p.icon || 'fa-solid fa-music';
  document.getElementById('edit_pkg_featured').checked = Boolean(p.is_featured);
  document.getElementById('edit_pkg_description').value = p.description || '';
  document.getElementById('editPackageModal').classList.remove('hidden');
};

function initEditPackageModal() {
  const modal = document.getElementById('editPackageModal');
  const closeBtn = document.getElementById('closeEditPackageModalBtn');
  const cancelBtn = document.getElementById('cancelEditPackageModalBtn');
  const form = document.getElementById('editPackageForm');

  if (!modal || !form) return;

  if (closeBtn) closeBtn.addEventListener('click', () => modal.classList.add('hidden'));
  if (cancelBtn) cancelBtn.addEventListener('click', () => modal.classList.add('hidden'));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('edit_pkg_id').value;
    const payload = {
      title: document.getElementById('edit_pkg_title').value,
      icon: document.getElementById('edit_pkg_icon').value,
      is_featured: document.getElementById('edit_pkg_featured').checked,
      description: document.getElementById('edit_pkg_description').value
    };
    try {
      const res = await fetch(`/api/admin/packages/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        modal.classList.add('hidden');
        loadAdminPackages();
      } else {
        alert(data.error || 'Failed to update package');
      }
    } catch (err) {
      alert('Network error updating package');
    }
  });
}
