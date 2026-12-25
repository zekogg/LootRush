// Config
const WELCOME_GIFT_GOLD = 500;
// Mining: the player starts the first cycle of the day; collecting a finished one starts the next. Everything restarts at
// 00:00 UTC, and a cycle that was not collected by then is lost
const MINING_CYCLE_MS = 10 * 60 * 1000;
const MINING_REWARD_GOLD = 50;
const MINING_DAILY_LIMIT = 5;
// the app's clock may be a little ahead of the server's
const MINING_EARLY_MS = 2000;
// Daily Streak: day 1 to day 7, then day 1 again; a missed day starts it over
const STREAK_REWARDS = [25, 40, 60, 80, 100, 125, 250];
// Games: each once a UTC day, all with this one list of prizes, every prize with the same chance. The app shows the
// result that belongs to the prize's place in the list, so it must keep 6 prizes, from the lowest to the highest.
// A game's place in GAMES is its bit in users.games_mask: add new games at the end, never move one
const GAME_PRIZES = [15, 20, 25, 30, 35, 40];
const GAMES = ["bowling", "football", "basketball", "darts", "dice", "plinko", "wheel"];
// Daily Lock: a new 3-digit code every day (chosen by the cron at 00:00 UTC and sent to the admin), one try a day
const LOCK_REWARD_GOLD = 200;
const ADMIN_TELEGRAM_ID = 1018495986;
// Check-in: every task once a UTC day, the story every 72 hours. A daily task's place in CHECKIN_DAILY is its bit in
// users.checkin_mask: add new ones at the end, never move one. The bot must be an admin of the three channels
const CHECKIN_DAILY = ["news", "share", "partner", "next", "name", "bio"];
const CHECKIN_CHANNELS = { news: "@LootRushNews", partner: "@XTreasuryX", next: "@NextCryptoEarn" };
const CHECKIN_REWARDS = { news: 5, share: 5, partner: 5, next: 5, name: 20, bio: 20, story: 30 };
const STORY_EVERY_MS = 72 * 60 * 60 * 1000;
// Friends: what an inviter gets for a friend: Gold when the friend joins, more when the friend is active, and a share of
// the Gold the friend earns from Check-in, Exclusive and Partner tasks (not from ads)
const FRIEND_JOIN_GOLD = 50;
const FRIEND_ACTIVE_GOLD = 950;
const FRIEND_TASKS_PERCENT = 10;
const FRIEND_ACTIVE_ADS = 10;
const FRIENDS_MIN_CLAIM = 500;
const FRIENDS_PAGE = 30; // friends sent at once; the app shows them 10 at a time
// Nothing is written on the inviter's row: it is all counted from the friends' own rows, when the inviter opens the app.
// FRIENDS_OF: the friends of player ?1 (users_referred_by index); a linked (second) account is not a friend
const FRIENDS_OF = "referred_by = ?1 AND linked_to IS NULL";
const FRIEND_ACTIVE = `(ads_watched >= ${FRIEND_ACTIVE_ADS} AND joined_news_channel_at IS NOT NULL)`;
const FRIEND_GOLD = `(${FRIEND_JOIN_GOLD} + ${FRIEND_ACTIVE_GOLD} * ${FRIEND_ACTIVE} + gold_from_tasks * ${FRIEND_TASKS_PERCENT} / 100)`;
// the signed data Telegram gives the app when it opens is refused after this long, so a stolen copy cannot be used for ever
const INIT_DATA_MAX_AGE_SECONDS = 24 * 60 * 60;
const DEVICE_ID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const TRACKING_CODE_PATTERN = /^[a-z0-9_]{1,24}$/;
// Every UPDATE a player can cause ends with this, so a banned or a linked (second) account can change nothing
const CAN_PLAY = "banned_at IS NULL AND linked_to IS NULL";

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (request.method === "POST") {
      if (url.pathname === "/telegram-webhook") return handleTelegram(request, env, url);
      try {
        if (url.pathname === "/api/user") return await handleGetUser(request, env, url, ctx);
        if (url.pathname === "/api/gift") return await handleGift(request, env);
        if (url.pathname === "/api/mine/start") return await handleMineStart(request, env);
        if (url.pathname === "/api/mine/claim") return await handleMineClaim(request, env);
        if (url.pathname === "/api/streak/claim") return await handleStreakClaim(request, env);
        if (url.pathname === "/api/game/play") return await handleGamePlay(request, env);
        if (url.pathname === "/api/lock/open") return await handleLockOpen(request, env);
        if (url.pathname === "/api/promo/redeem") return await handlePromoRedeem(request, env);
        if (url.pathname === "/api/checkin/claim") return await handleCheckinClaim(request, env);
        if (url.pathname === "/api/tasks") return await handleTasksList(request, env);
        if (url.pathname === "/api/tasks/claim") return await handleTasksClaim(request, env);
        if (url.pathname === "/api/friends") return await handleFriends(request, env);
        if (url.pathname === "/api/friends/claim") return await handleFriendsClaim(request, env);
      } catch (e) {
        console.error(e);
        return jsonResponse({ error: "server_error" }, 500);
      }
    }

    return new Response("Not found", { status: 404 });
  },

  // the cron of wrangler.toml: every day at 00:00 UTC
  async scheduled(event, env) {
    await newLockCode(env, new Date(event.scheduledTime));
  },
};

