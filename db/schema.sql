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
  linked_to INTEGER,                                  -- older account on the same phone; not NULL = this account cannot enter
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
  lock_solved INTEGER NOT NULL DEFAULT 0,             -- 1 = that try was right
  -- Stage 5: Tasks
  checkin_date TEXT,                                  -- UTC day of checkin_mask
  checkin_mask INTEGER NOT NULL DEFAULT 0,            -- Check-in tasks done that day, one bit per task (CHECKIN_DAILY in worker.js)
  story_at INTEGER,                                   -- the last "Post A Story" paid
  joined_news_channel_at INTEGER,                     -- the first "Join Our News Channel" done (a condition for an active friend)
  tasks_done INTEGER NOT NULL DEFAULT 0,              -- Profile: Tasks done (all time)
  -- Stage 6: Friends
  ads_watched INTEGER NOT NULL DEFAULT 0,             -- ads watched, all time (a friend is active from 10 on)
  gold_from_tasks INTEGER NOT NULL DEFAULT 0,         -- Gold from Check-in, Exclusive and Partner, all time: the inviter gets 10% of it
  gold_from_friends INTEGER NOT NULL DEFAULT 0,       -- Gold this player has collected from their friends, all time
  -- Stage 7: Withdraw
  ads_today INTEGER NOT NULL DEFAULT 0,               -- ads watched on the day below (a condition for a withdrawal)
  ads_today_date TEXT,                                -- UTC day of ads_today
  last_withdraw_request_at INTEGER,                   -- one request every 24 hours, counted from here
  -- Stage 10: Ads. How many of each Daily task on the UTC day ads_today_date
  adsgram_ads_today INTEGER NOT NULL DEFAULT 0,
  gigapub_ads_today INTEGER NOT NULL DEFAULT 0,
  bonus_ads_today INTEGER NOT NULL DEFAULT 0,
  sponsored_tasks_today INTEGER NOT NULL DEFAULT 0,
  bonus_ad_at INTEGER,                                -- the last Bonus Ad: one every 10 minutes
  -- Stage 11: Weekly Leaders
  ads_week_start TEXT,                                -- the Friday (UTC) that began the week of ads_this_week
  ads_this_week INTEGER NOT NULL DEFAULT 0,           -- ads watched in that week
  ads_last_week INTEGER NOT NULL DEFAULT 0,           -- and in the week before it, for the prizes
  became_active_at INTEGER,                           -- when this player became an active friend of their inviter
  -- Stage 12: VIP. All days are UTC days; VIP is on while today < vip_end_date
  vip_start_date TEXT,                                -- day 1 of the VIP
  vip_end_date TEXT,                                  -- the first day without VIP
  vip_paid_date TEXT,                                 -- day 1 of the last 30 days that were bought (may still be to come)
  vip_tasks_date TEXT,                                -- the day of the two columns below
  vip_tasks_mask INTEGER NOT NULL DEFAULT 0,          -- VIP tasks claimed that day, one bit per task (VIP_TASKS in worker.js)
  vip_chest_gold INTEGER NOT NULL DEFAULT 0,          -- what that day's chest gave, 0 = not opened
  vip_streak INTEGER NOT NULL DEFAULT 0,              -- days in a row with all VIP tasks done
  vip_streak_date TEXT,                               -- the last of those days
  vip_streak_prizes INTEGER NOT NULL DEFAULT 0,       -- streak prizes collected in this VIP, one bit per prize (VIP_STREAK)
  vip_free_mask INTEGER NOT NULL DEFAULT 0,           -- Earn Free VIP tasks claimed, one bit per task (VIP_FREE)
  -- Linked accounts
  unlinked_at INTEGER,                                -- when the admin unlinked it: never linked automatically again
  -- Stage 13: Admin panel
  unlinked_from INTEGER                               -- the account it was linked to before that
);
-- Stage 6: the friends of a player, by the day they joined
CREATE INDEX users_referred_by ON users (referred_by, created_at) WHERE referred_by IS NOT NULL;
-- Stage 11: the friends who became active in a week
CREATE INDEX users_became_active_at ON users (became_active_at) WHERE became_active_at IS NOT NULL;
-- Stage 7: the accounts linked to a player
CREATE INDEX users_linked_to ON users (linked_to) WHERE linked_to IS NOT NULL;
-- Stage 13: the lists of the admin panel
CREATE INDEX users_unlinked_from ON users (unlinked_from) WHERE unlinked_from IS NOT NULL;
CREATE INDEX users_tracking_code ON users (tracking_code) WHERE tracking_code IS NOT NULL;
CREATE INDEX users_banned_at ON users (banned_at) WHERE banned_at IS NOT NULL;

