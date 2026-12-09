require('dotenv').config();
const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express.json());

const PORT = process.env.PORT || 5000;
const usePostgres = Boolean(process.env.DATABASE_URL);
const pool = usePostgres ? new Pool({ connectionString: process.env.DATABASE_URL }) : null;

// Serve root index.html so one server hosts both Frontend and Backend
app.use(express.static(path.join(__dirname, '..')));

// ============================================================================
// 1. PRE-SEEDED 24 BRAJ PLACES, GUIDES, PACKAGES & Q&A
// ============================================================================
const SEED_PLACES = [
  { id: 1, name: "Sri Krishna Janmasthan Temple Complex", area: "Mathura City", category: "Major Temples", uniqueness: "The sacred prison cell (Garbha Griha) where Lord Krishna was born.", description: "The sacred birthplace prison cell of Lord Krishna, featuring the grand Keshavdeva Temple and Bhagavata Bhavan.", road_access_fare: "₹20–₹30 shared e-rickshaw from Mathura Jn", access_note: "Mobile phones, smartwatches, and bags are banned inside (free cloakroom at Gate 1).", timings: "5:00 AM - 12:00 PM & 4:00 PM - 9:30 PM", opening_time: "05:00:00", closing_time: "21:30:00", recess_start: "12:00:00", recess_end: "16:00:00", recess_warning: "Sanctum closes 12:00 PM – 4:00 PM.", lat: 27.5050, lng: 77.6710, checked_on: "2026-11-28", is_underrated: false, crowd_level: "High", best_time: "Early Morning (6:00 AM–8:00 AM)", wheelchair_friendly: true, steps_heavy: false, est_cost_per_person: 25 },
  { id: 2, name: "Dwarkadhish Temple & Vishram Ghat", area: "Mathura City", category: "Temples & Ghats", uniqueness: "Carved Rajasthani haveli architecture right beside Yamuna Aarti steps.", description: "Intricate Rajasthani-style haveli architecture beside Vishram Ghat where evening Yamuna Aarti takes place.", road_access_fare: "₹20 cycle rickshaw from Holi Gate · Boat ₹50", access_note: "Walk the last 400m via Holi Gate; evening Yamuna Aarti starts around 6:30 PM.", timings: "6:30 AM - 10:30 AM & 4:00 PM - 7:00 PM", opening_time: "06:30:00", closing_time: "19:00:00", recess_start: "10:30:00", recess_end: "16:00:00", recess_warning: "Dwarkadhish sanctum closes 10:30 AM – 4:00 PM.", lat: 27.5015, lng: 77.6835, checked_on: "2026-11-30", is_underrated: false, crowd_level: "Moderate", best_time: "Evening Aarti (5:30 PM–7:00 PM)", wheelchair_friendly: false, steps_heavy: false, est_cost_per_person: 70 },
  { id: 3, name: "Kans Qila (Old Fort) & Potra Kund", area: "Mathura City", category: "Heritage", uniqueness: "16th-century riverfront fort ruin & historic stepped red-sandstone tank.", description: "Underrated 16th-century riverfront fort ruin built by Raja Man Singh paired with Potra Kund.", road_access_fare: "Free Entry · ₹20 e-rickshaw to Vishram Ghat", access_note: "Zero entry fee and rarely crowded. Park near Vishram Ghat and walk 10 mins.", timings: "6:00 AM - 7:00 PM (Open Midday)", opening_time: "06:00:00", closing_time: "19:00:00", recess_start: null, recess_end: null, recess_warning: null, lat: 27.5040, lng: 77.6850, checked_on: "2026-11-22", is_underrated: true, crowd_level: "Low", best_time: "Sunrise / Afternoon (Open Midday)", wheelchair_friendly: true, steps_heavy: false, est_cost_per_person: 20 },
  { id: 4, name: "Government Museum Mathura (Dampier Park)", area: "Mathura City", category: "Heritage", uniqueness: "World-famous Kushan & Gupta era red-sandstone sculptures from 3rd century BC.", description: "Archaeological museum housing rare Kushan and Gupta sculptures and headless Kanishka statues.", road_access_fare: "Entry ₹10 (₹5 Students with ID) · ₹20 Auto", access_note: "5 mins from Mathura Junction. Closed Mondays. Air-conditioned and open midday.", timings: "10:30 AM - 4:30 PM (Open Midday)", opening_time: "10:30:00", closing_time: "16:30:00", recess_start: null, recess_end: null, recess_warning: null, lat: 27.4940, lng: 77.6790, checked_on: "2026-11-25", is_underrated: true, crowd_level: "Low", best_time: "Afternoon Midday (11:00 AM–3:00 PM)", wheelchair_friendly: true, steps_heavy: false, est_cost_per_person: 25 },
  { id: 5, name: "Holi Gate Street Food & Brijwasi Peda Trail", area: "Mathura City", category: "Local Food & Markets", uniqueness: "Century-old shops serving pure ghee Bedai-Sabzi, Jalebi, Kulhad Lassi & Mathura Peda.", description: "Historic gateway bustling with century-old sweet shops serving authentic Mathura Peda and Bedai.", road_access_fare: "₹30 shared tempo from NH-19 · Meal ₹50–100", access_note: "Best morning Bedai-Kachori between 7:30 AM–10:30 AM.", timings: "7:00 AM - 10:00 PM (Open Midday)", opening_time: "07:00:00", closing_time: "22:00:00", recess_start: null, recess_end: null, recess_warning: null, lat: 27.5010, lng: 77.6780, checked_on: "2026-12-01", is_underrated: false, crowd_level: "Moderate", best_time: "Morning Breakfast (7:30 AM–10:30 AM)", wheelchair_friendly: true, steps_heavy: false, est_cost_per_person: 90 },
  { id: 6, name: "Thakur Banke Bihari Temple", area: "Vrindavan", category: "Major Temples", uniqueness: "Unique curtain darshan (Jhanki) every few minutes in historic Vrindavan lanes.", description: "Vrindavan's most revered shrine featuring periodic curtain darshan.", road_access_fare: "₹20–₹40 shared auto/e-rickshaw", access_note: "Remove spectacles/sunglasses and zip phones—monkeys snatch eyewear.", timings: "7:45 AM - 12:00 PM & 5:30 PM - 9:30 PM", opening_time: "07:45:00", closing_time: "21:30:00", recess_start: "12:00:00", recess_end: "17:30:00", recess_warning: "Strictly closed 12:00 PM – 5:30 PM.", lat: 27.5710, lng: 77.6970, checked_on: "2026-12-02", is_underrated: false, crowd_level: "High", best_time: "Early Morning (7:45 AM–9:00 AM)", wheelchair_friendly: false, steps_heavy: false, est_cost_per_person: 30 },
  { id: 7, name: "Prem Mandir & ISKCON (Krishna Balaram Mandir)", area: "Vrindavan", category: "Major Temples", uniqueness: "Carved white Italian marble monument with musical evening fountain shows.", description: "Monumental Italian marble temple with musical fountains and evening lighting.", road_access_fare: "₹20–₹40 shared auto/e-rickshaw", access_note: "Direct e-rickshaw from NH-19 Chhatikara crossing (₹20). Best visited 5:30 PM–8:00 PM.", timings: "5:30 AM - 12:00 PM & 4:30 PM - 8:30 PM", opening_time: "05:30:00", closing_time: "20:30:00", recess_start: "12:00:00", recess_end: "16:30:00", recess_warning: "Complex closes 12:00 PM – 4:30 PM.", lat: 27.5730, lng: 77.6780, checked_on: "2026-12-03", is_underrated: false, crowd_level: "High", best_time: "Evening Lighting (5:30 PM–7:30 PM)", wheelchair_friendly: true, steps_heavy: false, est_cost_per_person: 30 },
  { id: 8, name: "Madan Mohan Temple & Old Kaliya Ghat", area: "Vrindavan", category: "Heritage", uniqueness: "Oldest surviving temple in Vrindavan (1580 AD) atop Dwadashaditya Hill.", description: "Protected ASI red-sandstone temple standing 50 feet high with sunset views.", road_access_fare: "₹20–₹40 shared auto · Free ASI Site", access_note: "Much quieter than Banke Bihari (500m away). Climb 60 steps for panoramic views.", timings: "6:00 AM - 12:00 PM & 4:00 PM - 8:00 PM", opening_time: "06:00:00", closing_time: "20:00:00", recess_start: "12:00:00", recess_end: "16:00:00", recess_warning: "Sanctum closes 12:00 PM – 4:00 PM.", lat: 27.5750, lng: 77.6940, checked_on: "2026-11-26", is_underrated: true, crowd_level: "Low", best_time: "Sunset Hours (4:30 PM–6:00 PM)", wheelchair_friendly: false, steps_heavy: true, est_cost_per_person: 20 },
  { id: 9, name: "Radha Vallabh Temple & Seva Kunj", area: "Vrindavan", category: "Temples & Ghats", uniqueness: "No idol of Radha—a golden crown rests beside Krishna symbolizing her presence.", description: "16th-century temple famous for morning Samaj Gayan near Seva Kunj.", road_access_fare: "₹20–₹40 shared auto/e-rickshaw", access_note: "Accessible via foot or cycle rickshaw through Gotam Nagar lanes.", timings: "6:00 AM - 12:00 PM & 5:00 PM - 9:00 PM", opening_time: "06:00:00", closing_time: "21:00:00", recess_start: "12:00:00", recess_end: "17:00:00", recess_warning: "Midday closure 12:00 PM – 5:00 PM.", lat: 27.5720, lng: 77.6980, checked_on: "2026-11-29", is_underrated: false, crowd_level: "Moderate", best_time: "Morning Samaj Gayan (7:00 AM–9:00 AM)", wheelchair_friendly: false, steps_heavy: false, est_cost_per_person: 25 },
  { id: 10, name: "Tatia Sthan (Mohini Bihari Ji)", area: "Vrindavan", category: "Nature & Offbeat", uniqueness: "Electricity-free sacred forest hermitage where saints live without modern gadgets.", description: "Peaceful Haridasi forest ashram without artificial lights or modern gadgets.", road_access_fare: "Free Entry · ₹20 e-rickshaw to Rangji Mandir", access_note: "Photography and loud talking are strictly prohibited inside.", timings: "6:00 AM - 11:00 AM & 4:00 PM - 7:30 PM", opening_time: "06:00:00", closing_time: "19:30:00", recess_start: "11:00:00", recess_end: "16:00:00", recess_warning: "Hermitage rests 11:00 AM – 4:00 PM.", lat: 27.5680, lng: 77.6950, checked_on: "2026-11-20", is_underrated: true, crowd_level: "Low", best_time: "Morning (7:00 AM–9:30 AM)", wheelchair_friendly: true, steps_heavy: false, est_cost_per_person: 15 },
  { id: 11, name: "Keshi Ghat & Cheer Ghat", area: "Vrindavan", category: "Temples & Ghats", uniqueness: "Palatial red-sandstone Yamuna ghats open all day for boat rides & evening Aarti.", description: "Architectural stone ghats along the Yamuna River away from road traffic.", road_access_fare: "₹20–₹40 shared auto · Open Midday", access_note: "15-min walk from Nidhivan along Parikrama Marg. Open all afternoon.", timings: "Open 24 Hours (Open Midday)", opening_time: "00:00:00", closing_time: "23:59:00", recess_start: null, recess_end: null, recess_warning: null, lat: 27.5760, lng: 77.6990, checked_on: "2026-11-27", is_underrated: false, crowd_level: "Moderate", best_time: "Sunrise Boat / Evening Aarti (5:30 PM)", wheelchair_friendly: true, steps_heavy: false, est_cost_per_person: 60 },
  { id: 12, name: "Kusum Sarovar & Historic Chhatris", area: "Govardhan", category: "Heritage", uniqueness: "Breathtaking 450-foot sandstone stepped water tank with royal floral frescoes.", description: "Sandstone stepped reservoir built by Maharaja Suraj Mal with floral frescoes.", road_access_fare: "Free Entry · ₹40 shared auto from Mathura", access_note: "On Parikrama route between Govardhan and Radha Kund. Open midday.", timings: "6:00 AM - 7:00 PM (Open Midday)", opening_time: "06:00:00", closing_time: "19:00:00", recess_start: null, recess_end: null, recess_warning: null, lat: 27.5250, lng: 77.4720, checked_on: "2026-11-30", is_underrated: true, crowd_level: "Low", best_time: "Late Afternoon / Sunset (4:00 PM–6:30 PM)", wheelchair_friendly: true, steps_heavy: false, est_cost_per_person: 35 },
  { id: 13, name: "Mansi Ganga, Haridev Ji Temple & Daan Ghati", area: "Govardhan", category: "Major Temples", uniqueness: "Spiritual heart of Govardhan & starting point of the 21-km Govardhan Parikrama.", description: "Sacred Mansi Ganga lake, 16th-century Haridev temple, and Parikrama start.", road_access_fare: "₹40 shared auto · Parikrama e-rickshaw ₹350", access_note: "22 km from Mathura via SH-14. E-rickshaws available for full 21-km loop.", timings: "5:00 AM - 12:00 PM & 4:00 PM - 10:00 PM", opening_time: "05:00:00", closing_time: "22:00:00", recess_start: "12:00:00", recess_end: "16:00:00", recess_warning: "Daan Ghati inner sanctum closes 12:00 PM – 4:00 PM.", lat: 27.5020, lng: 77.4640, checked_on: "2026-11-24", is_underrated: false, crowd_level: "High", best_time: "Morning (6:00 AM–9:00 AM)", wheelchair_friendly: true, steps_heavy: false, est_cost_per_person: 50 },
  { id: 14, name: "Radha Kund, Shyam Kund & Uddhav Kyari", area: "Govardhan", category: "Temples & Ghats", uniqueness: "Twin sacred ponds considered the holiest water bodies in Braj + quiet forest grove.", description: "Twin sacred ponds alongside the peaceful forest grove of Uddhav Kyari.", road_access_fare: "Free Access · ₹15 shared e-rickshaw", access_note: "5 km north of Govardhan bus stand; peaceful in early mornings.", timings: "Open 24 Hours (Open Midday)", opening_time: "00:00:00", closing_time: "23:59:00", recess_start: null, recess_end: null, recess_warning: null, lat: 27.5290, lng: 77.4760, checked_on: "2026-11-21", is_underrated: true, crowd_level: "Low", best_time: "Early Morning (6:00 AM–8:30 AM)", wheelchair_friendly: true, steps_heavy: false, est_cost_per_person: 20 },
  { id: 15, name: "Shri Radha Rani Temple (Ladliji Maharaj - Bhanugarh Hill)", area: "Barsana", category: "Major Temples", uniqueness: "Hilltop red-and-white sandstone palace temple with panoramic Barsana valley views.", description: "Grand sandstone palace temple crowning Brahmaachal Hill.", road_access_fare: "Free Entry · Ropeway ₹100 round-trip", access_note: "Climb ~250 steps or use Barsana Ropeway (₹100 round-trip).", timings: "5:00 AM - 12:00 PM & 4:30 PM - 9:00 PM", opening_time: "05:00:00", closing_time: "21:00:00", recess_start: "12:00:00", recess_end: "16:30:00", recess_warning: "Temple closes 12:00 PM – 4:30 PM.", lat: 27.6490, lng: 77.3730, checked_on: "2026-12-01", is_underrated: false, crowd_level: "High", best_time: "Morning Darshan (7:00 AM–9:30 AM)", wheelchair_friendly: false, steps_heavy: true, est_cost_per_person: 120 },
  { id: 16, name: "Maan Mandir, Mor Kutir & Gahvar Van", area: "Barsana", category: "Nature & Offbeat", uniqueness: "Dense Gahvar Van sacred forest where dozens of wild peacocks gather at dawn & dusk.", description: "Adjacent hill peaks surrounded by Gahvar Van forest and wild peacocks.", road_access_fare: "Free Entry · 15-min hill trail", access_note: "Serene compared to main temple; wear comfortable walking shoes.", timings: "6:00 AM - 7:00 PM (Open Midday)", opening_time: "06:00:00", closing_time: "19:00:00", recess_start: null, recess_end: null, recess_warning: null, lat: 27.6460, lng: 77.3710, checked_on: "2026-11-19", is_underrated: true, crowd_level: "Low", best_time: "Sunrise / Peacock Gathering (5:30 PM)", wheelchair_friendly: false, steps_heavy: true, est_cost_per_person: 10 },
  { id: 17, name: "Pili Pokhar (Priya Kund) & Sankari Khor", area: "Barsana", category: "Heritage", uniqueness: "Natural narrow hill cleft between two rocky peaks leading to the golden-water kund.", description: "Narrow cleft pass leading to the golden-water tank of Pili Pokhar.", road_access_fare: "Free Access · Along Barsana Parikrama path", access_note: "Great short winter morning hill trail for student groups.", timings: "6:00 AM - 6:30 PM (Open Midday)", opening_time: "06:00:00", closing_time: "18:30:00", recess_start: null, recess_end: null, recess_warning: null, lat: 27.6480, lng: 77.3690, checked_on: "2026-11-18", is_underrated: true, crowd_level: "Low", best_time: "Morning Trek (7:00 AM–10:00 AM)", wheelchair_friendly: false, steps_heavy: true, est_cost_per_person: 10 },
  { id: 18, name: "Chaurasi Khamba (84-Pillared Temple) & Raman Reti", area: "Gokul", category: "Heritage", uniqueness: "84 monolithic carved stone pillars where no two pillars share the same design.", description: "Ancient Mahavan pavilion with 84 carved stone pillars plus Raman Reti sands.", road_access_fare: "Free Entry · ₹30 shared auto from Mathura", access_note: "12 km southeast of Mathura across Yamuna bridge; deer park & peaceful huts.", timings: "6:00 AM - 12:00 PM & 4:00 PM - 8:30 PM", opening_time: "06:00:00", closing_time: "20:30:00", recess_start: "12:00:00", recess_end: "16:00:00", recess_warning: "Inner temple closes 12:00 PM – 4:00 PM.", lat: 27.4420, lng: 77.7240, checked_on: "2026-11-27", is_underrated: false, crowd_level: "Moderate", best_time: "Afternoon Sand Walk (3:30 PM–5:30 PM)", wheelchair_friendly: true, steps_heavy: false, est_cost_per_person: 40 },
  { id: 19, name: "Brahmand Ghat & Ukhal Bandhan", area: "Gokul", category: "Temples & Ghats", uniqueness: "Tranquil rustic Yamuna riverbank where baby Krishna showed the universe in his mouth.", description: "Tranquil Yamuna riverfront ghat with low weekday footfall.", road_access_fare: "Free Entry · ₹15 e-rickshaw from Gokul stand", access_note: "Temple entry is free; skip overpriced puja thalis from street touts.", timings: "6:00 AM - 8:30 PM (Open Midday)", opening_time: "06:00:00", closing_time: "20:30:00", recess_start: null, recess_end: null, recess_warning: null, lat: 27.4410, lng: 77.7280, checked_on: "2026-11-23", is_underrated: true, crowd_level: "Low", best_time: "Anytime / Midday (11:00 AM–4:00 PM)", wheelchair_friendly: true, steps_heavy: false, est_cost_per_person: 20 },
  { id: 20, name: "Raskhan Samadhi & Taj Bibi Ki Samadhi", area: "Gokul", category: "Heritage", uniqueness: "Restored Mughal-Braj stone tomb complex honoring 16th-century poet-saint Raskhan.", description: "Restored sandstone tomb complex with landscaped gardens and amphitheater.", road_access_fare: "₹15 Adults (₹5 Students) · Open Midday", access_note: "Located on Mathura-Gokul road right before Raman Reti; zero crowds.", timings: "8:00 AM - 6:00 PM (Open Midday)", opening_time: "08:00:00", closing_time: "18:00:00", recess_start: null, recess_end: null, recess_warning: null, lat: 27.4510, lng: 77.7190, checked_on: "2026-11-29", is_underrated: true, crowd_level: "Low", best_time: "Afternoon Garden Walk (1:00 PM–4:00 PM)", wheelchair_friendly: true, steps_heavy: false, est_cost_per_person: 20 },
  { id: 21, name: "Nand Bhawan (Nandishwar Hill Temple)", area: "Nandgaon", category: "Major Temples", uniqueness: "19th-century hilltop palace temple offering 360-degree views of sacred Braj kunds.", description: "Hilltop palace temple built by Jat ruler Roop Singh overlooking Pavan Sarovar.", road_access_fare: "Free Entry · 28 km from GLA University", access_note: "8 km from Barsana; scenic drive through winter mustard fields.", timings: "5:00 AM - 12:00 PM & 4:00 PM - 9:00 PM", opening_time: "05:00:00", closing_time: "21:00:00", recess_start: "12:00:00", recess_end: "16:00:00", recess_warning: "Sanctum closes 12:00 PM – 4:00 PM.", lat: 27.7120, lng: 77.3890, checked_on: "2026-11-25", is_underrated: false, crowd_level: "Moderate", best_time: "Morning Darshan (7:00 AM–9:30 AM)", wheelchair_friendly: false, steps_heavy: true, est_cost_per_person: 40 },
  { id: 22, name: "Pavan Sarovar & Ter Kadamb", area: "Nandgaon", category: "Nature & Offbeat", uniqueness: "Isolated meditative grove of ancient Kadamb trees surrounded by quiet fields.", description: "Meditative Kadamb grove beside the stone-stepped Pavan Sarovar lake.", road_access_fare: "Free Access · 1.5 km off Nandgaon-Barsana road", access_note: "One of the quietest nature spots in Braj for reading or sketching.", timings: "6:00 AM - 7:00 PM (Open Midday)", opening_time: "06:00:00", closing_time: "19:00:00", recess_start: null, recess_end: null, recess_warning: null, lat: 27.7090, lng: 77.3850, checked_on: "2026-11-17", is_underrated: true, crowd_level: "Low", best_time: "Afternoon Silence (2:00 PM–5:00 PM)", wheelchair_friendly: true, steps_heavy: false, est_cost_per_person: 10 },
  { id: 23, name: "Akbarpur Sarai & Chaumuhan Local Market", area: "Near GLA / Chaumuhan", category: "Local Food & Markets", uniqueness: "Historic Mughal caravan sarai ruins beside the bustling Chaumuhan student food street.", description: "Mughal sarai gateway ruins beside GLA campus student cafes and dhabas.", road_access_fare: "₹10–₹20 shared e-rickshaw", access_note: "Within 1–3 km of GLA University Main Gate on NH-19. Shared e-rickshaw ₹10.", timings: "6:30 AM - 10:30 PM (Open Midday)", opening_time: "06:30:00", closing_time: "22:30:00", recess_start: null, recess_end: null, recess_warning: null, lat: 27.6140, lng: 77.5850, checked_on: "2026-12-04", is_underrated: false, crowd_level: "Moderate", best_time: "Evening Tea & Snacks (5:00 PM–9:00 PM)", wheelchair_friendly: true, steps_heavy: false, est_cost_per_person: 50 },
  { id: 24, name: "Kokilavan Dham (Shani Dev Forest Shrine)", area: "Nandgaon", category: "Nature & Offbeat", uniqueness: "Lush green parikrama forest sanctuary near Kosi Kalan with tree-lined pond walkways.", description: "Lush green forest grove with tree-lined parikrama walkways and pond.", road_access_fare: "Free Access · 20 mins from GLA via NH-19", access_note: "Huge crowds on Saturdays—visit Monday–Friday for a quiet forest walk.", timings: "6:00 AM - 8:00 PM (Open Midday)", opening_time: "06:00:00", closing_time: "20:00:00", recess_start: null, recess_end: null, recess_warning: null, lat: 27.6890, lng: 77.5120, checked_on: "2026-11-22", is_underrated: true, crowd_level: "Low", best_time: "Weekday Morning (8:00 AM–11:00 AM)", wheelchair_friendly: true, steps_heavy: false, est_cost_per_person: 30 }
].map(p => ({
  ...p,
  google_maps_url: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.name + ', ' + p.area + ', Uttar Pradesh')}`,
  google_photos_query: `${p.name} ${p.area} Uttar Pradesh`
}));

// ============================================================================
// 2. PERSISTENT LOCAL JSON DATABASE (Zero-Config Fallback)
// ============================================================================
const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

function loadLocalDb() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (fs.existsSync(DB_FILE)) {
    return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
  }
  const initial = {
    saved_places: [{ id: 1, user_id: 'active-user', place_id: 23, created_at: new Date().toISOString() }],
    suggestions: [
      { id: 1, user_id: 'gla-student-01', place_name: 'Dhruv Tila & Narad Kund', area: 'Mathura City', category: 'Heritage', uniqueness: 'Elevated Yamuna hillock where Dhruva meditated.', description: 'Peaceful riverfront hillock with panoramic views.', transit_tips: '₹15 e-rickshaw from Vishram Ghat; open midday.', opening_time: '06:00:00', closing_time: '19:30:00', status: 'Approved', submitted_at: '2026-12-02T10:15:00Z' }
    ],
    local_guides: [
      { id: 1, name: 'Sample Guide A', areas: 'Mathura City & Gokul', languages: ['Hindi', 'English'], quote: 'Start early before noon closures and pair Dampier Nagar museum with nearby heritage.', specialties: ['Kushan Sculpture History', 'Mughal-Braj Architecture', 'Museum Walks'], daily_rate: 800, verification_status: 'Approved', is_sample: true },
      { id: 2, name: 'Sample Guide B', areas: 'Vrindavan & Mathura City', languages: ['Hindi', 'Brij Bhasha', 'English'], quote: 'Always confirm temple timings and cloakroom rules first.', specialties: ['Darshan Windows', 'Yamuna Ghat Loops', 'Crowd Navigation'], daily_rate: 1000, verification_status: 'Approved', is_sample: true },
      { id: 3, name: 'Sample Guide C', areas: 'Govardhan, Barsana & Nandgaon', languages: ['Hindi', 'Brij Bhasha', 'English'], quote: 'Plan each town as a single loop to save transit time.', specialties: ['Govardhan Kunds', 'Barsana Parikrama', 'Offbeat Nature Trails'], daily_rate: 1200, verification_status: 'Approved', is_sample: true }
    ],
    pending_guides: [
      { id: 101, name: 'Rahul Sharma (Braj Resident)', phone: '+91-9876543210', email: 'rahul.brij@example.com', experience: '4 Years', areas: ['Vrindavan', 'Mathura City'], specialties: 'Temple timing windows & evening Aarti walks', govt_id: 'Aadhaar XXXX-8921', status: 'Pending Verification' }
    ],
    tour_packages: [
      { id: 1, title: 'Vrindavan Temple & Yamuna Aarti Package', guide_name: 'Sample Guide B', price: 1200, duration: '4 Hours', spots: 'Banke Bihari, Prem Mandir, Keshi Ghat', description: 'Guided morning or evening darshan loop with monkey precautions and Yamuna Aarti.', rating: 4.9, reviews: 28 },
      { id: 2, title: 'Mathura Heritage & Kushan Museum Tour', guide_name: 'Sample Guide A', price: 1000, duration: '5 Hours', spots: 'Janmasthan, Government Museum, Kans Qila, Vishram Ghat', description: 'Curated history walk covering rare 3rd-century BC Kushan sculptures and Brijwasi Peda.', rating: 4.8, reviews: 19 },
      { id: 3, title: 'Govardhan Hill 21-km Parikrama Guide', guide_name: 'Sample Guide C', price: 1500, duration: '8 Hours (Full Day)', spots: 'Mansi Ganga, Kusum Sarovar, Daan Ghati, Radha Kund', description: 'Complete guided loop around Govardhan Hill with e-rickshaw coordination.', rating: 5.0, reviews: 42 }
    ],
    package_bookings: [],
    walk_requests: [
      { id: 1, guide_id: 1, guide_name: 'Sample Guide A', client_name: 'Sakshi Kumari (GLA Student)', client_phone: '+91-9837100001', preferred_date: '2026-12-14', area: 'Mathura City & Gokul', notes: 'Morning heritage & museum walk for 4 students.', status: 'Requested', created_at: '2026-12-09T06:45:00Z' }
    ],
    ask_questions: [
      { id: 1, topic: 'Transit & E-Rickshaws', author: 'Priya (GLA B.Tech 2nd Year)', question: 'What is the shared e-rickshaw fare from GLA University gate to Vishram Ghat?', reply: 'Shared auto from GLA Gate on NH-19 to Chhatikara is ₹20, then shared tempo to Holi Gate is ₹30.', date: '2026-12-05' }
    ]
  };
  fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2));
  return initial;
}

let localDb = loadLocalDb();
function persistDb() {
  fs.writeFileSync(DB_FILE, JSON.stringify(localDb, null, 2));
}

// ============================================================================
// 3. SPATIAL & CHRONOLOGICAL HELPERS
// ============================================================================
function haversineKm(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return Number((R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(1));
}

function timeToMinutes(tStr) {
  if (!tStr) return null;
  const [h, m] = tStr.split(':').map(Number);
  return h * 60 + (m || 0);
}

function minutesToTimeStr(mins) {
  const norm = ((Math.round(mins) % 1440) + 1440) % 1440;
  const h24 = Math.floor(norm / 60);
  const m = norm % 60;
  const ampm = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${ampm}`;
}

