-- Guests prove their email (2026-12-10, David): a typed-email guest signs in with a 6-digit code
-- sent to that address (worker/guests.js), or through a verified Google or GitHub sign-in from the
-- guest card. One live code per address, stored as a SHA-256 hash, 10 minutes, 5 tries.
-- Apply: wrangler d1 migrations apply scout-console --remote

CREATE TABLE guest_codes (
  email      TEXT PRIMARY KEY,            -- lower-case; a new code replaces the old one
  code_hash  TEXT NOT NULL,               -- SHA-256 of "email:code", never the code itself
  expires_at INTEGER NOT NULL,
  attempts   INTEGER NOT NULL DEFAULT 0,  -- wrong tries; the code is spent at 5
  created_at INTEGER NOT NULL
);

-- Every guest session opened before this was on an email nobody proved: end them, so each guest
-- signs in once more with a code or Google/GitHub. The accounts themselves stay.
DELETE FROM sessions WHERE user_id IN (SELECT id FROM users WHERE self_signup = 1);