// /api/user: everything the app needs when it opens. Creates the account the first time
async function handleGetUser(request, env, url, ctx) {
  let body;
  try {
    body = await request.json();
  } catch (e) {
    return jsonResponse({ error: "invalid_body" }, 400);
  }
  const auth = await authenticateRequest(request, env, body);
  if (!auth.ok) return auth.response;
  const { telegramId, username, firstName, photoUrl, referredBy, trackingCode } = auth;
  // random id the app keeps in localStorage; accounts opened on the same device share it
  const deviceId = typeof body.device_id === "string" && DEVICE_ID_PATTERN.test(body.device_id) ? body.device_id : null;
  const readUser = env.DB.prepare(
    `SELECT u.username, u.first_name, u.photo_url, u.gold, u.usdt, u.gift_at, u.device_date,
            u.mining_started_at, u.mining_cycle_date, u.mining_cycles_today, u.streak_count, u.streak_last_claim_date,
            u.games_date, u.games_mask, u.lock_date, u.lock_solved,
            u.checkin_date, u.checkin_mask, u.story_at, u.gold_from_friends,
            u.linked_to, u.banned_at, d.telegram_id AS device_owner
     FROM users u LEFT JOIN devices d ON d.device_id = ?2
     WHERE u.telegram_id = ?1`
  ).bind(telegramId, deviceId);

  let user = await readUser.first();
  if (!user) {
    // One batch, so it is all saved or nothing is. A device that already has an account makes the new one a linked
    // account (linked_to = the first account); only an account that is not linked becomes the owner of its device.
    // OR IGNORE lets two first opens at the same moment both go through. An inviter with no account is dropped
    const now = Date.now();
    const stmts = [
      env.DB.prepare(
        `INSERT OR IGNORE INTO users (telegram_id, username, first_name, photo_url, referred_by, tracking_code, linked_to, device_date, created_at)
         VALUES (?1, ?2, ?3, ?4, (SELECT telegram_id FROM users WHERE telegram_id = ?5), ?6,
                 (SELECT telegram_id FROM devices WHERE device_id = ?7 AND telegram_id <> ?1), ?8, ?9)`
      ).bind(telegramId, username, firstName, photoUrl, referredBy, trackingCode, deviceId, todayUTC(), now)
    ];
    if (deviceId) {
      stmts.push(
        env.DB.prepare(
          "INSERT OR IGNORE INTO devices (device_id, telegram_id, created_at) SELECT ?1, telegram_id, ?2 FROM users WHERE telegram_id = ?3 AND linked_to IS NULL AND changes() = 1"
        ).bind(deviceId, now, telegramId)
      );
    }
    const results = await env.DB.batch([...stmts, readUser]);
    user = results[results.length - 1].results[0];
    if (results[0].meta.changes === 1 && !user.linked_to) {
      ctx.waitUntil(sendWelcome(env, telegramId, url.origin).catch((e) => console.error(e)));
    }
  } else {
    // the name and the photo follow Telegram: one write, only when something changed
    if (username !== user.username || firstName !== user.first_name ||
        (photoUrl && photoUrl !== user.photo_url)) {
      await env.DB.prepare(
        "UPDATE users SET username = ?, first_name = ?, photo_url = COALESCE(?, photo_url) WHERE telegram_id = ?"
      ).bind(username, firstName, photoUrl, telegramId).run();
    }
    // a device nobody owns yet (a new phone, or the app's storage was wiped) is added to this account, at most one a
    // day, so invented ids cannot fill the table
    if (deviceId && !user.device_owner && !user.linked_to && !user.banned_at && user.device_date !== todayUTC()) {
      await env.DB.batch([
        env.DB.prepare("UPDATE users SET device_date = ?1 WHERE telegram_id = ?2 AND device_date IS NOT ?1").bind(todayUTC(), telegramId),
        env.DB.prepare("INSERT OR IGNORE INTO devices (device_id, telegram_id, created_at) SELECT ?, ?, ? WHERE changes() = 1").bind(deviceId, telegramId, Date.now())
      ]);
    }
  }

  if (user.banned_at) return jsonResponse({ banned: { at: user.banned_at } });
  if (user.linked_to) {
    const first = await env.DB.prepare("SELECT username, first_name FROM users WHERE telegram_id = ?").bind(user.linked_to).first();
    const account = first && first.username ? "@" + first.username : (first && first.first_name) || String(user.linked_to);
    return jsonResponse({ linked: { account } });
  }
  return jsonResponse({
    user: {
      gold: user.gold,
      usdt: user.usdt, // millionths of a USDT
      gift: user.gift_at ? 0 : WELCOME_GIFT_GOLD,
      mining: { ...miningView(user), gold: MINING_REWARD_GOLD, max: MINING_DAILY_LIMIT, ms: MINING_CYCLE_MS },
      streak: { ...streakView(user), rewards: STREAK_REWARDS },
      games: { ...gamesView(user), prizes: GAME_PRIZES },
      lock: { ...lockView(user), reward: LOCK_REWARD_GOLD },
      checkin: { ...checkinView(user), rewards: CHECKIN_REWARDS, story_ms: STORY_EVERY_MS },
      friends: {
        join: FRIEND_JOIN_GOLD, active: FRIEND_ACTIVE_GOLD, percent: FRIEND_TASKS_PERCENT, ads: FRIEND_ACTIVE_ADS, min: FRIENDS_MIN_CLAIM,
        // the app asks for the totals only when the ones it keeps are older than 10 minutes
        totals: body.friends === true ? await friendsTotals(env, telegramId, user.gold_from_friends) : null
      }
    }
  });
}

