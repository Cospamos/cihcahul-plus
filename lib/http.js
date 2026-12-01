const { getSession } = require('./session');

const allowedDomain = () =>
  (process.env.ALLOWED_EMAIL_DOMAIN || 'elev.cihcahul.md').toLowerCase();

const isAllowedEmail = (email) =>
  typeof email === 'string' && email.toLowerCase().endsWith('@' + allowedDomain());

function send(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

// Wraps a handler: method allow-list, same-origin check for writes, error handling.
function route(methods, handler) {
  return async (req, res) => {
    try {
      if (!methods.includes(req.method)) {
        res.setHeader('Allow', methods.join(', '));
        return send(res, 405, { error: 'method_not_allowed' });
      }
      if (req.method !== 'GET') {
        // CSRF defence on top of SameSite=Lax: writes must come from our own origin
        // and be JSON (a cross-site <form> cannot send application/json).
        const origin = req.headers.origin;
        const host = req.headers['x-forwarded-host'] || req.headers.host;
        let originHost = null;
        try { originHost = new URL(origin).host; } catch { /* "null" or missing origin */ }
        if (!originHost || originHost !== host) {
          return send(res, 403, { error: 'bad_origin' });
        }
        if (req.method !== 'DELETE' && !String(req.headers['content-type'] || '').includes('application/json')) {
          return send(res, 415, { error: 'json_required' });
        }
      }
      req.session = await getSession(req);
      return await handler(req, res);
    } catch (e) {
      console.error(e);
      return send(res, 500, { error: 'server_error' });
    }
  };
}

const requireUser = (req, res) => {
  if (!req.session) { send(res, 401, { error: 'login_required' }); return null; }
  return req.session;
};

const requireStudent = (req, res) => {
  const s = requireUser(req, res);
  if (!s) return null;
  if (!s.canPost) { send(res, 403, { error: 'wrong_domain' }); return null; }
  return s;
};

module.exports = { send, route, requireUser, requireStudent, isAllowedEmail, allowedDomain };
