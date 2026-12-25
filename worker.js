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
      } catch (e) {
        console.error(e);
        return jsonResponse({ error: "server_error" }, 500);
      }
    }

    return new Response("Not found", { status: 404 });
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
            u.games_date, u.games_mask,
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
      games: { ...gamesView(user), prizes: GAME_PRIZES }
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

// Mining, streak and games as the app needs them. They go out as stored, with their UTC day: the app compares the day with the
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

// The answer when an UPDATE changed nothing: what is really stored, so the app corrects itself
async function refused(env, telegramId, error) {
  const row = await env.DB.prepare(
    `SELECT gold, mining_started_at, mining_cycle_date, mining_cycles_today, streak_count, streak_last_claim_date, games_date, games_mask
     FROM users WHERE telegram_id = ? AND ${CAN_PLAY}`
  ).bind(telegramId).first();
  if (!row) return jsonResponse({ error: "blocked" }, 403);
  return jsonResponse({ error, gold: row.gold, mining: miningView(row), streak: streakView(row), games: gamesView(row) }, 409);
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