// ============================================================================
// 4. REST API ROUTES
// ============================================================================
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    storage_mode: usePostgres ? 'PostgreSQL + PostGIS' : 'Local JSON Persistence (server/data/db.json)',
    places_count: SEED_PLACES.length
  });
});

// A. Places Discovery & Proximity Sort
app.get('/api/places', async (req, res) => {
  const { area, category, is_underrated, search, lat, lng } = req.query;
  const userLat = lat ? parseFloat(lat) : 27.604;
  const userLng = lng ? parseFloat(lng) : 77.593;

  let rows = SEED_PLACES.map(p => ({ ...p, distance_km: haversineKm(userLat, userLng, p.lat, p.lng) }));
  if (area && area !== 'All' && area !== 'All Areas') rows = rows.filter(p => p.area.toLowerCase() === area.toLowerCase());
  if (category && category !== 'All') rows = rows.filter(p => p.category.toLowerCase() === category.toLowerCase());
  if (is_underrated === 'true') rows = rows.filter(p => p.is_underrated);
  if (search) {
    const q = search.toLowerCase();
    rows = rows.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.area.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.uniqueness.toLowerCase().includes(q) ||
      p.access_note.toLowerCase().includes(q)
    );
  }
  rows.sort((a, b) => a.distance_km - b.distance_km);
  res.json({ count: rows.length, places: rows });
});

