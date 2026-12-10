const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3030;

app.use(cors());
app.use(express.json());

// Serve static assets EXCEPT index.html (so the live dynamic server route always renders latest database content)
app.use(express.static(path.join(__dirname, 'public'), { index: false }));

// ========================
// PUBLIC API ROUTES
// ========================

// 1. Get band public data & upcoming events
app.get('/api/events', (req, res) => {
  try {
    const events = db.prepare('SELECT * FROM events ORDER BY event_date ASC').all();
    res.json({ success: true, events });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 2. Get audio tracks
app.get('/api/tracks', (req, res) => {
  try {
    const tracks = db.prepare('SELECT * FROM tracks ORDER BY sort_order ASC, id ASC').all();
    res.json({ success: true, tracks });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 3. Get reviews / testimonials
app.get('/api/reviews', (req, res) => {
  try {
    const reviews = db.prepare('SELECT * FROM reviews ORDER BY id DESC').all();
    res.json({ success: true, reviews });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 4. Get YouTube concert theater videos
app.get('/api/youtube', (req, res) => {
  try {
    const videos = db.prepare('SELECT * FROM youtube_videos ORDER BY sort_order ASC, id ASC').all();
    res.json({ success: true, videos });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 5. Get Instagram reels
app.get('/api/reels', (req, res) => {
  try {
    const reels = db.prepare('SELECT * FROM instagram_reels ORDER BY sort_order ASC, id ASC').all();
    res.json({ success: true, reels });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 6. Get Band Members
app.get('/api/band', (req, res) => {
  try {
    const members = db.prepare('SELECT * FROM band_members ORDER BY sort_order ASC, id ASC').all();
    res.json({ success: true, members });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 7. Get Performance Packages
app.get('/api/packages', (req, res) => {
  try {
    const packages = db.prepare('SELECT * FROM performance_packages ORDER BY sort_order ASC, id ASC').all();
    res.json({ success: true, packages });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 6. Submit a new Booking Enquiry
app.post('/api/bookings', (req, res) => {
  try {
    const { name, email, phone, event_type, event_date, location, guest_count, message } = req.body;
    if (!name || !phone || !event_type || !event_date || !location) {
      return res.status(400).json({ success: false, error: 'Please provide all required fields (Name, Phone, Event Type, Date, Location).' });
    }

    const stmt = db.prepare(`
      INSERT INTO bookings (name, email, phone, event_type, event_date, location, guest_count, message, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending')
    `);

    const result = stmt.run(
      name,
      email || '',
      phone,
      event_type,
      event_date,
      location,
      guest_count ? parseInt(guest_count) : null,
      message || ''
    );

    res.status(201).json({
      success: true,
      bookingId: result.lastInsertRowid,
      message: 'Booking enquiry submitted successfully! Our team will contact you shortly.'
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ========================
// ADMIN API ROUTES
// ========================

// 1. Get dashboard stats
app.get('/api/admin/stats', (req, res) => {
  try {
    const totalBookings = db.prepare('SELECT COUNT(*) as count FROM bookings').get().count;
    const pendingBookings = db.prepare("SELECT COUNT(*) as count FROM bookings WHERE status = 'pending'").get().count;
    const confirmedBookings = db.prepare("SELECT COUNT(*) as count FROM bookings WHERE status = 'confirmed'").get().count;
    const upcomingEvents = db.prepare("SELECT COUNT(*) as count FROM events WHERE status = 'upcoming'").get().count;
    const ytVideosCount = db.prepare('SELECT COUNT(*) as count FROM youtube_videos').get().count;
    const instaReelsCount = db.prepare('SELECT COUNT(*) as count FROM instagram_reels').get().count;
    const tracksCount = db.prepare('SELECT COUNT(*) as count FROM tracks').get().count;
    const bandCount = db.prepare('SELECT COUNT(*) as count FROM band_members').get().count;

    res.json({
      success: true,
      stats: {
        totalBookings,
        pendingBookings,
        confirmedBookings,
        upcomingEvents,
        ytVideosCount,
        instaReelsCount,
        tracksCount,
        bandCount
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 2. Get all bookings with filtering
app.get('/api/admin/bookings', (req, res) => {
  try {
    const { status, search } = req.query;
    let query = 'SELECT * FROM bookings WHERE 1=1';
    const params = [];

    if (status && status !== 'all') {
      query += ' AND status = ?';
      params.push(status);
    }
    if (search) {
      query += ' AND (name LIKE ? OR phone LIKE ? OR location LIKE ? OR event_type LIKE ?)';
      const s = `%${search}%`;
      params.push(s, s, s, s);
    }

    query += ' ORDER BY created_at DESC';
    const bookings = db.prepare(query).all(...params);
    res.json({ success: true, bookings });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 3. Update booking status
app.patch('/api/admin/bookings/:id/status', (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    if (!['pending', 'confirmed', 'declined', 'completed'].includes(status)) {
      return res.status(400).json({ success: false, error: 'Invalid status' });
    }

    const stmt = db.prepare('UPDATE bookings SET status = ? WHERE id = ?');
    const result = stmt.run(status, id);

    if (result.changes === 0) {
      return res.status(404).json({ success: false, error: 'Booking not found' });
    }

    res.json({ success: true, message: `Booking status updated to ${status}` });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 4. Delete booking
app.delete('/api/admin/bookings/:id', (req, res) => {
  try {
    const { id } = req.params;
    const stmt = db.prepare('DELETE FROM bookings WHERE id = ?');
    const result = stmt.run(id);

    if (result.changes === 0) {
      return res.status(404).json({ success: false, error: 'Booking not found' });
    }

    res.json({ success: true, message: 'Booking removed successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 5. Create event
app.post('/api/admin/events', (req, res) => {
  try {
    const { title, event_type, venue, city, event_date, time, ticket_link, description, status } = req.body;
    if (!title || !venue || !city || !event_date) {
      return res.status(400).json({ success: false, error: 'Please provide Title, Venue, City, and Date.' });
    }

    const stmt = db.prepare(`
      INSERT INTO events (title, event_type, venue, city, event_date, time, ticket_link, description, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const result = stmt.run(
      title,
      event_type || 'Concert',
      venue,
      city,
      event_date,
      time || '',
      ticket_link || '',
      description || '',
      status || 'upcoming'
    );

    res.status(201).json({ success: true, id: result.lastInsertRowid, message: 'Event added successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 6. Delete event
app.delete('/api/admin/events/:id', (req, res) => {
  try {
    const { id } = req.params;
    const stmt = db.prepare('DELETE FROM events WHERE id = ?');
    const result = stmt.run(id);
    if (result.changes === 0) {
      return res.status(404).json({ success: false, error: 'Event not found' });
    }
    res.json({ success: true, message: 'Event deleted' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ============================================
// ADMIN: YOUTUBE CONCERT THEATER CRUD
// ============================================

// Add a YouTube video
app.post('/api/admin/youtube', (req, res) => {
  try {
    const { title, category, video_id, duration, thumbnail_url, description, sort_order } = req.body;
    if (!title || !video_id) {
      return res.status(400).json({ success: false, error: 'Title and Video ID are required' });
    }

    // Helper: clean YouTube ID if user pastes full URL
    let cleanId = video_id.trim();
    if (cleanId.includes('v=')) {
      cleanId = cleanId.split('v=')[1].split('&')[0];
    } else if (cleanId.includes('youtu.be/')) {
      cleanId = cleanId.split('youtu.be/')[1].split('?')[0];
    } else if (cleanId.includes('embed/')) {
      cleanId = cleanId.split('embed/')[1].split('?')[0];
    }

    const defaultThumb = thumbnail_url && thumbnail_url.trim() ? thumbnail_url.trim() : `https://img.youtube.com/vi/${cleanId}/hqdefault.jpg`;

    const stmt = db.prepare(`
      INSERT INTO youtube_videos (title, category, video_id, duration, thumbnail_url, description, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    const result = stmt.run(
      title,
      category || 'Live Concert',
      cleanId,
      duration || 'Live',
      defaultThumb,
      description || '',
      sort_order ? parseInt(sort_order) : 0
    );

    res.status(201).json({ success: true, id: result.lastInsertRowid, message: 'YouTube video added successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Update an existing YouTube video
app.put('/api/admin/youtube/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { title, category, video_id, duration, thumbnail_url, description, sort_order } = req.body;
    if (!title || !video_id) {
      return res.status(400).json({ success: false, error: 'Title and Video ID are required' });
    }

    let cleanId = video_id.trim();
    if (cleanId.includes('v=')) {
      cleanId = cleanId.split('v=')[1].split('&')[0];
    } else if (cleanId.includes('youtu.be/')) {
      cleanId = cleanId.split('youtu.be/')[1].split('?')[0];
    } else if (cleanId.includes('embed/')) {
      cleanId = cleanId.split('embed/')[1].split('?')[0];
    }

    const defaultThumb = thumbnail_url && thumbnail_url.trim() ? thumbnail_url.trim() : `https://img.youtube.com/vi/${cleanId}/hqdefault.jpg`;

    const stmt = db.prepare(`
      UPDATE youtube_videos 
      SET title = ?, category = ?, video_id = ?, duration = ?, thumbnail_url = ?, description = ?, sort_order = ?
      WHERE id = ?
    `);

    const result = stmt.run(
      title,
      category || 'Live Concert',
      cleanId,
      duration || 'Live',
      defaultThumb,
      description || '',
      sort_order ? parseInt(sort_order) : 0,
      id
    );

    if (result.changes === 0) return res.status(404).json({ success: false, error: 'Video not found' });
    res.json({ success: true, message: 'YouTube video updated successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Delete a YouTube video
app.delete('/api/admin/youtube/:id', (req, res) => {
  try {
    const { id } = req.params;
    const result = db.prepare('DELETE FROM youtube_videos WHERE id = ?').run(id);
    if (result.changes === 0) return res.status(404).json({ success: false, error: 'Video not found' });
    res.json({ success: true, message: 'YouTube video deleted' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ============================================
// ADMIN: INSTAGRAM REELS CRUD
// ============================================

const { spawn } = require('child_process');

// Helper to auto-download Instagram Reel stream & poster if user pastes an instagram.com URL
function processInstagramUrlIfNeeded(reelId, videoUrl, fallbackPoster) {
  if (!videoUrl || !videoUrl.includes('instagram.com/')) return;

  const m = videoUrl.match(/(?:instagram\.com\/(?:p|reel|tv)\/([A-Za-z0-9_-]+))/);
  if (!m || !m[1]) return;
  const shortcode = m[1];

  const pyCode = `
import yt_dlp
import sqlite3

shortcode = "${shortcode}"
reel_id = ${reelId}
video_url = "https://www.instagram.com/p/" + shortcode + "/"
out_base = "public/videos/reel_" + shortcode

ydl_opts = {
    "format": "mp4/best",
    "writethumbnail": True,
    "outtmpl": out_base + ".%(ext)s",
    "quiet": True
}
try:
    with yt_dlp.YoutubeDL(ydl_opts) as ydl:
        ydl.download([video_url])

    local_video = "/videos/reel_" + shortcode + ".mp4"
    local_poster = "/videos/reel_" + shortcode + ".jpg"

    con = sqlite3.connect("database.sqlite")
    cur = con.cursor()
    cur.execute("UPDATE instagram_reels SET video_url = ?, poster_url = ?, insta_link = ? WHERE id = ?", (local_video, local_poster, video_url, reel_id))
    con.commit()
    con.close()
    print("Auto-synced reel " + shortcode)
except Exception as e:
    print("Error auto-syncing reel:", e)
`;

  const child = spawn('python', ['-c', pyCode], { detached: true, stdio: 'ignore' });
  child.unref();
}

// Add an Instagram reel
app.post('/api/admin/reels', (req, res) => {
  try {
    const { title, badge, video_url, poster_url, caption, likes_count, comments_count, audio_label, insta_link, sort_order } = req.body;
    if (!title || !video_url) {
      return res.status(400).json({ success: false, error: 'Title and Video URL are required' });
    }

    const stmt = db.prepare(`
      INSERT INTO instagram_reels (title, badge, video_url, poster_url, caption, likes_count, comments_count, audio_label, insta_link, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const result = stmt.run(
      title,
      badge || 'REEL',
      video_url,
      poster_url || '/img/vishnu-prashanth.jpg',
      caption || '',
      likes_count || '1.2k',
      comments_count || '45',
      audio_label || 'Original Audio - Vishnu Prasanth',
      insta_link || (video_url.includes('instagram.com') ? video_url : 'https://www.instagram.com/vishnuprasanthliveband'),
      sort_order ? parseInt(sort_order) : 0
    );

    const newId = result.lastInsertRowid;
    processInstagramUrlIfNeeded(newId, video_url, poster_url);

    res.status(201).json({ success: true, id: newId, message: 'Instagram Reel added successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Update an existing Instagram reel
app.put('/api/admin/reels/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { title, badge, video_url, poster_url, caption, likes_count, comments_count, audio_label, insta_link, sort_order } = req.body;
    if (!title || !video_url) {
      return res.status(400).json({ success: false, error: 'Title and Video URL are required' });
    }

    const stmt = db.prepare(`
      UPDATE instagram_reels
      SET title = ?, badge = ?, video_url = ?, poster_url = ?, caption = ?, likes_count = ?, comments_count = ?, audio_label = ?, insta_link = ?, sort_order = ?
      WHERE id = ?
    `);

    const result = stmt.run(
      title,
      badge || 'REEL',
      video_url,
      poster_url || '/img/vishnu-prashanth.jpg',
      caption || '',
      likes_count || '1.2k',
      comments_count || '45',
      audio_label || 'Original Audio - Vishnu Prasanth',
      insta_link || (video_url.includes('instagram.com') ? video_url : 'https://www.instagram.com/vishnuprasanthliveband'),
      sort_order ? parseInt(sort_order) : 0,
      id
    );

    if (result.changes === 0) return res.status(404).json({ success: false, error: 'Reel not found' });

    processInstagramUrlIfNeeded(id, video_url, poster_url);

    res.json({ success: true, message: 'Instagram reel updated successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Delete an Instagram reel
app.delete('/api/admin/reels/:id', (req, res) => {
  try {
    const { id } = req.params;
    const result = db.prepare('DELETE FROM instagram_reels WHERE id = ?').run(id);
    if (result.changes === 0) return res.status(404).json({ success: false, error: 'Reel not found' });
    res.json({ success: true, message: 'Instagram reel deleted' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ========================
// MUSIC TRACKS & AUDIO UPLOAD ADMIN ROUTES
// ========================

// Upload audio or cover image binary directly
app.post('/api/admin/upload-media', express.raw({ type: () => true, limit: '50mb' }), (req, res) => {
  try {
    if (!req.body || !Buffer.isBuffer(req.body) || req.body.length === 0) {
      return res.status(400).json({ success: false, error: 'No file data received' });
    }

    const mediaType = req.query.type === 'cover' ? 'cover' : 'audio';
    const rawName = decodeURIComponent(req.headers['x-file-name'] || (mediaType === 'cover' ? 'cover.jpg' : 'track.mp3'));
    const ext = path.extname(rawName).toLowerCase() || (mediaType === 'cover' ? '.jpg' : '.mp3');

    const allowedAudio = ['.mp3', '.wav', '.ogg', '.m4a', '.aac', '.flac', '.webm'];
    const allowedCover = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];
    const allowed = mediaType === 'cover' ? allowedCover : allowedAudio;

    if (!allowed.includes(ext)) {
      return res.status(400).json({ success: false, error: `Unsupported file type: ${ext}` });
    }

    const baseName = path.basename(rawName, ext).replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 40) || mediaType;
    const fileName = `${baseName}_${Date.now()}${ext}`;
    const subDir = mediaType === 'cover' ? path.join('img', 'covers') : 'audio';
    const targetDir = path.join(__dirname, 'public', subDir);
    fs.mkdirSync(targetDir, { recursive: true });

    fs.writeFileSync(path.join(targetDir, fileName), req.body);
    const publicUrl = '/' + subDir.replace(/\\/g, '/') + '/' + fileName;

    res.json({ success: true, url: publicUrl, fileName });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Add a new music track
app.post('/api/admin/tracks', (req, res) => {
  try {
    const { title, category, duration, audio_url, cover_art, description, sort_order } = req.body;
    if (!title || !category || !audio_url) {
      return res.status(400).json({ success: false, error: 'Title, Category, and Audio file/URL are required' });
    }

    const maxOrderRow = db.prepare('SELECT COALESCE(MAX(sort_order), 0) as maxOrder FROM tracks').get();
    const finalOrder = (sort_order !== undefined && sort_order !== '') ? parseInt(sort_order, 10) : (maxOrderRow.maxOrder + 1);

    const result = db.prepare(`
      INSERT INTO tracks (title, category, duration, audio_url, cover_art, description, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      title.trim(),
      category.trim(),
      duration ? duration.trim() : '3:30',
      audio_url.trim(),
      (cover_art && cover_art.trim()) ? cover_art.trim() : '/img/vishnu-prashanth.jpg',
      description ? description.trim() : '',
      finalOrder
    );

    res.status(201).json({ success: true, id: result.lastInsertRowid, message: 'Audio track added successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Update / replace an existing music track
app.put('/api/admin/tracks/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { title, category, duration, audio_url, cover_art, description } = req.body;
    if (!title || !category || !audio_url) {
      return res.status(400).json({ success: false, error: 'Title, Category, and Audio file/URL are required' });
    }

    const result = db.prepare(`
      UPDATE tracks
      SET title = ?, category = ?, duration = ?, audio_url = ?, cover_art = ?, description = ?
      WHERE id = ?
    `).run(
      title.trim(),
      category.trim(),
      duration ? duration.trim() : '3:30',
      audio_url.trim(),
      (cover_art && cover_art.trim()) ? cover_art.trim() : '/img/vishnu-prashanth.jpg',
      description ? description.trim() : '',
      id
    );

    if (result.changes === 0) return res.status(404).json({ success: false, error: 'Track not found' });
    res.json({ success: true, message: 'Audio track updated successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Move track up or down in display order
app.post('/api/admin/tracks/:id/move', (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const { direction } = req.body;
    if (direction !== 'up' && direction !== 'down') {
      return res.status(400).json({ success: false, error: 'Direction must be up or down' });
    }

    const tracks = db.prepare('SELECT id FROM tracks ORDER BY sort_order ASC, id ASC').all();
    const idx = tracks.findIndex(t => t.id === id);
    if (idx === -1) return res.status(404).json({ success: false, error: 'Track not found' });

    const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= tracks.length) {
      return res.json({ success: true, message: 'Already at boundary' });
    }

    // Swap in array then normalize sort_order 1..N in a transaction
    const temp = tracks[idx];
    tracks[idx] = tracks[targetIdx];
    tracks[targetIdx] = temp;

    const updateStmt = db.prepare('UPDATE tracks SET sort_order = ? WHERE id = ?');
    const tx = db.transaction((ordered) => {
      ordered.forEach((t, i) => updateStmt.run(i + 1, t.id));
    });
    tx(tracks);

    res.json({ success: true, message: `Track moved ${direction}` });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Delete a music track
app.delete('/api/admin/tracks/:id', (req, res) => {
  try {
    const { id } = req.params;
    const result = db.prepare('DELETE FROM tracks WHERE id = ?').run(id);
    if (result.changes === 0) return res.status(404).json({ success: false, error: 'Track not found' });
    res.json({ success: true, message: 'Track deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ========================
// BAND MEMBERS ADMIN ROUTES
// ========================

// Add a band member
app.post('/api/admin/band', (req, res) => {
  try {
    const { name, role, description, image_url } = req.body;
    if (!name || !role) {
      return res.status(400).json({ success: false, error: 'Name and Role are required' });
    }
    const maxOrder = db.prepare('SELECT COALESCE(MAX(sort_order), 0) as maxOrder FROM band_members').get().maxOrder;
    const result = db.prepare(`
      INSERT INTO band_members (name, role, description, image_url, sort_order)
      VALUES (?, ?, ?, ?, ?)
    `).run(
      name.trim(),
      role.trim(),
      description ? description.trim() : '',
      (image_url && image_url.trim()) ? image_url.trim() : '/img/vishnu-prashanth.jpg',
      maxOrder + 1
    );
    res.status(201).json({ success: true, id: result.lastInsertRowid, message: 'Band member added' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Update a band member
app.put('/api/admin/band/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { name, role, description, image_url } = req.body;
    if (!name || !role) {
      return res.status(400).json({ success: false, error: 'Name and Role are required' });
    }
    const result = db.prepare(`
      UPDATE band_members
      SET name = ?, role = ?, description = ?, image_url = ?
      WHERE id = ?
    `).run(
      name.trim(),
      role.trim(),
      description ? description.trim() : '',
      (image_url && image_url.trim()) ? image_url.trim() : '/img/vishnu-prashanth.jpg',
      id
    );
    if (result.changes === 0) return res.status(404).json({ success: false, error: 'Band member not found' });
    res.json({ success: true, message: 'Band member updated' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Move band member up or down
app.post('/api/admin/band/:id/move', (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const { direction } = req.body;
    if (direction !== 'up' && direction !== 'down') {
      return res.status(400).json({ success: false, error: 'Direction must be up or down' });
    }
    const members = db.prepare('SELECT id FROM band_members ORDER BY sort_order ASC, id ASC').all();
    const idx = members.findIndex(m => m.id === id);
    if (idx === -1) return res.status(404).json({ success: false, error: 'Band member not found' });

    const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= members.length) {
      return res.json({ success: true, message: 'Already at boundary' });
    }
    const temp = members[idx];
    members[idx] = members[targetIdx];
    members[targetIdx] = temp;

    const updateStmt = db.prepare('UPDATE band_members SET sort_order = ? WHERE id = ?');
    db.transaction((ordered) => {
      ordered.forEach((m, i) => updateStmt.run(i + 1, m.id));
    })(members);

    res.json({ success: true, message: `Member moved ${direction}` });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Delete a band member
app.delete('/api/admin/band/:id', (req, res) => {
  try {
    const { id } = req.params;
    const result = db.prepare('DELETE FROM band_members WHERE id = ?').run(id);
    if (result.changes === 0) return res.status(404).json({ success: false, error: 'Band member not found' });
    res.json({ success: true, message: 'Band member deleted' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ========================
// PERFORMANCE PACKAGES ADMIN ROUTES
// ========================

app.post('/api/admin/packages', (req, res) => {
  try {
    const { title, description, icon, is_featured } = req.body;
    if (!title) {
      return res.status(400).json({ success: false, error: 'Package Title is required' });
    }
    const maxOrder = db.prepare('SELECT COALESCE(MAX(sort_order), 0) as maxOrder FROM performance_packages').get().maxOrder;
    const result = db.prepare(`
      INSERT INTO performance_packages (title, description, icon, is_featured, sort_order)
      VALUES (?, ?, ?, ?, ?)
    `).run(
      title.trim(),
      description ? description.trim() : '',
      (icon && icon.trim()) ? icon.trim() : 'fa-solid fa-music',
      is_featured ? 1 : 0,
      maxOrder + 1
    );
    res.status(201).json({ success: true, id: result.lastInsertRowid, message: 'Package added' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.put('/api/admin/packages/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, icon, is_featured } = req.body;
    if (!title) {
      return res.status(400).json({ success: false, error: 'Package Title is required' });
    }
    const result = db.prepare(`
      UPDATE performance_packages
      SET title = ?, description = ?, icon = ?, is_featured = ?
      WHERE id = ?
    `).run(
      title.trim(),
      description ? description.trim() : '',
      (icon && icon.trim()) ? icon.trim() : 'fa-solid fa-music',
      is_featured ? 1 : 0,
      id
    );
    if (result.changes === 0) return res.status(404).json({ success: false, error: 'Package not found' });
    res.json({ success: true, message: 'Package updated' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/admin/packages/:id/move', (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const { direction } = req.body;
    if (direction !== 'up' && direction !== 'down') {
      return res.status(400).json({ success: false, error: 'Direction must be up or down' });
    }
    const pkgs = db.prepare('SELECT id FROM performance_packages ORDER BY sort_order ASC, id ASC').all();
    const idx = pkgs.findIndex(p => p.id === id);
    if (idx === -1) return res.status(404).json({ success: false, error: 'Package not found' });

    const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= pkgs.length) {
      return res.json({ success: true, message: 'Already at boundary' });
    }
    const temp = pkgs[idx];
    pkgs[idx] = pkgs[targetIdx];
    pkgs[targetIdx] = temp;

    const updateStmt = db.prepare('UPDATE performance_packages SET sort_order = ? WHERE id = ?');
    db.transaction((ordered) => {
      ordered.forEach((p, i) => updateStmt.run(i + 1, p.id));
    })(pkgs);

    res.json({ success: true, message: `Package moved ${direction}` });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.delete('/api/admin/packages/:id', (req, res) => {
  try {
    const { id } = req.params;
    const result = db.prepare('DELETE FROM performance_packages WHERE id = ?').run(id);
    if (result.changes === 0) return res.status(404).json({ success: false, error: 'Package not found' });
    res.json({ success: true, message: 'Package deleted' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Helper: Escape HTML strings for safe SSR injection
function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/'/g, '&#039;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// Generate SSR HTML for Instagram Reels directly from SQLite DB
function renderReelsDeckSSR() {
  const reels = db.prepare('SELECT * FROM instagram_reels ORDER BY sort_order ASC, id ASC').all();
  if (!reels || reels.length === 0) return '';

  return reels.map(r => `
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

// Generate SSR HTML for YouTube Concert Theater directly from SQLite DB
function renderYoutubeTheaterSSR(html) {
  const vids = db.prepare('SELECT * FROM youtube_videos ORDER BY sort_order ASC, id ASC').all();
  if (!vids || vids.length === 0) return html;

  const first = vids[0];
  // Replace main screen
  html = html.replace(
    /src="https:\/\/www\.youtube-nocookie\.com\/embed\/[^"]+"/,
    `src="https://www.youtube-nocookie.com/embed/${first.video_id}?enablejsapi=1&rel=0&modestbranding=1"`
  );
  html = html.replace(
    /<h3 id="ytCurrentTitle"[^>]*>.*?<\/h3>/s,
    `<h3 id="ytCurrentTitle" class="text-base sm:text-lg font-cinzel font-bold text-white mt-0.5">${escapeHtml(first.title)}</h3>`
  );
  html = html.replace(
    /<p id="ytCurrentDesc"[^>]*>.*?<\/p>/s,
    `<p id="ytCurrentDesc" class="text-xs text-slate-400">${escapeHtml(first.description || '')}</p>`
  );

  return html;
}

// Dynamic server-side rendering for index page so browser always gets fresh DB content instantly
app.get('/', (req, res) => {
  try {
    let indexHtml = fs.readFileSync(path.join(__dirname, 'public', 'index.html'), 'utf8');

    // Inject latest reels
    const reelsHtml = renderReelsDeckSSR();
    indexHtml = indexHtml.replace(
      /<div id="reelsDeckContainer"[^>]*>.*?<\/div>\s*<\/div>\s*<\/section>/s,
      `<div id="reelsDeckContainer" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">\n${reelsHtml}\n      </div>\n    </div>\n  </section>`
    );

    // Inject latest youtube video
    indexHtml = renderYoutubeTheaterSSR(indexHtml);

    res.send(indexHtml);
  } catch (err) {
    console.error('SSR render error:', err);
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
  }
});

// Fallback to index.html for single-page experience
app.get('*', (req, res) => {
  try {
    let indexHtml = fs.readFileSync(path.join(__dirname, 'public', 'index.html'), 'utf8');
    const reelsHtml = renderReelsDeckSSR();
    indexHtml = indexHtml.replace(
      /<div id="reelsDeckContainer"[^>]*>.*?<\/div>\s*<\/div>\s*<\/section>/s,
      `<div id="reelsDeckContainer" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">\n${reelsHtml}\n      </div>\n    </div>\n  </section>`
    );
    indexHtml = renderYoutubeTheaterSSR(indexHtml);
    res.send(indexHtml);
  } catch (err) {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
  }
});

app.listen(PORT, () => {
  console.log(`🎻 Vishnu PRASHANTH Live Band Server running on http://localhost:${PORT}`);
});
