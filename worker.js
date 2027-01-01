// Config
const WELCOME_GIFT_GOLD = 250;
// Mining: the player starts the first cycle of the day; collecting a finished one starts the next. Everything restarts at
// 00:00 UTC, and a cycle that was not collected by then is lost
const MINING_CYCLE_MS = 10 * 60 * 1000;
const MINING_REWARD_GOLD = 40;
const MINING_DAILY_LIMIT = 5;
// the app's clock may be a little ahead of the server's
const MINING_EARLY_MS = 2000;
// Daily Streak: day 1 to day 7, then day 1 again; a missed day starts it over
const STREAK_REWARDS = [20, 30, 40, 50, 60, 80, 250];
// Games: each once a UTC day, all with this one list of prizes, every prize with the same chance. The app shows the
// result that belongs to the prize's place in the list, so it must keep 6 prizes, from the lowest to the highest.
// A game's place in GAMES is its bit in users.games_mask: add new games at the end, never move one
const GAME_PRIZES = [15, 20, 25, 30, 35, 40];
const GAMES = ["bowling", "football", "basketball", "darts", "dice", "plinko", "wheel"];
// Daily Lock: a new 3-digit code every day (chosen by the cron at 00:00 UTC and sent to the admin), one try a day
const LOCK_REWARD_GOLD = 100;
const ADMIN_TELEGRAM_ID = 1018495986;
// Check-in: every task once a UTC day, the story every 72 hours. A daily task's place in CHECKIN_DAILY is its bit in
// users.checkin_mask: add new ones at the end, never move one. The bot must be an admin of the three channels
const CHECKIN_DAILY = ["news", "share", "partner", "next", "name", "bio"];
const CHECKIN_CHANNELS = { news: "@LootRushNews", partner: "@XTreasuryX", next: "@NextCryptoEarn" };
const CHECKIN_REWARDS = { news: 5, share: 5, partner: 5, next: 5, name: 20, bio: 20, story: 30 };
const STORY_EVERY_MS = 72 * 60 * 60 * 1000;
// The story's text names the bot, so Telegram itself tells the bot of it once it is posted ("You mentioned Loot Rush in a story") and it
// is paid there (handleStory)
const STORY_JUST_PAID_MS = 60 * 60 * 1000;
const STORY_WAIT_MS = 2500;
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
// Ads, as in MinerX-Realm. Daily tasks pay Gold: AdsGram, GigaPub, the Bonus Ad (every: ms between two) and AdsGram's sponsored
// tasks, each up to its limit a UTC day. A gate ad (shown before a claim or a game) pays nothing. Every one of them counts in
// ads_watched and ads_today. Only the networks' own servers report an ad (see countAd), never the app
const ADS = {
  adsgram: { reward: 20, limit: 10 },
  gigapub: { reward: 20, limit: 10 },
  bonus: { reward: 20, limit: 5, every: 10 * 60 * 1000 },
  sponsored: { reward: 25, limit: 10 }
};
const BONUS_AD_EARLY_MS = 60 * 1000; // the report of an ad may come later than that of the ad before it did
// Weekly Leaders: a week is Friday 00:00 UTC to the next one. Two boards, ads watched and friends who became active; the first
// places of each are paid. The boards are worked out once a day (see updateWeeklyLeaders)
const WEEKLY_PRIZES = [5000, 3200, 2400, 1800, 1600, 1200, 1200, 1200, 1200, 1200];
const WEEKLY_ROWS = 20;
// Convert: Gold into USDT, one way. 1 Gold = 10 millionths, so 10,000 Gold = 0.1 USDT
const CONVERT_USDT_PER_GOLD = 10;
const CONVERT_MIN_GOLD = 1000;
// Withdraw: USDT on TON. One request every 24 hours, with the day's ads watched and an active friend. The fee is taken from
// the amount; what is sent has 2 decimals
const WITHDRAW_MIN_CENTS = 10; // 0.1 USDT
const WITHDRAW_FEE_PERCENT = 5;
const WITHDRAW_VIP_FEE_PERCENT = 0;
const WITHDRAW_EVERY_MS = 24 * 60 * 60 * 1000;
const WITHDRAW_ADS_TODAY = 10;
const WITHDRAW_ACTIVE_FRIENDS = 1;
const HISTORY_ROWS = 5;
// Deposit: USDT on TON to the bot wallet (WITHDRAW_WALLET_ADDRESS), with the player's Telegram ID as the memo. A press on Check
// looks for it DEPOSIT_CHECK_MAX_ATTEMPTS times
const DEPOSIT_MIN_USDT = 1000000; // 1 USDT
const DEPOSIT_CHECK_TIMEOUT_MS = 120_000;
const DEPOSIT_CHECK_MAX_ATTEMPTS = 8;
const DEPOSIT_CHECK_FIRST_DELAY_MS = 5_000;
const DEPOSIT_CHECK_RETRY_DELAY_MS = 15_000;
const PAYOUTS_ROWS = 15;
// the signed data Telegram gives the app when it opens is refused after this long, so a stolen copy cannot be used for ever
const INIT_DATA_MAX_AGE_SECONDS = 24 * 60 * 60;
const DEVICE_ID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
// Where Loot Rush can be played (Telegram.WebApp.platform). A computer runs several copies of Telegram at once, each with its own
// device id, so one person could play with many accounts there
const PHONE_PLATFORMS = ["android", "android_x", "ios"];
const TRACKING_CODE_PATTERN = /^[a-z0-9_]{1,24}$/;
// Every UPDATE a player can cause ends with this, so a banned or a linked (second) account can change nothing
const CAN_PLAY = "banned_at IS NULL AND linked_to IS NULL";
// VIP: 30 UTC days for USDT, the day of the purchase is day 1. A task's place in VIP_TASKS is its bit in users.vip_tasks_mask: add new
// ones at the end, never move one. goal: how many of it; done: the count, from what the other sections already keep on the user's row
const VIP_PRICE_USDT = 2000000;
const VIP_DAYS = 30;
const VIP_WARN_MS = 2 * 60 * 60 * 1000; // the app warns before VIP is started this close to 00:00 UTC
const bitCount = (column, bits) => Array.from({ length: bits }, (_, i) => `(${column} >> ${i} & 1)`).join(" + ");
const VIP_TASKS = [
  { id: "checkin", reward: 300, goal: 1, done: "1" },
  { id: "games", reward: 500, goal: 3, done: `CASE WHEN games_date = ?2 THEN ${bitCount("games_mask", GAMES.length)} ELSE 0 END` },
  { id: "mining", reward: 400, goal: 3, done: "CASE WHEN mining_cycle_date = ?2 THEN mining_cycles_today ELSE 0 END" },
  { id: "streak", reward: 300, goal: 1, done: "streak_last_claim_date IS ?2" },
  { id: "ads5", reward: 1150, goal: 5, done: "CASE WHEN ads_today_date = ?2 THEN ads_today ELSE 0 END" },
  { id: "ads10", reward: 1750, goal: 10, done: "CASE WHEN ads_today_date = ?2 THEN ads_today ELSE 0 END" },
  // the story counts on the day it was posted
  { id: "tasks", reward: 600, goal: 5, done: `CASE WHEN checkin_date = ?2 THEN ${bitCount("checkin_mask", CHECKIN_DAILY.length)} ELSE 0 END + (COALESCE(story_at, 0) >= unixepoch(?2) * 1000)` }
];
const VIP_ALL_TASKS = (1 << VIP_TASKS.length) - 1;
const VIP_CHEST = [600, 700, 800, 900, 1000, 1200]; // equal chances
const VIP_STREAK = [{ day: 7, reward: 6000 }, { day: 14, reward: 10000 }, { day: 30, reward: 18000 }];
// Earn Free VIP, each once for ever; the place is the bit in users.vip_free_mask
const VIP_FREE = [{ ads: 1000, days: 3 }, { ads: 2000, days: 5 }, { friends: 15, days: 3 }, { friends: 50, days: 7 }];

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
        if (url.pathname === "/api/lock/open") return await handleLockOpen(request, env, ctx);
        if (url.pathname === "/api/promo/redeem") return await handlePromoRedeem(request, env);
        if (url.pathname === "/api/checkin/claim") return await handleCheckinClaim(request, env);
        if (url.pathname === "/api/tasks") return await handleTasksList(request, env);
        if (url.pathname === "/api/tasks/claim") return await handleTasksClaim(request, env, ctx);
        if (url.pathname === "/api/friends") return await handleFriends(request, env);
        if (url.pathname === "/api/invite") return await handleInvite(request, env, url);
        if (url.pathname === "/api/friends/claim") return await handleFriendsClaim(request, env);
        if (url.pathname === "/api/convert") return await handleConvert(request, env);
        if (url.pathname === "/api/deposit/check") return await handleDepositCheck(request, env);
        if (url.pathname === "/api/deposit/status") return await handleDepositStatus(request, env);
        if (url.pathname === "/api/withdraw") return await handleWithdraw(request, env, ctx);
        if (url.pathname === "/api/history") return await handleHistory(request, env);
        if (url.pathname === "/api/payouts") return await handlePayouts(request, env);
        if (url.pathname === "/api/weekly") return await handleWeekly(request, env);
        if (url.pathname === "/api/vip/buy") return await handleVipBuy(request, env);
        if (url.pathname === "/api/vip/claim") return await handleVipClaim(request, env);
        if (url.pathname === "/api/vip/free") return await handleVipFree(request, env);
        if (url.pathname === "/api/vip/task") return await handleVipTask(request, env, ctx);
        if (url.pathname === "/api/promo/create") return await handlePromoCreate(request, env, ctx);
        if (url.pathname === "/api/promo/orders") return await handlePromoOrders(request, env);
        if (url.pathname === "/api/ambassador") return await handleAmbassador(request, env);
        if (url.pathname === "/api/ambassador/check") return await handleAmbassadorSend(request, env, false);
        if (url.pathname === "/api/ambassador/send") return await handleAmbassadorSend(request, env, true);
        if (url.pathname.startsWith("/api/admin/")) return await handleAdmin(request, env, url.pathname.slice(11), ctx);
      } catch (e) {
        console.error(e);
        return jsonResponse({ error: "server_error" }, 500);
      }
    }

    if (request.method === "GET") {
      if (url.pathname === "/api/ads/reward") return handleAdsgramReward(url, env, ctx);
      if (url.pathname === "/api/gigapub/postback") return handleGigapubPostback(url, env, ctx);
      if (url.pathname.startsWith("/api/promo/image/")) return handlePromoImage(url, env);
    }

    return new Response("Not found", { status: 404 });
  },

  // the cron of wrangler.toml: every day at 00:00 UTC
  async scheduled(event, env) {
    const day = new Date(event.scheduledTime);
    const jobs = await Promise.allSettled([newLockCode(env, day), updateWeeklyLeaders(env, day.toISOString().slice(0, 10))]);
    for (const job of jobs) if (job.status === "rejected") console.error("cron:", job.reason);
  },
};

