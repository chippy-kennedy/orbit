CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  phone_hash VARCHAR(64) UNIQUE NOT NULL,
  display_name VARCHAR(100),
  avatar_url TEXT,
  insta_connected BOOLEAN DEFAULT FALSE,
  insta_user_id VARCHAR(100),
  insta_access_token TEXT,
  insta_token_expires_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_users_phone_hash ON users(phone_hash);
CREATE INDEX idx_users_insta_user_id ON users(insta_user_id);

CREATE TABLE posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  source VARCHAR(20) NOT NULL CHECK (source IN ('instagram', 'native')),
  external_id VARCHAR(100),
  media_url TEXT NOT NULL,
  caption TEXT,
  taken_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_posts_user_id ON posts(user_id);
CREATE INDEX idx_posts_taken_at ON posts(taken_at DESC);
CREATE INDEX idx_posts_external_id ON posts(external_id);

CREATE TABLE contact_uploads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  uploaded_count INTEGER NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE privacy_settings (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  hide_from_contacts BOOLEAN DEFAULT FALSE,
  mutual_only BOOLEAN DEFAULT TRUE,
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE contact_matches (
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  match_user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW(),
  PRIMARY KEY (user_id, match_user_id)
);

CREATE INDEX idx_contact_matches_user ON contact_matches(user_id);