// /api/gift: the welcome gift, once per account
async function handleGift(request, env) {
  const auth = await authenticateRequest(request, env);
  if (!auth.ok) return auth.response;
  const row = await env.DB.prepare(
    `UPDATE users SET gold = gold + ?1, gold_earned = gold_earned + ?1, gift_at = ?2
     WHERE telegram_id = ?3 AND gift_at IS NULL AND ${CAN_PLAY} RETURNING gold`
  ).bind(WELCOME_GIFT_GOLD, Date.now(), auth.telegramId).first();
  return row ? jsonResponse({ gold: row.gold }) : jsonResponse({ error: "not_available" }, 409);
}

// Mining, streak, games, Daily Lock and Check-in as the app needs them. They go out as stored, with their UTC day: the app compares the day with the
// server's time, so at midnight it starts the new day by itself, without a request
function miningView(row) {
  return { date: row.mining_cycle_date, done: row.mining_cycles_today, started_at: row.mining_started_at };
}
function streakView(row) {
  return { count: row.streak_count, last: row.streak_last_claim_date };
}
function gamesView(row) {
  return { date: row.games_date, played: GAMES.filter((g, i) => row.games_mask & (1 << i)) };
}
function lockView(row) {
  return { date: row.lock_date, solved: !!row.lock_solved };
}
function checkinView(row) {
  return { date: row.checkin_date, done: CHECKIN_DAILY.filter((t, i) => row.checkin_mask & (1 << i)), story_at: row.story_at };
}

// The answer when an UPDATE changed nothing: what is really stored, so the app corrects itself
async function refused(env, telegramId, error, extra) {
  const row = await env.DB.prepare(
    `SELECT gold, mining_started_at, mining_cycle_date, mining_cycles_today, streak_count, streak_last_claim_date,
            games_date, games_mask, lock_date, lock_solved, checkin_date, checkin_mask, story_at
     FROM users WHERE telegram_id = ? AND ${CAN_PLAY}`
  ).bind(telegramId).first();
  if (!row) return jsonResponse({ error: "blocked" }, 403);
  return jsonResponse({
    error, gold: row.gold, mining: miningView(row), streak: streakView(row), games: gamesView(row), lock: lockView(row),
    checkin: checkinView(row), ...extra
  }, 409);
}

// /api/mine/start: one UPDATE checks and starts, so two taps at once start one cycle
async function handleMineStart(request, env) {
  const auth = await authenticateRequest(request, env);
  if (!auth.ok) return auth.response;
  const row = await env.DB.prepare(
    `UPDATE users SET mining_started_at = ?1, mining_cycle_date = ?2,
            mining_cycles_today = CASE WHEN mining_cycle_date = ?2 THEN mining_cycles_today ELSE 0 END
     WHERE telegram_id = ?3 AND ${CAN_PLAY}
       AND (mining_cycle_date IS NOT ?2 OR (mining_started_at IS NULL AND mining_cycles_today < ?4))
     RETURNING mining_started_at, mining_cycle_date, mining_cycles_today`
  ).bind(Date.now(), todayUTC(), auth.telegramId, MINING_DAILY_LIMIT).first();
  if (!row) return refused(env, auth.telegramId, "cannot_start");
  return jsonResponse({ mining: miningView(row) });
}

// /api/mine/claim: pays a finished cycle of today, once, and starts the next one (none after the last of the day)
async function handleMineClaim(request, env) {
  const auth = await authenticateRequest(request, env);
  if (!auth.ok) return auth.response;
  const now = Date.now();
  const row = await env.DB.prepare(
    `UPDATE users SET gold = gold + ?1, gold_earned = gold_earned + ?1, mining_cycles_today = mining_cycles_today + 1,
            mining_started_at = CASE WHEN mining_cycles_today + 1 < ?5 THEN ?6 END
     WHERE telegram_id = ?2 AND ${CAN_PLAY}
       AND mining_cycle_date = ?3 AND mining_started_at <= ?4 AND mining_cycles_today < ?5
     RETURNING gold, mining_started_at, mining_cycle_date, mining_cycles_today`
  ).bind(MINING_REWARD_GOLD, auth.telegramId, todayUTC(), now - MINING_CYCLE_MS + MINING_EARLY_MS, MINING_DAILY_LIMIT, now).first();
  if (!row) return refused(env, auth.telegramId, "cannot_claim");
  return jsonResponse({ gold: row.gold, mining: miningView(row) });
}

// /api/streak/claim. streak_count is the days claimed in a row (it goes on after 7; the reward day is 1 to 7)
async function handleStreakClaim(request, env) {
  const auth = await authenticateRequest(request, env);
  if (!auth.ok) return auth.response;
  const { telegramId } = auth;
  const today = todayUTC();
  const row = await env.DB.prepare("SELECT streak_count, streak_last_claim_date FROM users WHERE telegram_id = ?").bind(telegramId).first();
  if (!row || row.streak_last_claim_date === today) return refused(env, telegramId, "already_claimed");
  const count = row.streak_last_claim_date === shiftUTCDate(today, -1) ? row.streak_count + 1 : 1;
  const reward = STREAK_REWARDS[(count - 1) % STREAK_REWARDS.length];
  // only if nothing was claimed since the read above
  const updated = await env.DB.prepare(
    `UPDATE users SET gold = gold + ?1, gold_earned = gold_earned + ?1, streak_count = ?2, best_streak = MAX(best_streak, ?2), streak_last_claim_date = ?3
     WHERE telegram_id = ?4 AND streak_last_claim_date IS ?5 AND ${CAN_PLAY}
     RETURNING gold, streak_count, streak_last_claim_date`
  ).bind(reward, count, today, telegramId, row.streak_last_claim_date).first();
  if (!updated) return refused(env, telegramId, "already_claimed");
  return jsonResponse({ gold: updated.gold, reward, streak: streakView(updated) });
}