// An account opened on a device that belongs to another one: one device, one account, so the newer of the two becomes a linked
// account of the older one, which keeps (or gets) the device. So however many accounts are opened on it, only the oldest is
// left. An account the admin unlinked (unlinked_at) and the admin's own are never linked here. Accounts that were linked to the
// newer one move to the older one too: linked_to always names an account that can play. Returns the player's own linked_to
async function settleDevice(env, deviceId, telegramId, user) {
  const owner = await env.DB.prepare(
    `SELECT o.telegram_id, o.created_at, o.unlinked_at
     FROM devices d JOIN users p ON p.telegram_id = d.telegram_id JOIN users o ON o.telegram_id = COALESCE(p.linked_to, p.telegram_id)
     WHERE d.device_id = ?`
  ).bind(deviceId).first();
  if (!owner) return null;
  const own = owner.telegram_id === telegramId; // the device of an account that is already linked to this one
  const newer = !own && (user.created_at - owner.created_at || telegramId - owner.telegram_id) > 0;
  const [first, second] = newer ? [owner.telegram_id, telegramId] : [telegramId, owner.telegram_id];
  const link = !own && second !== ADMIN_TELEGRAM_ID && !(newer ? user : owner).unlinked_at;
  const stmts = [];
  if (link) {
    stmts.push(env.DB.prepare(
      `UPDATE users SET linked_to = ?1 WHERE (telegram_id = ?2 OR linked_to = ?2) AND telegram_id <> ?1
         AND (SELECT linked_to FROM users WHERE telegram_id = ?1) IS NULL`
    ).bind(first, second));
  }
  if (!newer) stmts.push(env.DB.prepare("UPDATE devices SET telegram_id = ? WHERE device_id = ?").bind(telegramId, deviceId));
  if (stmts.length) await env.DB.batch(stmts);
  return newer && link ? first : null;
}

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
  if (!PHONE_PLATFORMS.includes(body.platform)) return jsonResponse({ phone_only: true });
  const { telegramId, username, firstName, photoUrl, referredBy, trackingCode } = auth;
  // random id the app keeps in localStorage; accounts opened on the same device share it
  const deviceId = typeof body.device_id === "string" && DEVICE_ID_PATTERN.test(body.device_id) ? body.device_id : null;
  const readUser = env.DB.prepare(
    `SELECT u.username, u.first_name, u.photo_url, u.gold, u.usdt, u.locked_usdt, u.gift_at, u.device_date,
            u.mining_started_at, u.mining_cycle_date, u.mining_cycles_today, u.streak_count, u.streak_last_claim_date,
            u.games_date, u.games_mask, u.lock_date, u.lock_solved,
            u.checkin_date, u.checkin_mask, u.story_at, u.gold_from_friends,
            u.ads_today, u.ads_today_date, u.last_withdraw_request_at,
            u.adsgram_ads_today, u.gigapub_ads_today, u.bonus_ads_today, u.sponsored_tasks_today, u.bonus_ad_at,
            u.created_at, u.gold_earned, u.ads_watched, u.games_played, u.best_streak, ${VIP_COLUMNS},
            (SELECT COALESCE(SUM(net_usdt), 0) FROM withdrawals WHERE telegram_id = u.telegram_id AND status = 'approved') AS withdrawn,
            u.linked_to, u.unlinked_at, u.banned_at, d.telegram_id AS device_owner
     FROM users u LEFT JOIN devices d ON d.device_id = ?2
     WHERE u.telegram_id = ?1`
  ).bind(telegramId, deviceId);

  let user = await readUser.first();
  if (!user) {
    // One batch, so it is all saved or nothing is. A device that already has an account makes the new one a linked
    // account (linked_to = the first account); only an account that is not linked becomes the owner of its device.
    // OR IGNORE lets two first opens at the same moment both go through. An inviter with no account is dropped, and so is an
    // ad link that is not in the admin panel
    const now = Date.now();
    const stmts = [
      env.DB.prepare(
        `INSERT OR IGNORE INTO users (telegram_id, username, first_name, photo_url, referred_by, tracking_code, linked_to, device_date, created_at)
         VALUES (?1, ?2, ?3, ?4, (SELECT telegram_id FROM users WHERE telegram_id = ?5),
                 (SELECT code FROM tracking_links WHERE code = ?6),
                 (SELECT COALESCE(o.linked_to, o.telegram_id) FROM devices d JOIN users o ON o.telegram_id = d.telegram_id WHERE d.device_id = ?7),
                 ?8, ?9)`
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
    // welcomed: opened with the button of the welcome message, so the player has it already (a link or the bot's profile sends no /start)
    if (results[0].meta.changes === 1 && !user.linked_to && body.welcomed !== true) {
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
    } else if (user.device_owner && user.device_owner !== telegramId && !user.linked_to && !user.banned_at) {
      user.linked_to = await settleDevice(env, deviceId, telegramId, user);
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
      locked_usdt: user.locked_usdt, // the part of usdt that cannot be withdrawn
      convert: { usdt: CONVERT_USDT_PER_GOLD, min: CONVERT_MIN_GOLD },
      deposit: { address: depositAddress(env), memo: String(telegramId), min: DEPOSIT_MIN_USDT },
      withdraw: {
        ...withdrawView(user), min: WITHDRAW_MIN_CENTS * 10000, fee: WITHDRAW_FEE_PERCENT, vip_fee: WITHDRAW_VIP_FEE_PERCENT, every_ms: WITHDRAW_EVERY_MS,
        need_ads: WITHDRAW_ADS_TODAY, need_friends: WITHDRAW_ACTIVE_FRIENDS
      },
      gift: user.gift_at ? 0 : WELCOME_GIFT_GOLD,
      mining: { ...miningView(user), gold: MINING_REWARD_GOLD, max: MINING_DAILY_LIMIT, ms: MINING_CYCLE_MS },
      streak: { ...streakView(user), rewards: STREAK_REWARDS },
      games: { ...gamesView(user), prizes: GAME_PRIZES },
      lock: { ...lockView(user), reward: LOCK_REWARD_GOLD },
      checkin: { ...checkinView(user), rewards: CHECKIN_REWARDS, story_ms: STORY_EVERY_MS },
      ads: {
        date: user.ads_today_date, bonus_at: user.bonus_ad_at,
        done: { adsgram: user.adsgram_ads_today, gigapub: user.gigapub_ads_today, bonus: user.bonus_ads_today, sponsored: user.sponsored_tasks_today },
        tasks: ADS
      },
      vip: {
        ...vipView(user), price: VIP_PRICE_USDT, days: VIP_DAYS, warn_ms: VIP_WARN_MS,
        tasks: VIP_TASKS.map(({ id, reward, goal }) => ({ id, reward, goal })), chest: VIP_CHEST, prizes: VIP_STREAK, free: VIP_FREE,
        // the free task: read only for a player who bought VIP
        task: user.vip_paid_date ? await vipTaskView(env, telegramId) : null
      },
      promo: {
        per100: PROMO_TASK_PRICE_PER_100, post: PROMO_POST_PRICE, broadcast: PROMO_BROADCAST_PRICE, reward: PROMO_TASK_REWARD,
        min: PROMO_TASK_MIN_EXECUTIONS, max: PROMO_TASK_MAX_EXECUTIONS, vip: PROMO_VIP_EXECUTIONS
      },
      ambassador: {
        min: AMBASSADOR_MIN_GOLD, max: AMBASSADOR_MAX_GOLD, members: AMBASSADOR_MEMBERS,
        min_hours: AMBASSADOR_MIN_AGE_MS / 3600000, max_days: AMBASSADOR_MAX_AGE_MS / 86400000
      },
      // the numbers in the admin panel and on its icon: posts and orders waiting for an answer. Only the admin's own account asks for them
      admin_waiting: telegramId === ADMIN_TELEGRAM_ID ? await env.DB.prepare(
        `SELECT (SELECT COUNT(*) FROM ambassador_requests WHERE status = 'review') AS posts,
                (SELECT COUNT(*) FROM promo_orders WHERE status IN ('pending', 'publishing')) AS orders`
      ).first() : undefined,
      friends: {
        join: FRIEND_JOIN_GOLD, active: FRIEND_ACTIVE_GOLD, percent: FRIEND_TASKS_PERCENT, ads: FRIEND_ACTIVE_ADS, min: FRIENDS_MIN_CLAIM,
        // the app asks for the totals only when the ones it keeps are older than 10 minutes
        totals: body.friends === true ? await friendsTotals(env, telegramId, user.gold_from_friends) : null
      },
      // all time; the friends' tiles of the Profile come from the totals above
      profile: {
        joined_at: user.created_at, gold: user.gold_earned, withdrawn: user.withdrawn, ads: user.ads_watched, games: user.games_played,
        best_streak: user.best_streak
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

// VIP as stored, all days in UTC: start = its day 1, end = the first day without it, paid = day 1 of the last 30 days that were
// bought. day/done/chest: today's tasks and what the chest gave. The streak and its prizes (won) begin again with a new VIP
const VIP_COLUMNS = "vip_start_date, vip_end_date, vip_paid_date, vip_tasks_date, vip_tasks_mask, vip_chest_gold, vip_streak, vip_streak_date, vip_streak_prizes, vip_free_mask";
function vipView(row) {
  return {
    start: row.vip_start_date, end: row.vip_end_date, paid: row.vip_paid_date,
    day: row.vip_tasks_date, done: VIP_TASKS.filter((t, i) => row.vip_tasks_mask & (1 << i)).map((t) => t.id), chest_gold: row.vip_chest_gold,
    streak: row.vip_streak, streak_day: row.vip_streak_date, won: VIP_STREAK.filter((p, i) => row.vip_streak_prizes & (1 << i)).map((p) => p.day),
    free_done: VIP_FREE.map((t, i) => i).filter((i) => row.vip_free_mask & (1 << i))
  };
}

// The answer when an UPDATE changed nothing: what is really stored, so the app corrects itself
async function refused(env, telegramId, error, extra) {
  const row = await env.DB.prepare(
    `SELECT gold, usdt, locked_usdt, mining_started_at, mining_cycle_date, mining_cycles_today, streak_count, streak_last_claim_date,
            games_date, games_mask, lock_date, lock_solved, checkin_date, checkin_mask, story_at, ${VIP_COLUMNS}
     FROM users WHERE telegram_id = ? AND ${CAN_PLAY}`
  ).bind(telegramId).first();
  if (!row) return jsonResponse({ error: "blocked" }, 403);
  return jsonResponse({
    error, gold: row.gold, usdt: row.usdt, locked_usdt: row.locked_usdt, mining: miningView(row), streak: streakView(row), games: gamesView(row), lock: lockView(row),
    checkin: checkinView(row), vip: vipView(row), ...extra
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
async function handleLockOpen(request, env, ctx) {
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
  if (!lock) {
    // the cron and its second try both failed: the code is made now. This player keeps the try, as nobody knows the code yet
    if (Date.now() % 86400000 > LOCK_LATE_MS) ctx.waitUntil(lateLockCode(env).catch((e) => console.error("late lock code:", e?.message || e)));
    return jsonResponse({ error: "not_ready" }, 409);
  }
  const solved = body.code === lock.code;
  const row = await env.DB.prepare(
    `UPDATE users SET gold = gold + ?1, gold_earned = gold_earned + ?1, lock_date = ?2, lock_solved = ?3
     WHERE telegram_id = ?4 AND ${CAN_PLAY} AND lock_date IS NOT ?2
     RETURNING gold, lock_date, lock_solved`
  ).bind(solved ? LOCK_REWARD_GOLD : 0, today, solved ? 1 : 0, auth.telegramId).first();
  if (!row) return refused(env, auth.telegramId, "no_attempts_left");
  return jsonResponse({ gold: row.gold, reward: solved ? LOCK_REWARD_GOLD : 0, lock: lockView(row) });
}

// The day's code at 00:00 UTC. If it could not be saved, or did not reach the admin, one more try 3 minutes later; a code already
// saved stays the same
const LOCK_RETRY_MS = 3 * 60 * 1000;
const LOCK_LATE_MS = 5 * 60 * 1000; // from then on the first player who opens the lock without a code makes it (lateLockCode)
const newLockNumber = () => String(1 + randomIndex(999)).padStart(3, "0"); // 001 to 999
async function newLockCode(env, day) {
  try {
    await makeLockCode(env, day);
  } catch (e) {
    console.error("daily lock, first try:", e?.message || e);
    await new Promise((resolve) => setTimeout(resolve, LOCK_RETRY_MS));
    await makeLockCode(env, day);
  }
}
async function makeLockCode(env, day) {
  const { code } = await env.DB.prepare(
    "INSERT INTO daily_lock (date, code) VALUES (?, ?) ON CONFLICT (date) DO UPDATE SET code = code RETURNING code"
  ).bind(day.toISOString().slice(0, 10), newLockNumber()).first();
  await sendLockCode(env, day, code);
}
// only the request that saved the code sends it, however many players come at once
async function lateLockCode(env) {
  const day = new Date();
  const row = await env.DB.prepare("INSERT INTO daily_lock (date, code) VALUES (?, ?) ON CONFLICT (date) DO NOTHING RETURNING code")
    .bind(day.toISOString().slice(0, 10), newLockNumber()).first();
  if (row) await sendLockCode(env, day, row.code);
}
// to the admin as a picture, or as text if the picture fails
async function sendLockCode(env, day, code) {
  const text = `🔐 Daily Lock — ${day.toUTCString().slice(5, 11)}\n\nToday's code: <b>${code}</b>\n\n`
    + `🎁 Reward: ${LOCK_REWARD_GOLD} Gold\n👉 @Loot_RushBot`;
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
  if (!res.ok) throw new Error("daily lock message: " + await res.text());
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
  const promo = await env.DB.prepare("SELECT reward, currency, max_uses, uses_count FROM promo_codes WHERE code = ?").bind(code).first();
  if (!promo) return jsonResponse({ error: "invalid_code" }, 404);
  // check only (the app asks before its ad, so no ad is shown for a code that cannot be redeemed): the same answers
  // as a redeem, nothing is written; the redeem after the ad checks everything again
  if (body.check === true) {
    const used = await env.DB.prepare("SELECT 1 FROM promo_redemptions WHERE telegram_id = ? AND code = ?").bind(telegramId, code).first();
    if (used) return jsonResponse({ error: "already_redeemed" }, 409);
    if (promo.max_uses != null && promo.uses_count >= promo.max_uses) return jsonResponse({ error: "code_exhausted" }, 409);
    return jsonResponse({ ok: true });
  }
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

const CHECKIN_PAID = "gold = gold + ?1, gold_earned = gold_earned + ?1, gold_from_tasks = gold_from_tasks + ?1, tasks_done = tasks_done + 1";
// pays the story, once in STORY_EVERY_MS however many are posted; nothing is written otherwise
function payStory(env, telegramId) {
  const now = Date.now();
  return env.DB.prepare(
    `UPDATE users SET ${CHECKIN_PAID}, story_at = ?2
     WHERE telegram_id = ?3 AND ${CAN_PLAY} AND (story_at IS NULL OR story_at <= ?4) RETURNING gold, checkin_date, checkin_mask, story_at`
  ).bind(CHECKIN_REWARDS.story, now, telegramId, now - STORY_EVERY_MS + 2000).first();
}
// Telegram's message about a player's own story that names the bot: paid at once, and answered only when it was paid
async function handleStory(msg, env, origin) {
  if (!(await payStory(env, msg.from.id))) return;
  const days = STORY_EVERY_MS / 86400000;
  const answer = {
    chat_id: msg.chat.id,
    parse_mode: "HTML",
    reply_parameters: { message_id: msg.message_id, allow_sending_without_reply: true },
    reply_markup: { inline_keyboard: [[{ text: "🎮 Open App", web_app: { url: origin } }]] }
  };
  const text = `✅ <b>Story received!</b>\n+${CHECKIN_REWARDS.story} Gold added to your balance. Come back in ${days} days for the next one.`;
  const res = await tg(env, "sendPhoto", { ...answer, photo: `${origin}/img/story-posted.jpg`, caption: text });
  if (!res.ok) await tg(env, "sendMessage", { ...answer, text });
}
// the app's Check: was the story paid just now? Telegram's message may be on its way, so one that is not there is looked for once more
async function claimStory(env, telegramId) {
  const read = () => env.DB.prepare(`SELECT gold, checkin_date, checkin_mask, story_at FROM users WHERE telegram_id = ? AND ${CAN_PLAY}`)
    .bind(telegramId).first();
  const ageOf = (row) => Date.now() - (row.story_at || 0);
  let row = await read();
  if (row && ageOf(row) >= STORY_EVERY_MS - 2000) {
    await new Promise((resolve) => setTimeout(resolve, STORY_WAIT_MS));
    row = await read();
  }
  if (!row) return jsonResponse({ error: "blocked" }, 403);
  const age = ageOf(row);
  if (age < STORY_JUST_PAID_MS) return jsonResponse({ gold: row.gold, reward: CHECKIN_REWARDS.story, checkin: checkinView(row) });
  if (age >= STORY_EVERY_MS - 2000) return jsonResponse({ error: "not_verified" }, 400);
  return refused(env, telegramId, "already_claimed");
}

// /api/checkin/claim {task}: checks the task with Telegram and pays it. Telegram does not tell the server whether the
// invite was sent, so it is paid without a check (the app offers its Claim once it was sent). The story: see claimStory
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
  if (task === "story") return claimStory(env, telegramId);
  if (!CHECKIN_DAILY.includes(task)) return jsonResponse({ error: "invalid_task" }, 400);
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
      if (chat === "unknown") return jsonResponse({ error: "bot_unknown" }, 409); // the app asks to allow messages, then checks again
      const done = task === "name" ? hasName(chat) : new RegExp(`loot_rushbot/play\\?startapp=${telegramId}(?!\\d)`, "i").test(chat.bio || "");
      if (!done) return jsonResponse({ error: "not_verified" }, 400);
    }
  }
  const reward = CHECKIN_REWARDS[task];
  const now = Date.now();
  // joined_news_channel_at: the first time the news channel task was done (a condition for an active friend); with enough ads
  // watched before it, that is also the moment the player becomes active (became_active_at, for Weekly Leaders)
  const row = await env.DB.prepare(
    `UPDATE users SET ${CHECKIN_PAID}, checkin_mask = CASE WHEN checkin_date = ?2 THEN checkin_mask | ?3 ELSE ?3 END, checkin_date = ?2,
            joined_news_channel_at = COALESCE(joined_news_channel_at, ?5)
     WHERE telegram_id = ?4 AND ${CAN_PLAY} AND (checkin_date IS NOT ?2 OR checkin_mask & ?3 = 0)
     RETURNING gold, checkin_date, checkin_mask, story_at, joined_news_channel_at, ads_watched, referred_by`
  ).bind(reward, todayUTC(), bit, telegramId, task === "news" ? now : null).first();
  if (!row) return refused(env, telegramId, "already_claimed");
  if (task === "news" && row.joined_news_channel_at === now && row.referred_by && row.ads_watched >= FRIEND_ACTIVE_ADS) {
    await env.DB.prepare("UPDATE users SET became_active_at = ?1 WHERE telegram_id = ?2 AND became_active_at IS NULL").bind(now, telegramId).run();
  }
  return jsonResponse({ gold: row.gold, reward, checkin: checkinView(row) });
}

// the player as Telegram knows them now (name and bio), null when Telegram does not say, "unknown" when the player and the bot
// never met (came from a link, no Start, messages not allowed)
async function getPlayerChat(env, telegramId) {
  try {
    const res = await fetch(telegramApiUrl(env, "getChat", { chat_id: telegramId }), { signal: AbortSignal.timeout(TASK_VERIFY_TIMEOUT_MS) });
    const data = await res.json();
    return data.ok ? data.result : data.error_code === 400 ? "unknown" : null;
  } catch (e) {
    console.error("getChat failed:", e?.message || e);
    return null;
  }
}

// /api/tasks: the Exclusive and Partner tasks this player can still do. Pinned ones first, then Exclusive from the
// oldest and Partner from the newest. The index tasks_open holds only the tasks without completed_at, so full ones are not read;
// the limit is still checked, for a task whose completed_at could not be written
async function handleTasksList(request, env) {
  const auth = await authenticateRequest(request, env);
  if (!auth.ok) return auth.response;
  const { results } = await env.DB.prepare(
    `SELECT id, section, title, description, icon, link, reward FROM tasks t
     WHERE completed_at IS NULL AND (max_claims IS NULL OR claims_count < max_claims)
       AND NOT EXISTS (SELECT 1 FROM task_claims WHERE telegram_id = ? AND task_id = t.id)
     ORDER BY pinned_at IS NULL, pinned_at, CASE section WHEN 'partner' THEN -id ELSE id END`
  ).bind(auth.telegramId).all();
  return jsonResponse({ tasks: results });
}

// /api/tasks/claim {id}
async function handleTasksClaim(request, env, ctx) {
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
    env.DB.prepare("UPDATE tasks SET claims_count = claims_count + 1 WHERE id = ? AND changes() = 1 RETURNING claims_count, max_claims").bind(task.id),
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
  // this claim was the task's last one
  const counted = results[1].results[0];
  if (counted.max_claims != null && counted.claims_count === counted.max_claims) await completeTask(env, ctx, task.id);
  return jsonResponse({ gold: row.gold, reward: task.reward });
}

// /api/ads/reward: AdsGram's Reward URL, …?secret=…&userid=[userId] and, for its other blocks, &task=gate, bonus_ad or sponsored
async function handleAdsgramReward(url, env, ctx) {
  if (!env.ADSGRAM_REWARD_SECRET || url.searchParams.get("secret") !== env.ADSGRAM_REWARD_SECRET) return new Response("forbidden", { status: 403 });
  const task = url.searchParams.get("task") || "";
  const kind = { "": "adsgram", gate: "gate", bonus_ad: "bonus", sponsored: "sponsored" }[task];
  return countAd(env, ctx, url.searchParams.get("userid"), kind);
}

// /api/gigapub/postback: GigaPub's postback, …?uid=…&tag=…&secret=…. The tag is gate for a gate ad
async function handleGigapubPostback(url, env, ctx) {
  if (!env.GIGAPUB_POSTBACK_SECRET || url.searchParams.get("secret") !== env.GIGAPUB_POSTBACK_SECRET) return new Response("forbidden", { status: 403 });
  return countAd(env, ctx, url.searchParams.get("uid"), url.searchParams.get("tag") === "gate" ? "gate" : "gigapub");
}

// One watched ad: the reward and all counters in one write, which refuses it past the day's limit, so nothing is read first.
// Every ad moves ads_today_date, so the counts of all the tasks share that day and start again together with it
async function countAd(env, ctx, userId, kind) {
  if (!kind || !/^\d{1,15}$/.test(userId || "")) return new Response("bad request", { status: 200 });
  const telegramId = Number(userId);
  const ad = ADS[kind]; // a gate ad has none
  const columns = { adsgram: "adsgram_ads_today", gigapub: "gigapub_ads_today", bonus: "bonus_ads_today", sponsored: "sponsored_tasks_today" };
  const today = (column) => `CASE WHEN ads_today_date = ?2 THEN ${column} ELSE 0 END`;
  const set = ["ads_watched = ads_watched + 1", `ads_today = ${today("ads_today")} + 1`, "ads_today_date = ?2"];
  for (const k in columns) set.push(`${columns[k]} = ${today(columns[k])}${k === kind ? " + 1" : ""}`);
  let where = "";
  const now = Date.now();
  const week = weekStartUTC();
  const values = [telegramId, todayUTC(), week, shiftUTCDate(week, -7)];
  // last week's count is kept beside this week's, so an ad after Friday 00:00 never takes a winner's place away
  set.push(
    "ads_last_week = CASE ads_week_start WHEN ?3 THEN ads_last_week WHEN ?4 THEN ads_this_week ELSE 0 END",
    "ads_this_week = CASE WHEN ads_week_start = ?3 THEN ads_this_week ELSE 0 END + 1", "ads_week_start = ?3"
  );
  if (ad) {
    set.push(`gold = gold + ${ad.reward}`, `gold_earned = gold_earned + ${ad.reward}`);
    where += ` AND ${today(columns[kind])} < ${ad.limit}`;
    if (ad.every) {
      set.push("bonus_ad_at = ?6");
      where += " AND (bonus_ad_at IS NULL OR bonus_ad_at <= ?5)";
      values.push(now - ad.every + BONUS_AD_EARLY_MS, now);
    }
  }
  const row = await env.DB.prepare(
    `UPDATE users SET ${set.join(", ")} WHERE telegram_id = ?1${where} AND ${CAN_PLAY}
     RETURNING ads_watched, referred_by, joined_news_channel_at, became_active_at`
  ).bind(...values).first();
  if (!row) return new Response("not counted", { status: 200 });
  // the network gets its answer at once: a late or failed one could make it report the same ad again
  if (row.referred_by && row.ads_watched >= FRIEND_ACTIVE_ADS && !row.became_active_at) {
    ctx.waitUntil(activateFriend(env, telegramId, row).catch((e) => console.error("friend not activated:", telegramId, e?.message || e)));
  }
  return new Response("OK", { status: 200 });
}

// A friend is active with FRIEND_ACTIVE_ADS ads and the news channel; this writes the moment, for Weekly Leaders. If the write
// fails, the next ad tries again. One who joined the channel without the Check-in task: Telegram is asked at that very ad only (a
// second time if it does not answer); after it, the Check-in task is the way. The moment is written on its own: named in countAd's
// UPDATE, its index would cost an active friend a second written row on every ad
async function activateFriend(env, telegramId, row) {
  const joined = row.joined_news_channel_at || (row.ads_watched === FRIEND_ACTIVE_ADS &&
    (await getTaskChannelMembership(env, CHECKIN_CHANNELS.news, telegramId)).state === "member");
  if (!joined) return;
  await env.DB.prepare(
    "UPDATE users SET joined_news_channel_at = COALESCE(joined_news_channel_at, ?1), became_active_at = ?1 WHERE telegram_id = ?2 AND became_active_at IS NULL"
  ).bind(Date.now(), telegramId).run();
}

// --- VIP ---
// Nothing runs at midnight: whether VIP is on, the day's tasks and the streak all follow from the UTC days on the user's row

// /api/vip/buy: takes the price and starts VIP in one write, the deposited part of the balance first (it cannot be withdrawn).
// While free VIP runs, the 30 days follow its last day; while 30 paid days run or wait, no more can be bought. Bought again on the
// day the admin took it away: both prices are kept on that day's row
async function handleVipBuy(request, env) {
  const auth = await authenticateRequest(request, env);
  if (!auth.ok) return auth.response;
  const { telegramId } = auth;
  const today = todayUTC();
  const first = "CASE WHEN vip_end_date > ?2 THEN vip_end_date ELSE ?2 END";
  const [bought] = await env.DB.batch([
    env.DB.prepare(
      `UPDATE users SET usdt = usdt - ?3, locked_usdt = MAX(0, locked_usdt - ?3), vip_paid_date = ${first},
              vip_start_date = CASE WHEN vip_end_date > ?2 THEN vip_start_date ELSE ?2 END, vip_end_date = date(${first}, '+${VIP_DAYS} days')
       WHERE telegram_id = ?1 AND ${CAN_PLAY} AND usdt >= ?3 AND (vip_paid_date IS NULL OR vip_paid_date <= ?4)
       RETURNING usdt, locked_usdt, ${VIP_COLUMNS}`
    ).bind(telegramId, today, VIP_PRICE_USDT, shiftUTCDate(today, -VIP_DAYS)),
    env.DB.prepare(
      `INSERT INTO vip_purchases (telegram_id, first_date, price_usdt, created_at)
       SELECT telegram_id, vip_paid_date, ?2, ?3 FROM users WHERE telegram_id = ?1 AND changes() = 1
       ON CONFLICT DO UPDATE SET price_usdt = price_usdt + excluded.price_usdt`
    ).bind(telegramId, VIP_PRICE_USDT, Date.now())
  ]);
  const row = bought.results[0];
  if (!row) return refused(env, telegramId, "cannot_buy");
  return jsonResponse({ usdt: row.usdt, locked_usdt: row.locked_usdt, vip: vipView(row) });
}

// /api/vip/claim {item}: a task of today (its id), "chest" (all tasks done), or "streak_prize" (the prize of the streak day reached
// today). One UPDATE checks it and pays. The last task of the day also counts the day for the streak
async function handleVipClaim(request, env) {
  let body;
  try {
    body = await request.json();
  } catch (e) {
    return jsonResponse({ error: "invalid_body" }, 400);
  }
  const auth = await authenticateRequest(request, env, body);
  if (!auth.ok) return auth.response;
  const { telegramId } = auth;
  const today = todayUTC();
  const claim = (reward, set, where, ...values) => env.DB.prepare(
    `UPDATE users SET gold = gold + ?3, gold_earned = gold_earned + ?3, ${set}
     WHERE telegram_id = ?1 AND ${CAN_PLAY} AND vip_end_date > ?2 AND ${where}
     RETURNING gold, ${VIP_COLUMNS}`
  ).bind(telegramId, today, reward, ...values).first();
  let reward;
  let row;
  const i = VIP_TASKS.findIndex((t) => t.id === body.item);
  if (i >= 0) {
    const task = VIP_TASKS[i];
    const mask = "CASE WHEN vip_tasks_date = ?2 THEN vip_tasks_mask ELSE 0 END";
    const all = `(${mask} | ${1 << i}) = ${VIP_ALL_TASKS}`;
    // the streak belongs to one VIP: day 1 of it, or of the paid days once they have come
    const since = "MAX(vip_start_date, CASE WHEN vip_paid_date <= ?2 THEN vip_paid_date ELSE '' END)";
    reward = task.reward;
    row = await claim(reward,
      `vip_tasks_mask = ${mask} | ${1 << i}, vip_chest_gold = 0, vip_tasks_date = ?2,
       vip_streak = CASE WHEN NOT ${all} THEN vip_streak WHEN vip_streak_date = ?4 AND vip_streak_date >= ${since} THEN vip_streak + 1 ELSE 1 END,
       vip_streak_prizes = CASE WHEN ${all} AND COALESCE(vip_streak_date, '') < ${since} THEN 0 ELSE vip_streak_prizes END,
       vip_streak_date = CASE WHEN ${all} THEN ?2 ELSE vip_streak_date END`,
      `(${mask}) & ${1 << i} = 0 AND (${task.done}) >= ${task.goal}`, shiftUTCDate(today, -1));
  } else if (body.item === "chest") {
    reward = VIP_CHEST[randomIndex(VIP_CHEST.length)];
    row = await claim(reward, "vip_chest_gold = ?3", `vip_tasks_date = ?2 AND vip_tasks_mask = ${VIP_ALL_TASKS} AND vip_chest_gold = 0`);
  } else if (body.item === "streak_prize") {
    const state = await env.DB.prepare("SELECT vip_streak FROM users WHERE telegram_id = ?").bind(telegramId).first();
    const p = VIP_STREAK.findIndex((x) => state && x.day === state.vip_streak);
    if (p < 0) return refused(env, telegramId, "cannot_claim");
    reward = VIP_STREAK[p].reward;
    row = await claim(reward, `vip_streak_prizes = vip_streak_prizes | ${1 << p}`,
      `vip_streak = ${VIP_STREAK[p].day} AND vip_streak_date = ?2 AND vip_streak_prizes & ${1 << p} = 0`);
  } else {
    return jsonResponse({ error: "unknown_item" }, 400);
  }
  if (!row) return refused(env, telegramId, "cannot_claim");
  return jsonResponse({ gold: row.gold, reward, vip: vipView(row) });
}

// /api/vip/free {task}: Earn Free VIP. Its days start VIP today, or follow the last day of the VIP that runs
async function handleVipFree(request, env) {
  let body;
  try {
    body = await request.json();
  } catch (e) {
    return jsonResponse({ error: "invalid_body" }, 400);
  }
  const auth = await authenticateRequest(request, env, body);
  if (!auth.ok) return auth.response;
  const { telegramId } = auth;
  const task = Number.isInteger(body.task) ? VIP_FREE[body.task] : null;
  if (!task) return jsonResponse({ error: "unknown_task" }, 400);
  const bit = 1 << body.task;
  const done = task.ads ? `ads_watched >= ${task.ads}`
    : `(SELECT COUNT(*) FROM (SELECT 1 FROM users WHERE ${FRIENDS_OF} AND ${FRIEND_ACTIVE} LIMIT ${task.friends})) >= ${task.friends}`;
  const row = await env.DB.prepare(
    `UPDATE users SET vip_free_mask = vip_free_mask | ${bit}, vip_start_date = CASE WHEN vip_end_date > ?2 THEN vip_start_date ELSE ?2 END,
            vip_end_date = date(CASE WHEN vip_end_date > ?2 THEN vip_end_date ELSE ?2 END, '+${task.days} days')
     WHERE telegram_id = ?1 AND ${CAN_PLAY} AND vip_free_mask & ${bit} = 0 AND ${done}
     RETURNING ${VIP_COLUMNS}`
  ).bind(telegramId, todayUTC()).first();
  if (!row) return refused(env, telegramId, "cannot_claim");
  return jsonResponse({ days: task.days, vip: vipView(row) });
}

// The name other players see: the first name, else the username. A name made only of invisible letters counts as no name
function playerName(row) {
  return [row.first_name, row.username].find((n) => n && /[^\s\p{C}\p{Z}\u115f\u1160\u3164\uffa0\u2800]/u.test(n)) || "Player";
}

// --- Weekly Leaders ---
// The boards of the week that starts on week. The admin, banned and linked accounts are left out, and a friend who was banned
// is not counted. Equal scores keep a fixed order, the older account id first. vip: the player has VIP now (only then in the row)
async function weeklyBoards(env, week) {
  const next = shiftUTCDate(week, 7);
  const today = todayUTC();
  const player = "telegram_id AS id, first_name, username, photo_url AS photo, vip_end_date > ?3 AS vip";
  const [ads, friends] = await env.DB.batch([
    env.DB.prepare(
      `SELECT ${player}, CASE ads_week_start WHEN ?1 THEN ads_this_week ELSE ads_last_week END AS score
       FROM users WHERE ((ads_week_start = ?1 AND ads_this_week > 0) OR (ads_week_start = ?2 AND ads_last_week > 0))
         AND ${CAN_PLAY} AND telegram_id <> ${ADMIN_TELEGRAM_ID}
       ORDER BY score DESC, telegram_id LIMIT ${WEEKLY_ROWS}`
    ).bind(week, next, today),
    env.DB.prepare(
      `SELECT ${player}, f.score
       FROM (SELECT referred_by AS inviter, COUNT(*) AS score FROM users
             WHERE became_active_at >= ?1 AND became_active_at < ?2 AND ${CAN_PLAY} GROUP BY referred_by) f
       CROSS JOIN users ON telegram_id = f.inviter
       WHERE ${CAN_PLAY} AND telegram_id <> ${ADMIN_TELEGRAM_ID}
       ORDER BY f.score DESC, telegram_id LIMIT ${WEEKLY_ROWS}`
    ).bind(Date.parse(week), Date.parse(next), today)
  ]);
  const named = ({ id, first_name, username, vip, ...p }) => ({ id, name: playerName({ first_name, username }), ...p, ...(vip ? { vip: 1 } : {}) });
  return { ads: ads.results.map(named), friends: friends.results.map(named) };
}
// Every day at 00:00 UTC (day = that new day): saves the boards of the week, so a player who opens them reads a ready row. On
// Friday it first pays the week that ended; if that failed, the next days try again
async function updateWeeklyLeaders(env, day) {
  const week = weekStartUTC(day);
  try {
    await payWeeklyLeaders(env, shiftUTCDate(week, -7));
  } catch (e) {
    console.error("weekly leaders were not paid:", e);
  }
  const board = day === week ? { ads: [], friends: [] } : await weeklyBoards(env, week);
  await env.DB.prepare(
    `INSERT INTO weekly_leaders (week_start, board, updated_at) VALUES (?1, ?2, ?3)
     ON CONFLICT (week_start) DO UPDATE SET board = excluded.board, updated_at = excluded.updated_at`
  ).bind(week, JSON.stringify(board), Date.now()).run();
}
// Pays a week once: the credit goes through only right after the statement that marks the week as paid, in one batch
async function payWeeklyLeaders(env, week) {
  const open = await env.DB.prepare("SELECT 1 FROM weekly_leaders WHERE week_start = ? AND paid_at IS NULL").bind(week).first();
  if (!open) return;
  const board = await weeklyBoards(env, week);
  for (const k in board) board[k] = board[k].slice(0, WEEKLY_PRIZES.length).map((p, i) => ({ ...p, prize: WEEKLY_PRIZES[i] }));
  const now = Date.now();
  await env.DB.batch([
    env.DB.prepare("UPDATE weekly_leaders SET board = ?1, updated_at = ?2, paid_at = ?2 WHERE week_start = ?3 AND paid_at IS NULL")
      .bind(JSON.stringify(board), now, week),
    env.DB.prepare(
      `WITH won AS MATERIALIZED (SELECT value ->> 'id' AS id, SUM(value ->> 'prize') AS prize FROM json_each(?1) GROUP BY 1)
       UPDATE users SET gold = gold + (SELECT prize FROM won WHERE id = telegram_id), gold_earned = gold_earned + (SELECT prize FROM won WHERE id = telegram_id)
       WHERE changes() = 1 AND telegram_id IN (SELECT id FROM won)`
    ).bind(JSON.stringify([...board.ads, ...board.friends]))
  ]);
}
// /api/weekly: the boards as saved at 00:00 UTC and the last winners. next_update_at: the app asks again only after it
async function handleWeekly(request, env) {
  const auth = await authenticateRequest(request, env);
  if (!auth.ok) return auth.response;
  const { results } = await env.DB.prepare("SELECT week_number, week_start, board, updated_at, paid_at FROM weekly_leaders ORDER BY week_start DESC LIMIT 3").all();
  const today = todayUTC();
  const week = weekStartUTC(today);
  const now = results.find((w) => w.week_start === week);
  const last = results.find((w) => w.paid_at);
  // the players' ids stay on the server
  const shown = (row) => {
    const board = row ? JSON.parse(row.board) : { ads: [], friends: [] };
    for (const k in board) board[k] = board[k].map(({ id, ...p }) => p);
    return board;
  };
  const updated = now && new Date(now.updated_at).toISOString().slice(0, 10) === today;
  return jsonResponse({
    prizes: WEEKLY_PRIZES,
    ends_at: Date.parse(shiftUTCDate(week, 7)),
    next_update_at: updated ? Date.parse(shiftUTCDate(today, 1)) + 60 * 1000 : Date.now() + 60 * 1000,
    ...shown(now),
    last: last ? { week: last.week_number, ...shown(last) } : null
  });
}

// what the friends brought: reads one row for each friend. collected = the inviter's gold_from_friends; share = the part of
// earned that is the share of their tasks (without the Gold for joining and being active), for the Profile
async function friendsTotals(env, telegramId, collected) {
  const row = await env.DB.prepare(
    `SELECT COUNT(*) AS count, COALESCE(SUM(${FRIEND_ACTIVE}), 0) AS active, COALESCE(SUM(${FRIEND_GOLD}), 0) AS earned,
            COALESCE(SUM(gold_from_tasks * ${FRIEND_TASKS_PERCENT} / 100), 0) AS share
     FROM users WHERE ${FRIENDS_OF}`
  ).bind(telegramId).first();
  return { count: row.count, active: row.active, earned: row.earned, ready: Math.max(0, row.earned - collected), share: row.share };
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

// /api/invite {lang}: the invite as a message of the bot, with a picture and a Play button, that the player then sends to a chat with
// Telegram's own window (shareMessage, Telegram 8.0). It needs no database. The texts are those of the app, in the player's language
const INVITE_TEXT = "Join me on Loot Rush! Play free mini games, complete tasks and earn Gold and USDT.";
const INVITE_BUTTON = "Play Loot Rush";
const inviteTexts = new Map(); // language → [text, button], kept in memory while this instance lives
async function inviteTextsOf(env, lang) {
  if (typeof lang !== "string" || !/^[a-z]{2,3}$/.test(lang) || lang === "en") return [INVITE_TEXT, INVITE_BUTTON];
  if (!inviteTexts.has(lang)) {
    const res = await env.ASSETS.fetch(`https://assets/lang/${lang}.json`);
    if (!res.ok) return [INVITE_TEXT, INVITE_BUTTON];
    const dict = await res.json();
    inviteTexts.set(lang, [dict[INVITE_TEXT] || INVITE_TEXT, dict[INVITE_BUTTON] || INVITE_BUTTON]);
  }
  return inviteTexts.get(lang);
}
async function handleInvite(request, env, url) {
  let body;
  try {
    body = await request.json();
  } catch (e) {
    return jsonResponse({ error: "invalid_body" }, 400);
  }
  const auth = await authenticateRequest(request, env, body);
  if (!auth.ok) return auth.response;
  try {
    const [text, button] = await inviteTextsOf(env, body.lang);
    const photo = `${url.origin}/img/invite.jpg`;
    // the first sentence is bold, the rest is on the next line
    const [, first, rest] = text.match(/^(.*?[!！])\s*(.*)$/) || [null, text, ""];
    const res = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/savePreparedInlineMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        user_id: auth.telegramId,
        result: {
          type: "photo",
          id: "invite",
          photo_url: photo,
          thumbnail_url: photo,
          photo_width: 1280,
          photo_height: 800,
          caption: `🎁 <b>${escapeHtml(first)}</b>\n${escapeHtml(rest)}`.trim(),
          parse_mode: "HTML",
          reply_markup: { inline_keyboard: [[{ text: `🎮 ${button}`, url: `${PLAY_LINK}?startapp=${auth.telegramId}` }]] }
        },
        allow_user_chats: true,
        allow_group_chats: true,
        allow_channel_chats: true
      }),
      signal: AbortSignal.timeout(TASK_VERIFY_TIMEOUT_MS)
    });
    const data = await res.json();
    if (data.ok && data.result?.id) return jsonResponse({ id: data.result.id });
    console.error("invite:", data.description);
  } catch (e) {
    console.error("invite:", e?.message || e);
  }
  // the app opens Telegram's plain share window instead
  return jsonResponse({ error: "invite_failed" }, 502);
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

// /api/convert {gold}
async function handleConvert(request, env) {
  let body;
  try {
    body = await request.json();
  } catch (e) {
    return jsonResponse({ error: "invalid_body" }, 400);
  }
  const auth = await authenticateRequest(request, env, body);
  if (!auth.ok) return auth.response;
  if (!Number.isSafeInteger(body.gold) || body.gold < CONVERT_MIN_GOLD) return jsonResponse({ error: "below_minimum" }, 400);
  // gold_shown: the balance the player saw. Less Gold than that means an earlier convert went through and its answer was lost
  const shown = Number.isSafeInteger(body.gold_shown) ? body.gold_shown : 0;
  const row = await env.DB.prepare(
    `UPDATE users SET gold = gold - ?1, usdt = usdt + ?1 * ${CONVERT_USDT_PER_GOLD}
     WHERE telegram_id = ?2 AND gold >= ?1 AND gold >= ?3 AND ${CAN_PLAY} RETURNING gold, usdt`
  ).bind(body.gold, auth.telegramId, shown).first();
  if (!row) return refused(env, auth.telegramId, shown >= body.gold ? "balance_changed" : "not_enough_gold");
  return jsonResponse({ gold: row.gold, usdt: row.usdt, received: body.gold * CONVERT_USDT_PER_GOLD });
}

// ===== Deposit =====
// The same steps as in MinerX Realm: Check starts the player's own DepositChecker, which reads the chain a few times, stops at
// the newest transfer with the player's memo, and credits it once (deposits.tx_hash is unique). Here the transfer is USDT, so it
// is looked for in the last TRANSACTIONS_LIMIT transactions of the bot wallet's USDT account
function depositAddress(env) {
  const wallet = parseTonAddress(env.WITHDRAW_WALLET_ADDRESS);
  return wallet ? friendlyTonAddress(wallet) : "";
}
function depositChecker(env, telegramId) {
  return env.DEPOSIT_CHECKER.get(env.DEPOSIT_CHECKER.idFromName(`user_${telegramId}`));
}

// /api/deposit/check: starts looking, or joins the search that is already running
async function handleDepositCheck(request, env) {
  const auth = await authenticateRequest(request, env);
  if (!auth.ok) return auth.response;
  if (!depositAddress(env)) return jsonResponse({ error: "deposit_not_configured" }, 500);
  const res = await depositChecker(env, auth.telegramId).fetch("https://do/start", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ telegramId: auth.telegramId })
  });
  return jsonResponse(await res.json());
}

// /api/deposit/status: pending, found, already_processed, below_minimum or timeout; amount is the transfer, in millionths
async function handleDepositStatus(request, env) {
  const auth = await authenticateRequest(request, env);
  if (!auth.ok) return auth.response;
  const { telegramId } = auth;
  const data = await (await depositChecker(env, telegramId).fetch("https://do/status")).json();
  if (data.status === "found" || data.status === "already_processed") {
    const row = await env.DB.prepare("SELECT usdt, locked_usdt FROM users WHERE telegram_id = ?").bind(telegramId).first();
    return jsonResponse({ ...data, ...row });
  }
  return jsonResponse(data);
}

// The newest USDT transfer to the bot wallet with this memo, as { deposit: { txHash, usdt }, small }. small: the amount of a newer
// one under the minimum; it does not hide the deposit, or anybody could stop a player's deposit with 0.01 USDT and their memo.
// When USDT arrives, the USDT account tells its owner with a "transfer notification" (amount, sender, comment). Only messages
// that this account itself sent are read, so nobody can invent one: the contract sends it only after the USDT is in. Throws when
// toncenter can't be read
async function findDeposit(env, storage, memo) {
  const wallet = parseTonAddress(env.WITHDRAW_WALLET_ADDRESS);
  const usdtWallet = await usdtWalletOf(env, storage, "0:" + bytesToHex(wallet.hash));
  if (!usdtWallet) return {}; // the bot wallet never had USDT
  let small = 0;
  for (const tx of await transactionsAfter(env, usdtWallet, 0)) {
    for (const m of tx.out_msgs || []) {
      if (!sameTonAddress(parseTonAddress(m.destination), wallet)) continue;
      const got = readTransferNotification(m.msg_data && m.msg_data.body);
      if (!got || got.comment.trim() !== memo) continue;
      if (got.usdt >= DEPOSIT_MIN_USDT) return { deposit: { txHash: parseTxHash(tx.transaction_id.hash), usdt: got.usdt }, small };
      small = small || got.usdt;
    }
  }
  return { small };
}
// { usdt, comment } of a transfer notification (TEP-74), or null for any other message
function readTransferNotification(body) {
  try {
    const r = tonReader(tonCellFromBoc(body));
    if (r.uint(32) !== 0x7362d09cn) return null;
    r.uint(64); // query_id
    const usdt = Number(r.uint(Number(r.uint(4)) * 8));
    if (r.uint(2) !== 0n) r.uint(1 + 8 + 256); // the sender (none, or an ordinary address)
    const payload = r.uint(1) ? tonReader(r.ref()) : r;
    return { usdt, comment: payload.left() >= 32 && payload.uint(32) === 0n ? payload.text(200) : "" };
  } catch (e) {
    return null;
  }
}

// DepositChecker (Durable Object, one per player): looks for the player's transfer with its alarm. All it knows is in one record,
// "check": { telegramId, status, startedAt, attempts, amount }
export class DepositChecker {
  constructor(state, env) {
    this.state = state;
    this.env = env;
  }
  async fetch(request) {
    const url = new URL(request.url);
    const storage = this.state.storage;
    const check = await storage.get("check");
    if (url.pathname === "/start" && request.method === "POST") {
      // one that should have ended long ago was lost: a new one starts
      if (check && check.status === "pending" && Date.now() - check.startedAt < DEPOSIT_CHECK_TIMEOUT_MS + 60_000) {
        return jsonResponse({ status: "pending", next_check_at: await storage.getAlarm() });
      }
      const { telegramId } = await request.json();
      const nextCheckAt = Date.now() + DEPOSIT_CHECK_FIRST_DELAY_MS;
      await storage.put("check", { telegramId, status: "pending", startedAt: Date.now(), attempts: 0 });
      await storage.setAlarm(nextCheckAt);
      return jsonResponse({ status: "pending", next_check_at: nextCheckAt });
    }
    if (url.pathname === "/status" && request.method === "GET") {
      if (!check) return jsonResponse({ status: "idle" });
      return jsonResponse({
        status: check.status, amount: check.amount || null, next_check_at: check.status === "pending" ? await storage.getAlarm() : null
      });
    }
    return jsonResponse({ error: "not_found" }, 404);
  }
  async alarm() {
    const storage = this.state.storage;
    const check = await storage.get("check");
    if (!check || check.status !== "pending") return;
    const finish = (status, amount) => storage.put("check", { ...check, status, amount });
    check.attempts++;
    if (Date.now() - check.startedAt > DEPOSIT_CHECK_TIMEOUT_MS) return finish("timeout");
    try {
      const { deposit, small } = await findDeposit(this.env, storage, String(check.telegramId));
      const result = deposit && await this.credit(check.telegramId, deposit);
      if (small && result !== "found") return await finish("below_minimum", small);
      if (deposit) {
        await finish(result, deposit.usdt);
        if (result === "found") {
          await sendMessage(this.env, check.telegramId, {
            text: `✅ <b>Deposit Confirmed!</b>\n\n💵 Amount: <b>${usdtExactText(deposit.usdt)} USDT</b>\n💰 It has been added to your balance.`,
            parse_mode: "HTML"
          });
        }
        return;
      }
    } catch (e) {
      console.error("deposit check failed:", check.telegramId, e?.message || e); // tried again below
    }
    if (check.attempts >= DEPOSIT_CHECK_MAX_ATTEMPTS) return finish("timeout");
    await storage.put("check", check);
    await storage.setAlarm(Date.now() + DEPOSIT_CHECK_RETRY_DELAY_MS);
  }
  // One batch, all of it or nothing: the deposit is saved and the balance goes up, usdt and its locked part together. A transfer
  // saved before stops the batch (tx_hash is unique). A blocked account gets nothing and nothing is saved, so the deposit can
  // still be credited later
  async credit(telegramId, { txHash, usdt }) {
    try {
      const [, user] = await this.env.DB.batch([
        this.env.DB.prepare(
          `INSERT INTO deposits (telegram_id, tx_hash, amount_usdt, created_at)
           SELECT telegram_id, ?2, ?3, ?4 FROM users WHERE telegram_id = ?1 AND ${CAN_PLAY}`
        ).bind(telegramId, txHash, usdt, Date.now()),
        this.env.DB.prepare(
          "UPDATE users SET usdt = usdt + ?2, locked_usdt = locked_usdt + ?2 WHERE telegram_id = ?1 AND changes() = 1 RETURNING usdt"
        ).bind(telegramId, usdt)
      ]);
      return user.results.length ? "found" : "timeout";
    } catch (e) {
      if (String(e?.message || e).toLowerCase().includes("unique")) return "already_processed";
      throw e;
    }
  }
}

// ===== Withdraw =====
// The same steps as in MinerX Realm: the balance is charged with the request, the admin gets it in the bot with Accept and
// Reject, and a reject gives the balance back. Accept sends it from the bot wallet, here as USDT on TON
function withdrawView(row) {
  return { ads: row.ads_today, ads_date: row.ads_today_date, last_at: row.last_withdraw_request_at };
}
function gramUnits(value, decimals) {
  const n = Number(value) || 0;
  const scale = 10 ** decimals;
  let units = Math.floor(Math.round(n * 1e9) / (1e9 / scale));
  if (units / scale > n) units--;
  return units;
}

// The address a player typed or pasted, as it is saved, or null. Taken: UQ… and EQ… (also written with + and /), the raw
// 0:<hex> form (saved as UQ…) and a link that holds one (ton://transfer/…, Tonkeeper, Tonviewer, Tonscan). Refused: a wrong
// checksum, a test network address, and the masterchain, where USDT cannot be sent
function withdrawAddress(text) {
  const s = String(text || "").replace(/[\s\u200b-\u200f\u2060\ufeff]/g, "");
  if (s.length > 300) return null;
  for (const part of [s, ...s.replace(/%3a/gi, ":").split(/[/?#&=]/)]) {
    const a = parseTonAddress(part);
    if (!a) continue;
    if (a.wc !== 0) return null;
    if (part.startsWith("0:")) return friendlyTonAddress(a);
    return /^[EU]/.test(part) ? part : null; // k… and 0… are test network addresses
  }
  return null;
}
// UQ…: the form wallets show
function friendlyTonAddress(a) {
  const b = concatBytes([Uint8Array.from([0x51, a.wc & 255]), a.hash]);
  const crc = crc16(b);
  return btoa(String.fromCharCode(...b, crc >> 8, crc & 255)).replace(/\+/g, "-").replace(/\//g, "_");
}

// /api/withdraw {amount, address}. The request is saved (and the balance charged) before its messages go out; waitUntil, set
// before anything runs, lets both finish even if the app is closed in between
async function handleWithdraw(request, env, ctx) {
  const work = saveWithdrawRequest(request, env);
  ctx.waitUntil(work.then((w) => w.request && sendWithdrawRequest(env, w.request)).catch((e) => console.error("withdraw messages failed:", e?.message || e)));
  return (await work).response;
}
async function saveWithdrawRequest(request, env) {
  let body;
  try {
    body = await request.json();
  } catch (e) {
    return { response: jsonResponse({ error: "invalid_body" }, 400) };
  }
  const auth = await authenticateRequest(request, env, body);
  if (!auth.ok) return { response: auth.response };
  const { telegramId, username, firstName } = auth;
  const cents = gramUnits(body.amount, 2);
  if (!Number.isSafeInteger(cents) || cents < WITHDRAW_MIN_CENTS) return { response: jsonResponse({ error: "below_minimum" }, 400) };
  const address = withdrawAddress(body.address);
  if (!address) return { response: jsonResponse({ error: "invalid_address" }, 400) };
  // in millionths. What is sent is the amount without the fee, cut to 2 decimals; the balance is charged only what is sent plus
  // the fee, so the cut-off part stays in it. e.g. 0.1 asked: fee 0.005, sent 0.09, charged 0.095, 0.005 stays
  const player = await env.DB.prepare("SELECT vip_end_date FROM users WHERE telegram_id = ?").bind(telegramId).first();
  const percent = player && player.vip_end_date > todayUTC() ? WITHDRAW_VIP_FEE_PERCENT : WITHDRAW_FEE_PERCENT;
  const fee = cents * percent * 100;
  const net = Math.floor(cents * (100 - percent) / 100) * 10000;
  const now = Date.now();
  const activeFriends = `(SELECT COUNT(*) FROM (SELECT 1 FROM users WHERE ${FRIENDS_OF} AND ${FRIEND_ACTIVE} LIMIT ${WITHDRAW_ACTIVE_FRIENDS}))`;
  // one batch: all of it or nothing. changes() is the row count of the UPDATE just before it, so a refused request saves nothing
  const [charged, saved] = await env.DB.batch([
    env.DB.prepare(
      `UPDATE users SET usdt = usdt - ?2, last_withdraw_request_at = ?3
       WHERE telegram_id = ?1 AND ${CAN_PLAY} AND usdt - locked_usdt >= ?2
         AND (last_withdraw_request_at IS NULL OR last_withdraw_request_at <= ?4)
         AND ads_today_date = ?5 AND ads_today >= ${WITHDRAW_ADS_TODAY}
         AND ${activeFriends} >= ${WITHDRAW_ACTIVE_FRIENDS}
       RETURNING usdt, locked_usdt, ads_today, ads_today_date, last_withdraw_request_at`
    ).bind(telegramId, net + fee, now, now - WITHDRAW_EVERY_MS, todayUTC()),
    env.DB.prepare(
      `INSERT INTO withdrawals (telegram_id, username, first_name, amount_usdt, fee_usdt, net_usdt, address, created_at)
       SELECT ?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8 WHERE changes() = 1 RETURNING *`
    ).bind(telegramId, username, firstName, net + fee, fee, net, address, now)
  ]);
  const user = charged.results[0];
  if (user) {
    return {
      request: saved.results[0],
      response: jsonResponse({ usdt: user.usdt, locked_usdt: user.locked_usdt, withdraw: withdrawView(user), net, fee: percent })
    };
  }
  const row = await env.DB.prepare(
    `SELECT usdt, locked_usdt, ads_today, ads_today_date, last_withdraw_request_at, ${activeFriends} AS friends
     FROM users WHERE telegram_id = ?1 AND ${CAN_PLAY}`
  ).bind(telegramId).first();
  if (!row) return { response: jsonResponse({ error: "blocked" }, 403) };
  const error = row.last_withdraw_request_at > now - WITHDRAW_EVERY_MS ? "too_soon"
    : row.usdt - row.locked_usdt < net + fee ? "not_enough_usdt"
    : "requirements_not_met";
  return { response: jsonResponse({ error, usdt: row.usdt, locked_usdt: row.locked_usdt, withdraw: withdrawView(row), friends: row.friends }, 409) };
}

// The request goes to the admin, and the player gets a message. Telegram answering that the admin's copy failed (a rate limit,
// an outage) means it was not sent, so it is sent once more; no answer in time may mean it was sent, so it is not sent again.
// A request that did not arrive keeps admin_message_id NULL: Resend in the admin panel sends those (adminWithdrawResend)
async function sendWithdrawRequest(env, row) {
  const copy = {
    chat_id: ADMIN_TELEGRAM_ID,
    text: buildAdminWithdrawText("pending", row, { info: await withdrawAdminInfo(env, row.telegram_id) }),
    parse_mode: "HTML",
    reply_markup: withdrawAdminKeyboard(row)
  };
  let sent = await withdrawTelegramCall(env, "sendMessage", copy);
  if (sent.state === "failed") {
    const retryAfter = Number(sent.data.parameters && sent.data.parameters.retry_after) || 0;
    await new Promise((resolve) => setTimeout(resolve, Math.min(Math.max(retryAfter, 0.5), 3) * 1000));
    sent = await withdrawTelegramCall(env, "sendMessage", copy);
  }
  if (sent.state === "ok") {
    await env.DB.prepare("UPDATE withdrawals SET admin_message_id = ? WHERE id = ?").bind(sent.result.message_id, row.id).run()
      .catch((e) => console.error("withdraw admin copy number not saved:", e?.message || e));
  } else {
    console.error("withdraw admin copy not sent:", row.id, sent.state, JSON.stringify(sent.data || sent.error || null));
  }
  await sendMessage(env, row.telegram_id, {
    text:
      `📨 Withdrawal Request Created\n\n` +
      `Your request for ${usdtText(row.net_usdt)} USDT has been received and is being processed.\n\n` +
      `⏱ Withdrawals are reviewed and sent within 24 hours.`
  });
}

// /api/history: the player's last withdrawals and deposits, newest first
async function handleHistory(request, env) {
  const auth = await authenticateRequest(request, env);
  if (!auth.ok) return auth.response;
  const [withdrawals, deposits] = await env.DB.batch([
    env.DB.prepare(
      `SELECT net_usdt, address, status, created_at FROM withdrawals WHERE telegram_id = ? ORDER BY id DESC LIMIT ${HISTORY_ROWS}`
    ).bind(auth.telegramId),
    env.DB.prepare(
      `SELECT amount_usdt, created_at FROM deposits WHERE telegram_id = ? ORDER BY id DESC LIMIT ${HISTORY_ROWS}`
    ).bind(auth.telegramId)
  ]);
  const items = withdrawals.results.map((w) => ({
    type: "withdraw", usdt: w.net_usdt, address: shortAddress(w.address), at: w.created_at,
    status: w.status === "sending" ? "pending" : w.status // being sent by the Accept button
  }));
  for (const d of deposits.results) items.push({ type: "deposit", usdt: d.amount_usdt, at: d.created_at, status: "approved" });
  return jsonResponse({ items: items.sort((a, b) => b.at - a.at) });
}

// /api/payouts: the last successful withdrawals of all players. The photo is the player's latest one. vip: only a player who had
// VIP at the request paid no fee
async function handlePayouts(request, env) {
  const auth = await authenticateRequest(request, env);
  if (!auth.ok) return auth.response;
  const { results } = await env.DB.prepare(
    `SELECT w.first_name, w.username, w.net_usdt, w.fee_usdt, w.address, w.tx_hash, w.resolved_at, u.photo_url
     FROM withdrawals w LEFT JOIN users u ON u.telegram_id = w.telegram_id WHERE w.status = 'approved' ORDER BY w.id DESC LIMIT ${PAYOUTS_ROWS}`
  ).all();
  return jsonResponse({
    items: results.sort((a, b) => b.resolved_at - a.resolved_at).map((w) => ({
      name: playerName(w), photo: w.photo_url, vip: w.fee_usdt === 0, usdt: w.net_usdt, address: shortAddress(w.address), tx: w.tx_hash, at: w.resolved_at
    }))
  });
}
function shortAddress(address) {
  return address.slice(0, 4) + "…" + address.slice(-4);
}

// --- The withdrawal messages ---
function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function sendMessage(env, chatId, payload) {
  return withdrawTelegramCall(env, "sendMessage", { chat_id: chatId, ...payload });
}
function answerButton(env, id, text) {
  return withdrawTelegramCall(env, "answerCallbackQuery", { callback_query_id: id, text });
}
// Telegram calls that end within WITHDRAW_TELEGRAM_TIMEOUT_MS and never throw, as "ok" (done), "failed" (Telegram answered
// that it was not done, with its reason) or "unknown" (no answer in time or the connection dropped: it may have been done)
const WITHDRAW_TELEGRAM_TIMEOUT_MS = 8000;
async function withdrawTelegramCall(env, method, payload) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), WITHDRAW_TELEGRAM_TIMEOUT_MS);
  try {
    const res = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/${method}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: controller.signal
    });
    let data = null;
    try { data = await res.json(); } catch (e) {   }
    if (data && data.ok) return { state: "ok", result: data.result };
    if (data) return { state: "failed", data };
    return { state: "unknown", error: `HTTP ${res.status}` };
  } catch (e) {
    return { state: "unknown", error: e?.message || String(e) };
  } finally {
    clearTimeout(timer);
  }
}

