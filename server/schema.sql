-- ============================================================================
-- BrijDarshan — PostgreSQL + PostGIS Spatial Schema (Super 300 Project 44)
-- ============================================================================
CREATE EXTENSION IF NOT EXISTS postgis;

-- 1. Users
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    phone VARCHAR(25),
    role VARCHAR(40) NOT NULL DEFAULT 'tourist'
        CHECK (role IN ('tourist', 'gla_student', 'guide', 'admin')),
    student_roll_no VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Sessions
CREATE TABLE IF NOT EXISTS sessions (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(id) ON DELETE CASCADE,
    token_hash VARCHAR(128) UNIQUE NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Places (24 Verified Braj Attractions)
CREATE TABLE IF NOT EXISTS places (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    area VARCHAR(100) NOT NULL,
    category VARCHAR(100) NOT NULL,
    uniqueness TEXT NOT NULL,
    description TEXT NOT NULL,
    road_access_fare VARCHAR(255),
    access_note TEXT NOT NULL,
    timings VARCHAR(120) NOT NULL,
    opening_time TIME NOT NULL,
    closing_time TIME NOT NULL,
    recess_start TIME,
    recess_end TIME,
    recess_warning TEXT,
    lat DOUBLE PRECISION NOT NULL,
    lng DOUBLE PRECISION NOT NULL,
    coordinates GEOGRAPHY(Point, 4326) NOT NULL, -- ST_SetSRID(ST_Point(lng, lat), 4326)
    source_url VARCHAR(512),
    checked_on DATE NOT NULL,
    is_underrated BOOLEAN DEFAULT FALSE,
    crowd_level VARCHAR(20) DEFAULT 'Moderate',
    best_time VARCHAR(120),
    wheelchair_friendly BOOLEAN DEFAULT FALSE,
    steps_heavy BOOLEAN DEFAULT FALSE,
    est_cost_per_person INT DEFAULT 25
);

CREATE INDEX IF NOT EXISTS idx_places_spatial_coords ON places USING GIST(coordinates);

-- 4. Saved Places (My Visit List)
CREATE TABLE IF NOT EXISTS saved_places (
    id SERIAL PRIMARY KEY,
    user_id VARCHAR(100) NOT NULL DEFAULT 'active-user',
    place_id INT REFERENCES places(id) ON DELETE CASCADE,
    visited BOOLEAN DEFAULT FALSE,
    personal_note TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_user_saved_place UNIQUE(user_id, place_id)
);

-- 5. Community Suggestions
CREATE TABLE IF NOT EXISTS suggestions (
    id SERIAL PRIMARY KEY,
    user_id VARCHAR(100) NOT NULL DEFAULT 'active-user',
    place_name VARCHAR(255) NOT NULL,
    area VARCHAR(100) NOT NULL,
    category VARCHAR(100) NOT NULL,
    uniqueness TEXT NOT NULL,
    description TEXT NOT NULL,
    transit_tips TEXT NOT NULL,
    opening_time TIME NOT NULL DEFAULT '06:00:00',
    closing_time TIME NOT NULL DEFAULT '20:00:00',
    reference_proof_url VARCHAR(512),
    status VARCHAR(50) DEFAULT 'Pending'
        CHECK (status IN ('Pending', 'Approved', 'Needs Verification')),
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 6. Local Guides
CREATE TABLE IF NOT EXISTS local_guides (
    id SERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    phone VARCHAR(25),
    email VARCHAR(255),
    areas VARCHAR(255) NOT NULL,
    languages TEXT[] NOT NULL,
    experience_years VARCHAR(50),
    specialties TEXT[] NOT NULL,
    quote TEXT,
    daily_rate NUMERIC(10, 2) NOT NULL DEFAULT 1000,
    govt_id_proof VARCHAR(255),
    verification_status VARCHAR(40) DEFAULT 'Pending'
        CHECK (verification_status IN ('Pending', 'Approved', 'Rejected')),
    is_sample BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 7. Tour Packages
CREATE TABLE IF NOT EXISTS tour_packages (
    id SERIAL PRIMARY KEY,
    guide_id INT REFERENCES local_guides(id) ON DELETE SET NULL,
    guide_name VARCHAR(150) NOT NULL,
    title VARCHAR(255) NOT NULL,
    price_per_person INT NOT NULL,
    duration VARCHAR(80) NOT NULL,
    included_spots TEXT NOT NULL,
    description TEXT NOT NULL,
    rating NUMERIC(2, 1) DEFAULT 5.0,
    reviews_count INT DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 8. Tour Package Bookings & Confirmation Slips
CREATE TABLE IF NOT EXISTS package_bookings (
    id SERIAL PRIMARY KEY,
    booking_ref VARCHAR(40) UNIQUE NOT NULL,
    txn_id VARCHAR(60) NOT NULL,
    order_id VARCHAR(60) NOT NULL,
    package_id INT REFERENCES tour_packages(id) ON DELETE SET NULL,
    package_title VARCHAR(255) NOT NULL,
    guide_name VARCHAR(150) NOT NULL,
    client_name VARCHAR(150) NOT NULL,
    phone VARCHAR(25) NOT NULL,
    email VARCHAR(255) NOT NULL,
    tour_date DATE NOT NULL,
    visitors INT NOT NULL CHECK (visitors >= 1),
    unit_price INT NOT NULL,
    total_amount INT NOT NULL,
    payment_mode VARCHAR(80) NOT NULL,
    payment_status VARCHAR(60) NOT NULL,
    booked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 9. Guide Walk Requests
CREATE TABLE IF NOT EXISTS walk_requests (
    id SERIAL PRIMARY KEY,
    guide_id INT REFERENCES local_guides(id) ON DELETE CASCADE,
    guide_name VARCHAR(150) NOT NULL,
    client_name VARCHAR(150) NOT NULL,
    client_phone VARCHAR(25),
    preferred_date DATE NOT NULL,
    area VARCHAR(255),
    notes TEXT,
    status VARCHAR(40) DEFAULT 'Requested'
        CHECK (status IN ('Requested', 'Confirmed', 'Rejected', 'Completed')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 10. Ask Locals Q&A
CREATE TABLE IF NOT EXISTS ask_questions (
    id SERIAL PRIMARY KEY,
    topic VARCHAR(120) NOT NULL,
    author VARCHAR(150) NOT NULL,
    question TEXT NOT NULL,
    reply TEXT,
    created_date DATE DEFAULT CURRENT_DATE
);

-- 11. Notifications
CREATE TABLE IF NOT EXISTS notifications (
    id SERIAL PRIMARY KEY,
    user_id VARCHAR(100) NOT NULL,
    type VARCHAR(60) NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