// /api/game/play {game}: the server picks the prize and pays it; the app then plays the matching result. One UPDATE checks
// and pays, so a game cannot be played twice in a day
async function handleGamePlay(request, env) {
  let body;
  try {
    body = await request.json();
  } catch (e) {
    return jsonResponse({ error: "invalid_body" }, 400);
  }
  const auth = await authenticateRequest(request, env, body);
  if (!auth.ok) return auth.response;
  const game = GAMES.indexOf(body.game);
  if (game < 0) return jsonResponse({ error: "unknown_game" }, 400);
  const prize = randomIndex(GAME_PRIZES.length);
  const row = await env.DB.prepare(
    `UPDATE users SET gold = gold + ?1, gold_earned = gold_earned + ?1, games_played = games_played + 1,
            games_mask = CASE WHEN games_date = ?2 THEN games_mask | ?3 ELSE ?3 END, games_date = ?2
     WHERE telegram_id = ?4 AND ${CAN_PLAY} AND (games_date IS NOT ?2 OR games_mask & ?3 = 0)
     RETURNING gold, games_date, games_mask`
  ).bind(GAME_PRIZES[prize], todayUTC(), 1 << game, auth.telegramId).first();
  if (!row) return refused(env, auth.telegramId, "already_played");
  return jsonResponse({ gold: row.gold, prize, reward: GAME_PRIZES[prize], games: gamesView(row) });
}

// /api/lock/open {code}: one try a day, right or wrong. 000, where the dials rest, is never the code and costs no try
async function handleLockOpen(request, env) {
  let body;
  try {
    body = await request.json();
  } catch (e) {
    return jsonResponse({ error: "invalid_body" }, 400);
  }
  const auth = await authenticateRequest(request, env, body);
  if (!auth.ok) return auth.response;
  if (typeof body.code !== "string" || !/^\d{3}$/.test(body.code) || body.code === "000") {
    return jsonResponse({ error: "invalid_code" }, 400);
  }
  const today = todayUTC();
  const lock = await env.DB.prepare("SELECT code FROM daily_lock WHERE date = ?").bind(today).first();
  if (!lock) return jsonResponse({ error: "not_ready" }, 409);
  const solved = body.code === lock.code;
  const row = await env.DB.prepare(
    `UPDATE users SET gold = gold + ?1, gold_earned = gold_earned + ?1, lock_date = ?2, lock_solved = ?3
     WHERE telegram_id = ?4 AND ${CAN_PLAY} AND lock_date IS NOT ?2
     RETURNING gold, lock_date, lock_solved`
  ).bind(solved ? LOCK_REWARD_GOLD : 0, today, solved ? 1 : 0, auth.telegramId).first();
  if (!row) return refused(env, auth.telegramId, "no_attempts_left");
  return jsonResponse({ gold: row.gold, reward: solved ? LOCK_REWARD_GOLD : 0, lock: lockView(row) });
}

// Chooses the day's code (001 to 999) and sends it to the admin as a picture, or as text if the picture fails. If the
// cron ever runs twice on a day, the code already saved stays
async function newLockCode(env, day) {
  const { code } = await env.DB.prepare(
    "INSERT INTO daily_lock (date, code) VALUES (?, ?) ON CONFLICT (date) DO UPDATE SET code = code RETURNING code"
  ).bind(day.toISOString().slice(0, 10), String(1 + randomIndex(999)).padStart(3, "0")).first();
  const text = `🔐 Daily Lock — ${day.toUTCString().slice(5, 11)}\nToday's code: <code>${code}</code>`;
  try {
    const form = new FormData();
    form.append("chat_id", String(ADMIN_TELEGRAM_ID));
    form.append("caption", text);
    form.append("parse_mode", "HTML");
    form.append("photo", await lockPhoto(env, code), "daily-lock.jpg");
    const res = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/sendPhoto`, { method: "POST", body: form });
    if (res.ok) return;
    console.error("daily lock photo:", await res.text());
  } catch (e) {
    console.error("daily lock photo:", e);
  }
  const res = await tg(env, "sendMessage", { chat_id: ADMIN_TELEGRAM_ID, text, parse_mode: "HTML" });
  if (!res.ok) console.error("daily lock message:", await res.text());
}

// The picture of a code, joined from the ready pictures frontend/img/lock/0.jpg to 9.jpg without decoding them. Picture n
// shows the digit n on all three dials. Each is cut by JPEG restart markers into independent pieces, 5 across (edge, dial,
// dial, dial, edge), so the pieces of a dial can come from another picture. All ten must be saved with the same settings:
// 960 x 544, quality 80, 4:2:0, a restart marker every 12 blocks, standard Huffman tables
async function lockPhoto(env, code) {
  const [a, b, c] = await Promise.all([...code].map(async (digit) => {
    const res = await env.ASSETS.fetch(`https://assets/img/lock/${digit}.jpg`);
    if (!res.ok) throw new Error("picture " + digit + ": " + res.status);
    return cutJpeg(new Uint8Array(await res.arrayBuffer()));
  }));
  if (a.pieces.length !== 170 || b.pieces.length !== 170 || c.pieces.length !== 170) throw new Error("wrong pictures");
  const dials = [a, a, b, c, a];
  return new Blob([a.head, ...a.pieces.map((piece, i) => dials[i % 5].pieces[i])], { type: "image/jpeg" });
}

