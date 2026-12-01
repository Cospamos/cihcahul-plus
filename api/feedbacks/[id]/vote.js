const { send, route, requireStudent } = require('../../../lib/http');
const db = require('../../../lib/db');

// "Was this review helpful?" — one vote per user per review, changeable, removable.
module.exports = route(['POST'], async (req, res) => {
  const s = requireStudent(req, res);
  if (!s) return;

  const id = String(req.query.id || '');
  if (!/^\d{1,18}$/.test(id)) return send(res, 400, { error: 'bad_id' });

  const value = req.body && req.body.value;
  if (value !== null && value !== 'agree' && value !== 'disagree') {
    return send(res, 400, { error: 'bad_value' });
  }

  const own = await db.query(
    'select google_sub from feedbacks where id = $1', [id]);
  if (!own.rowCount) return send(res, 404, { error: 'not_found' });
  if (own.rows[0].google_sub === s.sub) return send(res, 403, { error: 'own_review' });

  if (value === null) {
    await db.query('delete from votes where feedback_id = $1 and google_sub = $2', [id, s.sub]);
  } else {
    await db.query(
      `insert into votes (feedback_id, google_sub, value) values ($1, $2, $3)
       on conflict (feedback_id, google_sub) do update set value = excluded.value`,
      [id, s.sub, value]
    );
  }
  send(res, 200, { ok: true });
});
