const crypto = require('crypto');

const TOKEN_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

const generateRawToken = () => crypto.randomBytes(32).toString('hex');

const hashToken = (rawToken) =>
  crypto.createHash('sha256').update(String(rawToken)).digest('hex');

const getTokenExpiry = () => new Date(Date.now() + TOKEN_TTL_MS);

const generatePassId = () => {
  const year = new Date().getFullYear();
  const randomDigits = crypto.randomInt(1000, 9999);
  return `GU-LP-${year}-${randomDigits}`;
};

module.exports = {
  TOKEN_TTL_MS,
  generateRawToken,
  hashToken,
  getTokenExpiry,
  generatePassId,
};