// B. Smart Day Itinerary Planner (with Midday Closure Check & Swap)
function handleDayPlanner(req, res) {
  const { start_lat = 27.604, start_lng = 77.593, start_time = '10:00:00', available_hours = 4, max_distance_km = 25, travel_pace = 'Moderate' } = req.body || {};
  const stayMins = travel_pace === 'Fast' ? 45 : travel_pace === 'Relaxed' ? 85 : 65;
  const speedKmH = 26;

  const poolPlaces = SEED_PLACES.map(p => ({ ...p, distFromStart: haversineKm(start_lat, start_lng, p.lat, p.lng) }))
    .filter(p => p.distFromStart <= max_distance_km);

  const remaining = [...poolPlaces];
  const ordered = [];
  let curLat = start_lat, curLng = start_lng;
  while (remaining.length > 0) {
    remaining.sort((a, b) => haversineKm(curLat, curLng, a.lat, a.lng) - haversineKm(curLat, curLng, b.lat, b.lng));
    const next = remaining.shift();
    ordered.push(next);
    curLat = next.lat; curLng = next.lng;
  }

  let curMins = timeToMinutes(start_time);
  const endLimit = curMins + available_hours * 60;
  curLat = start_lat; curLng = start_lng;

  const itinerary = [];
  let conflictDetected = false;
  let swapSuggestion = null;
  let totalKm = 0;

  for (const place of ordered) {
    const legKm = haversineKm(curLat, curLng, place.lat, place.lng);
    const driveMins = Math.max(12, Math.round((legKm / speedKmH) * 60));
    const arrMins = curMins + driveMins;
    const depMins = arrMins + stayMins;
    if (depMins > endLimit) continue;

    const rStart = timeToMinutes(place.recess_start);
    const rEnd = timeToMinutes(place.recess_end);
    const hasConflict = rStart !== null && rEnd !== null && arrMins < rEnd && depMins > rStart;

    let swapOption = null;
    if (hasConflict) {
      conflictDetected = true;
      const alt = poolPlaces.find(a => a.recess_start === null && !itinerary.some(s => s.place_id === a.id) && a.id !== place.id);
      if (alt) {
        swapOption = { closed_place_id: place.id, recommendation_place_id: alt.id, recommendation_name: `${alt.name} (Open Midday)` };
        if (!swapSuggestion) swapSuggestion = swapOption;
      }
    }

    totalKm = Number((totalKm + legKm).toFixed(1));
    itinerary.push({
      step: itinerary.length + 1,
      place_id: place.id,
      name: place.name,
      area: place.area,
      category: place.category,
      leg_km: legKm,
      arrival_time: minutesToTimeStr(arrMins),
      departure_time: minutesToTimeStr(depMins),
      timings: place.timings,
      road_access_fare: place.road_access_fare,
      timing_conflict: hasConflict,
      swap_option: swapOption
    });
    curMins = depMins; curLat = place.lat; curLng = place.lng;
  }

  res.json({
    summary: { total_stops: itinerary.length, total_distance_km: totalKm, available_hours, max_distance_km, travel_pace },
    conflict_detected: conflictDetected,
    swap_suggestion: swapSuggestion,
    itinerary
  });
}
app.post('/api/planner/day', handleDayPlanner);
app.post('/api/itinerary/plan', handleDayPlanner);