// millionths → "0.47": what is sent always has 2 decimals
function usdtText(usdt) {
  return (usdt / 1000000).toFixed(2);
}
// a deposit can be any amount: "5.00", "5.123456"
function usdtExactText(usdt) {
  return (usdt / 1000000).toFixed(6).replace(/0{1,4}$/, "");
}
// txHash is 64 lowercase hex characters (parseTxHash), so it needs no escaping
function txLinkHtml(txHash) {
  return `<a href="https://tonviewer.com/transaction/${txHash}">${txHash.slice(0, 8)}…${txHash.slice(-8)}</a>`;
}
// The admin's copy of a request; its first line carries "Withdrawal #<id>", which tells a reply which request it is for.
// info: the account's lines (withdrawAdminInfo); note: a line from the Accept button; wallet: what is left in the bot wallet
// (info and note are HTML already)
function buildAdminWithdrawText(status, row, { info = null, note = null, reason = null, wallet = null } = {}) {
  const name = `Withdrawal #${row.id}`;
  const title = status === "approved" ? `✅ ${name} Approved`
    : status === "rejected" ? `❌ ${name} Rejected`
    : status === "sending" ? `⏳ ${name} Sending`
    : `🆕 ${name}`;
  const footer = status === "approved" ? "\n↩️ Reply with a new TxID to correct it"
    : status === "pending" ? "\n↩️ Reply with the TxID to approve"
    : "";
  return (
    `${title}\n` +
    `👤 ${row.username ? "@" + escapeHtml(row.username) : `<a href="tg://user?id=${row.telegram_id}">${escapeHtml(row.first_name || `ID: ${row.telegram_id}`)}</a>`}\n` +
    `🆔 <code>${row.telegram_id}</code>\n` +
    `💵 Amount: ${usdtText(row.net_usdt)} USDT\n\n` +
    `📍 Address:\n<code>${escapeHtml(row.address)}</code>` +
    (info ? `\n\n${info}` : "") +
    (status === "approved" && row.tx_hash ? `\n🔗 TxID:\n${txLinkHtml(row.tx_hash)}` : "") +
    (wallet ? `\n💼 Bot wallet: ≈ ${wallet}` : "") +
    (reason ? `\n📝 Reason: ${escapeHtml(reason)}` : "") +
    (note ? `\n\n${note}` : "") +
    footer
  );
}
// Puts the admin's copy in the given state; without a keyboard its buttons go. Pending and approved ones show the account's
// lines, read now
async function editWithdrawAdminCopy(env, messageId, status, row, extra = {}, keyboard) {
  if (!messageId) return;
  const info = status === "pending" || status === "approved" ? await withdrawAdminInfo(env, row.telegram_id) : null;
  const payload = {
    chat_id: ADMIN_TELEGRAM_ID, message_id: messageId,
    text: buildAdminWithdrawText(status, row, { info, ...extra }), parse_mode: "HTML", link_preview_options: { is_disabled: true }
  };
  if (keyboard) payload.reply_markup = keyboard;
  const edited = await withdrawTelegramCall(env, "editMessageText", payload);
  if (edited.state !== "ok") console.error("withdraw admin copy not edited:", row.id, JSON.stringify(edited.data || edited.error || null));
}
function withdrawAdminNotice(env, row, text) {
  const payload = { text };
  if (row.admin_message_id) payload.reply_parameters = { message_id: row.admin_message_id, allow_sending_without_reply: true };
  return sendMessage(env, ADMIN_TELEGRAM_ID, payload);
}
// Lines on the admin's copy, from what the database already holds: when the account registered; its ads; its friends,
// the active ones and all the ads of these; who invited it (or its ad link) and, from two on, how many
// accounts are linked to it. Null when it can't be read (the request is shown without them)
async function withdrawAdminInfo(env, telegramId) {
  try {
    const [userRes, countRes, linkedRes] = await env.DB.batch([
      env.DB.prepare("SELECT created_at, ads_watched, referred_by, tracking_code FROM users WHERE telegram_id = ?1").bind(telegramId),
      env.DB.prepare(
        `SELECT COUNT(*) AS invited, COALESCE(SUM(${FRIEND_ACTIVE}), 0) AS active, COALESCE(SUM(ads_watched * ${FRIEND_ACTIVE}), 0) AS ads
         FROM users WHERE ${FRIENDS_OF}`
      ).bind(telegramId),
      env.DB.prepare("SELECT COUNT(*) AS n FROM users WHERE linked_to = ?1").bind(telegramId)
    ]);
    const u = userRes.results[0];
    if (!u) return null;
    const { invited, active, ads } = countRes.results[0];
    const linked = linkedRes.results[0].n;
    const source = u.referred_by || (u.tracking_code ? `trk_${u.tracking_code}` : null);
    return (
      `🕒 Registered: ${formatDateTimeUTC(u.created_at)} (${daysAgoText(u.created_at)})\n` +
      `📺 Ads: ${u.ads_watched}\n` +
      (invited ? `👥 Friends: ${invited} · Active: ${active} (📺 ${ads})` : "👥 Friends: 0") + "\n" +
      `🔗 Invited by: ${source ? `<code>${source}</code>` : "none"}` + (linked > 1 ? ` · 📱 Linked Accounts: ${linked}` : "")
    );
  } catch (e) {
    console.error("withdraw admin info failed:", e?.message || e);
    return null;
  }
}
// "today", "1 day", "15 days": how many UTC dates ago
function daysAgoText(ms) {
  const days = Math.floor(Date.now() / 86400000) - Math.floor(ms / 86400000);
  return days < 1 ? "today" : days === 1 ? "1 day" : `${days} days`;
}
function formatDateDDMMYYYY(ms) {
  const d = new Date(ms);
  const dd = String(d.getUTCDate()).padStart(2, "0");
  const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
  const yyyy = d.getUTCFullYear();
  return `${dd}-${mm}-${yyyy}`;
}
function formatDateTimeUTC(ms) {
  const d = new Date(ms);
  return `${formatDateDDMMYYYY(ms)} ${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")}`;
}

// The transaction hash as 64 lowercase hex characters, from what the admin sent: the hash itself (hex, base64 or
// base64url) or an explorer link ending in it (Tonviewer, Tonscan...); null for anything else
function parseTxHash(text) {
  let s = String(text || "").trim();
  if (/^(https?:\/\/)?[a-z0-9-]+(\.[a-z0-9-]+)+\//i.test(s)) {
    const segments = s.split(/[?#]/)[0].split("/").filter(Boolean);
    s = segments.length ? segments[segments.length - 1] : "";
    try { s = decodeURIComponent(s); } catch (e) { return null; }
  }
  if (/^[0-9a-f]{64}$/i.test(s)) return s.toLowerCase();
  if (!/^[A-Za-z0-9+/_-]{43}=?$/.test(s)) return null;
  let bytes;
  try {
    bytes = atob(s.replace(/-/g, "+").replace(/_/g, "/").replace(/=$/, "") + "=");
  } catch (e) {
    return null;
  }
  if (bytes.length !== 32) return null;
  return Array.from(bytes, (c) => c.charCodeAt(0).toString(16).padStart(2, "0")).join("");
}

// --- Approve and reject ---
const WITHDRAW_REJECT_REASON_MAX = 200;
const WITHDRAW_REASON_PROMPT_PATTERN = /^✍️ Reply with the reason to reject Withdrawal #(\d+)/;
// The number in the question "Reply with the reason to reject …" is a link that only the bot can make: a player's own text (a promo
// post's preview is a bot message too) shows as typed, so it can never pass for the question
const reasonPromptNumber = (what, id) => `<a href="https://t.me/Loot_RushBot?reject=${id}">${what} #${id}</a>`;
function isReasonPrompt(message, match) {
  const start = message.text.indexOf("#" + match[1]);
  return (message.entities || []).some((e) => e.type === "text_link" && e.offset < start &&
    e.offset + e.length === start + 1 + match[1].length && String(e.url).endsWith(`?reject=${match[1]}`));
}
const WITHDRAW_SENDING_TEXT = "⏳ This withdrawal is being sent by the Accept button right now. Wait for the result.";
function withdrawNotPendingText(row) {
  return !row ? "⚠️ Withdrawal not found."
    : row.status === "approved" ? "⚠️ This withdrawal was already approved, it can't be rejected."
    : row.status === "sending" ? WITHDRAW_SENDING_TEXT
    : "⚠️ This withdrawal was already rejected.";
}

// The admin's reply to a request: its TxID approves it (or corrects the TxID of an approved one), "reject", optionally with a
// reason, rejects it. A reply to the question of the Reject button is the reason
async function handleWithdrawReply(message, env) {
  const replied = message.reply_to_message;
  const botId = Number(String(env.BOT_TOKEN || "").split(":")[0]);
  if (!replied.from || replied.from.id !== botId || typeof replied.text !== "string") return;
  const answer = (text) => sendMessage(env, ADMIN_TELEGRAM_ID, { text, reply_parameters: { message_id: message.message_id } });
  const text = typeof message.text === "string" ? message.text.trim() : "";
  const asReason = (s) => Array.from(s.trim()).slice(0, WITHDRAW_REJECT_REASON_MAX).join("").trim();
  try {
    const prompt = replied.text.match(WITHDRAW_REASON_PROMPT_PATTERN);
    const promoPrompt = replied.text.match(PROMO_REASON_PROMPT_PATTERN);
    if ((prompt || promoPrompt) && !isReasonPrompt(replied, prompt || promoPrompt)) {
      return void await answer("⚠️ Nothing was done: this is not the bot's question. Press Reject on the request again.");
    }
    if (prompt) {
      const id = Number(prompt[1]);
      if (!text) return void await answer("⚠️ Send the reason as text, as a reply to the question.");
      if (await rejectAndTell(env, id, asReason(text), null, answer)) {
        await answer(`❌ Withdrawal #${id} rejected. The user got the reason and the refund.`);
      }
      return;
    }
    if (promoPrompt) return void await handlePromoReasonReply(message, env, Number(promoPrompt[1]), answer);
    const request = replied.text.match(/^[^\n]*Withdrawal #(\d+)/);
    if (!request) return;
    const id = Number(request[1]);
    const row = await env.DB.prepare("SELECT admin_message_id FROM withdrawals WHERE id = ?").bind(id).first();
    if (!row || row.admin_message_id !== replied.message_id) {
      return void await answer(`⚠️ Nothing was done: this is not the message of Withdrawal #${id}. If it is, press one of its buttons once, then reply again.`);
    }
    const reject = text.match(/^reject(?:\s+([\s\S]*))?$/i);
    if (reject) return void await rejectAndTell(env, id, asReason(reject[1] || "") || null, replied.message_id, answer);
    const txHash = parseTxHash(text);
    if (!txHash) return void await answer("⚠️ Invalid reply. Send the transaction hash, its Tonviewer / Tonscan link, or reject.");
    await approveWithdrawal(env, id, txHash, { fromStatus: "pending", messageId: replied.message_id, answer });
  } catch (e) {
    console.error("withdraw reply failed:", e?.message || e);
    await answer("⚠️ Something went wrong, try again.");
  }
}

// Approves a request with its TxID, once (from fromStatus: "pending" for a reply, "sending" for the Accept button), and tells the
// player once. One already approved only gets the new TxID. The TxID is saved: Payout proof links to it
async function approveWithdrawal(env, id, txHash, { fromStatus, messageId = null, answer, wallet = null }) {
  const approved = await env.DB.prepare(
    "UPDATE withdrawals SET status = 'approved', resolved_at = ?1, tx_hash = ?2 WHERE id = ?3 AND status = ?4 RETURNING *"
  ).bind(Date.now(), txHash, id, fromStatus).first();
  const row = approved ||
    await env.DB.prepare("UPDATE withdrawals SET tx_hash = ?1 WHERE id = ?2 AND status = 'approved' RETURNING *").bind(txHash, id).first();
  if (!row) {
    const current = await env.DB.prepare("SELECT status FROM withdrawals WHERE id = ?").bind(id).first();
    await answer(!current ? "⚠️ Withdrawal not found." : current.status === "sending" ? WITHDRAW_SENDING_TEXT : "⚠️ This withdrawal was rejected.");
    return;
  }
  const jobs = [editWithdrawAdminCopy(env, messageId || row.admin_message_id, "approved", row, { wallet })];
  if (approved) {
    jobs.push(sendMessage(env, row.telegram_id, {
      text:
        `✅ Withdrawal Successful\n\nYour withdrawal of ${usdtText(row.net_usdt)} USDT has been sent to your wallet.\n\n` +
        `🔗 TxID: ${txLinkHtml(txHash)}`,
      parse_mode: "HTML",
      link_preview_options: { is_disabled: true }
    }));
  }
  await Promise.all(jobs);
}

// Status change + refund in one batch: changes() is the row count of the status change just before it, so a request already
// processed is neither changed nor refunded again; returns the request row, or null when it was not pending
async function rejectWithdrawal(env, id) {
  const [rejected] = await env.DB.batch([
    env.DB.prepare("UPDATE withdrawals SET status = 'rejected', resolved_at = ?1 WHERE id = ?2 AND status = 'pending' RETURNING *")
      .bind(Date.now(), id),
    env.DB.prepare(
      `UPDATE users SET usdt = usdt + (SELECT amount_usdt FROM withdrawals WHERE id = ?1)
       WHERE telegram_id = (SELECT telegram_id FROM withdrawals WHERE id = ?1) AND changes() = 1`
    ).bind(id)
  ]);
  return rejected.results[0] || null;
}
async function rejectAndTell(env, id, reason, messageId, answer) {
  const row = await rejectWithdrawal(env, id);
  if (!row) {
    await answer(withdrawNotPendingText(await env.DB.prepare("SELECT status FROM withdrawals WHERE id = ?").bind(id).first()));
    return false;
  }
  await Promise.all([
    editWithdrawAdminCopy(env, messageId || row.admin_message_id, "rejected", row, { reason }),
    // plain text, so the reason shows exactly as the admin wrote it
    sendMessage(env, row.telegram_id, {
      text: reason
        ? `❌ Withdrawal Rejected\n\nYour withdrawal request could not be processed.\n\n📝 Reason: ${reason}\n\nYour balance has been refunded.`
        : `❌ Withdrawal Rejected\n\nYour withdrawal request could not be processed. Please try again later.\n\nYour balance has been refunded.`
    })
  ]);
  return true;
}

// --- The Accept button: sends the request from the bot wallet (WITHDRAW_WALLET_MNEMONIC) ---
// Requests up to WITHDRAW_AUTO_MAX_USDT get ✅ Accept and ❌ Reject on the admin's copy (bigger ones only Reject; they are paid by
// hand with a TxID reply). Accept asks to confirm; Yes moves the request to "sending" (so a reply cannot touch it meanwhile) and
// queues it in WithdrawSender, which sends one at a time: exactly net_usdt, with the comment WITHDRAW_AUTO_COMMENT, the network
// fee paid by the bot wallet in Gram. It then looks for the transfer on the chain: the USDT left → approved, as with a TxID reply;
// surely not sent → back to pending with the reason (Accept can be pressed again); not known → back to pending with Accept turned
// off, so it is never sent twice, and the admin checks the wallet
const WITHDRAW_AUTO_MAX_USDT = 500000; // 0.5 USDT
const WITHDRAW_AUTO_COMMENT = "LootRush";
// USDT on TON, a token with 6 decimals: the wallet asks its own USDT account to move the amount. The Gram sent along pays the
// network; what is not used comes back to the wallet. The reserve is for the wallet's own fee
const USDT_MASTER = "EQCxE6mUtQJKFnGfaROTKOt1lZbDiiX1kCixRv7Nw2Id_sDs";
const USDT_TRANSFER_NANO = 50000000n; // 0.05 Gram
const WITHDRAW_AUTO_FEE_RESERVE_NANO = 10000000n;
// the signed transfer is valid this long; after it (plus the margin below) it can no longer be sent. Meanwhile the wallet is
// checked every WITHDRAW_AUTO_POLL_MS. Once it has left the wallet, the USDT account has WITHDRAW_AUTO_USDT_MS to answer
const WITHDRAW_AUTO_VALID_S = 30;
const WITHDRAW_AUTO_SETTLE_S = 15;
const WITHDRAW_AUTO_USDT_MS = 120000;
const WITHDRAW_AUTO_POLL_MS = 5000;
const TONCENTER_URL = "https://toncenter.com/api";
const TONCENTER_TIMEOUT_MS = 10000;
// wallet v5r1 (W5) on mainnet, workchain 0, subwallet 0: its wallet id, and its code cell's hash and depth (only these two enter
// the address)
const W5R1_WALLET_ID = 2147483409;
const W5R1_CODE_HASH = "20834b7b72b112147e1b2fb457b84e74d1a30f04f737d4f62a668e9552d2b72f";
const W5R1_CODE_DEPTH = 6;

function withdrawCanAutoSend(row) {
  return row.net_usdt <= WITHDRAW_AUTO_MAX_USDT && !row.auto_send;
}
function withdrawAdminKeyboard(row) {
  const reject = { text: "❌ Reject", callback_data: `wd_rj_${row.id}` };
  return { inline_keyboard: [withdrawCanAutoSend(row) ? [{ text: "✅ Accept", callback_data: `wd_ac_${row.id}` }, reject] : [reject]] };
}

// The buttons on the admin's copy: wd_ac (Accept) asks to confirm, wd_yes sends, wd_back returns, wd_rj (Reject) asks for the
// reason. The webhook's secret (handleTelegram) proves that the press came from Telegram
async function handleWithdrawButton(cbq, env) {
  const match = String(cbq.data || "").match(/^wd_(ac|yes|back|rj)_(\d+)$/);
  if (!match) return;
  const say = (text) => answerButton(env, cbq.id, text);
  if (cbq.from.id !== ADMIN_TELEGRAM_ID) return void await say("⛔ Not authorized");
  const action = match[1];
  const id = Number(match[2]);
  const messageId = cbq.message && cbq.message.message_id;
  try {
    let row = await env.DB.prepare("SELECT * FROM withdrawals WHERE id = ?").bind(id).first();
    if (!row) return void await say("⚠️ Withdrawal not found");
    if (messageId && row.admin_message_id !== messageId) {
      await env.DB.prepare("UPDATE withdrawals SET admin_message_id = ? WHERE id = ?").bind(messageId, id).run();
      row = { ...row, admin_message_id: messageId };
    }
    const showPending = (note, keyboard = withdrawAdminKeyboard(row)) => editWithdrawAdminCopy(env, messageId, "pending", row, { note }, keyboard);
    if (row.status !== "pending") {
      await say(row.status === "sending" ? "⏳ Being sent right now" : row.status === "approved" ? "⚠️ Already approved" : "⚠️ Already rejected");
      if (row.status !== "sending") {
        await withdrawTelegramCall(env, "editMessageReplyMarkup", {
          chat_id: ADMIN_TELEGRAM_ID, message_id: messageId, reply_markup: { inline_keyboard: [] }
        });
      }
      return;
    }
    const amount = usdtText(row.net_usdt);
    if (action === "rj") {
      await sendMessage(env, ADMIN_TELEGRAM_ID, {
        text: `✍️ Reply with the reason to reject ${reasonPromptNumber("Withdrawal", id)}\n\n💵 ${amount} USDT · 🆔 ${row.telegram_id}\nThe user gets the reason and the refund.`,
        parse_mode: "HTML",
        link_preview_options: { is_disabled: true },
        reply_parameters: { message_id: messageId, allow_sending_without_reply: true },
        reply_markup: { force_reply: true, input_field_placeholder: "Reason" }
      });
      return void await say("✍️ Write the reason");
    }
    if (action === "back") {
      await showPending(null);
      return void await say("");
    }
    if (!withdrawCanAutoSend(row)) {
      await showPending(null);
      return void await say("⚠️ Send this one yourself and reply with the TxID");
    }
    if (action === "ac") {
      await showPending(`❓ <b>Send ${amount} USDT?</b>`, {
        inline_keyboard: [[{ text: "✅ Yes", callback_data: `wd_yes_${id}` }, { text: "↩️ Back", callback_data: `wd_back_${id}` }]]
      });
      return void await say("");
    }
    const missing = ["WITHDRAW_WALLET_MNEMONIC", "WITHDRAW_WALLET_ADDRESS"].filter((k) => !env[k]);
    if (missing.length) {
      await showPending(`⚠️ Not sent: ${missing.join(", ")} missing in Cloudflare`);
      return void await say("⚠️ Not sent: wallet settings missing");
    }
    const sending = await env.DB.prepare(
      "UPDATE withdrawals SET status = 'sending' WHERE id = ?1 AND status = 'pending' AND auto_send IS NULL AND net_usdt <= ?2 RETURNING *"
    ).bind(id, WITHDRAW_AUTO_MAX_USDT).first();
    if (!sending) return void await say("⚠️ Already processed");
    await editWithdrawAdminCopy(env, messageId, "sending", sending, { note: `⏳ Sending ${amount} USDT…` });
    let queued = false;
    try {
      const stub = env.WITHDRAW_SENDER.get(env.WITHDRAW_SENDER.idFromName("main"));
      const res = await stub.fetch("https://do/enqueue", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id })
      });
      queued = res.ok;
    } catch (e) {
      console.error("withdraw queue failed:", e?.message || e);
    }
    if (!queued) {
      // nothing was signed or sent: back to pending
      await env.DB.prepare("UPDATE withdrawals SET status = 'pending' WHERE id = ? AND status = 'sending'").bind(id).run();
      await showPending("⚠️ Not sent: the send could not start. Press Accept to try again");
      return void await say("⚠️ Not sent, try again");
    }
    await say("⏳ Sending…");
  } catch (e) {
    console.error("withdraw button failed:", e?.message || e);
    await say("⚠️ Something went wrong");
  }
}

