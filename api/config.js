const { send, route } = require('../lib/http');

module.exports = route(['GET'], (req, res) => {
  res.setHeader('Cache-Control', 'public, max-age=300');
  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify({ googleClientId: process.env.GOOGLE_CLIENT_ID || null }));
});
