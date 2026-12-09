# BrijDarshan — Local Tourism, Smart Day Planner & Braj Guide Marketplace Portal

> **Super 300 – Promptathon (Project 44)** · Department of Computer Engineering and Applications, GLA University, Mathura

**BrijDarshan** is a curated local tourism discovery portal, smart itinerary planner, and verified local guide marketplace built for the Braj circuit (**Mathura City, Vrindavan, Govardhan, Barsana, Gokul, Nandgaon, and Near GLA / Chaumuhan**).

It is designed around two core personas:
1. **Students New to Mathura (GLA University Campus):** Quick campus escapes, verified shared e-rickshaw fares from GLA Gate / NH-19, budget food trails, and weekend heritage walks.
2. **External Pilgrims, Families & Local Visitors:** Verified opening/closing timings, midday temple recess alerts (`12:00 PM – 4:00/5:30 PM`), accessibility filters for elderly/wheelchair visitors, live Google Maps directions, and trusted local Braj guides.

---

## Key Features

### 1. Welcome & Role-Based Login Gateway (`Welcome to Brij Explore`)
- Full-screen opening landing page showcasing iconic Braj landmarks (**Prem Mandir, Sri Krishna Janmasthan, Banke Bihari Temple, Kusum Sarovar, Radha Rani Temple, and Vishram Ghat**) with captions and platform highlights.
- Role selector supporting **Tourist / GLA Student**, **Braj Guide**, and **Admin** portals.
- Includes **Demo One-Click Sign In**, **Continue as Guest Explorer** (for visitors in a hurry), persistent browser sessions, and **Log out** from the header profile menu.

### 2. Curated 24-Spot Braj Directory
- **7 Braj Regions:** Mathura City, Vrindavan, Govardhan, Barsana, Gokul, Nandgaon, and Near GLA / Chaumuhan.
- **5 Categories:** `Heritage`, `Major Temples`, `Temples & Ghats`, `Nature & Offbeat`, and `Local Food & Markets`.
- **Major Landmark vs. Underrated Hidden Gem Filter:** Helps travelers discover peaceful, lesser-known spots like *Kans Qila*, *Madan Mohan Temple*, *Tatia Sthan*, *Kusum Sarovar*, *Raskhan Samadhi*, and *Ter Kadamb*.
- **Road-First Practical Details:** Every listing includes opening/closing timings, midday closure alerts, shared e-rickshaw/auto fare estimates, `checked_on` verification dates, **Live Google Maps Location & Directions** links, and one-click **View Real Photos on Google** lookup.
- **Real-Time Search & Proximity Sorting:** Live keyword search across names, areas, categories, and transit notes, paired with GPS / origin preset distance sorting (Haversine formula) from *GLA University Main Gate (NH-19)*, *Mathura Junction*, *Chhatikara Crossing*, or *Govardhan Bus Stand*.

### 3. Smart Custom Day Itinerary Planner & 3-Dots Visitor Profile Matcher (`⋮⋮⋮`)
- **Chronological Nearest-Neighbor Routing:** Builds a realistic schedule based on starting point, start time, available hours (`2h`–`12h`), max distance radius, and travel pace (`Relaxed`, `Moderate`, `Fast`).
- **Midday Temple Closure Protection:** Automatically detects stops falling inside the `12:00 PM – 4:00/5:30 PM` Braj shrine recess window and offers a **1-click "Swap with Open-Midday Spot"** action.
- **Extremely Left 3-Dots Sidebar Matcher (`⋮⋮⋮`):** Opens a dedicated **Custom Plan Window** with:
  - **Visitor-Profile Matcher:** Tailors stops and *"Why this place fits your visit"* reasons by group type (GLA Student, Pilgrim, Family with Kids, Elderly Group, Couple) and group size.
  - **Festival & Season Awareness:** Crowd and traffic advisories for *Janmashtami*, *Lathmar Holi*, *Govardhan Parikrama*, and *Kokilavan Saturdays*.
  - **Crowd-Smart Timing & Accessibility Filters:** Filter by *Open Midday*, *Avoid Steep Steps*, *Wheelchair-Friendly*, and *Hidden Gems Only*.
  - **Total Trip Cost Estimate:** Breaks down entry fees, shared e-rickshaw transit, and local snack costs for the entire group.
  - **Quick Actions:** One-click **Save All Stops to Visit List** and **Copy Plan**.