// C. Visitor Profile Matcher (3-Dots Sidebar Engine)
app.post('/api/planner/match', (req, res) => {
  const {
    role = 'Pilgrim / Tourist', groupSize = 2, durationHours = 4, startTime = '10:00:00',
    region = 'All', festival = 'None', mustMiddayOpen = false, avoidSteps = false,
    wheelchairOnly = false, gemsOnly = false, startLat = 27.604, startLng = 77.593
  } = req.body || {};

  let candidates = SEED_PLACES.map(p => ({ ...p, distFromOrigin: haversineKm(startLat, startLng, p.lat, p.lng) }));
  if (region && region !== 'All') candidates = candidates.filter(p => p.area === region);
  if (mustMiddayOpen) candidates = candidates.filter(p => p.recess_start === null);
  if (avoidSteps) candidates = candidates.filter(p => !p.steps_heavy);
  if (wheelchairOnly) candidates = candidates.filter(p => p.wheelchair_friendly);
  if (gemsOnly) candidates = candidates.filter(p => p.is_underrated);

  candidates = candidates.map(p => {
    let score = p.distFromOrigin <= 10 ? 25 : 10;
    const reasons = [`${p.distFromOrigin} km from your starting point.`];
    if (role === 'GLA Student' && p.est_cost_per_person <= 35) { score += 25; reasons.push(`Budget-friendly (~₹${p.est_cost_per_person}/person).`); }
    if (role === 'Elderly Group' && !p.steps_heavy && p.wheelchair_friendly) { score += 30; reasons.push('Level senior-friendly access without steep steps.'); }
    if (mustMiddayOpen && p.recess_start === null) { score += 15; reasons.push('Open throughout midday (12:00 PM – 4:00 PM).'); }
    if (gemsOnly && p.is_underrated) { score += 20; reasons.push('Curated Underrated Hidden Gem.'); }
    return { ...p, matchScore: score, matchReasons: reasons };
  }).sort((a, b) => b.matchScore - a.matchScore || a.distFromOrigin - b.distFromOrigin);

  const stayMins = role === 'Elderly Group' ? 70 : 60;
  let curMins = timeToMinutes(startTime);
  const endLimit = curMins + durationHours * 60;
  let curLat = startLat, curLng = startLng;
  const stops = [];
  let totalKm = 0, totalPerPersonCost = 0;

  for (const place of candidates.slice(0, 8)) {
    const legKm = haversineKm(curLat, curLng, place.lat, place.lng);
    const driveMins = Math.max(10, Math.round((legKm / 26) * 60));
    const arrMins = curMins + driveMins;
    const depMins = arrMins + stayMins;
    if (stops.length > 0 && depMins > endLimit) continue;
    totalKm = Number((totalKm + legKm).toFixed(1));
    totalPerPersonCost += place.est_cost_per_person;
    stops.push({
      step: stops.length + 1,
      place_id: place.id,
      name: place.name,
      area: place.area,
      arrival_time: minutesToTimeStr(arrMins),
      departure_time: minutesToTimeStr(depMins),
      leg_km: legKm,
      match_reasons: place.matchReasons,
      google_maps_url: place.google_maps_url
    });
    curMins = depMins; curLat = place.lat; curLng = place.lng;
  }

  res.json({
    role,
    groupSize,
    festival,
    total_stops: stops.length,
    total_distance_km: totalKm,
    est_cost_per_person: totalPerPersonCost,
    est_group_cost: totalPerPersonCost * groupSize,
    stops,
    message: stops.length === 0 ? 'No places matched all strict constraints. Try relaxing one filter.' : 'Custom plan ready.'
  });
});

