// rateLimit.mjs: scenario S1. A client may make 5 wrong tries in 15 minutes, then it is blocked.
// Only WRONG tries count, so students with valid details are never slowed down.
const WINDOW_MS = Number(process.env.RL_WINDOW_MS || 15 * 60 * 1000);
const MAX_WRONG = Number(process.env.RL_MAX || 5);
const tries = new Map(); // client -> timestamps of recent wrong tries

function recent(client, now) {
  const a = (tries.get(client) || []).filter((t) => now - t < WINDOW_MS);
  tries.set(client, a);
  return a;
}
export const allow = (client, now = Date.now()) => recent(client, now).length < MAX_WRONG;
export const recordWrong = (client, now = Date.now()) => { recent(client, now).push(now); };
export const resetAll = () => tries.clear();