### 4. Tour Packages Marketplace, Payment Gateway & Confirmation Slip
- Browse and book curated guide-led packages (*Vrindavan Temple & Yamuna Aarti*, *Mathura Heritage & Kushan Museum*, *Govardhan 21-km Parikrama*).
- **3-Step Checkout Flow:**
  1. Visitor details, tour date, visitor count (live total calculation), and **Payment Mode** selection (**UPI**, **Credit / Debit Card**, **Net Banking**, or **Pay on Arrival**).
  2. Simulated **BrijDarshan Payment Gateway** with mode-specific inputs (demo checkout; no real funds debited).
  3. Instant **Official Tour Booking Confirmation Slip** with Booking Reference ID, Transaction ID, payment status, assigned guide, and a copyable receipt stored under *My Confirmed Tour Package Bookings*.

### 5. Multi-Role Portals, Community & Accessibility
- **Braj Guide Portal:** Guide registration with ID/license details, KPI dashboard (Total Requests, Pending Bookings, Completed Tours, Total Earnings), incoming tourist request accept/reject flow (unlocking tourist contact details upon confirmation), monthly earnings bar chart, and a **Publish Tour Package** modal.
- **Admin Panel:** Review pending guide registrations, approve or reject guide accounts, and monitor platform statistics.
- **My Visit List (`saved_places`), Suggest a Place (`suggestions`), Ask Locals Q&A, & Safety Checklist:** Full community workflow with form validation and status badges.
- **Bilingual & Theme Support:** Instant **English / Hindi (`EN / हि`)** toggle and **Daylight High-Contrast / Deep Navy** theme switcher.

---

## AI-Assisted Feature Disclosure

> **Mode:** **Labelled Mock / Deterministic Rule Engine** (`[AI Assist: Labelled Mock]`)

The Smart Day Itinerary Planner and Visitor Profile Matcher run on a deterministic client/shared rule engine using Haversine geodesic distance math, nearest-neighbor route ordering, midday recess conflict detection (`12:00 PM – 4:00/5:30 PM`), and weighted visitor-profile scoring. No external paid LLM API key is required for the live demo or viva evaluation.

---

## Data Storage, Schema & Permissions

### Storage Architecture
BrijDarshan supports two deployment modes:
1. **Standalone Single-File Web App (`index.html`):** Persists all user data (`brij_currentUser`, `brij_savedPlaces`, `brij_suggestions`, `brij_walkRequests`, `brij_tourPackages`, `brij_packageBookings`, `brij_pendingGuides`, `brij_questions`) directly in browser `localStorage` with zero external setup.
2. **Full-Stack Node + SQLite Backend (`/server`):** Uses built-in `node:http` and `node:sqlite` (Node `22.13+`) to auto-create and seed `server/data/brijdarshan.db` on first start, with automatic offline fallback to the bundled seed data in `src/services/api.js`.

### Core Database Records
| Table / Collection | Key Columns | Purpose |
|---|---|---|
| `places` | `id`, `name`, `area`, `category`, `description`, `access_note`, `source_url`, `checked_on`, `lat`, `lng`, `opening_time`, `closing_time`, `recess_start`, `recess_end`, `is_underrated`, `crowd_level`, `best_time`, `wheelchair_friendly`, `steps_heavy`, `est_cost_per_person` | Curated 24-spot Braj directory |
| `saved_places` | `id`, `user_id`, `place_id`, `created_at` | User's personal Visit List |
| `suggestions` | `id`, `user_id`, `name` / `place_name`, `note` / `transit_tips`, `status` (`Pending` / `Approved` / `Needs Verification`) | Community hidden-gem submissions |
| `local_guides` & `pending_guides` | `id`, `name`, `areas`, `languages`, `specialties`, `daily_rate`, `govt_id`, `status` | Guide directory & verification queue |
| `walk_requests` & `package_bookings` | `id`, `booking_ref`, `txn_id`, `guide_name`, `client_name`, `tour_date`, `visitors`, `payment_mode`, `payment_status`, `total_amount` | Guide walk bookings & package receipts |
| `ask_questions` | `id`, `topic`, `author`, `question`, `reply`, `date` | Community Ask Locals Q&A board |

### Role Permissions & Privacy
- **Guest Explorer:** Can browse all 24 spots, use the Smart Day Planner and 3-Dots Visitor Matcher, save places locally, and view guides without creating an account.
- **Tourist / GLA Student:** Full access to Visit List, Suggest a Place, Ask Locals Q&A, Guide Walk Requests, and Tour Package Bookings.
- **Braj Guide:** Can publish custom tour packages, view earnings metrics, and accept/reject incoming requests. Private tourist contact numbers remain masked until a booking is accepted and confirmed.
- **Admin:** Can verify submitted guide ID details, approve or reject guide accounts, and monitor platform-wide counts and revenue.

---

## Setup, Run & Seed Instructions

### Option A: Run the Standalone App (`index.html`)
No build tools or server required:
1. Clone or download this repository.
2. Open `index.html` directly in any modern browser (Chrome, Edge, Safari, Firefox).
3. All **24 Braj places**, **3 sample guides**, **3 tour packages**, and sample Q&A entries are pre-seeded automatically on load.

