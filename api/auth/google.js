const { createRemoteJWKSet, jwtVerify } = require('jose');
const { send, route, isAllowedEmail } = require('../../lib/http');
const { setSession } = require('../../lib/session');
const db = require('../../lib/db');

const jwks = createRemoteJWKSet(new URL('https://www.googleapis.com/oauth2/v3/certs'));

const LOCALES = ['ru', 'ro', 'en'];
const pickLocale = (l) => {
  const code = String(l || '').slice(0, 2).toLowerCase();
  return LOCALES.includes(code) ? code : null;
};

const safePhoto = (url) => {
  try {
    const u = new URL(url);
    return u.protocol === 'https:' && u.hostname.endsWith('.googleusercontent.com') ? u.href : null;
  } catch { return null; }
};

// Receives the Google ID token (credential) from Google Identity Services and
// verifies it server-side: signature, issuer, audience, expiry, verified email.
module.exports = route(['POST'], async (req, res) => {
  const credential = req.body && req.body.credential;
  if (typeof credential !== 'string' || credential.length > 4096) {
    return send(res, 400, { error: 'bad_credential' });
  }
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) throw new Error('GOOGLE_CLIENT_ID is not set');

  let p;
  try {
    ({ payload: p } = await jwtVerify(credential, jwks, {
      issuer: ['https://accounts.google.com', 'accounts.google.com'],
      audience: clientId,
    }));
  } catch {
    return send(res, 401, { error: 'invalid_token' });
  }
  if (!p.sub || !p.email || p.email_verified !== true) {
    return send(res, 401, { error: 'email_not_verified' });
  }

  const name = String(p.name || p.email.split('@')[0]).slice(0, 100);
  const photo = safePhoto(p.picture);
  await db.query(
    `insert into users (google_sub, email, name, photo_url)
     values ($1, $2, $3, $4)
     on conflict (google_sub) do update
       set email = excluded.email, name = excluded.name,
           photo_url = excluded.photo_url, last_login = now()`,
    [p.sub, p.email.toLowerCase(), name, photo]
  );

  const canPost = isAllowedEmail(p.email);
  const locale = pickLocale(p.locale);
  await setSession(res, { sub: p.sub, name, photo, canPost, locale });
  send(res, 200, { user: { name, photo, canPost, locale } });
});
