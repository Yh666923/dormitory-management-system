const { failure } = require('../utils/response');

const attempts = new Map();

const loginLimiter = (req, res, next) => {
  const username = String(req.body?.username || 'anonymous').trim().toLowerCase();
  const key = `${req.ip}:${username}`;
  const now = Date.now();
  const windowMs = 15 * 60 * 1000;
  const maxAttempts = 5;
  const record = attempts.get(key);

  if (!record || now - record.startedAt >= windowMs) {
    attempts.set(key, { startedAt: now, count: 0 });
  }

  const current = attempts.get(key);
  current.count += 1;

  if (current.count > maxAttempts) {
    const retryAfterSeconds = Math.ceil((windowMs - (now - current.startedAt)) / 1000);
    res.setHeader('Retry-After', String(retryAfterSeconds));
    return failure(res, '登录尝试次数过多，请稍后再试', 429);
  }

  next();
};

const clearLoginAttempts = (req) => {
  const username = String(req.body?.username || 'anonymous').trim().toLowerCase();
  attempts.delete(`${req.ip}:${username}`);
};

module.exports = {
  loginLimiter,
  clearLoginAttempts
};