// --- TON: cells, addresses and the W5 transfer (built here, without libraries) ---
function tonBuilder() {
  const bits = [];
  const refs = [];
  const b = {
    uint(value, n) {
      const v = BigInt(value);
      for (let i = n - 1; i >= 0; i--) bits.push(Number((v >> BigInt(i)) & 1n));
      return b;
    },
    bytes(u8) {
      for (const x of u8) b.uint(x, 8);
      return b;
    },
    // VarUInteger 16 (Grams)
    coins(value) {
      const v = BigInt(value);
      let len = 0;
      while ((v >> BigInt(8 * len)) > 0n) len++;
      b.uint(len, 4);
      if (len) b.uint(v, 8 * len);
      return b;
    },
    // MsgAddressInt addr_std, no anycast
    address(a) {
      return b.uint(2, 2).uint(0, 1).uint(BigInt.asUintN(8, BigInt(a.wc)), 8).bytes(a.hash);
    },
    ref(cell) {
      refs.push(cell);
      return b;
    },
    // another cell's bits and refs, appended
    append(cell) {
      bits.push(...cell.bits);
      refs.push(...cell.refs);
      return b;
    },
    end() {
      if (bits.length > 1023 || refs.length > 4) throw new Error("cell overflow");
      return { bits, refs };
    }
  };
  return b;
}
function tonCellData(cell) {
  const n = cell.bits.length;
  const out = new Uint8Array(Math.ceil(n / 8));
  cell.bits.forEach((bit, i) => { if (bit) out[i >> 3] |= 0x80 >> (i & 7); });
  if (n % 8) out[n >> 3] |= 0x80 >> (n % 8);
  return out;
}
function concatBytes(parts) {
  const out = new Uint8Array(parts.reduce((sum, p) => sum + p.length, 0));
  let offset = 0;
  for (const p of parts) { out.set(p, offset); offset += p.length; }
  return out;
}
function hexToBytes(hex) {
  return Uint8Array.from(hex.match(/../g).map((h) => parseInt(h, 16)));
}
function bytesToHex(u8) {
  return Array.from(u8, (x) => x.toString(16).padStart(2, "0")).join("");
}
// The cell's representation hash (ordinary cells); a cell given only as { hash, depth } is used as is
async function tonCellHash(cell) {
  if (cell.hash) return cell.hash;
  let depth = 0;
  for (const r of cell.refs) {
    await tonCellHash(r);
    depth = Math.max(depth, r.depth + 1);
  }
  const n = cell.bits.length;
  const repr = concatBytes([
    Uint8Array.from([cell.refs.length, Math.floor(n / 8) + Math.ceil(n / 8)]),
    tonCellData(cell),
    ...cell.refs.map((r) => Uint8Array.from([r.depth >> 8, r.depth & 255])),
    ...cell.refs.map((r) => r.hash)
  ]);
  cell.depth = depth;
  cell.hash = new Uint8Array(await crypto.subtle.digest("SHA-256", repr));
  return cell.hash;
}
function crc32c(bytes) {
  let crc = 0xffffffff;
  for (const x of bytes) {
    crc ^= x;
    for (let k = 0; k < 8; k++) crc = crc & 1 ? (crc >>> 1) ^ 0x82f63b78 : crc >>> 1;
  }
  return (crc ^ 0xffffffff) >>> 0;
}
// Bag of cells with one root and a CRC32C, as base64
async function tonBocBase64(root) {
  await tonCellHash(root);
  const order = [];
  const seen = new Set();
  const visit = (cell) => {
    const key = bytesToHex(cell.hash);
    if (seen.has(key)) return;
    seen.add(key);
    cell.refs.forEach(visit);
    order.push(cell);
  };
  visit(root);
  order.reverse(); // the root first, every cell before the cells it refers to
  const index = new Map(order.map((cell, i) => [bytesToHex(cell.hash), i]));
  const byteLen = (v) => { let n = 1; while (v >= 256 ** n) n++; return n; };
  const sizeBytes = byteLen(order.length);
  const num = (v, n) => Array.from({ length: n }, (_, i) => Number((BigInt(v) >> BigInt(8 * (n - 1 - i))) & 255n));
  const cellsData = concatBytes(order.map((cell) => {
    const n = cell.bits.length;
    return concatBytes([
      Uint8Array.from([cell.refs.length, Math.floor(n / 8) + Math.ceil(n / 8)]),
      tonCellData(cell),
      Uint8Array.from(cell.refs.flatMap((r) => num(index.get(bytesToHex(r.hash)), sizeBytes)))
    ]);
  }));
  const offBytes = byteLen(cellsData.length);
  const head = concatBytes([
    Uint8Array.from([0xb5, 0xee, 0x9c, 0x72, 0x40 | sizeBytes, offBytes]),
    Uint8Array.from([...num(order.length, sizeBytes), ...num(1, sizeBytes), ...num(0, sizeBytes)]),
    Uint8Array.from([...num(cellsData.length, offBytes), ...num(0, sizeBytes)]),
    cellsData
  ]);
  const crc = crc32c(head);
  const boc = concatBytes([head, Uint8Array.from([crc & 255, (crc >>> 8) & 255, (crc >>> 16) & 255, crc >>> 24])]);
  let bin = "";
  for (const x of boc) bin += String.fromCharCode(x);
  return btoa(bin);
}
// The root cell of a bag of cells (base64), as { data, bits, refs }; throws on anything but ordinary cells
function tonCellFromBoc(base64) {
  const b = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  let at = 0;
  const num = (n) => {
    if (at + n > b.length) throw new Error("the bag of cells is cut off");
    let v = 0;
    while (n--) v = v * 256 + b[at++];
    return v;
  };
  if (num(4) !== 0xb5ee9c72) throw new Error("not a bag of cells");
  const flags = num(1);
  const sizeBytes = flags & 7;
  const offBytes = num(1);
  const count = num(sizeBytes);
  const roots = num(sizeBytes);
  num(sizeBytes); // absent cells
  num(offBytes);  // size of the cells
  const root = num(sizeBytes);
  at += (roots - 1) * sizeBytes + (flags & 0x80 ? count * offBytes : 0); // the other roots, the index
  const cells = [];
  for (let i = 0; i < count; i++) {
    const refs = num(1);
    if (refs > 4) throw new Error("not an ordinary cell");
    const size = num(1);
    const data = b.subarray(at, at + Math.ceil(size / 2));
    at += data.length;
    // an odd size: the last byte ends with a 1 and zeros that are not part of the data
    const last = data[data.length - 1];
    const bits = data.length * 8 - (size % 2 ? 32 - Math.clz32(last & -last) : 0);
    cells.push({ data, bits, refs: Array.from({ length: refs }, () => num(sizeBytes)) });
  }
  for (const cell of cells) cell.refs = cell.refs.map((i) => cells[i]);
  return cells[root];
}
// Reads a cell from its start; throws past its end
function tonReader(cell) {
  let at = 0;
  let ref = 0;
  const r = {
    left: () => cell.bits - at,
    uint(n) {
      if (at + n > cell.bits) throw new Error("cell underflow");
      let v = 0n;
      for (; n > 0; n--, at++) v = (v << 1n) | BigInt((cell.data[at >> 3] >> (7 - (at & 7))) & 1);
      return v;
    },
    ref() {
      if (ref >= cell.refs.length) throw new Error("cell underflow");
      return cell.refs[ref++];
    },
    // UTF-8 text to the end, going on in the next cell when it is long; at most about max bytes
    text(max) {
      const bytes = [];
      for (;;) {
        while (r.left() >= 8 && bytes.length < max) bytes.push(Number(r.uint(8)));
        if (bytes.length >= max || ref >= cell.refs.length) return new TextDecoder().decode(Uint8Array.from(bytes));
        cell = r.ref();
        at = ref = 0;
        max--; // empty cells cannot make it go on for ever
      }
    }
  };
  return r;
}
function crc16(bytes) {
  let crc = 0;
  for (const x of bytes) {
    crc ^= x << 8;
    for (let k = 0; k < 8; k++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
  }
  return crc;
}
// A TON address on workchain 0 or -1 (user-friendly, with its checksum, or raw "0:<hex>") → { wc, hash }, or null
function parseTonAddress(text) {
  const s = String(text || "").trim();
  const raw = s.match(/^(0|-1):([0-9a-fA-F]{64})$/);
  if (raw) return { wc: Number(raw[1]), hash: hexToBytes(raw[2].toLowerCase()) };
  if (!/^[A-Za-z0-9+/_-]{48}$/.test(s)) return null;
  let bin;
  try {
    bin = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
  } catch (e) {
    return null;
  }
  const b = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  if (b.length !== 36 || ((b[0] & 0x7f) !== 0x11 && (b[0] & 0x7f) !== 0x51)) return null;
  if (crc16(b.subarray(0, 34)) !== ((b[34] << 8) | b[35])) return null;
  if (b[1] !== 0 && b[1] !== 0xff) return null;
  return { wc: b[1] === 0xff ? -1 : 0, hash: b.slice(2, 34) };
}
function sameTonAddress(a, b) {
  return !!a && !!b && a.wc === b.wc && bytesToHex(a.hash) === bytesToHex(b.hash);
}
async function hmacSha512(key, data) {
  const k = await crypto.subtle.importKey("raw", key, { name: "HMAC", hash: "SHA-512" }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", k, data));
}
// The bot wallet's keys from its words: BIP-39 seed, then SLIP-0010 ed25519 m/44'/607'/0' (Tonkeeper multichain).
// Kept in memory while this instance lives, so the next send does not spend CPU on them again
let withdrawKeysMemo = { words: null, keys: null };
async function withdrawWalletKeys(env) {
  const words = String(env.WITHDRAW_WALLET_MNEMONIC || "").trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length !== 12 && words.length !== 24) throw new Error("the wallet words must be 12 or 24 words");
  const phrase = words.join(" ");
  if (withdrawKeysMemo.words === phrase) return withdrawKeysMemo.keys;
  const enc = new TextEncoder();
  const password = await crypto.subtle.importKey("raw", enc.encode(phrase.normalize("NFKD")), "PBKDF2", false, ["deriveBits"]);
  const seed = new Uint8Array(await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-512", salt: enc.encode("mnemonic"), iterations: 2048 }, password, 512
  ));
  let node = await hmacSha512(enc.encode("ed25519 seed"), seed);
  for (const index of [44, 607, 0]) {
    const data = new Uint8Array(37);
    data.set(node.subarray(0, 32), 1);
    new DataView(data.buffer).setUint32(33, (index | 0x80000000) >>> 0);
    node = await hmacSha512(node.slice(32), data);
  }
  const pkcs8 = concatBytes([hexToBytes("302e020100300506032b657004220420"), node.subarray(0, 32)]);
  const privateKey = await crypto.subtle.importKey("pkcs8", pkcs8, { name: "Ed25519" }, true, ["sign"]);
  const jwk = await crypto.subtle.exportKey("jwk", privateKey);
  const publicKey = Uint8Array.from(atob(jwk.x.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
  withdrawKeysMemo = { words: phrase, keys: { privateKey, publicKey } };
  return withdrawKeysMemo.keys;
}
// The W5 (v5r1) wallet address of this public key
async function w5r1Address(publicKey) {
  const data = tonBuilder().uint(1, 1).uint(0, 32).uint(W5R1_WALLET_ID, 32).bytes(publicKey).uint(0, 1).end();
  const code = { hash: hexToBytes(W5R1_CODE_HASH), depth: W5R1_CODE_DEPTH };
  // StateInit: no split_depth, no special, code, data, no library
  const stateInit = tonBuilder().uint(0, 1).uint(0, 1).uint(1, 1).uint(1, 1).uint(0, 1).ref(code).ref(data).end();
  return { wc: 0, hash: await tonCellHash(stateInit) };
}

// The signed external message (BOC, base64) that makes the W5 wallet ask its USDT account (usdtWallet) to move `usdt` to dest,
// with the comment; send mode 3 (the fee paid on top, errors ignored as W5 requires for signed messages). Its two hashes find
// it on the chain later: request, the body that reaches the USDT account (unique by queryId), and signed, the body of the message
async function buildUsdtTransfer(keys, wallet, seqno, validUntil, usdtWallet, dest, usdt, queryId, comment) {
  const note = tonBuilder().uint(0, 32).bytes(new TextEncoder().encode(comment)).end();
  const request = tonBuilder()
    .uint(0x0f8a7ea5, 32)        // transfer (TEP-74)
    .uint(queryId, 64)
    .coins(usdt)
    .address(dest)
    .address(wallet)             // the Gram that is left comes back to the bot wallet
    .uint(0, 1)                  // no custom payload
    .coins(1)                    // 1 nano goes with the comment, so the receiver sees it
    .uint(1, 1).ref(note)
    .end();
  const message = tonBuilder()
    .uint(0, 1)                  // int_msg_info
    .uint(1, 1)                  // ihr_disabled
    .uint(1, 1)                  // bounce: refused by the USDT account, the Gram comes back
    .uint(0, 1)                  // bounced
    .uint(0, 2)                  // src: addr_none (the wallet's own)
    .address(usdtWallet)
    .coins(USDT_TRANSFER_NANO)
    .uint(0, 1)                  // no other currencies
    .coins(0).coins(0)           // ihr_fee, fwd_fee
    .uint(0, 64).uint(0, 32)     // created_lt, created_at
    .uint(0, 1)                  // no init
    .uint(1, 1).ref(request)     // the body, in its own cell
    .end();
  const outList = tonBuilder().ref({ bits: [], refs: [] }).uint(0x0ec3c86d, 32).uint(3, 8).ref(message).end();
  const signing = tonBuilder()
    .uint(0x7369676e, 32)        // auth_signed_external
    .uint(W5R1_WALLET_ID, 32)
    .uint(validUntil, 32)
    .uint(seqno, 32)
    .uint(1, 1).ref(outList)     // the actions
    .uint(0, 1)                  // no extended actions
    .end();
  const signature = new Uint8Array(await crypto.subtle.sign("Ed25519", keys.privateKey, await tonCellHash(signing)));
  const body = tonBuilder().append(signing).bytes(signature).end();
  const external = tonBuilder()
    .uint(2, 2)                  // ext_in_msg_info
    .uint(0, 2)                  // src: addr_none
    .address(wallet)
    .coins(0)                    // import_fee
    .uint(0, 1)                  // no init
    .uint(0, 1)                  // body here
    .append(body)
    .end();
  return { boc: await tonBocBase64(external), request: bytesToHex(await tonCellHash(request)), signed: bytesToHex(await tonCellHash(body)) };
}

// toncenter (TONCENTER_API_KEY raises its limit); a rate limit is retried once. Returns { status, data }
async function toncenterFetch(env, path, body) {
  for (let attempt = 0; ; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TONCENTER_TIMEOUT_MS);
    let res, data = null;
    try {
      const headers = { "Content-Type": "application/json" };
      if (env.TONCENTER_API_KEY) headers["X-API-Key"] = env.TONCENTER_API_KEY;
      res = await fetch(TONCENTER_URL + path, {
        method: body ? "POST" : "GET",
        headers,
        body: body ? JSON.stringify(body) : undefined,
        signal: controller.signal
      });
      try { data = await res.json(); } catch (e) {   }
    } finally {
      clearTimeout(timer);
    }
    if (res.status === 429 && attempt === 0) {
      await new Promise((resolve) => setTimeout(resolve, 1200));
      continue;
    }
    return { status: res.status, data };
  }
}
// API v2: returns result, throws on failure
async function toncenterCall(env, path, body) {
  const { status, data } = await toncenterFetch(env, "/v2" + path, body);
  if (data && data.ok) return data.result;
  throw new Error((data && data.error) || `toncenter HTTP ${status}`);
}
// The wallet's seqno (it goes up by one with every transfer the wallet sends)
async function readWalletSeqno(env, walletRaw) {
  const got = await toncenterCall(env, "/runGetMethod", { address: walletRaw, method: "seqno", stack: [] });
  const top = got && got.exit_code === 0 && got.stack && got.stack[0];
  if (!top || top[0] !== "num") throw new Error("the bot wallet's seqno could not be read");
  return Number(BigInt(top[1]));
}

// The address of the bot wallet's USDT account (raw), or null when it has none yet; it never changes, so it is kept in storage
async function usdtWalletOf(env, storage, walletRaw) {
  const key = "usdt_wallet:" + walletRaw;
  const kept = await storage.get(key);
  if (kept) return kept;
  const { status, data } = await toncenterFetch(env, "/v3/jetton/wallets?owner_address=" + encodeURIComponent(walletRaw) +
    "&jetton_address=" + encodeURIComponent(USDT_MASTER) + "&limit=1");
  if (!data || !Array.isArray(data.jetton_wallets)) throw new Error((data && data.error) || `toncenter HTTP ${status}`);
  const found = data.jetton_wallets.find((w) => sameTonAddress(parseTonAddress(w.owner), parseTonAddress(walletRaw)) &&
    sameTonAddress(parseTonAddress(w.jetton), parseTonAddress(USDT_MASTER)));
  const address = found && parseTonAddress(found.address);
  if (!address) return null;
  const raw = "0:" + bytesToHex(address.hash);
  await storage.put(key, raw);
  return raw;
}
// The USDT (millionths) in that account
async function readUsdtBalance(env, usdtWalletRaw) {
  const got = await toncenterCall(env, "/runGetMethod", { address: usdtWalletRaw, method: "get_wallet_data", stack: [] });
  const top = got && got.exit_code === 0 && got.stack && got.stack[0];
  if (!top || top[0] !== "num") throw new Error("the bot wallet's USDT could not be read");
  return BigInt(top[1]);
}
function formatNanoGram(nano) {
  return (Number(nano) / 1e9).toFixed(3);
}
// Everything before sending: the words give WITHDRAW_WALLET_ADDRESS, the wallet is active with enough USDT, and Gram for the
// fee; then the signed transfer. { ok: false, reason } means nothing was sent
async function prepareWithdrawAutoSend(env, storage, row) {
  const fail = (reason) => ({ ok: false, reason });
  const dest = parseTonAddress(row.address);
  if (!dest || dest.wc !== 0) return fail("the address is not a valid TON address");
  let keys;
  try {
    keys = await withdrawWalletKeys(env);
  } catch (e) {
    return fail("WITHDRAW_WALLET_MNEMONIC is not valid (" + (e?.message || e) + ")");
  }
  const wallet = await w5r1Address(keys.publicKey);
  if (!sameTonAddress(wallet, parseTonAddress(env.WITHDRAW_WALLET_ADDRESS))) {
    return fail("Wallet not matched: the words do not give the address in WITHDRAW_WALLET_ADDRESS");
  }
  if (sameTonAddress(wallet, dest)) return fail("the address is the bot wallet itself");
  if (!(row.net_usdt > 0) || row.net_usdt > WITHDRAW_AUTO_MAX_USDT) return fail("the amount can't be sent automatically");
  const amount = BigInt(row.net_usdt);
  const walletRaw = "0:" + bytesToHex(wallet.hash);
  let info, seqno, gram, usdt, usdtWallet;
  try {
    // the seqno before the last transaction (info): one that another bot sends in between is then never counted twice
    seqno = await readWalletSeqno(env, walletRaw);
    info = await toncenterCall(env, "/getAddressInformation?address=" + encodeURIComponent(walletRaw));
    if (info.state !== "active") return fail("the bot wallet is not active yet: send any small amount from it once in Tonkeeper");
    gram = BigInt(info.balance || 0);
    if (gram < USDT_TRANSFER_NANO + WITHDRAW_AUTO_FEE_RESERVE_NANO) {
      return fail(`not enough Gram in the bot wallet for the network fee (it has ${formatNanoGram(gram)}, keep at least 0.06)`);
    }
    usdtWallet = await usdtWalletOf(env, storage, walletRaw);
    if (!usdtWallet) return fail("the bot wallet has no USDT");
    usdt = await readUsdtBalance(env, usdtWallet);
    if (usdt < amount) return fail(`not enough USDT in the bot wallet (it has ${(Number(usdt) / 1e6).toFixed(2)})`);
  } catch (e) {
    return fail("network error (" + (e?.message || e) + ")");
  }
  const startedAt = Date.now();
  const validUntil = Math.floor(startedAt / 1000) + WITHDRAW_AUTO_VALID_S;
  const queryId = BigInt(row.id) * 4294967296n + BigInt(validUntil); // another one every time it is sent
  const { boc, request, signed } = await buildUsdtTransfer(
    keys, wallet, seqno, validUntil, parseTonAddress(usdtWallet), dest, amount, queryId, WITHDRAW_AUTO_COMMENT
  );
  return {
    ok: true,
    boc,
    attempt: {
      seqno, validUntil, request, signed, wallet: walletRaw, usdtWallet, lastLt: String(info.last_transaction_id.lt),
      walletAfter: `${(Math.floor(Number(usdt - amount) / 1e4) / 100).toFixed(2)} USDT · ${formatNanoGram(gram)} Gram`
    }
  };
}
// The transactions of an address after lt, newest first. toncenter's ordinary nodes no longer have the old ones, and fail the whole
// request when they reach one (to_lt keeps them from going further back than needed): the nodes with the full history answer then
const TRANSACTIONS_LIMIT = 10;
async function transactionsAfter(env, address, lt) {
  const path = "/getTransactions?address=" + encodeURIComponent(address) + `&limit=${TRANSACTIONS_LIMIT}&to_lt=${lt}&archival=`;
  let txs;
  try {
    txs = await toncenterCall(env, path + "false");
  } catch (e) {
    txs = await toncenterCall(env, path + "true");
  }
  return (txs || []).filter((tx) => BigInt(tx.transaction_id.lt) > BigInt(lt));
}
// Our transfer among the bot wallet's transactions made since we signed: { txHash } it left the wallet; { notSent } it surely did
// not and never will, with the reason; {} not seen (yet). Throws when toncenter can't be read
async function findWithdrawAutoTx(env, attempt, afterDeadline) {
  // read before the transactions, so that its last one must be among them
  const now = afterDeadline ? await toncenterCall(env, "/getAddressInformation?address=" + encodeURIComponent(attempt.wallet)) : null;
  const newer = await transactionsAfter(env, attempt.wallet, attempt.lastLt);
  let others = 0;
  let unsure = false;
  for (const tx of newer) {
    const out = tx.out_msgs || [];
    if (out.some((m) => parseTxHash(m.body_hash) === attempt.request)) return { txHash: parseTxHash(tx.transaction_id.hash) };
    // the wallet took our message but sent nothing
    if (tx.in_msg && parseTxHash(tx.in_msg.body_hash) === attempt.signed && !out.length) {
      return { notSent: "the bot wallet could not send it (check its Gram)" };
    }
    if (tx.in_msg && !tx.in_msg.source) others++;
    if (out.some((m) => sameTonAddress(parseTonAddress(m.destination), parseTonAddress(attempt.usdtWallet)))) unsure = true;
  }
  if (!afterDeadline) return {};
  // "Not sent" lets Accept be pressed again, so it needs proof: the wallet as it was after our transfer had expired (a toncenter
  // node can be behind the network, and would not show a transfer that went), and all its transactions up to then without ours
  const lastLt = BigInt(now.last_transaction_id.lt);
  if (!(Number(now.sync_utime) > attempt.validUntil)) throw new Error("its data is behind the network");
  if (lastLt > BigInt(attempt.lastLt) && !newer.some((tx) => BigInt(tx.transaction_id.lt) >= lastLt)) throw new Error("the latest transactions are missing");
  if (newer.length >= TRANSACTIONS_LIMIT || unsure) {
    return { unknown: "the bot wallet sent other transfers at the same moment, and this one was not found among them" };
  }
  // the same wallet pays for another bot too: its transfer can take our turn
  return {
    notSent: others ? "the wallet was sending another transfer at the same moment"
      : "the network did not accept it" + (attempt.sendError ? ` (${attempt.sendError})` : "")
  };
}
// The answer of the USDT account to our request: true it moved the USDT, false it refused (nothing left), null not seen yet
async function usdtMoved(env, attempt) {
  // logical times only grow along a transfer, so what the wallet had before it is also the limit here
  const tx = (await transactionsAfter(env, attempt.usdtWallet, attempt.lastLt)).find((t) => t.in_msg && parseTxHash(t.in_msg.body_hash) === attempt.request);
  if (!tx) return null;
  // moved: it sends on to the receiver's USDT account; refused: the Gram goes back to the bot wallet
  return (tx.out_msgs || []).some((m) => m.destination && !sameTonAddress(parseTonAddress(m.destination), parseTonAddress(attempt.wallet)));
}
async function finishWithdrawAutoFailed(env, row, reason) {
  const w = await env.DB.prepare("UPDATE withdrawals SET status = 'pending' WHERE id = ? AND status = 'sending' RETURNING *").bind(row.id).first() || row;
  await editWithdrawAdminCopy(env, w.admin_message_id, "pending", w, { note: `⚠️ Not sent: ${escapeHtml(reason)}` }, withdrawAdminKeyboard(w));
  await withdrawAdminNotice(env, w,
    `⚠️ Auto-send failed for request #${w.id}\n${reason}\n\nNothing was sent. Press Accept to try again, or send it yourself and reply to the request with the TxID.`);
}
async function finishWithdrawAutoUnknown(env, row, detail) {
  const w = await env.DB.prepare(
    "UPDATE withdrawals SET status = 'pending', auto_send = 'unknown' WHERE id = ? AND status IN ('sending', 'pending') RETURNING *"
  ).bind(row.id).first() || { ...row, auto_send: "unknown" };
  await editWithdrawAdminCopy(env, w.admin_message_id, "pending", w,
    { note: "⚠️ Auto-send result unknown: check the bot wallet on Tonviewer first. Accept is off for this request" }, withdrawAdminKeyboard(w));
  await withdrawAdminNotice(env, w,
    `⚠️ Auto-send result unknown for request #${w.id}\n${detail}\n\nCheck the bot wallet on Tonviewer:\n• Sent: reply to the request with its TxID\n• Not sent: send it yourself and reply with the TxID, or reject it\n\nAccept is turned off for this request, so it is never sent twice.`);
}
// One step of the queued request; returns true when it is finished, false when the next step is due in WITHDRAW_AUTO_POLL_MS.
// Each step is its own alarm run, so every run stays small: the first checks, signs and sends; each later one looks once for the
// transfer, first leaving the wallet, then moving the USDT. The attempt is saved before sending, so a run that stops in the middle
// continues by looking for the transfer and never signs a second one
async function stepWithdrawAutoSend(env, storage, withdrawalId) {
  const row = await env.DB.prepare("SELECT * FROM withdrawals WHERE id = ?").bind(withdrawalId).first();
  const key = "attempt:" + withdrawalId;
  const attempt = await storage.get(key);
  if (!row || row.status !== "sending") {
    // back to pending although it was signed (the button got no answer from the queue): it may have been sent, so Accept goes off
    if (attempt && row && row.status === "pending" && !row.auto_send) {
      await finishWithdrawAutoUnknown(env, row, "it may have been sent, although the button said it was not");
    }
    return true;
  }
  if (!attempt) {
    const prepared = await prepareWithdrawAutoSend(env, storage, row);
    if (!prepared.ok) {
      await finishWithdrawAutoFailed(env, row, prepared.reason);
      return true;
    }
    await storage.put(key, prepared.attempt);
    try {
      await toncenterCall(env, "/sendBoc", { boc: prepared.boc });
    } catch (e) {
      // it may still have reached the network: the chain decides in the next steps
      await storage.put(key, { ...prepared.attempt, sendError: String(e?.message || e) });
    }
    return false;
  }
  const afterDeadline = Date.now() >= (attempt.txHash ? attempt.answerBy : (attempt.validUntil + WITHDRAW_AUTO_SETTLE_S) * 1000);
  let moved = null;
  try {
    if (!attempt.txHash) {
      const found = await findWithdrawAutoTx(env, attempt, afterDeadline);
      if (found.notSent) {
        await finishWithdrawAutoFailed(env, row, found.notSent);
        return true;
      }
      if (found.unknown) {
        await finishWithdrawAutoUnknown(env, row, found.unknown);
        return true;
      }
      if (found.txHash) await storage.put(key, { ...attempt, txHash: found.txHash, answerBy: Date.now() + WITHDRAW_AUTO_USDT_MS, lateErrors: 0 });
      return false;
    }
    moved = await usdtMoved(env, attempt);
    if (moved === null && afterDeadline) {
      await finishWithdrawAutoUnknown(env, row, `the transfer left the bot wallet, but the USDT did not answer in time\nTxID: ${attempt.txHash}`);
      return true;
    }
  } catch (e) {
    // toncenter could not be read: tried again in the next step; after the deadline, 3 failures make it unknown
    const errors = (attempt.lateErrors || 0) + (afterDeadline ? 1 : 0);
    if (errors >= 3) {
      await finishWithdrawAutoUnknown(env, row, `toncenter could not be reached (${e?.message || e})${attempt.txHash ? `\nIt left the bot wallet. TxID: ${attempt.txHash}` : ""}`);
      return true;
    }
    await storage.put(key, { ...attempt, lateErrors: errors });
    return false;
  }
  if (moved === null) return false;
  if (moved === false) {
    await finishWithdrawAutoFailed(env, row, "the USDT account refused the transfer (check the USDT in the bot wallet)");
    return true;
  }
  await approveWithdrawal(env, withdrawalId, attempt.txHash, {
    fromStatus: "sending",
    answer: (text) => withdrawAdminNotice(env, row, text),
    wallet: attempt.walletAfter
  });
  return true;
}

// WithdrawSender (Durable Object, one instance): the queue of accepted requests, sent one at a time by its alarm,
// one small step per alarm run
export class WithdrawSender {
  constructor(state, env) {
    this.state = state;
    this.env = env;
    this.running = false;
  }
  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname !== "/enqueue" || request.method !== "POST") return new Response("not found", { status: 404 });
    const { id } = await request.json();
    const queue = (await this.state.storage.get("queue")) || [];
    queue.push(id); // also when it is still first in the queue: its last send is just ending, and this is a new one
    await this.state.storage.put("queue", queue);
    if (!(await this.state.storage.getAlarm())) await this.state.storage.setAlarm(Date.now());
    return jsonResponse({ ok: true });
  }
  // one step of the first queued request per run (see stepWithdrawAutoSend); the next request starts once it is done
  async alarm() {
    if (this.running) return;
    this.running = true;
    try {
      const storage = this.state.storage;
      const queue = (await storage.get("queue")) || [];
      if (!queue.length) return;
      const id = queue[0];
      const alarmIn = (ms) => storage.setAlarm(Date.now() + ms);
      // runs of this request that stopped in a row (an error, a restart or a limit; counted before the run, cleared
      // after a normal step). After 3 it is let go: with an attempt saved it may have been sent, so it is marked
      // unknown; without one nothing was sent
      const stops = ((await storage.get("stops:" + id)) || 0) + 1;
      await storage.put("stops:" + id, stops);
      let done;
      if (stops > 3) {
        try {
          const row = await this.env.DB.prepare("SELECT * FROM withdrawals WHERE id = ?").bind(id).first();
          if (row && row.status === "sending") {
            const finish = await storage.get("attempt:" + id) ? finishWithdrawAutoUnknown : finishWithdrawAutoFailed;
            await finish(this.env, row, "the send stopped 3 times");
          }
        } catch (e) {
          // the database cannot be reached: kept until it can, or the request would stay in "sending" for ever
          console.error("withdraw auto-send not finished:", id, e?.message || e);
          await alarmIn(60000);
          return;
        }
        done = true;
      } else {
        try {
          done = await stepWithdrawAutoSend(this.env, storage, id);
          await storage.put("stops:" + id, 0);
        } catch (e) {
          console.error("withdraw auto-send step failed:", id, e?.message || e);
          await alarmIn(10000);
          return;
        }
      }
      if (!done) {
        await alarmIn(WITHDRAW_AUTO_POLL_MS);
        return;
      }
      const rest = ((await storage.get("queue")) || []).slice(1);
      await storage.put("queue", rest);
      await storage.delete(["attempt:" + id, "stops:" + id]);
      if (rest.length) await storage.setAlarm(Date.now());
    } finally {
      this.running = false;
    }
  }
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

// --- Advertise (the orders are the same as in MinerX-Realm) ---
// Players pay USDT (the deposited part first, like VIP) for a task in Tasks → Exclusive, a post in the news channel, or a message
// from the bot to every player. An order is paid when it is made, waits for the admin (a bot message with Approve / Reject, and
// Users Promo Orders in the admin panel) and is refunded in full when rejected. Every text is plain: the bot messages escape it
// and the app shows it as text. An order with a vip_free_task_date is the free task of a paid VIP (/api/vip/task); its price is 0.
// Prices are millionths of a USDT
const PROMO_TASK_PRICE_PER_100 = 300000;
const PROMO_TASK_REWARD = 10;
const PROMO_TASK_MIN_EXECUTIONS = 100;
const PROMO_TASK_MAX_EXECUTIONS = 100000;
const PROMO_VIP_EXECUTIONS = 100; // the free task of a paid VIP
const PROMO_MAX_PENDING = 3;
const PROMO_ORDERS_ROWS = 10; // the latest ones, shown in My Orders
const PROMO_TASK_TITLE_MAX = 20;
const PROMO_TASK_DESCRIPTION_MAX = 30;
const PROMO_LINK_MAX = 256;
const PROMO_REASON_MAX = 200;
const PROMO_REASON_PROMPT_PATTERN = /^✍️ Reply with the reason to reject Promo Order #(\d+)/;
// Channel post: a post in the news channel (an optional image, a title, the text, an optional link button). The
// caption is the title, the text and "#ad" (100 + 800 + 7 characters, under Telegram's 1024 for a photo caption);
// the lengths are counted like Telegram and the form's maxlength count them (UTF-16 units)
const PROMO_POST_PRICE = 3000000;
const PROMO_POST_TITLE_MAX = 100;
const PROMO_POST_TEXT_MAX = 800;
const PROMO_BUTTON_TEXT_MAX = 20;
const PROMO_IMAGE_MAX_BYTES = 1024 * 1024;
// Bot broadcast: a message (a title, the text, "#ad" and an optional link button, no image) the bot sends to every
// player. Approved, it waits in the admin's Broadcast screen (Paid ads) and is sent from there by BroadcastSender;
// stopped with Cancel it goes back to approved, and a later send reaches only the players it has not reached yet.
// 100 + 3500 + 7 characters, under Telegram's 4096 for a message
const PROMO_BROADCAST_PRICE = 3000000;
const PROMO_BROADCAST_TEXT_MAX = 3500;
// a post Telegram did not answer for (it may or may not be in the channel) can be approved again after this long
const PROMO_PUBLISH_RETRY_MS = 2 * 60 * 1000;
const PROMO_TELEGRAM_TIMEOUT_MS = 15000;