-- Each phone (random id kept by the app) and the oldest account opened on it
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

-- Stage 5: Exclusive and Partner tasks, and who did which
CREATE TABLE tasks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  section TEXT NOT NULL CHECK (section IN ('exclusive', 'partner')),
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  icon TEXT,                                          -- a small picture as a data: URL, NULL = the section's icon
  link TEXT NOT NULL,                                 -- https://…; a public channel is checked if the bot is an admin there
  reward INTEGER NOT NULL CHECK (reward > 0),
  max_claims INTEGER,                                 -- NULL = no limit
  claims_count INTEGER NOT NULL DEFAULT 0,
  pinned_at INTEGER,
  completed_at INTEGER                                -- when claims_count reached max_claims; NULL = open
);
-- the open tasks only: the players' list never reads the completed ones
CREATE INDEX tasks_open ON tasks (completed_at) WHERE completed_at IS NULL;
CREATE TABLE task_claims (
  telegram_id INTEGER NOT NULL,
  task_id INTEGER NOT NULL,
  PRIMARY KEY (telegram_id, task_id)
) WITHOUT ROWID;

-- Stage 7: withdrawals. Amounts in millionths of a USDT
CREATE TABLE withdrawals (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  telegram_id INTEGER NOT NULL,
  username TEXT,                                      -- as they were at the request; shown half hidden in Payout proof
  first_name TEXT,
  amount_usdt INTEGER NOT NULL CHECK (amount_usdt > 0), -- taken from the balance = fee_usdt + net_usdt; a reject gives it back
  fee_usdt INTEGER NOT NULL,
  net_usdt INTEGER NOT NULL CHECK (net_usdt > 0),     -- what is sent
  address TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'sending', 'approved', 'rejected')),
  tx_hash TEXT,                                       -- the TxID, once approved
  created_at INTEGER NOT NULL,
  resolved_at INTEGER,                                -- when it was approved or rejected
  admin_message_id INTEGER,                           -- the admin's copy in the bot; NULL = it never arrived
  auto_send TEXT                                      -- 'unknown' = Accept could not learn the result, so it is off
);
CREATE INDEX withdrawals_telegram_id ON withdrawals (telegram_id);

-- Stage 8: deposits that were credited. A row here means the USDT is in users.usdt and users.locked_usdt
CREATE TABLE deposits (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  telegram_id INTEGER NOT NULL,                       -- also the memo of the transfer
  tx_hash TEXT NOT NULL UNIQUE,                       -- the TxID: a transfer is credited once
  amount_usdt INTEGER NOT NULL CHECK (amount_usdt > 0), -- in millionths
  created_at INTEGER NOT NULL                         -- when it was credited
);
CREATE INDEX deposits_telegram_id ON deposits (telegram_id);

-- Stage 11: Weekly Leaders, one row a week. board = {"ads": [...], "friends": [...]}, the players best first, each with id, name,
-- photo, vip (only when VIP) and score (and prize, once the week is paid)
CREATE TABLE weekly_leaders (
  week_number INTEGER PRIMARY KEY,                    -- 1, 2, 3 …
  week_start TEXT NOT NULL UNIQUE,                    -- the Friday (UTC) it began
  board TEXT NOT NULL,
  updated_at INTEGER NOT NULL,                        -- every day at 00:00 UTC
  paid_at INTEGER                                     -- NULL = the week is not over yet
);

-- Stage 12: VIP that was bought
CREATE TABLE vip_purchases (
  telegram_id INTEGER NOT NULL,
  first_date TEXT NOT NULL,                           -- day 1 (UTC) of its 30 days
  price_usdt INTEGER NOT NULL,                        -- in millionths
  created_at INTEGER NOT NULL,
  PRIMARY KEY (telegram_id, first_date)
) WITHOUT ROWID;