// head: everything before the image data; pieces: the image data, each piece with the marker that ends it
function cutJpeg(bytes) {
  let i = 2;
  while (bytes[i + 1] !== 0xda) i += 2 + (bytes[i + 2] << 8 | bytes[i + 3]);
  i += 2 + (bytes[i + 2] << 8 | bytes[i + 3]);
  const head = bytes.subarray(0, i);
  const pieces = [];
  let start = i;
  while ((i = bytes.indexOf(0xff, i)) >= 0) {
    i += 2;
    if (bytes[i - 1] >= 0xd0 && bytes[i - 1] <= 0xd9) {
      pieces.push(bytes.subarray(start, i));
      start = i;
    }
  }
  return { head, pieces };
}

// /api/promo/redeem {code}
async function handlePromoRedeem(request, env) {
  let body;
  try {
    body = await request.json();
  } catch (e) {
    return jsonResponse({ error: "invalid_body" }, 400);
  }
  const auth = await authenticateRequest(request, env, body);
  if (!auth.ok) return auth.response;
  const { telegramId } = auth;
  const code = typeof body.code === "string" ? body.code.trim().toUpperCase() : "";
  if (!code) return jsonResponse({ error: "missing_code" }, 400);
  const promo = await env.DB.prepare("SELECT reward, currency FROM promo_codes WHERE code = ?").bind(code).first();
  if (!promo) return jsonResponse({ error: "invalid_code" }, 404);
  // One transaction, all or nothing: the redemption is recorded only if this user has not used the code and it
  // has uses left; the counter and the reward each follow only if the statement before them changed a row.
  // (user, code) is the table's primary key, so the same user can never be recorded twice.
  const usdt = promo.currency === "usdt";
  const results = await env.DB.batch([
    env.DB.prepare(
      `INSERT OR IGNORE INTO promo_redemptions (telegram_id, code)
       SELECT ?1, ?2 WHERE EXISTS (
         SELECT 1 FROM promo_codes WHERE code = ?2 AND (max_uses IS NULL OR uses_count < max_uses)
       ) AND EXISTS (SELECT 1 FROM users WHERE telegram_id = ?1 AND ${CAN_PLAY})`
    ).bind(telegramId, code),
    env.DB.prepare(
      "UPDATE promo_codes SET uses_count = uses_count + 1 WHERE code = ? AND changes() = 1"
    ).bind(code),
    env.DB.prepare(
      `UPDATE users SET ${usdt ? "usdt = usdt + ?1" : "gold = gold + ?1, gold_earned = gold_earned + ?1"}
       WHERE telegram_id = ?2 AND changes() = 1 RETURNING gold, usdt`
    ).bind(promo.reward, telegramId)
  ]);
  const row = results[2].results[0];
  if (!row) {
    // nothing was recorded: this user already used the code, or it has no uses left, or the account is blocked
    const used = await env.DB.prepare(
      "SELECT 1 FROM promo_redemptions WHERE telegram_id = ? AND code = ?"
    ).bind(telegramId, code).first();
    return refused(env, telegramId, used ? "already_redeemed" : "code_exhausted");
  }
  return jsonResponse({ gold: row.gold, usdt: row.usdt, reward: promo.reward, currency: usdt ? "usdt" : "gold" });
}

// /api/checkin/claim {task}: checks the task with Telegram and pays it. Telegram cannot tell whether a link was shared or a
// story was posted, so those two are paid without a check
async function handleCheckinClaim(request, env) {
  let body;
  try {
    body = await request.json();
  } catch (e) {
    return jsonResponse({ error: "invalid_body" }, 400);
  }
  const auth = await authenticateRequest(request, env, body);
  if (!auth.ok) return auth.response;
  const { telegramId } = auth;
  const { task } = body;
  const bit = 1 << CHECKIN_DAILY.indexOf(task);
  if (task !== "story" && !CHECKIN_DAILY.includes(task)) return jsonResponse({ error: "invalid_task" }, 400);
  if (CHECKIN_CHANNELS[task]) {
    const membership = await getTaskChannelMembership(env, CHECKIN_CHANNELS[task], telegramId);
    if (membership.state === "unverifiable") console.error("the bot is not an admin of " + CHECKIN_CHANNELS[task]);
    if (membership.state === "not_member") return jsonResponse({ error: "not_verified" }, 400);
    if (membership.state !== "member") return jsonResponse({ error: "verify_failed", retry_after: membership.retryAfter || null }, 503);
  } else if (task === "name" || task === "bio") {
    const hasName = (u) => `${u.first_name || ""} ${u.last_name || ""}`.toLowerCase().includes("loot_rushbot");
    // the name in the app's signed data is the one from when the app was opened; Telegram is asked for the present one
    if (task !== "name" || !hasName({ first_name: auth.firstName, last_name: auth.lastName })) {
      const chat = await getPlayerChat(env, telegramId);
      if (!chat) return jsonResponse({ error: "verify_failed" }, 503);
      const done = task === "name" ? hasName(chat) : new RegExp(`loot_rushbot/play\\?startapp=${telegramId}(?!\\d)`, "i").test(chat.bio || "");
      if (!done) return jsonResponse({ error: "not_verified" }, 400);
    }
  }
  const reward = CHECKIN_REWARDS[task];
  const now = Date.now();
  const paid = "gold = gold + ?1, gold_earned = gold_earned + ?1, gold_from_tasks = gold_from_tasks + ?1, tasks_done = tasks_done + 1";
  const back = "RETURNING gold, checkin_date, checkin_mask, story_at";
  // joined_news_channel_at: the first time the news channel task was done (a condition for an active friend)
  const row = await (task === "story"
    ? env.DB.prepare(
        `UPDATE users SET ${paid}, story_at = ?2
         WHERE telegram_id = ?3 AND ${CAN_PLAY} AND (story_at IS NULL OR story_at <= ?4) ${back}`
      ).bind(reward, now, telegramId, now - STORY_EVERY_MS + 2000)
    : env.DB.prepare(
        `UPDATE users SET ${paid}, checkin_mask = CASE WHEN checkin_date = ?2 THEN checkin_mask | ?3 ELSE ?3 END, checkin_date = ?2,
                joined_news_channel_at = COALESCE(joined_news_channel_at, ?5)
         WHERE telegram_id = ?4 AND ${CAN_PLAY} AND (checkin_date IS NOT ?2 OR checkin_mask & ?3 = 0) ${back}`
      ).bind(reward, todayUTC(), bit, telegramId, task === "news" ? now : null)
  ).first();
  if (!row) return refused(env, telegramId, "already_claimed");
  return jsonResponse({ gold: row.gold, reward, checkin: checkinView(row) });
}