function promoTaskPrice(executions) {
  return Math.round(executions * PROMO_TASK_PRICE_PER_100 / 100);
}
// one line of plain text: control and direction characters become spaces, runs of spaces one space (the joiners that
// emoji and Persian words need are kept). null when it is longer than max
function promoCleanLine(value, max) {
  if (typeof value !== "string") return "";
  const text = value.replace(/[\u0000-\u001f\u007f-\u009f\u200b\u200e\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g, " ")
    .replace(/\s+/g, " ").trim();
  return Array.from(text).length > max ? null : text;
}
// any https:// link with a real host (no spaces, no user:password@)
function promoCleanLink(value) {
  if (typeof value !== "string") return null;
  const link = value.trim();
  if (!link || link.length > PROMO_LINK_MAX || /\s/.test(link) || !/^https:\/\//i.test(link)) return null;
  let url;
  try {
    url = new URL(link);
  } catch (e) {
    return null;
  }
  if (url.protocol !== "https:" || !url.hostname.includes(".") || url.username || url.password) return null;
  return link;
}
// several lines of plain text: control and direction characters become spaces (line breaks stay), each line's runs of
// spaces one space, at most one empty line in a row. null when it is longer than max (UTF-16 units, as Telegram counts)
function promoCleanText(value, max) {
  if (typeof value !== "string") return "";
  const text = value.replace(/\r\n?/g, "\n")
    .replace(/[\u0000-\u0009\u000b-\u001f\u007f-\u009f\u200b\u200e\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g, " ")
    .split("\n").map((line) => line.replace(/\s+/g, " ").trim()).join("\n")
    .replace(/\n{3,}/g, "\n\n").trim();
  return text.length > max ? null : text;
}
function promoNumber(x) {
  return Math.round(Number(x) || 0).toLocaleString("en-US");
}
// what the app shows for an order: review (pending, or a post being published), rejected, and then for a task active
// (its task is open), completed or ended (the admin deleted the task before it was completed), for a post published,
// for a broadcast approved (waiting to be sent), sending or sent
function promoOrderView(o) {
  let state = o.status === "pending" || o.status === "publishing" ? "review" : o.status === "rejected" ? "rejected"
    : o.type === "post" ? "published"
    : o.type === "broadcast" ? (o.status === "sending" || o.status === "sent" ? o.status : "approved")
    : o.status === "completed" ? "completed" : "active";
  let done = 0;
  // a task closed early by a lower limit has fewer executions than were ordered; they are kept in delivered
  if (state === "completed") done = o.delivered ?? (o.executions || 0);
  if (state === "active") {
    if (o.live_task_id == null) state = "ended";
    else done = Math.min(o.claims_count || 0, o.executions || 0);
    // full, but its order could not be marked completed
    if (o.max_claims != null && o.claims_count >= o.max_claims) state = "completed";
  }
  return {
    id: o.id,
    type: o.type,
    state,
    title: o.title,
    description: o.description || "",
    link: o.link,
    executions: o.executions,
    done,
    price: o.price_usdt,
    vip_free_task_date: o.vip_free_task_date || null,
    reason: o.status === "rejected" ? (o.reason || "") : "",
    button_text: o.button_text || null,
    button_url: o.button_url || null,
    post_url: o.type === "post" && o.status === "approved" && o.channel_message_id ? promoPostUrl(o.channel_message_id) : null,
    delivered: o.type === "broadcast" && o.status === "sent" ? (o.delivered || 0) : null,
    image_url: null,
    created_at: o.created_at,
    resolved_at: o.resolved_at || null
  };
}
// the views with image_url: a post's small image, at a link signed with the bot token (only the order's owner and the
// admin are given it)
async function promoOrderViews(env, rows) {
  return Promise.all(rows.map(async (o) => {
    const view = promoOrderView(o);
    if (o.image_thumb_id) view.image_url = `/api/promo/image/${await promoImageSig(env, o.image_thumb_id)}/${encodeURIComponent(o.image_thumb_id)}`;
    return view;
  }));
}
let promoImageKey = null;
async function promoImageSig(env, fileId) {
  if (!promoImageKey || promoImageKey.token !== env.BOT_TOKEN) {
    promoImageKey = {
      token: env.BOT_TOKEN,
      key: await crypto.subtle.importKey("raw", new TextEncoder().encode(`promo-image:${env.BOT_TOKEN}`), { name: "HMAC", hash: "SHA-256" }, false, ["sign"])
    };
  }
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", promoImageKey.key, new TextEncoder().encode(fileId)));
  return Array.from(sig.slice(0, 12), (b) => b.toString(16).padStart(2, "0")).join("");
}
function promoPostUrl(messageId) {
  return `https://t.me/${CHECKIN_CHANNELS.news.slice(1)}/${Number(messageId)}`;
}
// the post as the channel shows it: the title in bold, the text, #ad, and the button under it
function promoPostCaption(o) {
  return `<b>${escapeHtml(o.title)}</b>\n\n${escapeHtml(o.description || "")}\n\n#ad`;
}
function promoPostMarkup(o) {
  return o.button_text && o.button_url ? { inline_keyboard: [[{ text: o.button_text, url: o.button_url }]] } : undefined;
}
// a Telegram call (JSON, or FormData for an upload) that ends as ok, failed (Telegram answered no, with its reason) or
// unknown (no answer in time: it may have been done)
async function promoTelegramCall(env, method, payload) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), PROMO_TELEGRAM_TIMEOUT_MS);
  try {
    const isForm = payload instanceof FormData;
    const res = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/${method}`, {
      method: "POST",
      headers: isForm ? undefined : { "Content-Type": "application/json" },
      body: isForm ? payload : JSON.stringify(payload),
      signal: controller.signal
    });
    let data = null;
    try { data = await res.json(); } catch (e) { }
    if (data && data.ok) return { state: "ok", result: data.result };
    if (data) return { state: "failed", data };
    return { state: "unknown" };
  } catch (e) {
    return { state: "unknown" };
  } finally {
    clearTimeout(timer);
  }
}
// the post sent to the admin exactly as the channel will show it; its photo's file_id is what gets saved (the image is
// stored nowhere else)
async function sendPromoPostPreview(env, post, image) {
  const caption = promoPostCaption(post);
  const markup = promoPostMarkup(post);
  if (!image) {
    return promoTelegramCall(env, "sendMessage", {
      chat_id: ADMIN_TELEGRAM_ID, text: caption, parse_mode: "HTML", link_preview_options: { is_disabled: true }, reply_markup: markup
    });
  }
  const form = new FormData();
  form.append("chat_id", String(ADMIN_TELEGRAM_ID));
  form.append("caption", caption);
  form.append("parse_mode", "HTML");
  if (markup) form.append("reply_markup", JSON.stringify(markup));
  form.append("photo", image, image.type === "image/png" ? "post.png" : "post.jpg");
  return promoTelegramCall(env, "sendPhoto", form);
}

// /api/promo/image/<signature>/<file_id> (GET): a post's small image, read from Telegram (the link never shows the
// bot token). The signature makes the link unguessable, and the browser keeps the image
async function handlePromoImage(url, env) {
  const match = url.pathname.match(/^\/api\/promo\/image\/([0-9a-f]{24})\/([A-Za-z0-9_-]{10,200})$/);
  if (!match || match[1] !== await promoImageSig(env, match[2])) return new Response("Not found", { status: 404 });
  try {
    const file = await (await fetch(telegramApiUrl(env, "getFile", { file_id: match[2] }))).json();
    if (!file || !file.ok || !file.result || !file.result.file_path) return new Response("Not found", { status: 404 });
    const image = await fetch(`https://api.telegram.org/file/bot${env.BOT_TOKEN}/${file.result.file_path}`);
    if (!image.ok) return new Response("Unavailable", { status: 502 });
    return new Response(image.body, {
      headers: { "Content-Type": "image/jpeg", "Cache-Control": "private, max-age=31536000, immutable" }
    });
  } catch (e) {
    return new Response("Unavailable", { status: 502 });
  }
}
const PROMO_ORDER_VIEW_SELECT =
  `SELECT o.*, t.id AS live_task_id, t.claims_count, t.max_claims
   FROM promo_orders o LEFT JOIN tasks t ON t.id = o.task_id`;

// the admin's bot message for an order: the task as it shows in Tasks → Exclusive, then the order and who made it
function buildPromoAdminText(o, name) {
  if (o.type === "post") return buildPromoPostAdminText(o, name);
  if (o.type === "broadcast") return buildPromoBroadcastAdminText(o, name);
  const status = o.status === "pending" ? "🟡 Under review"
    : o.status === "rejected" ? (o.vip_free_task_date ? "❌ Rejected" : "❌ Rejected · refunded")
    : o.status === "completed" ? "✅ Approved · completed" : "✅ Approved · live in Exclusive";
  const lines = [
    `📢 <b>Promo Order #${o.id}</b> · ${o.vip_free_task_date ? "👑 VIP free task" : "Task"}`,
    status,
    "",
    `<b>${escapeHtml(o.title)}</b>`
  ];
  if (o.description) lines.push(escapeHtml(o.description));
  lines.push(
    `🔗 ${escapeHtml(o.link)}`,
    "",
    `👥 Executions: ${promoNumber(o.executions)} · 🎁 ${PROMO_TASK_REWARD} Gold each`,
    o.vip_free_task_date ? "💰 Free with VIP" : `💰 Paid: ${usdtExactText(o.price_usdt)} USDT`,
    `👤 <a href="tg://user?id=${Number(o.telegram_id)}">${escapeHtml(name || "User")}</a> · 🆔 <code>${Number(o.telegram_id)}</code>`
  );
  if (o.status === "rejected" && o.reason) lines.push("", `📝 Reason: ${escapeHtml(o.reason)}`);
  return lines.join("\n");
}
// a channel post's order: sent as a reply to the post itself (the message just above it), so it shows the button's
// link in full for checking, then the order and who made it
function buildPromoPostAdminText(o, name) {
  const status = o.status === "pending" ? "🟡 Under review"
    : o.status === "publishing" ? "⏳ Publishing…"
    : o.status === "rejected" ? "❌ Rejected · refunded" : "✅ Approved · published";
  const lines = [
    `📢 <b>Promo Order #${o.id}</b> · Channel post`,
    status,
    "",
    `<b>${escapeHtml(o.title)}</b>`,
    o.image_file_id ? "🖼 With an image" : "🖼 No image",
    o.button_text && o.button_url
      ? `🔘 Button: <b>${escapeHtml(o.button_text)}</b> → ${escapeHtml(o.button_url)}`
      : "🔘 No button",
    "",
    `💰 Paid: ${usdtExactText(o.price_usdt)} USDT`,
    `👤 <a href="tg://user?id=${Number(o.telegram_id)}">${escapeHtml(name || "User")}</a> · 🆔 <code>${Number(o.telegram_id)}</code>`
  ];
  if (o.status === "pending") lines.splice(3, 0, "☝️ The post above is exactly how the channel will show it.", "");
  if (o.status === "approved" && o.channel_message_id) lines.push("", `📺 <a href="${promoPostUrl(o.channel_message_id)}">View the post</a>`);
  if (o.status === "rejected" && o.reason) lines.push("", `📝 Reason: ${escapeHtml(o.reason)}`);
  return lines.join("\n");
}
// a bot broadcast's order: sent as a reply to the message itself, as the players will get it
function buildPromoBroadcastAdminText(o, name) {
  const status = o.status === "pending" ? "🟡 Under review"
    : o.status === "rejected" ? "❌ Rejected · refunded"
    : o.status === "sending" ? "📤 Sending…"
    : o.status === "sent" ? "✅ Approved · sent" : "✅ Approved · waiting to be sent";
  const lines = [
    `📢 <b>Promo Order #${o.id}</b> · Bot broadcast`,
    status,
    "",
    `<b>${escapeHtml(o.title)}</b>`,
    o.button_text && o.button_url
      ? `🔘 Button: <b>${escapeHtml(o.button_text)}</b> → ${escapeHtml(o.button_url)}`
      : "🔘 No button",
    "",
    `💰 Paid: ${usdtExactText(o.price_usdt)} USDT`,
    `👤 <a href="tg://user?id=${Number(o.telegram_id)}">${escapeHtml(name || "User")}</a> · 🆔 <code>${Number(o.telegram_id)}</code>`
  ];
  if (o.status === "pending") lines.splice(3, 0, "☝️ The message above is exactly how the players will get it.", "");
  if (o.status === "approved") lines.push("", "📤 Send it from the Admin Panel → 📢 Broadcast → Paid ads.");
  if (o.status === "sent") lines.push("", `📨 Delivered to ${promoNumber(o.delivered)} players`);
  if (o.status === "rejected" && o.reason) lines.push("", `📝 Reason: ${escapeHtml(o.reason)}`);
  return lines.join("\n");
}
function promoAdminKeyboard(id) {
  return { inline_keyboard: [[
    { text: "✅ Approve", callback_data: `po_ap_${id}` },
    { text: "❌ Reject", callback_data: `po_rj_${id}` }
  ]] };
}
// replyTo: the post's preview, for a channel post
async function sendPromoAdminCopy(env, order, name, replyTo) {
  try {
    const sent = await sendMessage(env, ADMIN_TELEGRAM_ID, {
      text: buildPromoAdminText(order, name),
      parse_mode: "HTML",
      link_preview_options: { is_disabled: true },
      reply_markup: promoAdminKeyboard(order.id),
      reply_parameters: replyTo ? { message_id: replyTo, allow_sending_without_reply: true } : undefined
    });
    if (sent.state === "ok") {
      await env.DB.prepare("UPDATE promo_orders SET admin_message_id = ? WHERE id = ?")
        .bind(sent.result.message_id, order.id).run();
    } else {
      console.error("promo admin copy failed:", JSON.stringify(sent));
    }
  } catch (e) {
    console.error("promo admin copy failed:", e?.message || e);
  }
}
// the bot message shows the final state with no buttons, once the order is approved or rejected
async function refreshPromoAdminCopy(env, order, messageId) {
  const id = messageId || order.admin_message_id;
  if (!id) return;
  const user = await env.DB.prepare("SELECT username FROM users WHERE telegram_id = ?").bind(order.telegram_id).first().catch(() => null);
  await withdrawTelegramCall(env, "editMessageText", {
    chat_id: ADMIN_TELEGRAM_ID,
    message_id: id,
    text: buildPromoAdminText(order, user && user.username),
    parse_mode: "HTML",
    link_preview_options: { is_disabled: true },
    reply_markup: { inline_keyboard: [] }
  });
}

// approve: { order } once it is done, or { error }: not_pending / order_not_found, and for a post publish_failed
// (Telegram refused, with detail; the order is pending again) or publish_unknown (no answer from Telegram)
async function approvePromoOrder(env, orderId, messageId) {
  const row = await env.DB.prepare("SELECT type FROM promo_orders WHERE id = ?").bind(orderId).first();
  if (!row) return { error: "order_not_found" };
  if (row.type === "post") return approvePromoPost(env, orderId, messageId);
  const order = row.type === "broadcast"
    ? await approvePromoBroadcast(env, orderId, messageId)
    : await approvePromoTask(env, orderId, messageId);
  return order ? { order } : { error: "not_pending" };
}
// a broadcast: only approved here (once, while pending); the admin sends it later from the Broadcast screen
async function approvePromoBroadcast(env, orderId, messageId) {
  const order = await env.DB.prepare(
    "UPDATE promo_orders SET status = 'approved', resolved_at = ? WHERE id = ? AND status = 'pending' AND type = 'broadcast' RETURNING *"
  ).bind(Date.now(), orderId).first();
  if (!order) return null;
  await Promise.all([
    refreshPromoAdminCopy(env, order, messageId),
    sendMessage(env, order.telegram_id, {
      text: `✅ Promo Order #${order.id} approved\n\nYour message "${order.title}" will be sent to all players soon. You will get a message when it is sent.`,
      link_preview_options: { is_disabled: true }
    })
  ]);
  return order;
}
// a post: the order is taken (publishing) only while it is pending, so it is published once however often Approve is
// pressed; then it is posted in the channel and saved as approved with the post's number. When Telegram refuses, the
// order goes back to pending; when Telegram does not answer it stays publishing (the post may be in the channel), and
// can be approved again after PROMO_PUBLISH_RETRY_MS
async function approvePromoPost(env, orderId, messageId) {
  const now = Date.now();
  const claimed = await env.DB.prepare(
    `UPDATE promo_orders SET status = 'publishing', resolved_at = ?
     WHERE id = ? AND type = 'post' AND (status = 'pending' OR (status = 'publishing' AND resolved_at < ?))
     RETURNING *`
  ).bind(now, orderId, now - PROMO_PUBLISH_RETRY_MS).first();
  if (!claimed) return { error: "not_pending" };
  const common = { chat_id: CHECKIN_CHANNELS.news, parse_mode: "HTML", reply_markup: promoPostMarkup(claimed) };
  const sent = claimed.image_file_id
    ? await promoTelegramCall(env, "sendPhoto", { ...common, photo: claimed.image_file_id, caption: promoPostCaption(claimed) })
    : await promoTelegramCall(env, "sendMessage", { ...common, text: promoPostCaption(claimed), link_preview_options: { is_disabled: true } });
  if (sent.state === "failed") {
    await env.DB.prepare("UPDATE promo_orders SET status = 'pending', resolved_at = NULL WHERE id = ? AND status = 'publishing'")
      .bind(orderId).run();
    return { error: "publish_failed", detail: String(sent.data.description || "").slice(0, 200) };
  }
  if (sent.state !== "ok" || !sent.result || !sent.result.message_id) return { error: "publish_unknown" };
  const order = await env.DB.prepare(
    "UPDATE promo_orders SET status = 'approved', channel_message_id = ?, resolved_at = ? WHERE id = ? AND status = 'publishing' RETURNING *"
  ).bind(sent.result.message_id, Date.now(), orderId).first();
  if (!order) return { error: "not_pending" };
  await Promise.all([
    refreshPromoAdminCopy(env, order, messageId),
    sendMessage(env, order.telegram_id, {
      text: `✅ Promo Order #${order.id} approved\n\nYour post "${order.title}" is now published in Loot Rush News:\n${promoPostUrl(order.channel_message_id)}`,
      link_preview_options: { is_disabled: true }
    })
  ]);
  return { order };
}
// a task: the order turns approved and its Exclusive task is made in one batch, only while it is still pending, so it
// is approved once however often Approve is pressed. Returns the order, or null when it was not pending
async function approvePromoTask(env, orderId, messageId) {
  const now = Date.now();
  const [orderResult] = await env.DB.batch([
    env.DB.prepare(
      "UPDATE promo_orders SET status = 'approved', resolved_at = ? WHERE id = ? AND status = 'pending' AND type = 'task' RETURNING *"
    ).bind(now, orderId),
    env.DB.prepare(
      `INSERT INTO tasks (section, title, description, link, reward, max_claims)
       SELECT 'exclusive', title, COALESCE(description, ''), link, ?, executions FROM promo_orders WHERE id = ? AND changes() = 1`
    ).bind(PROMO_TASK_REWARD, orderId),
    // one write at a time in D1, so the newest task is the one just made
    env.DB.prepare(
      "UPDATE promo_orders SET task_id = (SELECT MAX(id) FROM tasks) WHERE id = ? AND changes() = 1"
    ).bind(orderId)
  ]);
  const order = orderResult.results && orderResult.results[0];
  if (!order) return null;
  await Promise.all([
    refreshPromoAdminCopy(env, order, messageId),
    sendMessage(env, order.telegram_id, {
      text: `✅ Promo Order #${order.id} approved\n\nYour task "${order.title}" is now live in Tasks → Exclusive for ${promoNumber(order.executions)} executions.`,
      link_preview_options: { is_disabled: true }
    })
  ]);
  return order;
}
// reject: the order turns rejected and the whole price goes back (the part that came from locked_usdt back to it) in one batch,
// only while it is still pending, so it is refunded once. A post Telegram never answered for (publishing) can be rejected too, after
// PROMO_PUBLISH_RETRY_MS: the admin has looked in the channel by then
async function rejectPromoOrder(env, orderId, reason, messageId) {
  const [orderResult] = await env.DB.batch([
    env.DB.prepare(
      `UPDATE promo_orders SET status = 'rejected', reason = ?1, resolved_at = ?2
       WHERE id = ?3 AND (status = 'pending' OR (status = 'publishing' AND resolved_at < ?4)) RETURNING *`
    ).bind(reason || null, Date.now(), orderId, Date.now() - PROMO_PUBLISH_RETRY_MS),
    env.DB.prepare(
      `UPDATE users SET usdt = usdt + (SELECT price_usdt FROM promo_orders WHERE id = ?),
                        locked_usdt = locked_usdt + (SELECT locked_usdt FROM promo_orders WHERE id = ?)
       WHERE telegram_id = (SELECT telegram_id FROM promo_orders WHERE id = ? AND price_usdt > 0) AND changes() = 1`
    ).bind(orderId, orderId, orderId)
  ]);
  const order = orderResult.results && orderResult.results[0];
  if (!order) return null;
  await Promise.all([
    refreshPromoAdminCopy(env, order, messageId),
    sendMessage(env, order.telegram_id, {
      text: `❌ Promo Order #${order.id} rejected\n\n` + (reason ? `Reason: ${reason}\n\n` : "") +
        (order.vip_free_task_date ? "👑 Your free VIP task is still yours: edit it on the VIP page and send it again while your VIP is active."
          : `💰 ${usdtExactText(order.price_usdt)} USDT was refunded to your balance.`),
      link_preview_options: { is_disabled: true }
    })
  ]);
  return order;
}
// a task reached its limit, or the admin lowered the limit to what it has: it leaves the players' list, and if it was advertised its
// order is marked completed (once, with its real number of executions) and its owner told
async function completeTask(env, ctx, taskId) {
  try {
    const results = await env.DB.batch([
      env.DB.prepare("UPDATE tasks SET completed_at = COALESCE(completed_at, ?) WHERE id = ? AND claims_count >= max_claims").bind(Date.now(), taskId),
      env.DB.prepare(
        `UPDATE promo_orders SET status = 'completed', delivered = (SELECT MIN(claims_count, promo_orders.executions) FROM tasks WHERE id = ?1)
         WHERE task_id = ?1 AND status = 'approved' RETURNING id, telegram_id, title, executions, delivered`
      ).bind(taskId)
    ]);
    const row = results[1].results[0];
    if (!row) return;
    ctx.waitUntil(sendMessage(env, row.telegram_id, {
      text: `🎉 Promo Order #${row.id} completed\n\nYour task "${row.title}" ${row.delivered < row.executions ? "was closed with" : "reached"} ${promoNumber(row.delivered)} / ${promoNumber(row.executions)} executions.`,
      link_preview_options: { is_disabled: true }
    }));
  } catch (e) {
    console.error("task complete failed:", e?.message || e);
  }
}

// why a player can't order now (a check before an image is sent anywhere, and the reason an order did not go in), or null
async function promoRefusal(env, telegramId, price) {
  const row = await env.DB.prepare(
    `SELECT usdt, (SELECT COUNT(*) FROM promo_orders WHERE telegram_id = ?1 AND status = 'pending' AND vip_free_task_date IS NULL) AS pending
     FROM users WHERE telegram_id = ?1 AND ${CAN_PLAY}`
  ).bind(telegramId).first();
  if (!row) return "blocked"; // refused() says so by itself
  return row.pending >= PROMO_MAX_PENDING ? "too_many_pending" : row.usdt < price ? "insufficient_funds" : null;
}
// a task's fields, or { error }
function promoReadTask(body) {
  const title = promoCleanLine(body.title, PROMO_TASK_TITLE_MAX);
  if (!title) return { error: "invalid_title" };
  const description = promoCleanLine(body.description, PROMO_TASK_DESCRIPTION_MAX);
  if (description === null) return { error: "invalid_description" };
  const link = promoCleanLink(body.link);
  if (!link) return { error: "invalid_link" };
  return { title, description, link };
}
// a channel post's or a broadcast's fields (textMax: the text's limit), or { error }
async function promoReadPost(body, imageFile, textMax) {
  const title = promoCleanLine(body.title, PROMO_POST_TITLE_MAX);
  if (!title || title.length > PROMO_POST_TITLE_MAX) return { error: "invalid_title" };
  const text = promoCleanText(body.text, textMax);
  if (!text) return { error: "invalid_text" };
  let buttonText = null;
  let buttonUrl = null;
  const hasButtonText = typeof body.button_text === "string" && body.button_text.trim() !== "";
  const hasButtonUrl = typeof body.button_url === "string" && body.button_url.trim() !== "";
  if (hasButtonText || hasButtonUrl) {
    buttonText = promoCleanLine(body.button_text, PROMO_BUTTON_TEXT_MAX);
    if (!buttonText || buttonText.length > PROMO_BUTTON_TEXT_MAX) return { error: "invalid_button_text" };
    buttonUrl = promoCleanLink(body.button_url);
    if (!buttonUrl) return { error: "invalid_button_link" };
  }
  // the app sends a JPEG of at most 1 MB; checked here by its size and its first bytes (JPEG or PNG)
  let image = null;
  if (imageFile) {
    if (imageFile.size < 100 || imageFile.size > PROMO_IMAGE_MAX_BYTES) return { error: "invalid_image" };
    const head = new Uint8Array(await imageFile.slice(0, 4).arrayBuffer());
    const jpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
    const png = head[0] === 0x89 && head[1] === 0x50 && head[2] === 0x4e && head[3] === 0x47;
    if (!jpeg && !png) return { error: "invalid_image" };
    image = new File([imageFile], png ? "post.png" : "post.jpg", { type: png ? "image/png" : "image/jpeg" });
  }
  return { title, text, buttonText, buttonUrl, image };
}

// /api/promo/create: a task or a broadcast (JSON), or a channel post (multipart/form-data: the fields, and the image as
// a file)
async function handlePromoCreate(request, env, ctx) {
  let body;
  let imageFile = null;
  try {
    if ((request.headers.get("Content-Type") || "").toLowerCase().startsWith("multipart/form-data")) {
      if (Number(request.headers.get("Content-Length") || 0) > PROMO_IMAGE_MAX_BYTES + 64 * 1024) {
        return jsonResponse({ error: "invalid_image" }, 413);
      }
      const form = await request.formData();
      body = {};
      for (const [key, value] of form.entries()) {
        if (key === "image") {
          if (typeof value !== "string") imageFile = value;
        } else if (typeof value === "string") {
          body[key] = value;
        }
      }
    } else {
      body = await request.json();
    }
  } catch (e) {
    return jsonResponse({ error: "invalid_body" }, 400);
  }
  const auth = await authenticateRequest(request, env, body);
  if (!auth.ok) return auth.response;
  const { telegramId } = auth;
  // the order's columns
  let fields;
  let image = null;
  if (body.type === "task") {
    const { error, title, description, link } = promoReadTask(body);
    if (error) return jsonResponse({ error }, 400);
    const executions = Number(body.executions);
    if (!Number.isInteger(executions) || executions < PROMO_TASK_MIN_EXECUTIONS || executions > PROMO_TASK_MAX_EXECUTIONS) {
      return jsonResponse({ error: "invalid_executions" }, 400);
    }
    fields = {
      type: "task", title, description: description || null, link, executions, price: promoTaskPrice(executions),
      image_file_id: null, image_thumb_id: null, button_text: null, button_url: null
    };
  } else if (body.type === "post") {
    const post = await promoReadPost(body, imageFile, PROMO_POST_TEXT_MAX);
    if (post.error) return jsonResponse({ error: post.error }, 400);
    image = post.image;
    fields = {
      type: "post", title: post.title, description: post.text, link: null, executions: null, price: PROMO_POST_PRICE,
      image_file_id: null, image_thumb_id: null, button_text: post.buttonText, button_url: post.buttonUrl
    };
  } else if (body.type === "broadcast") {
    // no image: one sent anyway is not used
    const message = await promoReadPost(body, null, PROMO_BROADCAST_TEXT_MAX);
    if (message.error) return jsonResponse({ error: message.error }, 400);
    fields = {
      type: "broadcast", title: message.title, description: message.text, link: null, executions: null, price: PROMO_BROADCAST_PRICE,
      image_file_id: null, image_thumb_id: null, button_text: message.buttonText, button_url: message.buttonUrl
    };
  } else {
    return jsonResponse({ error: "invalid_type" }, 400);
  }
  // a post (and a broadcast) goes to the admin first, exactly as the channel (the players) will show it: Telegram checks
  // it (the image, the button's link) and gives the image's file_id, before anything is paid. Only for a user who can
  // order now
  let previewId = null;
  if (fields.type === "post" || fields.type === "broadcast") {
    const refusal = await promoRefusal(env, telegramId, fields.price);
    if (refusal) return refused(env, telegramId, refusal);
    const preview = await sendPromoPostPreview(env, { title: fields.title, description: fields.description, button_text: fields.button_text, button_url: fields.button_url }, image);
    if (preview.state === "failed") {
      const reason = String(preview.data.description || "");
      console.error("promo post preview refused:", reason);
      if (/button|url/i.test(reason)) return jsonResponse({ error: "invalid_button_link" }, 400);
      if (image && /photo|image|dimension|file/i.test(reason)) return jsonResponse({ error: "invalid_image" }, 400);
      return jsonResponse({ error: "send_failed" }, 502);
    }
    if (preview.state !== "ok" || !preview.result) return jsonResponse({ error: "send_failed" }, 502);
    previewId = preview.result.message_id;
    if (image) {
      // the sizes come smallest first: the largest is posted, one about 320 px wide is the small image in the app
      const sizes = Array.isArray(preview.result.photo) ? preview.result.photo : [];
      const largest = sizes[sizes.length - 1];
      if (!largest || !largest.file_id) {
        ctx.waitUntil(promoTelegramCall(env, "deleteMessage", { chat_id: ADMIN_TELEGRAM_ID, message_id: previewId }));
        return jsonResponse({ error: "send_failed" }, 502);
      }
      const small = sizes.find((s) => s.width >= 320 || s.height >= 320) || largest;
      fields.image_file_id = largest.file_id;
      fields.image_thumb_id = small.file_id;
    }
  }
  // one batch: the order only for a user who can play, can pay and has fewer than PROMO_MAX_PENDING orders under
  // review; then the payment only when the order went in (changes() is the row count of the write just before it).
  // the order's locked_usdt is the part taken from the player's locked_usdt, so a refund puts it back there
  const [orderResult, payResult] = await env.DB.batch([
    env.DB.prepare(
      `INSERT INTO promo_orders (telegram_id, type, status, title, description, link, executions, price_usdt, locked_usdt, created_at,
                                 image_file_id, image_thumb_id, button_text, button_url)
       SELECT telegram_id, ?, 'pending', ?, ?, ?, ?, ?, MIN(?, locked_usdt), ?, ?, ?, ?, ?
       FROM users
       WHERE telegram_id = ? AND ${CAN_PLAY} AND usdt >= ?
         AND (SELECT COUNT(*) FROM promo_orders WHERE telegram_id = ? AND status = 'pending' AND vip_free_task_date IS NULL) < ?
       RETURNING *`
    ).bind(
      fields.type, fields.title, fields.description, fields.link, fields.executions, fields.price, fields.price, Date.now(),
      fields.image_file_id, fields.image_thumb_id, fields.button_text, fields.button_url,
      telegramId, fields.price, telegramId, PROMO_MAX_PENDING
    ),
    env.DB.prepare(
      `UPDATE users SET usdt = usdt - ?, locked_usdt = MAX(0, locked_usdt - ?)
       WHERE telegram_id = ? AND changes() = 1
       RETURNING usdt, locked_usdt`
    ).bind(fields.price, fields.price, telegramId)
  ]);
  const order = orderResult.results && orderResult.results[0];
  const user = payResult.results && payResult.results[0];
  if (!order || !user) {
    // not paid: the post's preview is taken back from the admin's chat
    if (previewId) ctx.waitUntil(promoTelegramCall(env, "deleteMessage", { chat_id: ADMIN_TELEGRAM_ID, message_id: previewId }));
    return refused(env, telegramId, await promoRefusal(env, telegramId, fields.price) || "insufficient_funds");
  }
  ctx.waitUntil(sendPromoAdminCopy(env, order, auth.username, previewId));
  const [view] = await promoOrderViews(env, [order]);
  return jsonResponse({ order: view, usdt: user.usdt, locked_usdt: user.locked_usdt });
}