// D. Saved Visit List CRUD
app.get('/api/saved-places', (req, res) => {
  const userId = req.query.user_id || 'active-user';
  const joined = localDb.saved_places
    .filter(sp => sp.user_id === userId)
    .map(sp => ({ ...sp, place: SEED_PLACES.find(p => p.id === Number(sp.place_id)) }))
    .filter(sp => sp.place);
  res.json({ saved_places: joined });
});

app.post('/api/saved-places', (req, res) => {
  const { user_id = 'active-user', place_id } = req.body || {};
  if (!place_id) return res.status(400).json({ error: 'place_id is required' });
  const exists = localDb.saved_places.find(sp => sp.user_id === user_id && Number(sp.place_id) === Number(place_id));
  if (exists) return res.status(200).json({ message: 'Already saved', item: exists });
  const item = { id: localDb.saved_places.length + 1, user_id, place_id: Number(place_id), created_at: new Date().toISOString() };
  localDb.saved_places.push(item);
  persistDb();
  res.status(201).json({ message: 'Saved to Visit List', item });
});

app.delete('/api/saved-places/:place_id', (req, res) => {
  const placeId = Number(req.params.place_id);
  localDb.saved_places = localDb.saved_places.filter(sp => Number(sp.place_id) !== placeId);
  persistDb();
  res.json({ message: 'Removed from Visit List', place_id: placeId });
});