// the player as Telegram knows them now (name and bio), null when Telegram does not say
async function getPlayerChat(env, telegramId) {
  try {
    const res = await fetch(telegramApiUrl(env, "getChat", { chat_id: telegramId }), { signal: AbortSignal.timeout(TASK_VERIFY_TIMEOUT_MS) });
    const data = await res.json();
    return data.ok ? data.result : null;
  } catch (e) {
    console.error("getChat failed:", e?.message || e);
    return null;
  }
}

// /api/tasks: the Exclusive and Partner tasks this player can still do. Pinned ones first, then Exclusive from the
// oldest and Partner from the newest
async function handleTasksList(request, env) {
  const auth = await authenticateRequest(request, env);
  if (!auth.ok) return auth.response;
  const { results } = await env.DB.prepare(
    `SELECT id, section, title, description, icon, link, reward FROM tasks t
     WHERE (max_claims IS NULL OR claims_count < max_claims)
       AND NOT EXISTS (SELECT 1 FROM task_claims WHERE telegram_id = ? AND task_id = t.id)
     ORDER BY pinned_at IS NULL, pinned_at, CASE section WHEN 'partner' THEN -id ELSE id END`
  ).bind(auth.telegramId).all();
  return jsonResponse({ tasks: results });
}

// /api/tasks/claim {id}
async function handleTasksClaim(request, env) {
  let body;
  try {
    body = await request.json();
  } catch (e) {
    return jsonResponse({ error: "invalid_body" }, 400);
  }
  const auth = await authenticateRequest(request, env, body);
  if (!auth.ok) return auth.response;
  const { telegramId } = auth;
  if (!Number.isInteger(body.id)) return jsonResponse({ error: "invalid_task" }, 400);
  const task = await env.DB.prepare("SELECT id, link, reward FROM tasks WHERE id = ?").bind(body.id).first();
  // deleted while the player had it on the screen
  if (!task) return jsonResponse({ error: "task_full" }, 400);
  const channel = taskChannelFromLink(task.link);
  if (channel) {
    // a channel where the bot is not an admin can't be checked, so the task is accepted
    const membership = await getTaskChannelMembership(env, channel, telegramId);
    if (membership.state === "not_member") return jsonResponse({ error: "not_verified" }, 400);
    if (membership.state === "retry") return jsonResponse({ error: "verify_failed", retry_after: membership.retryAfter || null }, 503);
  }
  // one batch: the claim row only while the task has room, then the counter and the reward, each only when the
  // write before it went through (changes() is the row count of the statement just before it)
  const results = await env.DB.batch([
    env.DB.prepare(
      `INSERT OR IGNORE INTO task_claims (telegram_id, task_id)
       SELECT ?1, id FROM tasks WHERE id = ?2 AND (max_claims IS NULL OR claims_count < max_claims)
         AND EXISTS (SELECT 1 FROM users WHERE telegram_id = ?1 AND ${CAN_PLAY})`
    ).bind(telegramId, task.id),
    env.DB.prepare("UPDATE tasks SET claims_count = claims_count + 1 WHERE id = ? AND changes() = 1").bind(task.id),
    env.DB.prepare(
      `UPDATE users SET gold = gold + ?1, gold_earned = gold_earned + ?1, gold_from_tasks = gold_from_tasks + ?1, tasks_done = tasks_done + 1
       WHERE telegram_id = ?2 AND changes() = 1 RETURNING gold`
    ).bind(task.reward, telegramId)
  ]);
  const row = results[2].results[0];
  if (!row) {
    const claimed = await env.DB.prepare(
      "SELECT 1 FROM task_claims WHERE telegram_id = ? AND task_id = ?"
    ).bind(telegramId, task.id).first();
    return refused(env, telegramId, claimed ? "already_claimed" : "task_full");
  }
  return jsonResponse({ gold: row.gold, reward: task.reward });
}

// what the friends brought: reads one row for each friend. collected = the inviter's gold_from_friends
async function friendsTotals(env, telegramId, collected) {
  const row = await env.DB.prepare(
    `SELECT COUNT(*) AS count, COALESCE(SUM(${FRIEND_ACTIVE}), 0) AS active, COALESCE(SUM(${FRIEND_GOLD}), 0) AS earned
     FROM users WHERE ${FRIENDS_OF}`
  ).bind(telegramId).first();
  return { count: row.count, active: row.active, earned: row.earned, ready: Math.max(0, row.earned - collected) };
}

