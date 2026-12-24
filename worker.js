// Config
const WELCOME_GIFT_GOLD = 500;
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
  const { telegramId, username, firstName, photoUrl, canMessage, referredBy, trackingCode } = auth;
  // random id the app keeps in localStorage; accounts opened on the same device share it
  const deviceId = typeof body.device_id === "string" && DEVICE_ID_PATTERN.test(body.device_id) ? body.device_id : null;
  const readUser = env.DB.prepare(
    `SELECT u.username, u.first_name, u.photo_url, u.can_message, u.gold, u.usdt, u.gift_at, u.device_date,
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
        `INSERT OR IGNORE INTO users (telegram_id, username, first_name, photo_url, can_message, referred_by, tracking_code, linked_to, device_date, created_at)
         VALUES (?1, ?2, ?3, ?4, ?5, (SELECT telegram_id FROM users WHERE telegram_id = ?6), ?7,
                 (SELECT telegram_id FROM devices WHERE device_id = ?8 AND telegram_id <> ?1), ?9, ?10)`
      ).bind(telegramId, username, firstName, photoUrl, canMessage, referredBy, trackingCode, deviceId, todayUTC(), now)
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
    if (results[0].meta.changes === 1 && canMessage && !user.linked_to) {
      ctx.waitUntil(sendWelcome(env, telegramId, url.origin).catch((e) => console.error(e)));
    }
  } else {
    // the name, the photo and the permission to send messages follow Telegram: one write, only when something changed
    if (username !== user.username || firstName !== user.first_name || canMessage !== user.can_message ||
        (photoUrl && photoUrl !== user.photo_url)) {
      await env.DB.prepare(
        "UPDATE users SET username = ?, first_name = ?, can_message = ?, photo_url = COALESCE(?, photo_url) WHERE telegram_id = ?"
      ).bind(username, firstName, canMessage, photoUrl, telegramId).run();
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
      gift: user.gift_at ? 0 : WELCOME_GIFT_GOLD
    }
  });
}

// /api/gift: the welcome gift, once per account
async function handleGift(request, env) {
  const auth = await authenticateRequest(request, env);
  if (!auth.ok) return auth.response;
  const row = await env.DB.prepare(
    `UPDATE users SET gold = gold + ?, gift_at = ? WHERE telegram_id = ? AND gift_at IS NULL AND ${CAN_PLAY} RETURNING gold`
  ).bind(WELCOME_GIFT_GOLD, Date.now(), auth.telegramId).first();
  return row ? jsonResponse({ gold: row.gold }) : jsonResponse({ error: "not_available" }, 409);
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
    canMessage: tgUser.allows_write_to_pm ? 1 : 0,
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
      await env.DB.prepare("UPDATE users SET can_message = 1 WHERE telegram_id = ?").bind(msg.chat.id).run();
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