### Option B: Run the Full-Stack React + Vite + Node/SQLite Project
**Prerequisites:** Node.js `>= 22.13.0` and `npm`.

```bash
# 1. Clone the repository
git clone https://github.com/<your-username>/<your-repo-name>.git
cd <your-repo-name>

# 2. Install dependencies
npm install

# 3. Start the backend API (auto-creates & seeds server/data/brijdarshan.db)
npm run server
# API runs on http://localhost:4000

# 4. In a second terminal, start the frontend dev server
npm run dev
# Frontend runs on http://localhost:3000 (/api proxied to :4000)

# 5. Run automated API tests
npm run test:api
```

**Production Build:**
```bash
npm run build
npm start
```

---

## Six Completed Test Results

| Test # | Feature / Scenario | Steps Performed | Expected Result | Status |
|---|---|---|---|---|
| **Test 1** | **Discover Area + Category Filter** | Selected `Mathura City` + `Heritage` on the Discover tab. | Instantly filtered directory to verified heritage sites (*Kans Qila & Potra Kund*, *Government Museum Mathura*) and updated the live result count. | **PASS** |
| **Test 2** | **Place Details, Live Map & Source Data** | Opened *Details & Access* modal for *Prem Mandir* and *Sri Krishna Janmasthan*. | Displayed full timings, midday recess warnings, e-rickshaw fares, coordinates, `checked_on` date, **Live Google Map**, **Live Directions**, and **View Real Photos on Google** links. | **PASS** |
| **Test 3** | **My Visit List CRUD & Persistence** | Saved 2 places from Discover, reloaded the page, then removed 1 item from *Visit List*. | Saved count badge updated in real time, records persisted in `localStorage` (`saved_places`), and removal updated the list immediately. | **PASS** |
| **Test 4** | **Suggest a Place Form Validation** | Submitted an empty form, then submitted a valid hidden-gem entry with transit tips and timings. | Empty submission blocked with inline validation error; valid entry appended to the status list with `Pending` badge. | **PASS** |
| **Test 5** | **Smart Day Planner & 3-Dots Matcher** | Ran a 10:00 AM half-day route from *GLA Main Gate* and tested the 3-Dots Visitor Matcher (`Elderly Group`, `Open Midday`, `No Steep Steps`). | Flagged 12:00 PM–4:30 PM shrine closure with a 1-click open-midday swap; 3-Dots Matcher opened the Custom Plan Window with ranked stops, match reasons, and group cost estimate. | **PASS** |
| **Test 6** | **Tour Package Booking, Gateway & Slip** | Booked a tour package for 2 visitors via UPI in the simulated payment gateway. | Displayed payment processing, generated an official **Tour Booking Confirmation Slip** (`BD-XXXX`, `TXN...`), and recorded the booking in both *My Confirmed Bookings* and the *Guide Dashboard*. | **PASS** |

---

## Quick Viva Demo Walkthrough

1. **Welcome Gateway:** Show the landing screen, click through the Braj landmark gallery, and sign in using **Demo One-Click Sign In** or **Continue as Guest Explorer**.
2. **Rubric Filter Demo:** On the **Discover** tab, click **Mathura City** (or **Govardhan**) and **Heritage** to show instant filtering and live proximity distances from GLA University Main Gate.
3. **Midday Closure Swap:** Scroll to the **Smart Custom Day Itinerary Planner** (10:00 AM start) and click **Swap with Open-Midday Spot** on a flagged shrine.
4. **3-Dots Personal Matcher:** Click **`⋮⋮⋮`** on the top-left, choose a visitor profile, festival date, and accessibility filters, and click **Match Places & Build Custom Plan** to open the Custom Plan Window.
5. **Tour Package Checkout:** Open **Tour Packages**, click **Book Package**, select **UPI**, complete the demo checkout, and display the **Confirmation Slip**.
6. **Guide & Admin Portals:** Use the top **Role Portal Switcher** to show incoming booking requests in **Braj Guide Portal** and guide verification approvals in **Admin Panel**.

---

## Project Structure

```text
brijdarshan/
├── index.html          # Complete self-contained BrijDarshan web application
├── package.json        # Scripts & dependencies (Vite, React, Express, Leaflet)
├── metadata.json       # App metadata & geolocation permissions
├── tsconfig.json       # TypeScript configuration
├── README.md           # Project documentation, schema & test results
├── server/             # Optional Node.js + SQLite REST API & tests
└── src/                # Modular React/TypeScript source (components, pages, services, i18n)
```

---

## License

Created for academic and educational demonstration under **GLA University Super 300 – Promptathon (Project 44)**.