// /api/friends {before, totals}: My Friends, the newest first, 30 at a time. before = joined_at of the last friend the app
// has, so only the rows that are sent are read. totals: true also sends the totals (the app was open for over 10 minutes)
async function handleFriends(request, env) {
  let body;
  try {
    body = await request.json();
  } catch (e) {
    return jsonResponse({ error: "invalid_body" }, 400);
  }
  const auth = await authenticateRequest(request, env, body);
  if (!auth.ok) return auth.response;
  const { telegramId } = auth;
  const { results } = await env.DB.prepare(
    `SELECT COALESCE(username, first_name) AS name, created_at, ads_watched, joined_news_channel_at IS NOT NULL AS joined,
            ${FRIEND_ACTIVE} AS active, ${FRIEND_GOLD} AS gold
     FROM users WHERE ${FRIENDS_OF} AND created_at < ?2
     ORDER BY created_at DESC LIMIT ${FRIENDS_PAGE + 1}`
  ).bind(telegramId, Number.isInteger(body.before) ? body.before : Number.MAX_SAFE_INTEGER).all();
  const answer = {
    friends: results.slice(0, FRIENDS_PAGE).map((f) => ({
      name: f.name || "Player", joined_at: f.created_at, ads: Math.min(f.ads_watched, FRIEND_ACTIVE_ADS), channel: !!f.joined,
      active: !!f.active, gold: f.gold
    })),
    more: results.length > FRIENDS_PAGE
  };
  if (body.totals === true) {
    const row = await env.DB.prepare("SELECT gold_from_friends FROM users WHERE telegram_id = ?").bind(telegramId).first();
    if (row) answer.totals = await friendsTotals(env, telegramId, row.gold_from_friends);
  }
  return jsonResponse(answer);
}

// /api/friends/claim: pays what the friends brought and was not collected yet, from FRIENDS_MIN_CLAIM on. The UPDATE goes through only if
// gold_from_friends is still what was read, so two taps at once are paid once
async function handleFriendsClaim(request, env) {
  const auth = await authenticateRequest(request, env);
  if (!auth.ok) return auth.response;
  const { telegramId } = auth;
  const user = await env.DB.prepare("SELECT gold_from_friends FROM users WHERE telegram_id = ?").bind(telegramId).first();
  if (!user) return refused(env, telegramId, "below_minimum");
  const { earned, ready } = await friendsTotals(env, telegramId, user.gold_from_friends);
  if (ready < FRIENDS_MIN_CLAIM) return refused(env, telegramId, "below_minimum", { earned, ready });
  const row = await env.DB.prepare(
    `UPDATE users SET gold = gold + ?1, gold_earned = gold_earned + ?1, gold_from_friends = gold_from_friends + ?1
     WHERE telegram_id = ?2 AND gold_from_friends = ?3 AND ${CAN_PLAY} RETURNING gold`
  ).bind(ready, telegramId, user.gold_from_friends).first();
  if (!row) return refused(env, telegramId, "try_again");
  return jsonResponse({ gold: row.gold, reward: ready, earned });
}

// Channel checks, the same as MinerX Realm's
function telegramApiUrl(env, method, params) {
  const url = new URL(`https://api.telegram.org/bot${env.BOT_TOKEN}/${method}`);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, String(value));
  }
  return url.toString();
}

// Partner/Special task channel: the public @username of a t.me link (a post link or a ?start link still names it).
// Private invite links (+ / joinchat), folders and bots have none, so those tasks are not checked.
const TASK_LINK_PATTERN = /^(?:https?:\/\/)?(?:www\.)?(?:t|telegram)\.me\/([A-Za-z][A-Za-z0-9_]{3,31})(?:[/?#].*)?$/i;
function taskChannelFromLink(link) {
  const match = typeof link === "string" ? link.trim().match(TASK_LINK_PATTERN) : null;
  if (!match) return null;
  const username = match[1];
  if (/bot$/i.test(username) || /^(joinchat|addlist|share|proxy|socks|addstickers|addemoji|iv)$/i.test(username)) return null;
  return "@" + username;
}
const TASK_VERIFY_TIMEOUT_MS = 4000;
const TASK_VERIFY_RETRY_DELAY_MS = 500;
async function fetchChatMemberOnce(env, chat, telegramId) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TASK_VERIFY_TIMEOUT_MS);
  try {
    const res = await fetch(telegramApiUrl(env, "getChatMember", { chat_id: chat, user_id: telegramId }), { signal: controller.signal });
    let data = null;
    try { data = await res.json(); } catch (e) {   }
    if (data && data.ok) {
      const member = data.result || {};
      if (member.status === "member" || member.status === "administrator" || member.status === "creator") return { state: "member" };
      if (member.status === "restricted") return { state: member.is_member ? "member" : "not_member" };
      return { state: "not_member" };
    }
    if (data && data.error_code === 429) {
      return { state: "rate_limited", retryAfter: Number(data.parameters && data.parameters.retry_after) || 10 };
    }
    if (data && (data.error_code === 400 || data.error_code === 403)) {
      const description = String(data.description || "").toLowerCase();
      if (description.includes("user not found") || description.includes("participant_id_invalid")) return { state: "not_member" };
      // the bot is not an admin there (member list is inaccessible / chat not found / not a member / kicked)
      return { state: "unverifiable" };
    }
    return { state: "retry" };
  } catch (e) {
    return { state: "retry" };
  } finally {
    clearTimeout(timer);
  }
}
// member / not_member / unverifiable, or retry (with retryAfter seconds when Telegram set one) once a second attempt
// inside the same request has failed too: a dropped connection, a timeout, a 5xx or a rate limit of a second or less
async function getTaskChannelMembership(env, chat, telegramId) {
  let result = await fetchChatMemberOnce(env, chat, telegramId);
  const quickRateLimit = result.state === "rate_limited" && result.retryAfter <= 1;
  if (result.state === "retry" || quickRateLimit) {
    await new Promise((resolve) => setTimeout(resolve, quickRateLimit ? result.retryAfter * 1000 : TASK_VERIFY_RETRY_DELAY_MS));
    result = await fetchChatMemberOnce(env, chat, telegramId);
  }
  if (result.state === "rate_limited") return { state: "retry", retryAfter: result.retryAfter };
  return result;
}