// /api/promo/orders: the player's latest orders (the free VIP task has its own card on the VIP page)
async function handlePromoOrders(request, env) {
  const auth = await authenticateRequest(request, env);
  if (!auth.ok) return auth.response;
  const result = await env.DB.prepare(
    `${PROMO_ORDER_VIEW_SELECT} WHERE o.telegram_id = ? AND o.vip_free_task_date IS NULL ORDER BY o.id DESC LIMIT ${PROMO_ORDERS_ROWS}`
  ).bind(auth.telegramId).all();
  return jsonResponse({ orders: await promoOrderViews(env, result.results || []) });
}

// orders {tab}: pending (oldest first, with posts being published), approved (approved, completed,
// and broadcasts being sent or sent) or rejected
async function adminOrdersList(env, body) {
  const tab = body.tab === "approved" || body.tab === "rejected" ? body.tab : "pending";
  const where = tab === "pending" ? "o.status IN ('pending', 'publishing') ORDER BY o.id ASC"
    : tab === "approved" ? "o.status IN ('approved', 'completed', 'sending', 'sent') ORDER BY o.id DESC"
    : "o.status = 'rejected' ORDER BY o.id DESC";
  const result = await env.DB.prepare(
    `SELECT o.*, t.id AS live_task_id, t.claims_count, t.max_claims, u.username
     FROM promo_orders o LEFT JOIN tasks t ON t.id = o.task_id LEFT JOIN users u ON u.telegram_id = o.telegram_id
     WHERE ${where} LIMIT 50`
  ).all();
  const rows = result.results || [];
  const views = await promoOrderViews(env, rows);
  return jsonResponse({
    items: views.map((view, i) => ({ ...view, telegram_id: rows[i].telegram_id, username: rows[i].username || null, status: rows[i].status }))
  });
}

// orders/resolve {id, action, reason?}: action approve, or reject with an optional reason the user is shown
async function adminOrdersResolve(env, body) {
  const id = body.id;
  if (!isId(id)) return jsonResponse({ error: "invalid_id" }, 400);
  if (body.action !== "approve" && body.action !== "reject") return jsonResponse({ error: "invalid_action" }, 400);
  let order;
  if (body.action === "approve") {
    const approved = await approvePromoOrder(env, id);
    if (approved.error === "publish_failed") return jsonResponse({ error: "publish_failed", detail: approved.detail }, 502);
    if (approved.error === "publish_unknown") return jsonResponse({ error: "publish_unknown" }, 502);
    order = approved.order || null;
  } else {
    const reason = typeof body.reason === "string"
      ? Array.from(body.reason.trim()).slice(0, PROMO_REASON_MAX).join("").trim()
      : "";
    order = await rejectPromoOrder(env, id, reason);
  }
  if (!order) {
    const current = await env.DB.prepare("SELECT status FROM promo_orders WHERE id = ?").bind(id).first();
    return jsonResponse({ error: current ? "not_pending" : "order_not_found", order_status: current ? current.status : null }, 409);
  }
  return jsonResponse({ ok: true, id, order_status: order.status });
}

// the bot message's buttons (admin only): Approve asks once more (Yes / Back), Reject asks for the reason with a reply
async function handlePromoCallback(cbq, env) {
  const match = (cbq.data || "").match(/^po_(ap|yes|back|rj)_(\d+)$/);
  if (!match) return;
  if (cbq.from.id !== ADMIN_TELEGRAM_ID) {
    await answerButton(env, cbq.id, "⛔ Not authorized");
    return;
  }
  const action = match[1];
  const orderId = Number(match[2]);
  const messageId = cbq.message && cbq.message.message_id;
  try {
    const order = await env.DB.prepare("SELECT * FROM promo_orders WHERE id = ?").bind(orderId).first();
    if (!order) {
      await answerButton(env, cbq.id, "⚠️ Order not found");
      return;
    }
    // a post being published (or one Telegram did not answer for) can be rejected after a while; Approve decides when it can go again
    if (order.status === "publishing" && action === "rj" && order.resolved_at >= Date.now() - PROMO_PUBLISH_RETRY_MS) {
      await answerButton(env, cbq.id, "⏳ This post is being published. Try again in 2 minutes");
      return;
    }
    if (order.status !== "pending" && order.status !== "publishing") {
      await answerButton(env, cbq.id, order.status === "rejected" ? "⚠️ Already rejected" : "⚠️ Already approved");
      await refreshPromoAdminCopy(env, order, messageId);
      return;
    }
    const isPost = order.type === "post";
    const isBroadcast = order.type === "broadcast";
    if (action === "ap" || action === "back") {
      await withdrawTelegramCall(env, "editMessageReplyMarkup", {
        chat_id: ADMIN_TELEGRAM_ID,
        message_id: messageId,
        reply_markup: action === "ap"
          ? { inline_keyboard: [[
              { text: isPost ? "✅ Yes, publish" : "✅ Yes, approve", callback_data: `po_yes_${orderId}` },
              { text: "↩️ Back", callback_data: `po_back_${orderId}` }
            ]] }
          : promoAdminKeyboard(orderId)
      });
      await answerButton(env, cbq.id, action === "ap"
        ? (isPost ? "Publish this post in the channel?" : isBroadcast ? "Approve this message? You send it from Broadcast." : "Approve this order?")
        : "");
      return;
    }
    if (action === "rj") {
      await sendMessage(env, ADMIN_TELEGRAM_ID, {
        parse_mode: "HTML",
        link_preview_options: { is_disabled: true },
        text: `✍️ Reply with the reason to reject ${reasonPromptNumber("Promo Order", orderId)}\n\n${order.vip_free_task_date ? "👑 VIP free task" : `💰 ${usdtExactText(order.price_usdt)} USDT`} · 🆔 ${order.telegram_id}\nThe user gets the reason${order.vip_free_task_date ? "" : " and the refund"}.`,
        reply_parameters: { message_id: messageId, allow_sending_without_reply: true },
        reply_markup: { force_reply: true, input_field_placeholder: "Reason" }
      });
      await answerButton(env, cbq.id, "✍️ Write the reason");
      return;
    }
    const approved = await approvePromoOrder(env, orderId, messageId);
    if (approved.order) {
      await answerButton(env, cbq.id, isPost ? "✅ Published" : isBroadcast ? "✅ Approved: send it from Broadcast → Paid ads" : "✅ Approved");
      return;
    }
    if (approved.error === "publish_failed" || approved.error === "publish_unknown") {
      // still to be decided: the buttons come back, and the admin is told why it was not published
      await withdrawTelegramCall(env, "editMessageReplyMarkup", { chat_id: ADMIN_TELEGRAM_ID, message_id: messageId, reply_markup: promoAdminKeyboard(orderId) });
      await answerButton(env, cbq.id, "⚠️ Not published");
      await sendMessage(env, ADMIN_TELEGRAM_ID, {
        text: approved.error === "publish_failed"
          ? `⚠️ Promo Order #${orderId} was not published.\nTelegram: ${approved.detail || "no reason given"}\n\nThe order is still pending: approve it again, or reject it.`
          : `⚠️ Telegram did not answer while publishing Promo Order #${orderId}.\nCheck the channel: if the post is not there, approve it again or reject it in 2 minutes.`,
        reply_parameters: { message_id: messageId, allow_sending_without_reply: true },
        link_preview_options: { is_disabled: true }
      });
      return;
    }
    const current = await env.DB.prepare("SELECT status FROM promo_orders WHERE id = ?").bind(orderId).first();
    await answerButton(env, cbq.id, current && current.status === "publishing" ? "⏳ Being published, check the channel" : "⚠️ Already processed");
  } catch (e) {
    console.error("promo callback failed:", e?.message || e);
    await answerButton(env, cbq.id, "⚠️ Something went wrong");
  }
}
// the admin's reply to the Reject question: the whole reply is the reason
async function handlePromoReasonReply(message, env, orderId, answer) {
  const reason = typeof message.text === "string"
    ? Array.from(message.text.trim()).slice(0, PROMO_REASON_MAX).join("").trim()
    : "";
  if (!reason) {
    await answer("⚠️ Send the reason as text, as a reply to the question.");
    return;
  }
  try {
    const order = await rejectPromoOrder(env, orderId, reason);
    if (!order) {
      const current = await env.DB.prepare("SELECT status FROM promo_orders WHERE id = ?").bind(orderId).first();
      await answer(!current ? "⚠️ Order not found."
        : current.status === "rejected" ? "⚠️ This order was already rejected."
        : current.status === "publishing" ? "⏳ This post is being published. Try again in 2 minutes."
        : "⚠️ This order was already approved, it can't be rejected.");
      return;
    }
    await answer(`❌ Promo Order #${orderId} rejected. The user got the reason${order.vip_free_task_date ? "" : " and the refund"}.`);
  } catch (e) {
    console.error("promo reason reject failed:", e?.message || e);
    await answer("⚠️ Something went wrong, try again.");
  }
}

// --- The free task of a paid VIP: one for each time VIP was bought (vip_free_task_date = day 1 of those 30 days). It is an order like the
// others, with no price; made on the VIP page ---

// the player's newest free task as the VIP page shows it, null when there was none
async function vipTaskView(env, telegramId) {
  const row = await env.DB.prepare(
    `${PROMO_ORDER_VIEW_SELECT} WHERE o.telegram_id = ? AND o.vip_free_task_date IS NOT NULL ORDER BY o.vip_free_task_date DESC LIMIT 1`
  ).bind(telegramId).first();
  return row ? vipTaskCard(promoOrderView(row)) : null;
}
function vipTaskCard({ vip_free_task_date, state, title, description, link, executions, done, reason }) {
  return { vip_free_task_date, state, title, description, link, executions, done, reason };
}
// /api/vip/task {title, description, link}: makes it, or sends a rejected one again with its changes (the same order). Only
// while the bought VIP lasts (or waits for free VIP to end), and not while the one before it is in review or running
async function handleVipTask(request, env, ctx) {
  let body;
  try {
    body = await request.json();
  } catch (e) {
    return jsonResponse({ error: "invalid_body" }, 400);
  }
  const auth = await authenticateRequest(request, env, body);
  if (!auth.ok) return auth.response;
  const { telegramId } = auth;
  const { error, title, description, link } = promoReadTask(body);
  if (error) return jsonResponse({ error }, 400);
  const order = await env.DB.prepare(
    `INSERT INTO promo_orders (telegram_id, type, status, title, description, link, executions, price_usdt, locked_usdt, created_at, vip_free_task_date)
     SELECT telegram_id, 'task', 'pending', ?2, ?3, ?4, ?5, 0, 0, ?6, vip_paid_date FROM users u
     WHERE telegram_id = ?1 AND ${CAN_PLAY} AND vip_paid_date > ?7
       AND NOT EXISTS (SELECT 1 FROM promo_orders o WHERE o.telegram_id = ?1 AND o.vip_free_task_date IS NOT NULL
         AND (o.status = 'pending' OR (o.status = 'approved' AND EXISTS (SELECT 1 FROM tasks WHERE id = o.task_id
           AND (max_claims IS NULL OR claims_count < max_claims)))))
     ON CONFLICT (telegram_id, vip_free_task_date) WHERE vip_free_task_date IS NOT NULL DO UPDATE
       SET status = 'pending', title = excluded.title, description = excluded.description, link = excluded.link,
           created_at = excluded.created_at, reason = NULL, resolved_at = NULL, admin_message_id = NULL
       WHERE status = 'rejected'
     RETURNING *`
  ).bind(telegramId, title, description || null, link, PROMO_VIP_EXECUTIONS, Date.now(), shiftUTCDate(todayUTC(), -VIP_DAYS)).first();
  if (!order) return refused(env, telegramId, "not_available", { task: await vipTaskView(env, telegramId) });
  ctx.waitUntil(sendPromoAdminCopy(env, order, auth.username));
  return jsonResponse({ task: vipTaskCard(promoOrderView(order)) });
}

// --- The Ambassador ---
// A player posts about the bot on their own channel (Telegram, X or YouTube), sends the link, and the admin pays Gold for it or
// rejects it in the panel. The post must hold the player's own invite link. From Telegram the server reads the post's public page:
// the invite link, when it was posted and its views; from X only the time (it is in the post's number); from YouTube only the
// channel's name. What it cannot read is NULL, and the admin looks at it by hand
const AMBASSADOR_MIN_GOLD = 500;
const AMBASSADOR_MAX_GOLD = 200000;
const AMBASSADOR_MEMBERS = 1000; // more than
const AMBASSADOR_MIN_AGE_MS = 8 * 60 * 60 * 1000;
const AMBASSADOR_MAX_AGE_MS = 3 * 24 * 60 * 60 * 1000;
const AMBASSADOR_EVERY_MS = 72 * 60 * 60 * 1000; // for the player and for the channel; a rejected request does not count
const AMBASSADOR_COUNT_MS = 7 * 24 * 60 * 60 * 1000; // the admin sees the friends who came this long after the post
const AMBASSADOR_LIST = 10; // the player's newest requests
const AMBASSADOR_PAGE_TIMEOUT_MS = 8000;