// E. Community Suggestions
app.get('/api/suggestions', (req, res) => res.json({ suggestions: localDb.suggestions }));

app.post('/api/suggestions', (req, res) => {
  const { user_id = 'active-user', place_name, area, category, uniqueness, description, transit_tips, opening_time = '06:00:00', closing_time = '20:00:00', reference_proof_url = '' } = req.body || {};
  if (!place_name || place_name.trim().length < 3 || !area || !category || !transit_tips) {
    return res.status(400).json({ error: 'Validation Error: place_name (min 3 chars), area, category, and transit_tips are required.' });
  }
  const suggestion = {
    id: localDb.suggestions.length + 1,
    user_id,
    place_name: place_name.trim(),
    area,
    category,
    uniqueness: uniqueness || 'Community submitted spot',
    description: description || uniqueness || '',
    transit_tips,
    opening_time,
    closing_time,
    reference_proof_url,
    status: 'Pending',
    submitted_at: new Date().toISOString()
  };
  localDb.suggestions.unshift(suggestion);
  persistDb();
  res.status(201).json({ message: 'Suggestion submitted for verification.', suggestion });
});

// F. Tour Packages & Booking Checkout (Payment Gateway + Confirmation Slip)
app.get('/api/packages', (req, res) => res.json({ packages: localDb.tour_packages }));

