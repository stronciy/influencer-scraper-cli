CREATE TABLE IF NOT EXISTS instagram_creators (
    id SERIAL PRIMARY KEY,
    handle VARCHAR(255) UNIQUE NOT NULL,
    full_name VARCHAR(255),
    biography TEXT,
    follower_count INTEGER,
    post_count INTEGER,
    email VARCHAR(255),
    category VARCHAR(255),
    engagement_rate DECIMAL(5, 2),
    language VARCHAR(10),
    search_keyword VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS instagram_posts (
    id SERIAL PRIMARY KEY,
    creator_id INTEGER REFERENCES instagram_creators(id) ON DELETE CASCADE,
    post_id VARCHAR(255) UNIQUE NOT NULL,
    caption TEXT,
    like_count INTEGER,
    comment_count INTEGER,
    url TEXT,
    timestamp TIMESTAMP
);

CREATE TABLE IF NOT EXISTS tiktok_creators (
    id SERIAL PRIMARY KEY,
    handle VARCHAR(255) UNIQUE NOT NULL,
    full_name VARCHAR(255),
    biography TEXT,
    follower_count INTEGER,
    heart_count INTEGER,
    video_count INTEGER,
    email VARCHAR(255),
    category VARCHAR(255),
    engagement_rate DECIMAL(5, 2),
    language VARCHAR(10),
    search_keyword VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