// the link of a post as it is stored, one form for every way to write it, or null
function ambassadorLink(platform, value) {
  let u;
  try {
    u = new URL(typeof value === "string" ? value.trim().slice(0, 300) : "");
  } catch (e) {
    return null;
  }
  if (u.protocol !== "https:" || u.username || u.password || u.port) return null;
  const host = u.hostname.replace(/^(www|m|mobile)\./, "");
  if (platform === "telegram" && (host === "t.me" || host === "telegram.me")) {
    const m = u.pathname.match(/^\/(?:s\/)?([a-z]\w{3,31})\/(\d{1,10})\/?$/i);
    return m && m[1].toLowerCase() !== "c" ? { name: m[1], id: Number(m[2]) } : null;
  }
  if (platform === "x" && (host === "x.com" || host === "twitter.com")) {
    const m = u.pathname.match(/^\/(\w{1,15})\/status\/(\d{10,19})(?:\/|$)/);
    if (!m || m[1].toLowerCase() === "i") return null;
    const name = m[1].toLowerCase();
    // the first 42 bits of the number are the milliseconds since X's own start
    return { link: `https://x.com/${name}/status/${m[2]}`, channel: "@" + name, posted: Number(BigInt(m[2]) >> 22n) + 1288834974657 };
  }
  if (platform === "youtube" && (host === "youtube.com" || host === "youtu.be")) {
    const id = host === "youtu.be" ? u.pathname.slice(1) : u.pathname === "/watch" ? u.searchParams.get("v") || "" : (u.pathname.match(/^\/(?:shorts|live)\/([^/]+)\/?$/) || [])[1] || "";
    return /^[\w-]{11}$/.test(id) ? { link: "https://youtu.be/" + id } : null;
  }
  return null;
}
async function ambassadorFetch(url) {
  try {
    const res = await fetch(url, { headers: { "Accept-Language": "en" }, signal: AbortSignal.timeout(AMBASSADOR_PAGE_TIMEOUT_MS) });
    return { status: res.status, text: await res.text() };
  } catch (e) {
    return { status: 0, text: "" };
  }
}
// the public page of a Telegram post: { gone: true }, or { invite, posted, views }, each null when it could not be read
async function ambassadorReadPost(name, id, telegramId) {
  const { status, text } = await ambassadorFetch(`https://t.me/${name}/${id}?embed=1&mode=tme`);
  const unread = { invite: null, posted: null, views: null };
  if (status !== 200) return unread;
  const error = text.match(/tgme_widget_message_error[^>]*>([^<]*)/);
  if (error) return /not found/i.test(error[1]) ? { gone: true } : unread;
  if (!/tgme_widget_message_date/.test(text)) return unread;
  const plain = text.replace(/&amp;/g, "&").replace(/%3F|&#0*63;/gi, "?").replace(/%3D|&#0*61;/gi, "=").replace(/%2F/gi, "/");
  const found = new RegExp(`loot_rushbot/play\\?startapp=${telegramId}(?!\\d)`, "i").test(plain);
  const posted = Date.parse((text.match(/tgme_widget_message_date[\s\S]*?<time[^>]*\bdatetime="([^"]+)"/) || [])[1] || "");
  const views = (text.match(/tgme_widget_message_views[^>]*>\s*([\d.]+)\s*([KM]?)/i) || []);
  return {
    // a part Telegram does not show on the page may hold the link
    invite: found ? true : /message_media_not_supported/.test(text) ? null : false,
    posted: Number.isFinite(posted) ? posted : null,
    views: views[1] ? Math.round(Number(views[1]) * ({ K: 1e3, M: 1e6 }[views[2].toUpperCase()] || 1)) : null
  };
}
// everything that is stored about a post, or { error, … }
async function ambassadorRead(env, telegramId, body) {
  const kind = body.kind === "video" ? "video" : "post";
  const at = ambassadorLink(body.platform, body.link);
  if (!at) return { error: "invalid_link" };
  const post = { platform: body.platform, kind, link: at.link, channel: at.channel || null, members: null, views: null, posted: at.posted || null, invite: null };
  if (post.platform === "telegram") {
    const chatId = "@" + at.name;
    const [chat, count, page] = await Promise.all([
      withdrawTelegramCall(env, "getChat", { chat_id: chatId }),
      withdrawTelegramCall(env, "getChatMemberCount", { chat_id: chatId }),
      ambassadorReadPost(at.name, at.id, telegramId)
    ]);
    if (chat.state === "unknown" || (chat.state === "failed" && chat.data.error_code !== 400)) return { error: "try_later" };
    if (chat.state === "failed" || chat.result.type !== "channel") return { error: "not_a_channel" };
    if (page.gone) return { error: "post_not_found" };
    const name = chat.result.username || at.name;
    Object.assign(post, { link: `https://t.me/${name}/${at.id}`, channel: "@" + name, members: count.state === "ok" ? count.result : null, ...page });
    if (post.members !== null && post.members <= AMBASSADOR_MEMBERS) return { error: "few_members", members: post.members };
    if (post.invite === false) return { error: "no_invite" };
  } else if (post.platform === "youtube") {
    const { status, text } = await ambassadorFetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(post.link)}`);
    if (status === 400 || status === 404) return { error: "post_not_found" };
    try {
      const video = JSON.parse(text);
      const handle = (String(video.author_url).match(/^https:\/\/www\.youtube\.com\/(@[^/?#]+)$/) || [])[1];
      post.channel = cleanText(handle ? decodeURIComponent(handle) : video.author_name, 60) || null;
    } catch (e) { }
  }
  if (post.posted !== null) {
    const age = Date.now() - post.posted;
    if (age < 0 && post.platform === "x" && age < -AMBASSADOR_MIN_AGE_MS) return { error: "invalid_link" }; // an invented number
    if (age < AMBASSADOR_MIN_AGE_MS) return { error: "too_new", wait_ms: AMBASSADOR_MIN_AGE_MS - age };
    if (age > AMBASSADOR_MAX_AGE_MS) return { error: "too_old" };
  }
  return { post };
}
// why this player cannot send (this post), or null: { error, next_at? }
async function ambassadorRefusal(env, telegramId, post) {
  const row = await env.DB.prepare(
    `SELECT (SELECT MAX(created_at) FROM ambassador_requests WHERE telegram_id = ?1 AND status != 'rejected') AS mine
            ${post ? `, (SELECT MAX(created_at) FROM ambassador_requests WHERE channel = ?2 AND platform = ?3 AND status != 'rejected') AS channel,
            (SELECT 1 FROM ambassador_requests WHERE link = ?4 AND status != 'rejected') AS used` : ""}
     FROM users WHERE telegram_id = ?1 AND ${CAN_PLAY}`
  ).bind(telegramId, ...(post ? [post.channel, post.platform, post.link] : [])).first();
  if (!row) return { error: "blocked" };
  const free = Date.now() - AMBASSADOR_EVERY_MS;
  if (row.mine > free) return { error: "wait", next_at: row.mine + AMBASSADOR_EVERY_MS };
  if (row.used) return { error: "already_sent" };
  if (row.channel > free) return { error: "channel_wait", channel_at: row.channel + AMBASSADOR_EVERY_MS };
  return null;
}
async function ambassadorMine(env, telegramId) {
  const [list, last] = await env.DB.batch([
    env.DB.prepare(
      `SELECT id, platform, kind, link, status, reward_gold AS gold, reason, created_at FROM ambassador_requests
       WHERE telegram_id = ? ORDER BY id DESC LIMIT ${AMBASSADOR_LIST}`
    ).bind(telegramId),
    env.DB.prepare("SELECT MAX(created_at) AS at FROM ambassador_requests WHERE telegram_id = ? AND status != 'rejected'").bind(telegramId)
  ]);
  const at = last.results[0].at;
  return { requests: list.results, next_at: at ? at + AMBASSADOR_EVERY_MS : 0 };
}
// /api/ambassador: the player's newest requests and when they can send again
async function handleAmbassador(request, env) {
  const auth = await authenticateRequest(request, env);
  if (!auth.ok) return auth.response;
  return jsonResponse(await ambassadorMine(env, auth.telegramId));
}
// /api/ambassador/check and /send {platform, kind, link}: check reads the post for the confirm window and stores nothing; send reads
// it again (nothing the app says about it is trusted) and stores the request
async function handleAmbassadorSend(request, env, send) {
  let body;
  try {
    body = await request.json();
  } catch (e) {
    return jsonResponse({ error: "invalid_body" }, 400);
  }
  const auth = await authenticateRequest(request, env, body);
  if (!auth.ok) return auth.response;
  const { telegramId } = auth;
  const no = ({ error, ...extra }) => jsonResponse({ error, ...extra }, error === "blocked" ? 403 : error === "try_later" ? 503 : /wait|already/.test(error) ? 409 : 400);
  // the timer first, so a player who has to wait costs no request to Telegram
  const early = await ambassadorRefusal(env, telegramId);
  if (early) return no(early);
  const { post, ...error } = await ambassadorRead(env, telegramId, body);
  if (!post) return no(error);
  if (!send) {
    const refusal = await ambassadorRefusal(env, telegramId, post);
    return refusal ? no(refusal) : jsonResponse({ post });
  }
  // one statement checks and stores, so two taps at once store one request
  const now = Date.now();
  const saved = await env.DB.prepare(
    `INSERT INTO ambassador_requests (telegram_id, platform, kind, link, channel, members, views, posted_at, invite_found, created_at)
     SELECT ?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10 WHERE EXISTS (SELECT 1 FROM users WHERE telegram_id = ?1 AND ${CAN_PLAY})
       AND NOT EXISTS (SELECT 1 FROM ambassador_requests WHERE telegram_id = ?1 AND status != 'rejected' AND created_at > ?11)
       AND NOT EXISTS (SELECT 1 FROM ambassador_requests WHERE channel = ?5 AND platform = ?2 AND status != 'rejected' AND created_at > ?11)
     ON CONFLICT DO NOTHING RETURNING id`
  ).bind(telegramId, post.platform, post.kind, post.link, post.channel, post.members, post.views, post.posted, post.invite ? 1 : null, now, now - AMBASSADOR_EVERY_MS).first();
  if (!saved) return no((await ambassadorRefusal(env, telegramId, post)) || { error: "already_sent" });
  return jsonResponse(await ambassadorMine(env, telegramId));
}

// ambassador {tab: 'paid'}: the players whose posts were paid, the last paid post first, without friends: those are counted only for
// the player who is opened, {tab: 'paid', user}: that player's posts, the newest first
// ambassador {tab: 'review'} (oldest first) or 'rejected'. Posts in review and paid ones with friends: the players who came by this player's invite
// link from the post (or from 72 hours before the request, when its time is not known) until AMBASSADOR_COUNT_MS later or the
// player's next post that was not rejected; active: how many of them are active; ads: all their ads until now, active_ads: of the active ones
async function adminAmbassadorList(env, body) {
  const tab = body.tab === "paid" || body.tab === "rejected" ? body.tab : "review";
  const since = (r) => `COALESCE(${r}.posted_at, ${r}.created_at - ${AMBASSADOR_EVERY_MS})`;
  const order = tab === "review" ? "ASC" : "DESC";
  if (tab === "paid" && !isId(body.user)) {
    // channel and created_at: SQLite takes them from the row of MAX(id)
    const { results } = await env.DB.prepare(
      `SELECT g.*, u.username FROM (
         SELECT telegram_id, COUNT(*) AS posts, SUM(reward_gold) AS gold, MAX(id) AS last_id, channel, created_at
         FROM ambassador_requests WHERE status = 'paid' GROUP BY telegram_id ORDER BY last_id DESC LIMIT 30
       ) g LEFT JOIN users u ON u.telegram_id = g.telegram_id ORDER BY g.last_id DESC`
    ).all();
    return jsonResponse({ items: results, now: Date.now() });
  }
  const list = `FROM ambassador_requests r LEFT JOIN users u ON u.telegram_id = r.telegram_id
       WHERE ${tab === "paid" ? "+r.status = ?1 AND r.telegram_id = ?2" : "r.status = ?1"} ORDER BY r.id ${order} LIMIT 30`;
  const result = await env.DB.prepare(tab === "rejected" ? `SELECT r.*, u.username ${list}` :
    `WITH l AS (
       SELECT r.*, u.username, ${since("r")} AS since,
         MIN(${since("r")} + ${AMBASSADOR_COUNT_MS}, COALESCE((SELECT ${since("n")} FROM ambassador_requests n
           WHERE n.telegram_id = r.telegram_id AND n.id > r.id AND n.status != 'rejected' ORDER BY n.id LIMIT 1), ${Number.MAX_SAFE_INTEGER})) AS until
         ${tab === "review" ? `, (SELECT COUNT(*) FROM ambassador_requests p WHERE p.telegram_id = r.telegram_id AND p.status = 'paid') AS paid_count,
         (SELECT COALESCE(SUM(p.reward_gold), 0) FROM ambassador_requests p WHERE p.telegram_id = r.telegram_id AND p.status = 'paid') AS paid_gold` : ""}
       ${list})
     SELECT l.*, COUNT(f.telegram_id) AS friends, COALESCE(SUM(f.active), 0) AS active,
       COALESCE(SUM(f.ads_watched), 0) AS ads, COALESCE(SUM(f.ads_watched * f.active), 0) AS active_ads
     FROM l LEFT JOIN (SELECT telegram_id, referred_by, created_at, ads_watched, ${FRIEND_ACTIVE} AS active FROM users WHERE linked_to IS NULL) f
       ON f.referred_by = l.telegram_id AND f.created_at >= l.since AND f.created_at < l.until
     GROUP BY l.id ORDER BY l.id ${order}`
  ).bind(...(tab === "paid" ? [tab, body.user] : [tab])).all();
  return jsonResponse({ items: result.results, now: Date.now() });
}
// ambassador/resolve {id, action: 'pay', gold, force} or {id, action: 'reject', reason}. Before it is paid, a Telegram post is read
// once more: deleted, or without the invite link, it is paid only with force
async function adminAmbassadorResolve(env, body) {
  const { id, gold } = body;
  const pay = body.action === "pay";
  if (!isId(id)) return jsonResponse({ error: "invalid_id" }, 400);
  if (!pay && body.action !== "reject") return jsonResponse({ error: "invalid_action" }, 400);
  if (pay && !(Number.isSafeInteger(gold) && gold >= AMBASSADOR_MIN_GOLD && gold <= AMBASSADOR_MAX_GOLD)) return jsonResponse({ error: "invalid_amount" }, 400);
  const now = Date.now();
  const reason = pay ? "" : cleanText(body.reason, PROMO_REASON_MAX);
  let row;
  if (pay) {
    const old = await env.DB.prepare("SELECT platform, link, telegram_id, invite_found FROM ambassador_requests WHERE id = ? AND status = 'review'").bind(id).first();
    if (old && old.platform === "telegram" && old.invite_found && body.force !== true) {
      const at = ambassadorLink("telegram", old.link);
      const post = await ambassadorReadPost(at.name, at.id, old.telegram_id);
      if (post.gone || post.invite === false) return jsonResponse({ error: "post_gone" }, 409);
    }
    // the Gold is added only when the line before it changed the request, so it is paid once however often Pay is pressed
    const [paid] = await env.DB.batch([
      env.DB.prepare(
        `UPDATE ambassador_requests SET status = 'paid', reward_gold = ?1, resolved_at = ?2 WHERE id = ?3 AND status = 'review'
           AND EXISTS (SELECT 1 FROM users WHERE telegram_id = ambassador_requests.telegram_id AND ${CAN_PLAY}) RETURNING *`
      ).bind(gold, now, id),
      env.DB.prepare(
        `UPDATE users SET gold = gold + ?1, gold_earned = gold_earned + ?1
         WHERE telegram_id = (SELECT telegram_id FROM ambassador_requests WHERE id = ?2) AND changes() = 1`
      ).bind(gold, id)
    ]);
    row = paid.results[0];
  } else {
    row = await env.DB.prepare(
      "UPDATE ambassador_requests SET status = 'rejected', reason = ?, resolved_at = ? WHERE id = ? AND status = 'review' RETURNING *"
    ).bind(reason || null, now, id).first();
  }
  if (!row) {
    const current = await env.DB.prepare("SELECT status FROM ambassador_requests WHERE id = ?").bind(id).first();
    return jsonResponse({ error: !current ? "request_not_found" : current.status === "review" ? "player_blocked" : "already_answered" }, 409);
  }
  await sendMessage(env, row.telegram_id, {
    text: pay
      ? `✅ Your post was approved\n\n💰 You got ${promoNumber(gold)} Gold.\n🔗 ${row.link}\n\n` + (row.created_at + AMBASSADOR_EVERY_MS > now
        ? "You can send another post in The Ambassador when the timer there ends." : "You can send another post in The Ambassador now.")
      : `❌ Your post was rejected\n\n${reason ? `Reason: ${reason}\n` : ""}🔗 ${row.link}\n\nYou can fix it and send it again in The Ambassador.`,
    link_preview_options: { is_disabled: true }
  });
  return jsonResponse({ ok: true, id, status: row.status });
}

// --- Admin panel ---
// /api/admin/…: this is the only door. It checks Telegram's signature and that it is the admin's account on every request, before
// anything is read; hiding the panel's button in the app protects nothing. Amounts are whole Gold and millionths of a USDT
const ADMIN_PAGE = 30; // linked accounts sent at once
const ADMIN_VIP_MAX_DAYS = 365;
const ADMIN_MAX_AMOUNT = 1e12;
const ADMIN_ICON_PATTERN = /^data:image\/(?:webp|jpeg|png);base64,[A-Za-z0-9+/]+={0,2}$/;
const ADMIN_ICON_MAX = 60000; // characters; every player who opens Tasks loads it
const ADMIN_ACTIONS = {
  "stats": adminStats,
  "user/find": adminUserFind, "user/balance": adminUserBalance, "user/vip": adminUserVip, "user/ban": adminUserBan, "banned": adminBannedList,
  "linked": adminLinkedList, "linked/find": adminLinkedFind, "linked/check": adminLinkCheck, "linked/link": adminLink, "linked/unlink": adminUnlink,
  "tasks": adminTasksList, "tasks/save": adminTaskSave, "tasks/pin": adminTaskPin, "tasks/delete": adminTaskDelete,
  "promo": adminPromoList, "promo/create": adminPromoCreate, "promo/delete": adminPromoDelete,
  "links": adminLinksList, "links/create": adminLinkCreate, "links/delete": adminLinkDelete,
  "withdraw/resend": adminWithdrawResend, "orders": adminOrdersList, "orders/resolve": adminOrdersResolve,
  "ambassador": adminAmbassadorList, "ambassador/resolve": adminAmbassadorResolve
};
async function handleAdmin(request, env, path, ctx) {
  let body;
  try {
    body = await request.json();
  } catch (e) {
    return jsonResponse({ error: "invalid_body" }, 400);
  }
  const auth = await authenticateRequest(request, env, body);
  if (!auth.ok) return auth.response;
  if (auth.telegramId !== ADMIN_TELEGRAM_ID) return jsonResponse({ error: "forbidden" }, 403);
  if (path.startsWith("broadcast/") && BROADCAST_ACTIONS.includes(path.slice(10))) return adminBroadcast(env, path.slice(10), body, new URL(request.url).origin);
  if (!Object.hasOwn(ADMIN_ACTIONS, path)) return jsonResponse({ error: "not_found" }, 404);
  return ADMIN_ACTIONS[path](env, body, ctx);
}
const isId = (n) => Number.isSafeInteger(n) && n > 0;
const isAmount = (n) => Number.isSafeInteger(n) && n >= 0 && n <= ADMIN_MAX_AMOUNT;
const cleanText = (text, max) => (typeof text === "string" ? Array.from(text.trim()).slice(0, max).join("") : "");

// user/find {id}: everything the database holds about a player, and the accounts linked with it
async function adminUserFind(env, body) {
  if (!isId(body.id)) return jsonResponse({ error: "invalid_id" }, 400);
  const [userRes, moneyRes, friendsRes] = await env.DB.batch([
    env.DB.prepare("SELECT * FROM users WHERE telegram_id = ?1").bind(body.id),
    env.DB.prepare(
      `SELECT (SELECT COALESCE(SUM(amount_usdt), 0) FROM deposits WHERE telegram_id = ?1) AS deposited,
              (SELECT COALESCE(SUM(net_usdt), 0) FROM withdrawals WHERE telegram_id = ?1 AND status = 'approved') AS withdrawn`
    ).bind(body.id),
    env.DB.prepare(
      `SELECT COUNT(*) AS invited, COALESCE(SUM(${FRIEND_ACTIVE}), 0) AS active, COALESCE(SUM(ads_watched), 0) AS ads,
              COALESCE(SUM(ads_watched * ${FRIEND_ACTIVE}), 0) AS active_ads, COALESCE(SUM(gold_from_tasks * ${FRIEND_TASKS_PERCENT} / 100), 0) AS commission
       FROM users WHERE ${FRIENDS_OF}`
    ).bind(body.id)
  ]);
  const u = userRes.results[0];
  if (!u) return jsonResponse({ error: "user_not_found" }, 404);
  const days = [u.ads_today_date, u.games_date, u.lock_date, u.checkin_date, u.streak_last_claim_date, u.mining_cycle_date, u.vip_tasks_date, u.device_date];
  const today = todayUTC();
  const paid = u.vip_paid_date && shiftUTCDate(u.vip_paid_date, VIP_DAYS) > today;
  return jsonResponse({
    telegram_id: u.telegram_id, username: u.username, first_name: u.first_name,
    gold: u.gold, usdt: u.usdt, locked_usdt: u.locked_usdt,
    created_at: u.created_at, banned_at: u.banned_at, linked_to: u.linked_to,
    last_day: days.filter(Boolean).sort().pop() || null,
    gold_earned: u.gold_earned, ...moneyRes.results[0],
    // end: the first day without VIP; paid: day 1 of the 30 days that were bought, which may still be to come
    vip: { on: u.vip_end_date > today, end: u.vip_end_date, paid: paid ? u.vip_paid_date : null, days_left: u.vip_end_date > today ? daysBetween(today, u.vip_end_date) : 0, today },
    ads: u.ads_watched, games: u.games_played, tasks: u.tasks_done,
    invited_by: u.referred_by, tracking_code: u.tracking_code, friends: friendsRes.results[0],
    linked: await linkedGroup(env, u)
  });
}
function daysBetween(from, to) {
  return Math.round((Date.parse(to) - Date.parse(from)) / 86400000);
}

// user/balance {id, gold, usdt, locked_usdt, was}: was = the balance the admin saw. If the player's balance has changed since,
// nothing is written and the new one goes back, so what the player just earned or paid is never overwritten
async function adminUserBalance(env, body) {
  const { id, gold, usdt, locked_usdt: locked, was } = body;
  if (!isId(id)) return jsonResponse({ error: "invalid_id" }, 400);
  if (![gold, usdt, locked].every(isAmount) || locked > usdt || !was) return jsonResponse({ error: "invalid_amount" }, 400);
  if (![was.gold, was.usdt, was.locked_usdt].every(Number.isSafeInteger)) return jsonResponse({ error: "invalid_amount" }, 400);
  const saved = await env.DB.prepare(
    `UPDATE users SET gold = ?2, usdt = ?3, locked_usdt = ?4 WHERE telegram_id = ?1 AND gold = ?5 AND usdt = ?6 AND locked_usdt = ?7
     RETURNING gold, usdt, locked_usdt`
  ).bind(id, gold, usdt, locked, was.gold, was.usdt, was.locked_usdt).first();
  if (saved) return jsonResponse(saved);
  const now = await env.DB.prepare("SELECT gold, usdt, locked_usdt FROM users WHERE telegram_id = ?").bind(id).first();
  return now ? jsonResponse({ error: "balance_changed", ...now }, 409) : jsonResponse({ error: "user_not_found" }, 404);
}

// user/vip {id, days}: gives days of VIP, as Earn Free VIP does (from today, or after the last day of the VIP that runs); 0 takes
// VIP away, the paid days too, so the player can buy it again
async function adminUserVip(env, body) {
  const { id, days } = body;
  if (!isId(id)) return jsonResponse({ error: "invalid_id" }, 400);
  if (!Number.isInteger(days) || days < 0 || days > ADMIN_VIP_MAX_DAYS) return jsonResponse({ error: "invalid_days" }, 400);
  const row = await (days
    ? env.DB.prepare(
        `UPDATE users SET vip_start_date = CASE WHEN vip_end_date > ?2 THEN vip_start_date ELSE ?2 END,
                vip_end_date = date(CASE WHEN vip_end_date > ?2 THEN vip_end_date ELSE ?2 END, '+${days} days')
         WHERE telegram_id = ?1 RETURNING vip_end_date`
      ).bind(id, todayUTC())
    : env.DB.prepare("UPDATE users SET vip_start_date = NULL, vip_end_date = NULL, vip_paid_date = NULL WHERE telegram_id = ? RETURNING vip_end_date").bind(id)
  ).first();
  return row ? jsonResponse({ end: row.vip_end_date }) : jsonResponse({ error: "user_not_found" }, 404);
}

// user/ban {id, on}: an account that is banned already keeps its first date
async function adminUserBan(env, body) {
  if (!isId(body.id)) return jsonResponse({ error: "invalid_id" }, 400);
  if (body.id === ADMIN_TELEGRAM_ID) return jsonResponse({ error: "own_account" }, 400);
  const row = await (body.on === true
    ? env.DB.prepare("UPDATE users SET banned_at = COALESCE(banned_at, ?) WHERE telegram_id = ? RETURNING banned_at").bind(Date.now(), body.id)
    : env.DB.prepare("UPDATE users SET banned_at = NULL WHERE telegram_id = ? RETURNING banned_at").bind(body.id)
  ).first();
  return row ? jsonResponse({ banned_at: row.banned_at }) : jsonResponse({ error: "user_not_found" }, 404);
}

async function adminBannedList(env) {
  const { results } = await env.DB.prepare(
    "SELECT telegram_id, username, first_name, banned_at FROM users WHERE banned_at IS NOT NULL ORDER BY banned_at DESC LIMIT 200"
  ).all();
  return jsonResponse({ items: results });
}

// Linked accounts. linked_to = the older account that plays instead of this one; unlinked_from = the account it was linked to
// before the admin let it play. LINKED_COLUMNS: what the panel shows of each
const LINKED_COLUMNS = "telegram_id, username, first_name, ads_watched, created_at, linked_to, unlinked_from, banned_at";
// All the accounts linked with u, now or before Unlink, and u itself. The account they are linked to comes first
async function linkedGroup(env, u) {
  const main = u.linked_to || u.unlinked_from || null;
  const { results } = await env.DB.prepare(
    `SELECT ${LINKED_COLUMNS} FROM users WHERE telegram_id IN (?1, ?2) OR linked_to IN (?1, ?2) OR unlinked_from IN (?1, ?2)
     ORDER BY created_at, telegram_id LIMIT 100`
  ).bind(u.telegram_id, main).all();
  return results.length > 1 ? results : [];
}

// linked/find {id}: either of the two accounts finds both
// stats: the Statistics section, one read of every player and no write. Banned and linked accounts and the admin's own are left out.
// Money leaves the deposited part (locked_usdt) out; ready = players whose USDT and Gold together reach the smallest withdrawal
const STATS_DAYS = 7;
async function adminStats(env) {
  const today = todayUTC();
  const free = "MAX(0, usdt - locked_usdt)";
  const ready = `${free} + gold * ${CONVERT_USDT_PER_GOLD} >= ${WITHDRAW_MIN_CENTS * 10000}`;
  const active = ["ads_today_date", "games_date", "lock_date", "checkin_date", "streak_last_claim_date", "mining_cycle_date", "vip_tasks_date"].map((c) => `${c} IS ?1`).join(" OR ");
  // since_N: the players who joined in the last N days before today, and today
  const since = Array.from({ length: STATS_DAYS }, (_, n) => `TOTAL(created_at >= ?2 - ${n * 86400000}) AS since_${n}`).join(", ");
  const u = await env.DB.prepare(
    `SELECT COUNT(*) AS players, TOTAL(${active}) AS active, ${since}, TOTAL(${free}) AS usdt, TOTAL(gold) AS gold,
            TOTAL(${ready}) AS ready, TOTAL(CASE WHEN ${ready} THEN ${free} END) AS ready_usdt, TOTAL(CASE WHEN ${ready} THEN gold END) AS ready_gold
     FROM users WHERE ${CAN_PLAY} AND telegram_id != ?3`
  ).bind(today, Date.parse(today), ADMIN_TELEGRAM_ID).first();
  const joined = Array.from({ length: STATS_DAYS }, (_, n) => u[`since_${n}`] - (n ? u[`since_${n - 1}`] : 0)).reverse();
  return jsonResponse({
    today, players: u.players, active: u.active, joined, // joined: new players of each day, today last
    min: WITHDRAW_MIN_CENTS * 10000, ready: { players: u.ready, usdt: u.ready_usdt, gold: u.ready_gold }, all: { usdt: u.usdt, gold: u.gold }
  });
}
async function adminLinkedFind(env, body) {
  if (!isId(body.id)) return jsonResponse({ error: "invalid_id" }, 400);
  const u = await env.DB.prepare("SELECT telegram_id, linked_to, unlinked_from FROM users WHERE telegram_id = ?").bind(body.id).first();
  return u ? jsonResponse({ items: await linkedGroup(env, u) }) : jsonResponse({ error: "user_not_found" }, 404);
}

// linked {tab, after}: the accounts that are linked (tab "linked") or were unlinked by the admin ("unlinked"), those of one main account
// together. after = [main account, id] of the last one on the screen. Read from the index, so only a page of rows is read
async function adminLinkedList(env, body) {
  const column = body.tab === "unlinked" ? "unlinked_from" : "linked_to";
  const after = Array.isArray(body.after) && body.after.length === 2 && body.after.every(isId) ? body.after : [Number.MAX_SAFE_INTEGER, 0];
  const { results } = await env.DB.prepare(
    `SELECT ${LINKED_COLUMNS.split(", ").map((c) => "u." + c).join(", ")}, m.username AS main_username, m.first_name AS main_first_name
     FROM users u LEFT JOIN users m ON m.telegram_id = u.${column}
     WHERE u.${column} IS NOT NULL AND (u.${column}, u.telegram_id) < (?1, ?2)
     ORDER BY u.${column} DESC, u.telegram_id DESC LIMIT ${ADMIN_PAGE + 1}`
  ).bind(...after).all();
  return jsonResponse({ items: results.slice(0, ADMIN_PAGE), more: results.length > ADMIN_PAGE });
}

// The two accounts of a link: the older one plays, the newer one is blocked. An account that is linked already stands for the one
// it is linked to, so linked_to always names an account that can play. { error } when they cannot be linked
async function adminLinkPair(env, body) {
  if (!isId(body.a) || !isId(body.b)) return { error: "invalid_id" };
  if (body.a === body.b) return { error: "same_account" };
  const read = (id) => env.DB.prepare(
    `SELECT ${LINKED_COLUMNS} FROM users WHERE telegram_id = (SELECT COALESCE(linked_to, telegram_id) FROM users WHERE telegram_id = ?)`
  ).bind(id);
  const [a, b] = (await env.DB.batch([read(body.a), read(body.b)])).map((r) => r.results[0]);
  if (!a || !b) return { error: "user_not_found", id: a ? body.b : body.a };
  if (a.telegram_id === b.telegram_id) return { error: "already_linked" };
  const [older, newer] = (a.created_at - b.created_at || a.telegram_id - b.telegram_id) < 0 ? [a, b] : [b, a];
  return newer.telegram_id === ADMIN_TELEGRAM_ID ? { error: "own_account" } : { older, newer };
}
// linked/check {a, b}: which of the two would be blocked, for the question before Link
async function adminLinkCheck(env, body) {
  const pair = await adminLinkPair(env, body);
  return jsonResponse(pair, pair.error ? 400 : 200);
}
// linked/link {a, b}: also an account that was unlinked before. The accounts linked to the newer one move to the older one
async function adminLink(env, body) {
  const pair = await adminLinkPair(env, body);
  if (pair.error) return jsonResponse(pair, 400);
  const { meta } = await env.DB.prepare(
    `UPDATE users SET linked_to = ?1, unlinked_from = NULL, unlinked_at = NULL WHERE (telegram_id = ?2 OR linked_to = ?2) AND telegram_id <> ?1
       AND (SELECT linked_to FROM users WHERE telegram_id = ?1) IS NULL`
  ).bind(pair.older.telegram_id, pair.newer.telegram_id).run();
  return meta.changes ? jsonResponse(pair) : jsonResponse({ error: "try_again" }, 409);
}
// linked/unlink {id}: it can play again, and is never linked by itself any more (see settleDevice)
async function adminUnlink(env, body) {
  if (!isId(body.id)) return jsonResponse({ error: "invalid_id" }, 400);
  const row = await env.DB.prepare(
    "UPDATE users SET unlinked_from = linked_to, unlinked_at = ?, linked_to = NULL WHERE telegram_id = ? AND linked_to IS NOT NULL RETURNING unlinked_from"
  ).bind(Date.now(), body.id).first();
  return row ? jsonResponse(row) : jsonResponse({ error: "not_linked" }, 409);
}

// tasks {section}: pinned ones first, as the players see them; the finished ones last
async function adminTasksList(env, body) {
  const section = body.section === "partner" ? "partner" : "exclusive";
  const { results } = await env.DB.prepare(
    `SELECT * FROM tasks WHERE section = ?
     ORDER BY (max_claims IS NOT NULL AND claims_count >= max_claims), pinned_at IS NULL, pinned_at, ${section === "partner" ? "-id" : "id"}`
  ).bind(section).all();
  return jsonResponse({ items: results });
}
// tasks/save {id?, section, title, description, link, reward, max_claims, icon}: a new task, or the changes of one (its claims and pin stay;
// a new limit opens a full task again, or completes it, and its order with it). A limit that would close a paid order before all its
// executions is refused with paid_order until the admin confirms it (close: true)
async function adminTaskSave(env, body, ctx) {
  const title = cleanText(body.title, 60);
  const link = typeof body.link === "string" ? body.link.trim() : "";
  const icon = body.icon || null;
  const max = body.max_claims ?? null;
  if (!title || !["exclusive", "partner"].includes(body.section)) return jsonResponse({ error: "invalid_task" }, 400);
  if (link.length > 500 || !/^https:\/\/[^\s/?#]+\.[^\s]+$/i.test(link)) return jsonResponse({ error: "invalid_link" }, 400);
  if (!Number.isInteger(body.reward) || body.reward < 1 || body.reward > 100000) return jsonResponse({ error: "invalid_reward" }, 400);
  if (max !== null && (!Number.isInteger(max) || max < 1 || max > 1e9)) return jsonResponse({ error: "invalid_limit" }, 400);
  if (icon !== null && (typeof icon !== "string" || icon.length > ADMIN_ICON_MAX || !ADMIN_ICON_PATTERN.test(icon))) return jsonResponse({ error: "invalid_image" }, 400);
  if (body.id != null && !isId(body.id)) return jsonResponse({ error: "invalid_id" }, 400);
  if (body.id != null && max !== null && body.close !== true) {
    const order = await env.DB.prepare(
      `SELECT o.id, o.executions, t.claims_count AS done FROM promo_orders o JOIN tasks t ON t.id = o.task_id
       WHERE o.task_id = ?1 AND o.status = 'approved' AND o.price_usdt > 0 AND t.claims_count >= ?2 AND t.claims_count < o.executions`
    ).bind(body.id, max).first();
    if (order) return jsonResponse({ error: "paid_order", order }, 409);
  }
  const values = [body.section, title, cleanText(body.description, 120), icon, link, body.reward, max];
  const row = await (body.id != null
    ? env.DB.prepare(
        `UPDATE tasks SET section = ?1, title = ?2, description = ?3, icon = ?4, link = ?5, reward = ?6, max_claims = ?7,
           completed_at = CASE WHEN claims_count >= ?7 THEN COALESCE(completed_at, ?8) END WHERE id = ?9 RETURNING id, completed_at`
      ).bind(...values, Date.now(), body.id)
    : env.DB.prepare("INSERT INTO tasks (section, title, description, icon, link, reward, max_claims) VALUES (?, ?, ?, ?, ?, ?, ?) RETURNING id").bind(...values)
  ).first();
  if (!row) return jsonResponse({ error: "task_not_found" }, 404);
  if (row.completed_at) await completeTask(env, ctx, row.id);
  else if (body.id != null) {
    // open again: an order that was closed early goes on
    await env.DB.prepare("UPDATE promo_orders SET status = 'approved', delivered = NULL WHERE task_id = ? AND status = 'completed' AND delivered < executions")
      .bind(row.id).run();
  }
  return jsonResponse({ id: row.id });
}
async function adminTaskPin(env, body) {
  if (!isId(body.id)) return jsonResponse({ error: "invalid_id" }, 400);
  const { meta } = await env.DB.prepare("UPDATE tasks SET pinned_at = ? WHERE id = ?").bind(body.on === true ? Date.now() : null, body.id).run();
  return meta.changes ? jsonResponse({ ok: true }) : jsonResponse({ error: "task_not_found" }, 404);
}
// The rows of task_claims stay: finding them would read the whole table, and an id is never used again (AUTOINCREMENT)
async function adminTaskDelete(env, body) {
  if (!isId(body.id)) return jsonResponse({ error: "invalid_id" }, 400);
  const { meta } = await env.DB.prepare("DELETE FROM tasks WHERE id = ?").bind(body.id).run();
  return meta.changes ? jsonResponse({ ok: true }) : jsonResponse({ error: "task_not_found" }, 404);
}

// promo: the codes that can still be used first
async function adminPromoList(env) {
  const { results } = await env.DB.prepare("SELECT * FROM promo_codes ORDER BY (max_uses IS NOT NULL AND uses_count >= max_uses), code").all();
  return jsonResponse({ items: results });
}
async function adminPromoCreate(env, body) {
  const code = typeof body.code === "string" ? body.code.trim().toUpperCase() : "";
  const max = body.max_uses ?? null;
  if (!/^[A-Z0-9_-]{1,40}$/.test(code)) return jsonResponse({ error: "invalid_code" }, 400);
  if (!["gold", "usdt"].includes(body.currency) || !isAmount(body.reward) || body.reward < 1) return jsonResponse({ error: "invalid_reward" }, 400);
  if (max !== null && (!Number.isInteger(max) || max < 1 || max > 1e9)) return jsonResponse({ error: "invalid_limit" }, 400);
  const { meta } = await env.DB.prepare("INSERT OR IGNORE INTO promo_codes (code, reward, currency, max_uses) VALUES (?, ?, ?, ?)")
    .bind(code, body.reward, body.currency, max).run();
  return meta.changes ? jsonResponse({ code }) : jsonResponse({ error: "code_exists" }, 409);
}
// The rows of promo_redemptions stay (finding them would read the whole table): a code made again with the same name gives nothing
// to the players who used the old one
async function adminPromoDelete(env, body) {
  const { meta } = await env.DB.prepare("DELETE FROM promo_codes WHERE code = ?").bind(String(body.code || "")).run();
  return meta.changes ? jsonResponse({ ok: true }) : jsonResponse({ error: "code_not_found" }, 404);
}

// Tracking links: …?startapp=trk_<code>. A new account opened from one keeps the code (users.tracking_code, written with the account
// itself). The numbers are counted when the admin opens the list, from the accounts of those links; a linked (second) account is
// not counted
async function adminLinksList(env) {
  const { results } = await env.DB.prepare(
    `SELECT l.code, l.name, l.created_at, COUNT(u.telegram_id) AS users, COALESCE(SUM(${FRIEND_ACTIVE}), 0) AS active,
            COALESCE(SUM(u.ads_watched * ${FRIEND_ACTIVE}), 0) AS active_ads, COALESCE(SUM(u.ads_watched), 0) AS ads
     FROM tracking_links l LEFT JOIN users u ON u.tracking_code = l.code AND u.linked_to IS NULL
     GROUP BY l.code ORDER BY l.created_at DESC`
  ).all();
  return jsonResponse({ items: results });
}
// the code comes from the name (Latin letters and digits); a name without any gets a random code
async function adminLinkCreate(env, body) {
  const name = cleanText(body.name, 60);
  if (!name) return jsonResponse({ error: "missing_name" }, 400);
  const code = name.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 24).replace(/_+$/, "") ||
    Array.from({ length: 6 }, () => "abcdefghijklmnopqrstuvwxyz0123456789"[randomIndex(36)]).join("");
  const { meta } = await env.DB.prepare("INSERT OR IGNORE INTO tracking_links (code, name, created_at) VALUES (?, ?, ?)").bind(code, name, Date.now()).run();
  return meta.changes ? jsonResponse({ code }) : jsonResponse({ error: "link_exists" }, 409);
}
// The accounts keep the code (taking it away would be two writes for each of them), so the same name made again counts them again
async function adminLinkDelete(env, body) {
  const { meta } = await env.DB.prepare("DELETE FROM tracking_links WHERE code = ?").bind(String(body.code || "")).run();
  return meta.changes ? jsonResponse({ ok: true }) : jsonResponse({ error: "link_not_found" }, 404);
}

// withdraw/resend: the pending requests whose copy never reached the admin, and older than WITHDRAW_STUCK_AFTER_MS, so one that is
// being sent now is not taken. Each gets its copy with its buttons, WITHDRAW_RESEND_LIMIT a press
const WITHDRAW_STUCK_AFTER_MS = 2 * 60 * 1000;
const WITHDRAW_RESEND_LIMIT = 10;
async function adminWithdrawResend(env) {
  const { results } = await env.DB.prepare(
    `SELECT * FROM withdrawals WHERE status = 'pending' AND admin_message_id IS NULL AND created_at < ? ORDER BY id LIMIT ${WITHDRAW_RESEND_LIMIT}`
  ).bind(Date.now() - WITHDRAW_STUCK_AFTER_MS).all();
  let sent = 0;
  for (const row of results) {
    const copy = await sendMessage(env, ADMIN_TELEGRAM_ID, {
      text: buildAdminWithdrawText("pending", row, { info: await withdrawAdminInfo(env, row.telegram_id) }),
      parse_mode: "HTML",
      reply_markup: withdrawAdminKeyboard(row)
    });
    if (copy.state !== "ok") {
      console.error("stuck withdraw not resent:", row.id, copy.state, JSON.stringify(copy.data || copy.error || null));
      continue;
    }
    sent++;
    // only while it has no copy yet, so a second press does not take it again
    await env.DB.prepare("UPDATE withdrawals SET admin_message_id = ? WHERE id = ? AND admin_message_id IS NULL").bind(copy.result.message_id, row.id).run()
      .catch((e) => console.error("resent withdraw copy number not saved:", row.id, e?.message || e));
  }
  return jsonResponse({ found: results.length, sent });
}

// --- Broadcast (the same as in MinerX-Realm) ---
// The admin sends a message to the bot and replies to it with /broadcast; the bot keeps it and, from the
// admin panel (Send Preview, Start), copies it to every user with copyMessage. BroadcastSender (Durable Object, one
// instance) does the sending in batches, one batch per alarm run, so it goes on for hours with no cron and nothing
// left open. Each group of users is saved as done BEFORE it is sent, so nobody gets the message twice: a restart in
// the middle of a group skips the rest of that group instead (counted as "skipped by a restart"). A message is sent
// again only after a 429, when Telegram says it was not sent; a timeout or a network error may have delivered it, so
// it is never repeated. Nothing is written to D1: the progress and the history live in the object's own storage
const BROADCAST_BATCH_SIZE = 20;            // users per alarm run (20 Telegram calls of the 50 a run may make)
const BROADCAST_SAVE_EVERY = 10;            // progress is saved before each group of 10 is sent
const BROADCAST_MAX_PER_SEC = 5;            // starting speed (Telegram allows about 30 a second for the whole bot)
const BROADCAST_MIN_PER_SEC = 3;            // the slowest it gets after repeated 429s
const BROADCAST_SEND_TIMEOUT_MS = 10000;    // one Telegram call; after it the message counts as uncertain
const BROADCAST_429_EXTRA_MS = 2000;        // waited on top of Telegram's retry_after
const BROADCAST_429_SLOWDOWN_EVERY = 3;     // every 3rd 429 halves the speed (never below the minimum)
const BROADCAST_429_MAX_PER_USER = 5;       // 429s in a row on the same user before the broadcast is paused
const BROADCAST_429_NOTIFY_MS = 5 * 60 * 1000; // a wait this long is told to the admin
const BROADCAST_MAX_ERRORS_IN_ROW = 10;     // unexpected / uncertain errors in a row before the broadcast is paused
const BROADCAST_ERROR_RETRY_MS = 10000;     // next run after an alarm run that failed
const BROADCAST_STALLED_MS = 2 * 60 * 1000; // a running broadcast with no activity this long shows as Stalled
const BROADCAST_HISTORY_MAX = 10;
const BROADCAST_TEXT_MAX = 3500;            // a text message (Telegram allows 4096)
const BROADCAST_CAPTION_MAX = 1024;         // the text under a photo / video: Telegram's limit for bots
const BROADCAST_BUTTONS_MAX = 3;
const BROADCAST_BUTTON_TEXT_MAX = 40;
const BROADCAST_CONFIRM_TTL_MS = 10 * 60 * 1000; // Start must be confirmed within this after its user count
const PLAY_LINK = "https://t.me/Loot_RushBot/play"; // the app's own link
// Paid ads (Promo Orders of type broadcast): kept per order in the object's storage, how far the sending got (the last
// user id done) and how many got it, so a send stopped with Cancel goes on later with only the players not reached
const BROADCAST_ADS_KEPT = 50;
const BROADCAST_ACTIONS = ["status", "load", "preview", "prepare", "start", "pause", "resume", "cancel", "history"];

function broadcastStub(env) {
  return env.BROADCAST_SENDER.get(env.BROADCAST_SENDER.idFromName("main"));
}

// One Telegram call with a time limit, sorted into what the broadcast does next:
// ok | rate_limited (429: not sent, sent again after the wait) | blocked (the user blocked the bot, deleted the
// account, never started it...) | fatal (the message itself is refused, so it would fail for everyone: paused at
// once) | unexpected (another refusal) | uncertain (timeout, network, 5xx: it may have arrived)
async function broadcastTelegramCall(env, method, payload) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), BROADCAST_SEND_TIMEOUT_MS);
  try {
    const res = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/${method}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: controller.signal
    });
    const data = await res.json().catch(() => null);
    if (!data) return { kind: "uncertain", description: `HTTP ${res.status}` };
    if (data.ok) return { kind: "ok", result: data.result };
    const code = Number(data.error_code) || res.status;
    const description = String(data.description || `error ${code}`);
    const d = description.toLowerCase();
    let kind;
    if (code === 429) kind = "rate_limited";
    else if (code === 401 || code === 404) kind = "fatal";
    else if (code === 403) kind = "blocked";
    else if (code === 400 && /chat not found|peer_id_invalid|user not found|user is deactivated|input_user_deactivated|bot can't initiate|chat_write_forbidden/.test(d)) kind = "blocked";
    else if (code === 400 && /message to copy not found|message_id_invalid|message can't be copied|button|url|reply markup|can't parse|too long|web_app|entit|caption|text must be non-empty|wrong file/.test(d)) kind = "fatal";
    else if (code >= 500) kind = "uncertain";
    else kind = "unexpected";
    const retryAfter = Number(data.parameters && data.parameters.retry_after) || 0;
    return { kind, code, description, retryAfter };
  } catch (e) {
    return { kind: "uncertain", description: e && e.name === "AbortError" ? "no answer within 10s" : String((e && e.message) || e) };
  } finally {
    clearTimeout(timer);
  }
}

// The message the admin replied /broadcast to: what it is, or null when it can't be broadcast
function broadcastMessageKind(msg) {
  if (typeof msg.text === "string") return "text";
  if (msg.photo) return "photo";
  if (msg.animation) return "gif";
  if (msg.video) return "video";
  if (msg.audio) return "audio";
  if (msg.voice) return "voice";
  if (msg.document) return "file";
  return null;
}
const BROADCAST_KIND_LABELS = { text: "Text", photo: "Photo", gif: "GIF", video: "Video", audio: "Audio", voice: "Voice", file: "File" };

// The panel's buttons, checked: at most 3, each a https link with 1-40 characters of text
function validateBroadcastButtons(list, origin) {
  if (list == null) return { buttons: [] };
  if (!Array.isArray(list) || list.length > BROADCAST_BUTTONS_MAX) return { error: "invalid_buttons" };
  const buttons = [];
  for (const b of list) {
    const text = b && typeof b.text === "string" ? b.text.trim() : "";
    const length = Array.from(text).length;
    if (!length || length > BROADCAST_BUTTON_TEXT_MAX) return { error: "invalid_button_text" };
    const url = typeof b.url === "string" ? b.url.trim() : "";
    let parsed = null;
    try { parsed = new URL(url); } catch (e) { parsed = null; }
    if (!parsed || parsed.protocol !== "https:" || !parsed.hostname || /\s/.test(url) || url.length > 512) {
      return { error: "invalid_button_url" };
    }
    // the app's own link, with nothing after it, becomes a button that opens the app directly (no extra step); a link
    // with ?startapp= (a tracking or referral link) stays a link, since that button would not pass the code on
    const isAppLink = parsed.hostname.toLowerCase() === "t.me" && !parsed.search && !parsed.hash &&
      parsed.pathname.replace(/\/+$/, "").toLowerCase() === new URL(PLAY_LINK).pathname.toLowerCase();
    buttons.push(isAppLink ? { text, url, app: origin } : { text, url });
  }
  return { buttons };
}
// the broadcast's message to one chat: a paid ad is sent as text (its title, text and #ad), any other message is copied
// from the admin's chat
function broadcastDraftCall(env, chatId, draft, buttons, silent) {
  const common = { chat_id: chatId, reply_markup: broadcastReplyMarkup(buttons), disable_notification: silent ? true : undefined };
  if (draft.promo) {
    return broadcastTelegramCall(env, "sendMessage", { ...common, text: draft.promo.html, parse_mode: "HTML", link_preview_options: { is_disabled: true } });
  }
  return broadcastTelegramCall(env, "copyMessage", { ...common, from_chat_id: draft.chatId, message_id: draft.messageId });
}
// which message a Start was counted for
function broadcastDraftKey(draft) {
  return draft ? (draft.promo ? `promo:${draft.promo.id}` : `msg:${draft.messageId}`) : null;
}
function broadcastReplyMarkup(buttons) {
  if (!buttons || !buttons.length) return undefined;
  return {
    inline_keyboard: buttons.map((b) => [b.app ? { text: b.text, web_app: { url: b.app } } : { text: b.text, url: b.url }])
  };
}
function broadcastDuration(ms) {
  const minutes = Math.max(0, Math.round(ms / 60000));
  return minutes < 60 ? `${minutes}m` : `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

// The admin replied /broadcast to one of their own messages: it is checked, copied back to them exactly as users
// will get it (Telegram checks it as the bot sends it), then kept as the broadcast's message
async function handleBroadcastCommand(message, env) {
  const reply = (text) => sendMessage(env, ADMIN_TELEGRAM_ID, {
    text,
    reply_parameters: { message_id: message.message_id, allow_sending_without_reply: true }
  }).catch(() => null);
  const src = message.reply_to_message;
  if (!src) {
    await reply("Send the message to the bot first, then reply to it with /broadcast.");
    return;
  }
  if (!src.from || src.from.id !== ADMIN_TELEGRAM_ID) {
    await reply("Reply /broadcast to a message you sent yourself, not to one from the bot.");
    return;
  }
  if (src.media_group_id) {
    await reply("Albums can't carry buttons, so they can't be broadcast. Send a single photo or video instead.");
    return;
  }
  const kind = broadcastMessageKind(src);
  if (!kind) {
    await reply("This type of message can't be broadcast. Use text, a photo, a video, a GIF, a file, audio or a voice message.");
    return;
  }
  const body = kind === "text" ? src.text : (src.caption || "");
  const max = kind === "text" ? BROADCAST_TEXT_MAX : BROADCAST_CAPTION_MAX;
  if (body.length > max) {
    await reply(kind === "text"
      ? `The text is ${body.length} characters; the limit is ${max}. Remove ${body.length - max} characters and try again.`
      : `The text under the ${BROADCAST_KIND_LABELS[kind].toLowerCase()} is ${body.length} characters; bots can send at most ${max}. Remove ${body.length - max} characters and try again.`);
    return;
  }
  const stub = broadcastStub(env);
  const state = await stub.fetch("https://broadcast/status", { method: "POST", body: "{}" }).then((r) => r.json()).catch(() => null);
  if (!state) {
    await reply("Could not save the message, try again.");
    return;
  }
  if (state.run && state.run.promo_id) {
    await reply(`A paid ad (Promo Order #${state.run.promo_id}) is being broadcast: let it finish, or cancel it in the Admin Panel, before sending another message.`);
    return;
  }
  if (state.run && (state.run.status === "running" || state.run.status === "stalled")) {
    await reply("A broadcast is being sent: pause or cancel it in the Admin Panel before changing its message.");
    return;
  }
  const copy = await broadcastTelegramCall(env, "copyMessage", {
    chat_id: ADMIN_TELEGRAM_ID, from_chat_id: ADMIN_TELEGRAM_ID, message_id: src.message_id
  });
  if (copy.kind !== "ok") {
    await reply(`Telegram refused to copy this message, so it can't be broadcast: ${copy.description}`);
    return;
  }
  const firstLine = body.split("\n").map((l) => l.trim()).find((l) => l) || "";
  const excerpt = Array.from(firstLine).slice(0, 60).join("") + (Array.from(firstLine).length > 60 ? "…" : "");
  const saved = await stub.fetch("https://broadcast/draft", {
    method: "POST",
    body: JSON.stringify({ chatId: ADMIN_TELEGRAM_ID, messageId: src.message_id, kind, excerpt })
  }).then((r) => r.json()).catch(() => null);
  if (!saved || !saved.ok) {
    await reply(saved && saved.error === "running"
      ? "A broadcast is being sent: pause or cancel it in the Admin Panel before changing its message."
      : saved && saved.error === "promo_run"
        ? "A paid ad is being broadcast: let it finish, or cancel it in the Admin Panel, before sending another message."
        : "Could not save the message, try again.");
    return;
  }
  await reply(
    "✅ Broadcast message saved. The copy above is exactly what users will get.\n\n" +
    (state.run
      ? "A paused broadcast will use this message: open the Admin Panel → 📢 Broadcast, tap Send Preview, then Resume."
      : "Open the Admin Panel → 📢 Broadcast to add buttons, send a preview and start.") +
    "\n\nDon't delete your original message until the broadcast has finished: every copy is made from it."
  );
}

// the paid ads waiting in the Broadcast screen (approved, or being sent), oldest first, with how many players each one
// reached before a Cancel
async function promoBroadcastAds(env, progress) {
  const { results } = await env.DB.prepare(
    `SELECT o.id, o.telegram_id, o.status, o.title, o.description, o.button_text, o.button_url, o.price_usdt AS price, o.created_at, u.username
     FROM promo_orders o LEFT JOIN users u ON u.telegram_id = o.telegram_id
     WHERE o.status IN ('approved', 'sending') AND o.type = 'broadcast' ORDER BY o.id ASC LIMIT 20`
  ).all();
  return (results || []).map((o) => ({ ...o, sent_before: Number(progress && progress[o.id]) || 0 }));
}
// /api/admin/broadcast/<action>: handleAdmin has checked the admin; the request goes to BroadcastSender. Load takes a paid ad (an
// approved broadcast order) as the broadcast's message
async function adminBroadcast(env, action, body, origin) {
  let payload = {};
  if (action === "preview") {
    const checked = validateBroadcastButtons(body.buttons, origin);
    if (checked.error) return jsonResponse({ error: checked.error }, 400);
    payload = { buttons: checked.buttons, silent: body.silent === true };
  }
  if (action === "load") {
    const id = body.id;
    if (!isId(id)) return jsonResponse({ error: "invalid_id" }, 400);
    const order = await env.DB.prepare("SELECT * FROM promo_orders WHERE id = ? AND type = 'broadcast'").bind(id).first();
    if (!order) return jsonResponse({ error: "order_not_found" }, 404);
    if (order.status !== "approved" && order.status !== "sending") return jsonResponse({ error: "not_approved", order_status: order.status }, 409);
    const checked = validateBroadcastButtons(order.button_text && order.button_url ? [{ text: order.button_text, url: order.button_url }] : [], origin);
    if (checked.error) return jsonResponse({ error: checked.error }, 409);
    const title = Array.from(order.title || "");
    payload = {
      promoId: id, html: promoPostCaption(order), buttons: checked.buttons,
      excerpt: title.slice(0, 60).join("") + (title.length > 60 ? "…" : "")
    };
  }
  const res = await broadcastStub(env).fetch(`https://broadcast/${action}`, { method: "POST", body: JSON.stringify(payload) });
  const data = await res.json().catch(() => null);
  if (!data) return jsonResponse({ error: "failed" }, 502);
  // sent in full already (its order could not be marked sent then): marked now
  if (action === "load" && data.error === "already_sent") {
    await env.DB.prepare(
      "UPDATE promo_orders SET status = 'sent', delivered = ?, resolved_at = ? WHERE id = ? AND status IN ('approved', 'sending')"
    ).bind(Number(data.delivered) || 0, Date.now(), payload.promoId).run();
  }
  if (res.ok && (action === "status" || action === "load" || action === "start" || action === "cancel")) {
    data.ads = await promoBroadcastAds(env, data.ad_progress);
  }
  return jsonResponse(data, res.status);
}

export class BroadcastSender {
  constructor(state, env) {
    this.state = state;
    this.env = env;
    this.running = false;
    this.st = {};
    state.blockConcurrencyWhile(async () => {
      this.st = (await state.storage.get("bc")) || {};
    });
  }
  save() {
    return this.state.storage.put("bc", this.st);
  }
  notify(text) {
    return sendMessage(this.env, ADMIN_TELEGRAM_ID, { text }).catch(() => null);
  }
  isStalled(run, now) {
    return run.status === "running" && now - Math.max(run.nextRunAt || 0, run.lastActivityAt || 0) > BROADCAST_STALLED_MS;
  }
  // how long it has been sending: from Start, without the time spent paused (Telegram's waits count as sending)
  activeMs(run, now) {
    return Math.max(0, (run.pausedAt || now) - run.startedAt - (run.pausedMs || 0));
  }
  // broadcasts are numbered #1, #2...
  nextSeq() {
    this.st.seq = (this.st.seq || 0) + 1;
    return this.st.seq;
  }
  view() {
    const now = Date.now();
    const { draft, run } = this.st;
    return {
      ok: true,
      now,
      draft: draft ? {
        kind: draft.kind, excerpt: draft.excerpt,
        buttons: draft.buttons || [], silent: !!draft.silent, previewed: !!draft.previewed,
        promo_id: draft.promo ? draft.promo.id : null
      } : null,
      run: run ? {
        seq: run.seq,
        promo_id: run.promoId || null,
        status: this.isStalled(run, now) ? "stalled" : run.status,
        waiting_until: run.status === "running" && run.waitingUntil > now ? run.waitingUntil : null,
        pause_reason: run.pauseReason || null,
        audience: run.audience,
        processed: run.sent + run.blocked + run.failed + run.uncertain,
        sent: run.sent, blocked: run.blocked, failed: run.failed, uncertain: run.uncertain, skipped: run.skipped,
        rate: run.rate,
        active_ms: this.activeMs(run, now),
        last_activity_at: run.lastActivityAt
      } : null
    };
  }
  async adsProgress() {
    return (await this.state.storage.get("bc_ads")) || {};
  }
  // the view, with how many players each paid ad stopped by a Cancel has reached so far
  async fullView() {
    const ads = await this.adsProgress();
    const progress = {};
    for (const [id, p] of Object.entries(ads)) if (!p.done) progress[id] = p.sent;
    return { ...this.view(), ad_progress: progress };
  }
  async fetch(request) {
    const action = new URL(request.url).pathname.slice(1);
    let body = {};
    try { body = await request.json(); } catch (e) { body = {}; }
    const st = this.st;
    const active = !!st.run;
    const sending = active && st.run.status === "running";
    if (action === "status") return jsonResponse(await this.fullView());
    if (action === "history") {
      return jsonResponse({ ok: true, history: (await this.state.storage.get("bc_hist")) || [] });
    }
    if (action === "draft") {
      if (sending) return jsonResponse({ error: "running" }, 409);
      // a paid ad's send (even paused) keeps its own message until it ends
      if (active && st.run.promoId) return jsonResponse({ error: "promo_run" }, 409);
      const prev = st.draft || {};
      st.draft = {
        chatId: body.chatId, messageId: body.messageId, kind: body.kind, excerpt: body.excerpt,
        buttons: prev.buttons || [], silent: !!prev.silent, previewed: false
      };
      st.pendingStart = null;
      await this.save();
      return jsonResponse({ ok: true });
    }
    if (action === "load") {
      if (active) return jsonResponse({ error: "active" }, 409);
      const done = (await this.adsProgress())[body.promoId];
      if (done && done.done) return jsonResponse({ error: "already_sent", delivered: done.sent }, 409);
      if (this.st.run) return jsonResponse({ error: "active" }, 409);
      st.draft = {
        promo: { id: body.promoId, html: body.html }, kind: "text", excerpt: body.excerpt,
        buttons: body.buttons || [], silent: false, previewed: false
      };
      st.pendingStart = null;
      await this.save();
      return jsonResponse(await this.fullView());
    }
    if (action === "preview") {
      if (!st.draft) return jsonResponse({ error: "no_message" }, 409);
      if (sending) return jsonResponse({ error: "running" }, 409);
      const draft = st.draft;
      // a paid ad keeps the button it was paid with
      const buttons = draft.promo ? (draft.buttons || []) : (body.buttons || []);
      const copy = await broadcastDraftCall(this.env, ADMIN_TELEGRAM_ID, draft, buttons, body.silent);
      if (st.draft !== draft) return jsonResponse({ error: "changed" }, 409);
      st.draft.buttons = buttons;
      st.draft.silent = !!body.silent;
      st.draft.previewed = copy.kind === "ok";
      st.pendingStart = null;
      await this.save();
      if (copy.kind !== "ok") return jsonResponse({ error: "telegram", description: copy.description, state: this.view() }, 502);
      return jsonResponse(this.view());
    }
    if (action === "prepare") {
      if (active) return jsonResponse({ error: "active" }, 409);
      if (!st.draft || !st.draft.previewed) return jsonResponse({ error: "preview_needed" }, 409);
      const draft = st.draft;
      // a paid ad stopped by a Cancel goes on after the last user it was sent to
      let cursor = 0;
      let sentBefore = 0;
      if (draft.promo) {
        const p = (await this.adsProgress())[draft.promo.id];
        if (p && p.done) return jsonResponse({ error: "already_sent" }, 409);
        if (p) {
          cursor = p.cursor || 0;
          sentBefore = p.sent || 0;
        }
      }
      // the users it goes to: everyone not banned and not linked to an older account, except the
      // admin (who got the preview), up to the highest id now,
      // so users who join while it runs don't make its end move
      const row = await this.env.DB.prepare(
        "SELECT COUNT(*) AS n, MAX(telegram_id) AS max_id FROM users WHERE banned_at IS NULL AND linked_to IS NULL AND telegram_id <> ? AND telegram_id > ?"
      ).bind(ADMIN_TELEGRAM_ID, cursor).first();
      if (st.draft !== draft || st.run) return jsonResponse({ error: "changed" }, 409);
      st.pendingStart = { audience: Number(row && row.n) || 0, maxId: Number(row && row.max_id) || 0, at: Date.now(), key: broadcastDraftKey(draft), cursor };
      await this.save();
      return jsonResponse({
        ok: true, audience: st.pendingStart.audience, last_started_at: st.lastStartedAt || null,
        promo_id: draft.promo ? draft.promo.id : null, resumed: cursor > 0, sent_before: sentBefore
      });
    }
    if (action === "start") {
      if (active) return jsonResponse({ error: "active" }, 409);
      if (!st.draft || !st.draft.previewed) return jsonResponse({ error: "preview_needed" }, 409);
      const pending = st.pendingStart;
      if (!pending || Date.now() - pending.at > BROADCAST_CONFIRM_TTL_MS || pending.key !== broadcastDraftKey(st.draft)) {
        return jsonResponse({ error: "start_expired" }, 409);
      }
      if (!pending.audience) return jsonResponse({ error: "no_users" }, 409);
      const draft = st.draft;
      if (draft.promo) {
        // the order turns sending first (it must still be approved); the Start is used up either way, and a second
        // Start can't slip in while D1 answers
        if (this.starting) return jsonResponse({ error: "active" }, 409);
        this.starting = true;
        st.pendingStart = null;
        let changed = 0;
        try {
          const r = await this.env.DB.prepare(
            "UPDATE promo_orders SET status = 'sending' WHERE id = ? AND type = 'broadcast' AND status IN ('approved', 'sending')"
          ).bind(draft.promo.id).run();
          changed = (r && r.meta && r.meta.changes) || 0;
        } catch (e) {
          console.error("broadcast ad start failed:", e?.message || e);
          await this.save();
          return jsonResponse({ error: "db_error" }, 502);
        } finally {
          this.starting = false;
        }
        if (!changed) {
          // no longer approved: it can't be sent, so it is not kept as the message either
          if (st.draft === draft && !st.run) st.draft = null;
          await this.save();
          return jsonResponse({ error: "ad_unavailable" }, 409);
        }
        if (st.run || st.draft !== draft) {
          await this.env.DB.prepare("UPDATE promo_orders SET status = 'approved' WHERE id = ? AND status = 'sending'")
            .bind(draft.promo.id).run().catch(() => null);
          await this.save();
          return jsonResponse({ error: "changed" }, 409);
        }
      }
      const seq = this.nextSeq();
      const now = Date.now();
      st.run = {
        id: now, seq, startedAt: now, pausedMs: 0, pausedAt: null, promoId: draft.promo ? draft.promo.id : null,
        maxId: pending.maxId, audience: pending.audience, cursor: pending.cursor || 0, inGroup: 0,
        status: "running", pauseReason: null, rate: BROADCAST_MAX_PER_SEC,
        sent: 0, blocked: 0, failed: 0, uncertain: 0, skipped: 0,
        errorsInRow: 0, count429: 0, rlUser: null, waitingUntil: 0, nextRunAt: now, lastActivityAt: now
      };
      st.pendingStart = null;
      st.lastStartedAt = now;
      await this.save();
      await this.state.storage.setAlarm(now);
      return jsonResponse(await this.fullView());
    }
    if (action === "pause") {
      if (!sending) return jsonResponse({ error: "not_running" }, 409);
      st.run.status = "paused";
      st.run.pauseReason = "Paused by you";
      st.run.pausedAt = Date.now();
      st.run.waitingUntil = 0;
      await this.save();
      await this.state.storage.deleteAlarm();
      return jsonResponse(this.view());
    }
    if (action === "resume") {
      if (!active) return jsonResponse({ error: "not_active" }, 409);
      const run = st.run;
      if (run.status === "running" && !this.isStalled(run, Date.now())) return jsonResponse({ error: "already_running" }, 409);
      if (!st.draft || !st.draft.previewed) return jsonResponse({ error: "preview_needed" }, 409);
      const now = Date.now();
      if (run.pausedAt) {
        run.pausedMs = (run.pausedMs || 0) + Math.max(0, now - run.pausedAt);
        run.pausedAt = null;
      }
      run.status = "running";
      run.pauseReason = null;
      run.errorsInRow = 0;
      run.rlUser = null;
      run.waitingUntil = 0;
      run.nextRunAt = now;
      run.lastActivityAt = now;
      await this.save();
      await this.state.storage.setAlarm(now);
      return jsonResponse(this.view());
    }
    if (action === "cancel") {
      if (!active) return jsonResponse({ error: "not_active" }, 409);
      await this.finish("cancelled");
      return jsonResponse(await this.fullView());
    }
    return jsonResponse({ error: "not_found" }, 404);
  }
  // the run ends (all sent, or cancelled): it goes into the history, the admin gets the report, and the message is
  // forgotten so the same broadcast can't be started again by mistake
  async finish(result) {
    const run = this.st.run;
    if (!run) return;
    const draft = this.st.draft || {};
    const now = Date.now();
    const entry = {
      seq: run.seq, started_at: run.startedAt, finished_at: now, active_ms: this.activeMs(run, now),
      result, kind: draft.kind || null, excerpt: draft.excerpt || "", promo_id: run.promoId || null,
      audience: run.audience, sent: run.sent, blocked: run.blocked, failed: run.failed, uncertain: run.uncertain, skipped: run.skipped
    };
    const history = (await this.state.storage.get("bc_hist")) || [];
    history.unshift(entry);
    const ad = run.promoId ? await this.adEnd(run, result) : null;
    this.st.run = null;
    this.st.draft = null;
    this.st.pendingStart = null;
    // one write, all or nothing: a run that ended always leaves how far its paid ad got, so a full send is never repeated
    await this.state.storage.put({ bc_hist: history.slice(0, BROADCAST_HISTORY_MAX), bc: this.st, ...(ad ? { bc_ads: ad.kept } : {}) });
    await this.state.storage.deleteAlarm();
    const adLine = ad ? await this.finishAd(run.promoId, ad.total, result) : "";
    // Reach: delivered out of everyone it was tried on, rounded down (never shows more than it was)
    const n = (x) => x.toLocaleString("en-US");
    const attempted = entry.sent + entry.blocked + entry.failed + entry.uncertain;
    await this.notify(
      (result === "done" ? `📢 #${entry.seq} Broadcast finished ✅` : `🛑 #${entry.seq} Broadcast cancelled`) + "\n\n" +
      (entry.excerpt ? `💬 Message: ${entry.excerpt}\n` : "") +
      (adLine ? `${adLine}\n` : "") +
      `📨 Delivered: ${n(entry.sent)}\n` +
      `🚫 Blocked / unreachable: ${n(entry.blocked)}\n` +
      `❌ Failed: ${n(entry.failed)}\n` +
      `❔ Uncertain: ${n(entry.uncertain)}\n` +
      (entry.skipped ? `⏭ Skipped by a restart: up to ${n(entry.skipped)}\n` : "") +
      (attempted ? `📊 Reach: ${Math.floor(entry.sent * 100 / attempted)}% (${n(entry.sent)} of ${n(attempted)})\n` : "") +
      `⏱ Time: ${broadcastDuration(entry.active_ms)}`
    );
  }
  // how far a paid ad got: total = delivered in all its runs, kept = bc_ads as finish saves it
  async adEnd(run, result) {
    const id = run.promoId;
    const ads = await this.adsProgress();
    const total = ((ads[id] && ads[id].sent) || 0) + run.sent;
    ads[id] = { cursor: run.cursor, sent: total, done: result === "done", at: Date.now() };
    const keep = Object.keys(ads).sort((a, b) => (ads[b].at || 0) - (ads[a].at || 0)).slice(0, BROADCAST_ADS_KEPT);
    const kept = {};
    for (const k of keep) kept[k] = ads[k];
    return { total, kept };
  }
  // a paid ad's send ended and that is saved: its order turns sent (and its owner is told how many players got it) or, after
  // a Cancel, approved again. Returns the report's line
  async finishAd(id, total, result) {
    const n = (x) => Number(x || 0).toLocaleString("en-US");
    try {
      if (result === "done") {
        const order = await this.env.DB.prepare(
          "UPDATE promo_orders SET status = 'sent', delivered = ?, resolved_at = ? WHERE id = ? AND status IN ('approved', 'sending') RETURNING *"
        ).bind(total, Date.now(), id).first();
        if (order) {
          await Promise.all([
            refreshPromoAdminCopy(this.env, order),
            sendMessage(this.env, order.telegram_id, {
              text: `📢 Promo Order #${order.id} sent\n\nYour message "${order.title}" was delivered to ${n(total)} players.`,
              link_preview_options: { is_disabled: true }
            })
          ]);
        }
        return `💰 Paid ad: Promo Order #${id} sent, ${n(total)} delivered in all`;
      }
      await this.env.DB.prepare("UPDATE promo_orders SET status = 'approved' WHERE id = ? AND status = 'sending'").bind(id).run();
      return `💰 Paid ad: Promo Order #${id} is back in Paid ads (${n(total)} delivered so far). Loaded again, it goes only to the players it has not reached.`;
    } catch (e) {
      console.error("broadcast ad finish failed:", e?.message || e);
      return result === "done"
        ? `⚠️ Paid ad: Promo Order #${id} was sent but could not be marked sent. Tap Load on it in Paid ads to mark it.`
        : `⚠️ Paid ad: Promo Order #${id} could not be put back in Paid ads. Tap Refresh in Broadcast: it shows there to load again.`;
    }
  }
  async alarm() {
    if (this.running) return;
    this.running = true;
    try {
      await this.step();
    } catch (e) {
      // never thrown out of the alarm (Cloudflare would give up after a few failed runs): tried again shortly
      console.error("broadcast step failed:", e?.message || e);
      const run = this.st.run;
      if (run && run.status === "running") {
        // a group cut off by the error stays in inGroup, so the next run counts it as skipped
        run.nextRunAt = Date.now() + BROADCAST_ERROR_RETRY_MS;
        await this.save().catch(() => null);
        await this.state.storage.setAlarm(run.nextRunAt).catch(() => null);
      }
    } finally {
      this.running = false;
    }
  }
  // one batch: up to 20 users after the last one done, in 2 groups of 10, each saved as done before it is sent
  async step() {
    const run = this.st.run;
    const draft = this.st.draft;
    if (!run || run.status !== "running") return;
    if (!draft) {
      await this.pause(run, "The message is missing: reply /broadcast to it again, send a preview, then resume");
      return;
    }
    if (run.promoId && (!draft.promo || draft.promo.id !== run.promoId)) {
      await this.pause(run, `The paid ad's message is missing (Promo Order #${run.promoId}): cancel this broadcast, then load the ad again`);
      return;
    }
    // a group saved as being sent but never saved as finished: a restart stopped it, and its users are not sent to
    // again (none of them can get the message twice)
    if (run.inGroup) {
      run.skipped += run.inGroup;
      run.inGroup = 0;
    }
    run.waitingUntil = 0;
    run.lastActivityAt = Date.now();
    const { results } = await this.env.DB.prepare(
      "SELECT telegram_id FROM users WHERE telegram_id > ? AND telegram_id <= ? AND banned_at IS NULL AND linked_to IS NULL AND telegram_id <> ? ORDER BY telegram_id LIMIT ?"
    ).bind(run.cursor, run.maxId, ADMIN_TELEGRAM_ID, BROADCAST_BATCH_SIZE).all();
    const ids = (results || []).map((r) => r.telegram_id);
    if (!ids.length) {
      await this.finish("done");
      return;
    }
    const batchStart = Date.now();
    let attempted = 0;
    let stop = null; // { pause: reason } | { wait: ms } | { halted: true }
    for (let g = 0; g < ids.length && !stop; g += BROADCAST_SAVE_EVERY) {
      const group = ids.slice(g, g + BROADCAST_SAVE_EVERY);
      const before = run.cursor;
      run.cursor = group[group.length - 1];
      run.inGroup = group.length;
      await this.save();
      for (let i = 0; i < group.length; i++) {
        const userId = group[i];
        const notSentFrom = i ? group[i - 1] : before; // the cursor when this user and the rest are left unsent
        if (this.st.run !== run) return; // cancelled meanwhile: already in the history
        if (run.status !== "running") {
          // paused meanwhile: this user and the rest of the group are sent after the resume
          run.cursor = notSentFrom;
          stop = { halted: true };
          break;
        }
        const r = await broadcastDraftCall(this.env, userId, draft, draft.buttons, draft.silent);
        attempted++;
        run.lastActivityAt = Date.now();
        if (this.st.run !== run) return;
        if (r.kind === "ok") {
          run.sent++;
          run.errorsInRow = 0;
          run.rlUser = null;
        } else if (r.kind === "blocked") {
          run.blocked++;
          run.rlUser = null;
        } else if (r.kind === "rate_limited") {
          // not sent: this user and the rest of the group go again after Telegram's wait, more slowly every 3rd time
          run.cursor = notSentFrom;
          run.count429++;
          if (run.count429 % BROADCAST_429_SLOWDOWN_EVERY === 0) run.rate = Math.max(BROADCAST_MIN_PER_SEC, run.rate / 2);
          run.rlUser = run.rlUser && run.rlUser.id === userId ? { id: userId, n: run.rlUser.n + 1 } : { id: userId, n: 1 };
          if (run.rlUser.n >= BROADCAST_429_MAX_PER_USER) {
            stop = { pause: `Telegram asked the bot to wait ${BROADCAST_429_MAX_PER_USER} times in a row (${r.description})` };
          } else {
            stop = { wait: Math.max(1, r.retryAfter) * 1000 + BROADCAST_429_EXTRA_MS };
          }
          break;
        } else if (r.kind === "fatal") {
          // the message itself is refused, so it would fail for everyone: this user is sent to after the resume
          run.cursor = notSentFrom;
          stop = { pause: `Telegram refused the message: ${r.description}` };
          break;
        } else {
          // may have arrived (uncertain) or refused for an unknown reason: counted, never sent again
          if (r.kind === "uncertain") run.uncertain++;
          else run.failed++;
          run.errorsInRow++;
          if (run.errorsInRow >= BROADCAST_MAX_ERRORS_IN_ROW) {
            run.cursor = userId;
            stop = { pause: `${BROADCAST_MAX_ERRORS_IN_ROW} errors in a row, the last: ${r.description}` };
            break;
          }
        }
      }
      run.inGroup = 0;
    }
    if (this.st.run !== run) return;
    if ((stop && stop.halted) || run.status !== "running") {
      // paused while the batch was being sent: no next run until Resume
      await this.save();
      return;
    }
    if (stop && stop.pause) {
      await this.pause(run, stop.pause);
      return;
    }
    if (stop && stop.wait) {
      run.waitingUntil = Date.now() + stop.wait;
      run.nextRunAt = run.waitingUntil;
      await this.save();
      await this.state.storage.setAlarm(run.nextRunAt);
      if (stop.wait >= BROADCAST_429_NOTIFY_MS) {
        await this.notify(`⏳ #${run.seq} Broadcast: Telegram asked the bot to wait ${broadcastDuration(stop.wait)}. It goes on by itself after it.`);
      }
      return;
    }
    if (ids.length < BROADCAST_BATCH_SIZE) {
      await this.finish("done");
      return;
    }
    // the speed: this batch takes at least attempted / rate seconds
    const delay = Math.max(250, Math.ceil(attempted * 1000 / run.rate) - (Date.now() - batchStart));
    run.nextRunAt = Date.now() + delay;
    await this.save();
    await this.state.storage.setAlarm(run.nextRunAt);
  }
  async pause(run, reason) {
    run.status = "paused";
    run.pauseReason = reason;
    run.pausedAt = Date.now();
    run.waitingUntil = 0;
    run.inGroup = 0;
    await this.save();
    await this.state.storage.deleteAlarm();
    await this.notify(`⏸ #${run.seq} Broadcast paused: ${reason}\n\nOpen the Admin Panel → 📢 Broadcast to resume or cancel it.`);
  }
}

// Request authentication
// More than the requests a minute set in wrangler.toml ([[ratelimits]]): refused before the database, Telegram or TON is asked.
// Counted by Cloudflare for each player, about and not to the exact request. A counter that fails stops nobody
async function tooFast(env, telegramId) {
  if (!env.PLAYER_LIMIT) return false;
  try {
    return !(await env.PLAYER_LIMIT.limit({ key: String(telegramId) })).success;
  } catch (e) {
    console.error("rate limit:", e?.message || e);
    return false;
  }
}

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
  if (!(Date.now() / 1000 - Number(params.get("auth_date")) <= INIT_DATA_MAX_AGE_SECONDS)) { // also when it is not a number
    return { ok: false, response: jsonResponse({ error: "expired" }, 401) };
  }
  const userJson = params.get("user");
  if (!userJson) {
    return { ok: false, response: jsonResponse({ error: "no_user_in_init_data" }, 400) };
  }
  const tgUser = JSON.parse(userJson);
  const telegramId = tgUser.id;
  if (telegramId !== ADMIN_TELEGRAM_ID && await tooFast(env, telegramId)) {
    return { ok: false, response: jsonResponse({ error: "too_fast" }, 429) };
  }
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
// the Friday on which the week of a UTC day began
function weekStartUTC(day = todayUTC()) {
  return shiftUTCDate(day, -((new Date(day + "T00:00:00Z").getUTCDay() + 2) % 7));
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
    } else if (msg && msg.story && msg.chat && msg.chat.type === "private" && msg.from && msg.story.chat && msg.story.chat.id === msg.from.id) {
      await handleStory(msg, env, url.origin);
    } else if (msg && msg.write_access_allowed && msg.write_access_allowed.from_request === true &&
               msg.chat && msg.chat.type === "private") {
      // the player tapped Allow in the app's "allow messages" window: they came from a link and never pressed Start,
      // so this is their first message from the bot
      await sendWelcome(env, msg.chat.id, url.origin);
    } else if (msg && typeof msg.text === "string" && /^\/broadcast(@\w+)?$/i.test(msg.text.trim()) &&
               msg.chat && msg.chat.id === ADMIN_TELEGRAM_ID && msg.from && msg.from.id === ADMIN_TELEGRAM_ID) {
      // the admin's /broadcast, a reply to the message to send to every player (anyone else's /broadcast is ignored)
      await handleBroadcastCommand(msg, env);
    } else if (msg && msg.reply_to_message && msg.chat && msg.chat.id === ADMIN_TELEGRAM_ID &&
               msg.from && msg.from.id === ADMIN_TELEGRAM_ID) {
      // the admin's reply to a withdrawal request (its TxID, or a reject), or the reason a promo order is rejected for
      await handleWithdrawReply(msg, env);
    } else if (update.callback_query) {
      const promo = String(update.callback_query.data || "").startsWith("po_");
      await (promo ? handlePromoCallback : handleWithdrawButton)(update.callback_query, env);
    }
  } catch (e) {
    console.error(e);
  }

  // نرد دائماً بـ 200 حتى لا يعيد تليكرام إرسال نفس التحديث
  return new Response("OK");
}

// /start: the picture of the invite and what the app is. Without the picture when Telegram cannot take it
async function sendWelcome(env, chatId, origin) {
  const friend = (FRIEND_JOIN_GOLD + FRIEND_ACTIVE_GOLD).toLocaleString("en-US");
  const text =
    "👑 <b>Welcome to Loot Rush!</b>\n\n" +
    `⛏️ Mine Gold in ${MINING_CYCLE_MS / 60000}-minute cycles\n` +
    "🎮 Play games and win Gold every day\n" +
    "✅ Complete easy tasks\n" +
    `👥 Invite friends: up to ${friend} Gold each + ${FRIEND_TASKS_PERCENT}%\n` +
    `💵 Convert Gold to USDT, withdraw from ${WITHDRAW_MIN_CENTS / 100} USDT\n\n` +
    "👇 Tap Open App to start";
  const message = {
    chat_id: chatId,
    parse_mode: "HTML",
    reply_markup: {
      inline_keyboard: [
        [{ text: "🎮 Open App", web_app: { url: `${origin}/?from=welcome` } }], // the app passes it on as "welcomed"
        [{ text: "💰 Payouts", url: PLAY_LINK + "?startapp=payouts" }, { text: "🎧 Support", url: "https://t.me/Player_HelpBot" }],
        [{ text: "📺 Channel", url: "https://t.me/" + CHECKIN_CHANNELS.news.slice(1) }],
      ],
    },
  };
  const res = await tg(env, "sendPhoto", { ...message, photo: `${origin}/img/invite.jpg`, caption: text });
  // 403: the player never allowed the bot to write, so the text would be refused too
  if (!res.ok && res.status !== 403) await tg(env, "sendMessage", { ...message, text });
}

function tg(env, method, body) {
  return fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}
