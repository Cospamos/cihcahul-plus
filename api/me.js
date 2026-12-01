const { send, route } = require('../lib/http');

module.exports = route(['GET'], (req, res) => {
  const s = req.session;
  send(res, 200, {
    user: s ? { name: s.name, photo: s.photo || null, canPost: !!s.canPost, locale: s.locale || null } : null,
  });
});
