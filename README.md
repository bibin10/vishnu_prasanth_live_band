# 🎻 VISHNU PRASHANTH LIVE BAND
### Official Website & Event Booking Management System
**Violinist & Carnatic-Contemporary Fusion Ensemble | Vaikom, Kottayam, Kerala**

---

## 🌟 Overview
This full-stack web application is designed specifically for **Vishnu Prashanth Live Band**, spotlighting the acclaimed violinist from **Vaikom, Kerala**. It provides a high-converting public presence for music enthusiasts, event managers, wedding couples, and festival organizers, paired with an **Admin Management Portal** to handle performance bookings and tour schedules.

---

## 🚀 Key Features

### 1. Public Band Showcase & Web Experience
- **Cinematic Hero Experience**: High-impact visuals, bold typography (Cinzel & Plus Jakarta Sans), and violin imagery rooted in Kerala's classical heritage.
- **Floating Interactive Audio Player**:
  - Persistent bottom audio bar with custom Play/Pause, track skipping, duration tracking, and seeking scrubber.
  - Preloaded with signature styles: *Carnatic Fusion Symphony, Acoustic Solo (Vaikom Breeze), Malayalam Film Medley, and Shiva Thandavam Devotional Rock*.
- **About the Artist (Vishnu Prashanth)**:
  - His journey from Vaikom's temple traditions to electric violin concerts.
  - Classical purity vs. modern fusion breakdowns.
- **The Ensemble & Performance Formats**:
  - Profiles for Lead Violinist, Percussionist (Mridangam/Chenda/Ghatam), Keyboardist, and Rhythm Section.
  - Three distinct performance packages (*Acoustic Strings Trio, Full Fusion Sextet, Carnatic Classical Recital*).
- **Tour Dates & Live Shows**:
  - Dynamic display of upcoming concerts in Kochi, Vaikom, Trivandrum, and Kozhikode.
- **Curated Photo & Stage Gallery**: High-definition stage visuals showcasing the live energy.
- **Direct WhatsApp & Instant Booking System**:
  - Dedicated form collecting event category, date, venue, guest size, and custom notes.
  - Instant direct WhatsApp links for fast bookings.

### 2. Band Manager Admin Dashboard (`/admin.html`)
- **Key Metrics Overview**: Real-time counter of total enquiries, pending reviews, confirmed gigs, and upcoming concerts.
- **Enquiry Management**:
  - Filter bookings by status (*Pending, Confirmed, Completed, Declined*) or search by name, phone, or location.
  - One-click status change to **Confirm** or **Decline**.
  - Direct 1-click **WhatsApp Chat** button targeting the client's phone number with a pre-filled greeting.
- **Concert Schedule Publisher**:
  - Modal form to add upcoming shows (Title, Venue, Date, City, Time, Status).
  - Ability to delete or archive completed concerts.

---

## 🛠️ Tech Stack
- **Backend**: Node.js & Express.js
- **Database**: SQLite3 (`better-sqlite3` with WAL mode enabled for high performance)
- **Frontend**: HTML5, Tailwind CSS, FontAwesome 6, Google Fonts
- **Audio Engine**: Native HTML5 Audio API with custom UI controls

---

## 📂 Project Structure
```
Vishnu Prashanth/
├── database.sqlite       # Local SQLite database (Bookings, Events, Tracks, Reviews)
├── db.js                 # Database schema initialization & seed data
├── package.json          # Dependencies & scripts
├── public/
│   ├── admin.html        # Admin Dashboard for band manager
│   ├── css/
│   │   └── styles.css    # Custom styles & audio animations
│   ├── index.html        # Public-facing band landing page
│   └── js/
│       ├── admin.js      # Dashboard logic & API connectors
│       └── app.js        # Public site scripts, audio player & booking submission
├── README.md             # Documentation
└── server.js             # Express API & static server
```

---

## ⚡ How to Run

1. **Install Dependencies** (already done):
   ```bash
   npm install
   ```

2. **Start the Server**:
   ```bash
   npm start
   # or
   node server.js
   ```

3. **Access the Website**:
   - **Public Website**: [http://localhost:3030](http://localhost:3030)
   - **Admin Portal**: [http://localhost:3030/admin.html](http://localhost:3030/admin.html)