app.post('/api/packages', (req, res) => {
  const { title, guide_name = 'Verified Braj Guide', price, duration, spots, description } = req.body || {};
  if (!title || !price || !spots) return res.status(400).json({ error: 'title, price, and spots are required.' });
  const pkg = { id: localDb.tour_packages.length + 1, title, guide_name, price: Number(price), duration: duration || '4 Hours', spots, description: description || '', rating: 5.0, reviews: 1 };
  localDb.tour_packages.unshift(pkg);
  persistDb();
  res.status(201).json({ package: pkg });
});

app.post('/api/packages/book', (req, res) => {
  const { package_id, client_name, phone, email, tour_date, visitors = 1, payment_mode = 'UPI' } = req.body || {};
  const pkg = localDb.tour_packages.find(p => p.id === Number(package_id));
  if (!pkg) return res.status(404).json({ error: 'Tour package not found.' });
  if (!client_name || !phone || !email || !tour_date) {
    return res.status(400).json({ error: 'client_name, phone, email, and tour_date are required.' });
  }
  const count = Math.max(1, Math.min(15, Number(visitors)));
  const totalAmount = pkg.price * count;
  const now = new Date();
  const booking = {
    booking_ref: `BD-${now.getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
    txn_id: payment_mode === 'Pay on Arrival' ? `POA-${Math.floor(100000 + Math.random() * 900000)}` : `TXN${Math.floor(10000000 + Math.random() * 90000000)}`,
    order_id: `ORD-BD-${Math.floor(100000 + Math.random() * 900000)}`,
    package_id: pkg.id,
    package_title: pkg.title,
    guide_name: pkg.guide_name,
    duration: pkg.duration,
    spots: pkg.spots,
    client_name,
    phone,
    email,
    tour_date,
    visitors: count,
    unit_price: pkg.price,
    total_amount: totalAmount,
    payment_mode,
    payment_status: payment_mode === 'Pay on Arrival' ? 'Confirmed (Pay on Arrival)' : 'Paid & Confirmed',
    booked_at: now.toISOString()
  };
  localDb.package_bookings.unshift(booking);
  localDb.walk_requests.unshift({
    id: localDb.walk_requests.length + 1,
    guide_id: 1,
    guide_name: pkg.guide_name,
    client_name: `${client_name} (${count} visitors - ${pkg.title})`,
    client_phone: phone,
    preferred_date: tour_date,
    area: pkg.spots,
    notes: `Package Booked [${booking.booking_ref}] · ${booking.payment_status} · ₹${totalAmount}`,
    status: 'Confirmed',
    created_at: now.toISOString()
  });
  persistDb();
  res.status(201).json({ message: 'Your Tour is Booked!', confirmation_slip: booking });
});

app.get('/api/packages/bookings', (req, res) => res.json({ bookings: localDb.package_bookings }));

// G. Braj Guides, Dashboard & Admin Moderation
app.get('/api/guides', (req, res) => res.json({ guides: localDb.local_guides }));

app.post('/api/guides/request-walk', (req, res) => {
  const { guide_id = 1, client_name, client_phone = '+91-98XXXXXXXX', preferred_date, notes = '' } = req.body || {};
  if (!client_name || !preferred_date) return res.status(400).json({ error: 'client_name and preferred_date are required.' });
  const guide = localDb.local_guides.find(g => g.id === Number(guide_id)) || localDb.local_guides[0];
  const walk = { id: localDb.walk_requests.length + 1, guide_id: guide.id, guide_name: guide.name, client_name, client_phone, preferred_date, area: guide.areas, notes, status: 'Requested', created_at: new Date().toISOString() };
  localDb.walk_requests.unshift(walk);
  persistDb();
  res.status(201).json({ message: 'Request submitted to Local Guide!', walk_request: walk });
});

app.get('/api/guides/dashboard', (req, res) => {
  // Mask private tourist phone numbers until request is Confirmed
  const sanitizedRequests = localDb.walk_requests.map(r => ({
    ...r,
    client_phone: r.status === 'Confirmed' ? r.client_phone : 'Hidden until booking is confirmed'
  }));
  res.json({
    total_requests: sanitizedRequests.length,
    pending_count: sanitizedRequests.filter(r => r.status === 'Requested').length,
    confirmed_count: sanitizedRequests.filter(r => r.status === 'Confirmed').length,
    requests: sanitizedRequests
  });
});

app.patch('/api/guides/requests/:id', (req, res) => {
  const item = localDb.walk_requests.find(r => r.id === Number(req.params.id));
  if (!item) return res.status(404).json({ error: 'Walk request not found.' });
  const { status } = req.body || {};
  if (!['Confirmed', 'Rejected', 'Completed'].includes(status)) return res.status(400).json({ error: 'Invalid status.' });
  item.status = status;
  persistDb();
  res.json({ walk_request: item });
});

app.get('/api/questions', (req, res) => res.json({ questions: localDb.ask_questions }));
app.post('/api/questions', (req, res) => {
  const { topic = 'General', author = 'Community Member', question } = req.body || {};
  if (!question || question.trim().length < 10) return res.status(400).json({ error: 'Question must be at least 10 characters.' });
  const q = { id: localDb.ask_questions.length + 1, topic, author, question: question.trim(), reply: 'Local spotters will review and reply shortly.', date: new Date().toISOString().split('T')[0] };
  localDb.ask_questions.unshift(q);
  persistDb();
  res.status(201).json({ question: q });
});

app.get('/api/admin/overview', (req, res) => {
  res.json({
    approved_guides: localDb.local_guides.length,
    pending_guides: localDb.pending_guides,
    total_places: SEED_PLACES.length,
    total_bookings: localDb.package_bookings.length
  });
});

app.patch('/api/admin/guides/:id/verify', (req, res) => {
  const idx = localDb.pending_guides.findIndex(g => g.id === Number(req.params.id));
  if (idx < 0) return res.status(404).json({ error: 'Pending guide not found.' });
  const { action } = req.body || {};
  const [guide] = localDb.pending_guides.splice(idx, 1);
  if (action === 'approve') {
    localDb.local_guides.push({
      id: localDb.local_guides.length + 1,
      name: guide.name,
      areas: Array.isArray(guide.areas) ? guide.areas.join(' & ') : guide.areas,
      languages: ['Hindi', 'English'],
      quote: 'Verified by BrijDarshan Admin.',
      specialties: [guide.specialties],
      daily_rate: 1000,
      verification_status: 'Approved',
      is_sample: false
    });
  }
  persistDb();
  res.json({ message: `Guide ${action === 'approve' ? 'approved' : 'rejected'}.` });
});

// H. Viva Schema State Diagnostic Endpoint
app.get('/api/viva/schema-state', (req, res) => {
  res.json({
    storage_mode: usePostgres ? 'PostgreSQL + PostGIS' : 'Local JSON Persistence',
    ai_assist_mode: 'Labelled Mock / Smart Chronological Rule Engine',
    counts: {
      places: SEED_PLACES.length,
      saved_places: localDb.saved_places.length,
      suggestions: localDb.suggestions.length,
      tour_packages: localDb.tour_packages.length,
      package_bookings: localDb.package_bookings.length,
      walk_requests: localDb.walk_requests.length
    }
  });
});

// Start Server (exported for automated tests)
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`BrijDarshan Full-Stack Server running at http://localhost:${PORT}`);
  });
}

module.exports = app;