// a random number from 0 to n - 1, every one with the same chance
function randomIndex(n) {
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return buf[0] % n;
}

// Request authentication
async function authenticateRequest(request, env, preParsedBody) {
  let body = preParsedBody;
  if (!body) {
    try {
      body = await request.json();
    } catch (e) {
      return { ok: false, response: jsonResponse({ error: "invalid_body" }, 400) };
    }
  }
  const initData = body && body.initData;
  if (!initData || typeof initData !== "string") {
    return { ok: false, response: jsonResponse({ error: "missing_init_data" }, 400) };
  }
  const isValid = await validateInitData(initData, env.BOT_TOKEN);
  if (!isValid) {
    return { ok: false, response: jsonResponse({ error: "invalid_init_data" }, 401) };
  }
  const params = new URLSearchParams(initData);
  if (Date.now() / 1000 - Number(params.get("auth_date")) > INIT_DATA_MAX_AGE_SECONDS) {
    return { ok: false, response: jsonResponse({ error: "expired" }, 401) };
  }
  const userJson = params.get("user");
  if (!userJson) {
    return { ok: false, response: jsonResponse({ error: "no_user_in_init_data" }, 400) };
  }
  const tgUser = JSON.parse(userJson);
  const telegramId = tgUser.id;
  // the direct link: ?startapp=<inviter's Telegram ID>, or ?startapp=trk_<code> for an ad link
  const startParam = params.get("start_param") || "";
  let referredBy = null;
  let trackingCode = null;
  if (/^\d{1,15}$/.test(startParam)) {
    if (Number(startParam) !== telegramId) referredBy = Number(startParam);
  } else if (startParam.startsWith("trk_")) {
    const code = startParam.slice(4);
    if (TRACKING_CODE_PATTERN.test(code)) trackingCode = code;
  }
  return {
    ok: true,
    telegramId,
    username: tgUser.username || null,
    firstName: tgUser.first_name || null,
    lastName: tgUser.last_name || null,
    photoUrl: tgUser.photo_url || null,
    referredBy,
    trackingCode
  };
}

// Telegram initData validation
async function validateInitData(initData, botToken) {
  if (!botToken) return false;
  const params = new URLSearchParams(initData);
  const hash = params.get("hash");
  if (!hash) return false;
  params.delete("hash");
  const pairs = [];
  for (const [key, value] of params.entries()) {
    pairs.push(`${key}=${value}`);
  }
  pairs.sort();
  const dataCheckString = pairs.join("\n");
  const encoder = new TextEncoder();
  const baseKey = await crypto.subtle.importKey(
    "raw", encoder.encode("WebAppData"), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]
  );
  const secretKeyBytes = await crypto.subtle.sign("HMAC", baseKey, encoder.encode(botToken));
  const signingKey = await crypto.subtle.importKey(
    "raw", secretKeyBytes, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]
  );
  const signature = await crypto.subtle.sign("HMAC", signingKey, encoder.encode(dataCheckString));
  const computedHash = Array.from(new Uint8Array(signature))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return computedHash === hash;
}
function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", "X-Server-Time": String(Date.now()) }
  });
}
function shiftUTCDate(dateStr, deltaDays) {
  const d = new Date(dateStr + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + deltaDays);
  return d.toISOString().slice(0, 10);
}
function todayUTC() {
  return new Date().toISOString().slice(0, 10);
}

async function handleTelegram(request, env, url) {
  // تليكرام يرسل السرّ المضبوط في setWebhook داخل هذا الـ header مع كل تحديث
  if (!env.TELEGRAM_WEBHOOK_SECRET ||
      request.headers.get("X-Telegram-Bot-Api-Secret-Token") !== env.TELEGRAM_WEBHOOK_SECRET) {
    return new Response("Unauthorized", { status: 401 });
  }

  try {
    const update = await request.json();
    const msg = update.message;

    if (msg && typeof msg.text === "string" && msg.text.startsWith("/start")) {
      await sendWelcome(env, msg.chat.id, url.origin);
    } else if (msg && msg.write_access_allowed && msg.write_access_allowed.from_request === true &&
               msg.chat && msg.chat.type === "private") {
      // the player tapped Allow in the app's "allow messages" window: they came from a link and never pressed Start,
      // so this is their first message from the bot
      await sendWelcome(env, msg.chat.id, url.origin);
    }
  } catch (e) {
    console.error(e);
  }

  // نرد دائماً بـ 200 حتى لا يعيد تليكرام إرسال نفس التحديث
  return new Response("OK");
}

function sendWelcome(env, chatId, origin) {
  return tg(env, "sendMessage", {
    chat_id: chatId,
    text: "Welcome to Loot Rush! 👑",
    reply_markup: {
      inline_keyboard: [[{ text: "▶️ Play", web_app: { url: origin } }]],
    },
  });
}

function tg(env, method, body) {
  return fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}
