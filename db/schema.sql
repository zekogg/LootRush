-- The full current shape of the D1 database (lootrush_users). Documentation only: nothing runs it automatically.
-- Every change made in the D1 console is added here too.

-- Stage 1: accounts
CREATE TABLE users (
  telegram_id INTEGER PRIMARY KEY,
  username TEXT,                                      -- without @, NULL if the player has none
  first_name TEXT,
  photo_url TEXT,
  gold INTEGER NOT NULL DEFAULT 0 CHECK (gold >= 0),
  usdt INTEGER NOT NULL DEFAULT 0 CHECK (usdt >= 0),  -- in millionths: 1 USDT = 1000000, 1 Gold = 10
  locked_usdt INTEGER NOT NULL DEFAULT 0 CHECK (locked_usdt >= 0 AND locked_usdt <= usdt),
                                                      -- the deposited part of usdt: pays for VIP and Advertise, cannot be withdrawn
  referred_by INTEGER,                                -- the inviter's telegram_id
  tracking_code TEXT,                                 -- the ad link (trk_) that brought the player
  gift_at INTEGER,                                    -- when the welcome gift was collected
  linked_to INTEGER,                                  -- first account on the same phone; not NULL = this account cannot enter
  banned_at INTEGER,                                  -- manual ban
  device_date TEXT,                                   -- last UTC day a phone was added to this account
  created_at INTEGER NOT NULL,
  -- Stage 2: Mining and Daily Streak
  mining_started_at INTEGER,                          -- ms, NULL = no cycle running or waiting to be collected
  mining_cycle_date TEXT,                             -- UTC day of the two columns around it
  mining_cycles_today INTEGER NOT NULL DEFAULT 0,     -- cycles collected that day
  streak_count INTEGER NOT NULL DEFAULT 0,            -- days claimed in a row
  streak_last_claim_date TEXT,
  best_streak INTEGER NOT NULL DEFAULT 0,             -- Profile: Best streak
  gold_earned INTEGER NOT NULL DEFAULT 0,             -- Profile: Gold earned (only grows)
  -- Stage 3: Games
  games_date TEXT,                                    -- UTC day of games_mask
  games_mask INTEGER NOT NULL DEFAULT 0,              -- games played that day, one bit per game (GAMES in worker.js)
  games_played INTEGER NOT NULL DEFAULT 0,            -- Profile: Games played (all time)
  -- Stage 4: Daily Lock
  lock_date TEXT,                                     -- UTC day of the last try (one a day)
  lock_solved INTEGER NOT NULL DEFAULT 0              -- 1 = that try was right
);

-- Each phone (random id kept by the app) and the first account opened on it
CREATE TABLE devices (
  device_id TEXT PRIMARY KEY,
  telegram_id INTEGER NOT NULL,
  created_at INTEGER NOT NULL
) WITHOUT ROWID;

-- Stage 4: the Daily Lock code of each UTC day, written by the cron at 00:00 UTC
CREATE TABLE daily_lock (
  date TEXT PRIMARY KEY,
  code TEXT NOT NULL
) WITHOUT ROWID;

-- Stage 4: promo codes, and who used which
CREATE TABLE promo_codes (
  code TEXT PRIMARY KEY CHECK (code = upper(trim(code))),
  reward INTEGER NOT NULL CHECK (reward > 0),         -- whole Gold, or millionths of a USDT
  currency TEXT NOT NULL DEFAULT 'gold' CHECK (currency IN ('gold', 'usdt')),
  max_uses INTEGER,                                   -- NULL = no limit
  uses_count INTEGER NOT NULL DEFAULT 0
) WITHOUT ROWID;
CREATE TABLE promo_redemptions (
  telegram_id INTEGER NOT NULL,
  code TEXT NOT NULL,
  PRIMARY KEY (telegram_id, code)
) WITHOUT ROWID;
