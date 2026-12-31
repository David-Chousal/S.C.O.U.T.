-- Optional two-factor sign-in (ADR-0012, amended 2026-12-30): authenticator-app codes and one-time
-- recovery codes (worker/two-factor.js).
-- Apply: wrangler d1 migrations apply scout-console --remote

CREATE TABLE two_factor (
  user_id    TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  secret     TEXT NOT NULL,               -- AES-GCM under the TWO_FACTOR_KEY Worker secret, never in the clear
  created_at INTEGER NOT NULL,
  enabled_at INTEGER,                     -- NULL while being set up: sign-in asks for no code yet
  last_step  INTEGER NOT NULL DEFAULT 0   -- the 30-second step of the last code used, so no code works twice
);

-- Named to sort after two_factor, so a restored backup inserts the parent first (worker/backup.js).
CREATE TABLE two_factor_codes (
  user_id   TEXT NOT NULL REFERENCES two_factor(user_id) ON DELETE CASCADE,
  code_hash TEXT NOT NULL,                -- SHA-256 of an 80-bit code, shown once
  used_at   INTEGER,
  PRIMARY KEY (user_id, code_hash)
);

-- Someone whose password, GitHub, Google or reset link checked out, and who still owes the code.
CREATE TABLE sign_in_challenges (
  token_hash TEXT PRIMARY KEY,            -- SHA-256 of the cookie value
  user_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL,
  attempts   INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX sign_in_challenges_user ON sign_in_challenges(user_id);
