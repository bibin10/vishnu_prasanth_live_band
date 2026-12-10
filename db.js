const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, 'database.sqlite'));

// Enable WAL mode for better concurrency
db.pragma('journal_mode = WAL');

// Initialize database schema
db.exec(`
  CREATE TABLE IF NOT EXISTS bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT,
    phone TEXT NOT NULL,
    event_type TEXT NOT NULL,
    event_date TEXT NOT NULL,
    location TEXT NOT NULL,
    guest_count INTEGER,
    message TEXT,
    status TEXT DEFAULT 'pending', -- pending, confirmed, declined, completed
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    event_type TEXT,
    venue TEXT NOT NULL,
    city TEXT NOT NULL,
    event_date TEXT NOT NULL,
    time TEXT,
    ticket_link TEXT,
    description TEXT,
    status TEXT DEFAULT 'upcoming', -- upcoming, completed, cancelled
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS gallery (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    category TEXT NOT NULL, -- concert, wedding, fusion, temple, rehearsal
    image_url TEXT NOT NULL,
    caption TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS tracks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    category TEXT NOT NULL, -- Carnatic, Fusion, Film Instrumental, Acoustic
    duration TEXT,
    audio_url TEXT,
    cover_art TEXT,
    description TEXT,
    sort_order INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    author TEXT NOT NULL,
    role TEXT,
    rating INTEGER DEFAULT 5,
    comment TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS youtube_videos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    video_id TEXT NOT NULL, -- e.g. YouTube video ID like 5qap5aO4i9A or full embed
    duration TEXT,
    thumbnail_url TEXT,
    description TEXT,
    sort_order INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS instagram_reels (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    badge TEXT DEFAULT 'REEL',
    video_url TEXT NOT NULL,
    poster_url TEXT,
    caption TEXT,
    likes_count TEXT DEFAULT '4.2k',
    comments_count TEXT DEFAULT '150',
    audio_label TEXT DEFAULT 'Original Audio - Vishnu Prasanth',
    insta_link TEXT DEFAULT 'https://www.instagram.com/vishnuprasanthliveband',
    sort_order INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS band_members (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    role TEXT NOT NULL,
    description TEXT,
    image_url TEXT,
    sort_order INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS performance_packages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    icon TEXT DEFAULT 'fa-solid fa-music',
    is_featured INTEGER DEFAULT 0,
    sort_order INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

// Seed YouTube videos if table is empty
const ytCount = db.prepare('SELECT COUNT(*) as count FROM youtube_videos').get().count;
if (ytCount === 0) {
  const insertYt = db.prepare(`
    INSERT INTO youtube_videos (title, category, video_id, duration, thumbnail_url, description, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  insertYt.run('Carnatic Fusion Symphony Live in Kochi', 'Carnatic Fusion', '5qap5aO4i9A', '12 mins', 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=300&auto=format&fit=crop&q=80', 'Vishnu Prasanth on 5-string electric violin with traditional temple percussion.', 1);
  insertYt.run('Malayalam Cinema Nostalgia Violin Medley', 'Film Medley', 'kJQP7kiw5Fk', '8 mins', 'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?w=300&auto=format&fit=crop&q=80', 'Evergreen Malayalam classic film hits rendered with acoustic violin and acoustic grand piano.', 2);
  insertYt.run('Vaikom Temple Utsavam Live Stage', 'Temple Festival', 'L_LUpnjgPso', '15 mins', '/img/vishnu-prashanth.jpg', 'High-voltage live fusion recital featuring Chenda Melam, Idakka, drums, and lead violin.', 3);
  insertYt.run('Raga Shankarabharanam Rock Jam', 'Raga Rock Fusion', 'fJ9rUzIMcZQ', '6 mins', 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=300&auto=format&fit=crop&q=80', 'Classical ragam meets heavy rock percussion and electric guitar rhythm in an electrifying jam.', 4);
}

// Seed Instagram reels if table is empty
const reelCount = db.prepare('SELECT COUNT(*) as count FROM instagram_reels').get().count;
if (reelCount === 0) {
  const insertReel = db.prepare(`
    INSERT INTO instagram_reels (title, badge, video_url, poster_url, caption, likes_count, comments_count, audio_label, insta_link, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertReel.run('Rapid Swara Electric Violin', 'REEL', 'https://cdn.pixabay.com/video/2020/05/25/40130-424364449_tiny.mp4', '/img/vishnu-prashanth.jpg', 'Rapid swara finger movement on 5-string electric violin 🔥 #CarnaticFusion', '4.2k', '188', 'Original Audio - Vishnu Prasanth', 'https://www.instagram.com/vishnuprasanthliveband', 1);
  insertReel.run('Malare Violin Soul Cover', 'ACOUSTIC', 'https://cdn.pixabay.com/video/2021/08/04/83875-584065609_tiny.mp4', 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=400&auto=format&fit=crop&q=80', 'Soulful acoustic violin rendition of all-time evergreen melody 🎻❤️', '8.9k', '340', 'Malare Violin Soul Cover', 'https://www.instagram.com/vishnuprasanthliveband', 2);
  insertReel.run('Jam Room Chenda Groove', 'STUDIO JAM', 'https://cdn.pixabay.com/video/2020/09/24/51139-463870624_tiny.mp4', 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=400&auto=format&fit=crop&q=80', 'When traditional Kerala Idakka locks with electric violin grooves ✨', '6.1k', '215', 'Live Jam Jam Room Audio', 'https://www.instagram.com/vishnuprasanthliveband', 3);
  insertReel.run('5000+ Crowd Stadium Encore', 'LIVE STAGE', 'https://cdn.pixabay.com/video/2016/09/21/5391-183786491_tiny.mp4', 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=400&auto=format&fit=crop&q=80', 'Electrifying concert encore! 5,000+ people singing with the strings in Trivandrum ⚡', '12.4k', '580', 'Live Stadium Soundboard', 'https://www.instagram.com/vishnuprasanthliveband', 4);
}

// Seed initial data if tables are empty
const bookingCount = db.prepare('SELECT COUNT(*) as count FROM bookings').get().count;
if (bookingCount === 0) {
  const insertBooking = db.prepare(`
    INSERT INTO bookings (name, email, phone, event_type, event_date, location, guest_count, message, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertBooking.run('Dr. Arvind Menon', 'arvind.menon@example.com', '+91 98471 23456', 'Wedding Reception', '2026-12-15', 'Lulu Bolgatty International Convention Centre, Kochi', 600, 'We would love a 2.5-hour blend of Carnatic fusion and modern Malayalam/Tamil violin melodies for our reception dinner.', 'confirmed');
  insertBooking.run('Anjali & Siddharth', 'anjali.sid@example.com', '+91 94470 65432', 'Engagement & Sangeet', '2026-12-28', 'River Retreat Heritage Ayurvedic Resort, Cheruthuruthy', 250, 'High-energy fusion violin set with percussion (Chenda & Mridangam fusion).', 'pending');
  insertBooking.run('Rotary Club Vaikom', 'rotary.vaikom@example.com', '+91 98950 11223', 'Annual Cultural Gala', '2027-01-10', 'Vaikom Town Hall, Kottayam', 400, 'Opening classical invocation followed by popular film instrumentals.', 'confirmed');
  insertBooking.run('Deepak Varma', 'deepak.varma@example.com', '+91 97455 88990', 'Corporate Annual Meet', '2027-01-22', 'Grand Hyatt Kochi Bolgatty', 500, 'Background ambient acoustic violin performance followed by electric violin fusion set.', 'pending');
}

const eventCount = db.prepare('SELECT COUNT(*) as count FROM events').get().count;
if (eventCount === 0) {
  const insertEvent = db.prepare(`
    INSERT INTO events (title, event_type, venue, city, event_date, time, ticket_link, description, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertEvent.run('Strings of Vaikom - Grand Fusion Fest', 'Public Concert', 'Vaikom Temple Ground / Cultural Centre', 'Vaikom, Kottayam', '2026-12-20', '6:30 PM', '#booking', 'An exhilarating Carnatic fusion evening featuring traditional violin harmonies with contemporary percussion.', 'upcoming');
  insertEvent.run('Cochin Strings Festival 2026', 'Music Festival', 'Durbar Hall Ground', 'Kochi, Kerala', '2027-01-05', '7:00 PM', '#booking', 'Headlining the annual string fest with Vishnu PRASHANTH Live Band and guest vocalists.', 'upcoming');
  insertEvent.run('Kovalam Sunset Fusion Night', 'Resort Concert', 'Leela Kovalam Beach Amphitheatre', 'Thiruvananthapuram', '2027-01-18', '5:30 PM', '#booking', 'Sunset acoustic violin and keyboard session overlooking the Arabian sea.', 'upcoming');
  insertEvent.run('Calicut Cultural Extravaganza', 'Cultural Festival', 'Tagore Centenary Hall', 'Kozhikode', '2027-02-14', '6:00 PM', '#booking', 'Valentine special romantic violin unplugged and fusion covers.', 'upcoming');
}

const trackCols = db.prepare("PRAGMA table_info(tracks)").all();
if (!trackCols.some(c => c.name === 'sort_order')) {
  db.exec('ALTER TABLE tracks ADD COLUMN sort_order INTEGER DEFAULT 0');
  db.exec('UPDATE tracks SET sort_order = id');
}

const trackCount = db.prepare('SELECT COUNT(*) as count FROM tracks').get().count;
if (trackCount === 0) {
  const insertTrack = db.prepare(`
    INSERT INTO tracks (title, category, duration, audio_url, cover_art, description)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  insertTrack.run('Raga Vasantha Fusion Symphony', 'Carnatic Fusion', '4:45', 'https://cdn.freesound.org/previews/612/612610_5674468-lq.mp3', 'https://images.unsplash.com/photo-1511192336575-5a79af67a629?w=600&auto=format&fit=crop&q=80', 'Traditional South Indian classical ragas rendered on the electric violin with punchy drums and bass.');
  insertTrack.run('Vaikom Breeze (Acoustic Violin Solo)', 'Acoustic Solo', '3:30', 'https://cdn.freesound.org/previews/610/610190_11861866-lq.mp3', 'https://images.unsplash.com/photo-1612225330812-01a9c6b355ec?w=600&auto=format&fit=crop&q=80', 'Soothing melody inspired by the peaceful backwaters of Vaikom, Kottayam.');
  insertTrack.run('Malabar Groove - Malayalam Hit Medley', 'Film Instrumental', '5:15', 'https://cdn.freesound.org/previews/566/566436_11861866-lq.mp3', 'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?w=600&auto=format&fit=crop&q=80', 'Violin rendition of evergreen Malayalam golden hits fused with contemporary funk beats.');
  insertTrack.run('Shiva Thandavam - Electric Strings', 'Devotional Rock', '4:10', 'https://cdn.freesound.org/previews/573/573381_2282212-lq.mp3', 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=600&auto=format&fit=crop&q=80', 'High-energy classical orchestration dedicated to Vaikom Mahadeva with Chenda rhythm section.');
}

const reviewCount = db.prepare('SELECT COUNT(*) as count FROM reviews').get().count;
if (reviewCount === 0) {
  const insertReview = db.prepare(`
    INSERT INTO reviews (author, role, rating, comment)
    VALUES (?, ?, ?, ?)
  `);

  insertReview.run('Gautham & Sneha', 'Wedding Couple (Grand Hyatt Kochi)', 5, 'Vishnu PRASHANTH Live Band turned our wedding reception into pure magic! The violin notes gave goosebumps to every single guest. Truly world-class.');
  insertReview.run('Radhakrishnan Nair', 'Secretary, Vaikom Kshetra Kalasamithi', 5, 'A proud jewel of Vaikom! Vishnu’s mastery of both Carnatic classical and modern fusion keeps audience of all generations captivated.');
  insertReview.run('Anand Mahadevan', 'Event Director, Luxiva Events & Productions', 5, 'Whenever we have an elite corporate gala or NRI luxury wedding in Kerala, Vishnu PRASHANTH is our #1 live act choice. Unmatched professionalism and soul-stirring music.');
}

const bandCount = db.prepare('SELECT COUNT(*) as count FROM band_members').get().count;
if (bandCount === 0) {
  const insertBand = db.prepare(`
    INSERT INTO band_members (name, role, description, image_url, sort_order)
    VALUES (?, ?, ?, ?, ?)
  `);
  insertBand.run('Vishnu Prasanth', 'Lead Violin & Bandleader', 'Virtuoso acoustic & 5-string electric violin, Carnatic arrangements & musical direction.', '/img/vishnu-prashanth.jpg', 1);
  insertBand.run('Anoop Vaikom', 'Traditional & Ethnic Percussion', "Mridangam, Ghatam, Chenda, and Temple Idakka bringing Kerala's cultural soul.", 'https://images.unsplash.com/photo-1519892300165-cb5542fb47c7?w=300&auto=format&fit=crop&q=80', 2);
  insertBand.run('Nikhil Raj', 'Keyboards & Synth Orchestration', 'Harmonic beds, ambient textures, piano solos, and contemporary chord progressions.', '/img/keyboards.jpg', 3);
  insertBand.run('Renjith & Joe', 'Drums & Bass Rhythm Section', 'Acoustic drums, electronic pads, and 5-string bass guitar powering high-octane stage energy.', 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=300&auto=format&fit=crop&q=80', 4);
}

const packageCount = db.prepare('SELECT COUNT(*) as count FROM performance_packages').get().count;
if (packageCount === 0) {
  const insertPkg = db.prepare(`
    INSERT INTO performance_packages (title, description, icon, is_featured, sort_order)
    VALUES (?, ?, ?, ?, ?)
  `);
  insertPkg.run('Acoustic Strings Trio', 'Violin, Keyboard & Acoustic Percussion. Ideal for intimate wedding muhurtham, cocktail dinners & VIP lounges.', 'fa-solid fa-feather', 0, 1);
  insertPkg.run('The Full Fusion Sextet (Most Popular)', '6-piece band with electric violin, live drums, bass, synth, Mridangam & Chenda. Tailor-made for big wedding receptions, mega stage shows & college fests.', 'fa-solid fa-guitar', 1, 2);
  insertPkg.run('Carnatic Classical Concert', 'Traditional Carnatic violin recital with Mridangam and Ghatam for temple festivals (Utsavams), sabhas, and classical cultural programs.', 'fa-solid fa-landmark', 0, 3);
}

module.exports = db;
