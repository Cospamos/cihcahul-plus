const { send, route } = require('../../lib/http');
const { clearSession } = require('../../lib/session');

module.exports = route(['POST'], (req, res) => {
  clearSession(res);
  send(res, 200, { ok: true });
});