-- Stage 13: ad links made in the admin panel, …?startapp=trk_<code>
CREATE TABLE tracking_links (
  code TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  created_at INTEGER NOT NULL
) WITHOUT ROWID;

-- Stage 14: Advertise. What players pay to show: a task in Exclusive, a post in the news channel, or a message to every player
CREATE TABLE promo_orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  telegram_id INTEGER NOT NULL,                       -- who made it
  type TEXT NOT NULL CHECK (type IN ('task', 'post', 'broadcast')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'publishing', 'approved', 'completed', 'sending', 'sent', 'rejected')),
                                                      -- publishing: a post on its way to the channel; completed: a task with all its
                                                      -- executions; sending / sent: a message
  title TEXT NOT NULL,
  description TEXT,                                   -- the task's description, or the text of the post or the message
  link TEXT,                                          -- task
  executions INTEGER,                                 -- task: how many players can do it
  button_text TEXT,                                   -- post and message: the button under it, if there is one
  button_url TEXT,
  image_file_id TEXT,                                 -- post: Telegram's id of the picture, and of the small one shown in the app
  image_thumb_id TEXT,
  price_usdt INTEGER NOT NULL CHECK (price_usdt >= 0), -- paid when it was made, in millionths; a reject gives it back
  locked_usdt INTEGER NOT NULL DEFAULT 0 CHECK (locked_usdt >= 0 AND locked_usdt <= price_usdt),
                                                      -- the part of price_usdt that came from users.locked_usdt
  vip_free_task_date TEXT,                            -- the free task of a paid VIP: day 1 of its 30 days; NULL = a paid order
  reason TEXT,                                        -- why it was rejected
  task_id INTEGER,                                    -- its row in tasks, once approved
  channel_message_id INTEGER,                         -- the post in the news channel
  delivered INTEGER,                                  -- message: how many players got it; completed task: its executions
  admin_message_id INTEGER,                           -- the admin's copy in the bot
  created_at INTEGER NOT NULL,
  resolved_at INTEGER                                 -- approved, rejected, published or sent
);
CREATE INDEX promo_orders_status ON promo_orders (status, id);
CREATE INDEX promo_orders_telegram_id ON promo_orders (telegram_id, status);
CREATE INDEX promo_orders_task_id ON promo_orders (task_id) WHERE task_id IS NOT NULL;
CREATE UNIQUE INDEX promo_orders_vip_free_task_date ON promo_orders (telegram_id, vip_free_task_date) WHERE vip_free_task_date IS NOT NULL;

-- The Ambassador: posts about the bot on players' channels, paid in Gold or rejected by the admin
CREATE TABLE ambassador_requests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  telegram_id INTEGER NOT NULL,                       -- who sent it
  platform TEXT NOT NULL CHECK (platform IN ('telegram', 'x', 'youtube')),
  kind TEXT NOT NULL CHECK (kind IN ('post', 'video')), -- what the player chose, only shown
  link TEXT NOT NULL,                                 -- the post
  channel TEXT,                                       -- @name, NULL = could not be read
  members INTEGER,                                    -- Telegram: members and views when it was sent, NULL = not known
  views INTEGER,
  posted_at INTEGER,                                  -- NULL = not known (YouTube)
  invite_found INTEGER,                               -- 1 = the player's invite link is in the post, NULL = the admin looks by hand
  status TEXT NOT NULL DEFAULT 'review' CHECK (status IN ('review', 'paid', 'rejected')),
  reward_gold INTEGER CHECK (reward_gold > 0),        -- what the admin paid
  reason TEXT,                                        -- why it was rejected
  created_at INTEGER NOT NULL,                        -- the 72 hours of the player and of the channel count from here
  resolved_at INTEGER
);
CREATE INDEX ambassador_requests_telegram_id ON ambassador_requests (telegram_id, id);
CREATE INDEX ambassador_requests_status ON ambassador_requests (status, id);
CREATE INDEX ambassador_requests_channel ON ambassador_requests (channel) WHERE channel IS NOT NULL;
CREATE UNIQUE INDEX ambassador_requests_link ON ambassador_requests (link) WHERE status != 'rejected';
