const { send, route, requireStudent, requireUser } = require('../../lib/http');
const db = require('../../lib/db');

const CHOICES = ['true', 'unknown', 'false'];
const LIMIT = 50;

// Public list + rating summary. Never exposes e-mail or Google ids.
async function list(req, res) {
  const me = req.session ? req.session.sub : null;

  const stats = await db.query(
    `select count(*)::int as total,
            coalesce(round(avg(stars)::numeric, 1), 0)::float as avg,
            count(*) filter (where stars = 1)::int as s1,
            count(*) filter (where stars = 2)::int as s2,
            count(*) filter (where stars = 3)::int as s3,
            count(*) filter (where stars = 4)::int as s4,
            count(*) filter (where stars = 5)::int as s5
       from feedbacks`
  );

  const items = await db.query(
    `select f.id::text, f.stars, f.text, f.created_at,
            u.name, u.photo_url,
            (f.google_sub = $1) as mine,
            count(v.*) filter (where v.value = 'agree')::int as agree,
            count(v.*) filter (where v.value = 'disagree')::int as disagree,
            max(v.value) filter (where v.google_sub = $1) as my_vote
       from feedbacks f
       join users u on u.google_sub = f.google_sub
       left join votes v on v.feedback_id = f.id
      where f.text <> ''
      group by f.id, u.google_sub
      order by f.created_at desc
      limit ${LIMIT}`,
    [me]
  );

  const s = stats.rows[0];
  send(res, 200, {
    stats: { total: s.total, avg: s.avg, distribution: [s.s1, s.s2, s.s3, s.s4, s.s5] },
    items: items.rows.map((r) => ({
      id: r.id, stars: r.stars, text: r.text, createdAt: r.created_at,
      name: r.name, photo: r.photo_url, mine: r.mine,
      agree: r.agree, disagree: r.disagree, myVote: r.my_vote,
    })),
  });
}

const URL_OR_CONTACT = /(https?:\/\/|www\.|[\w.+-]+@[\w-]+\.[\w.]+|\+?\d[\d\s().-]{8,}\d)/i;

async function create(req, res) {
  const s = requireStudent(req, res);
  if (!s) return;

  const b = req.body || {};
  const stars = Number(b.stars);
  if (!Number.isInteger(stars) || stars < 1 || stars > 5) {
    return send(res, 400, { error: 'bad_stars' });
  }
  const text = String(b.text ?? '').replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, '').trim();
  if (text.length > 500) return send(res, 400, { error: 'text_too_long' });
  if (URL_OR_CONTACT.test(text)) return send(res, 400, { error: 'contacts_not_allowed' });

  const pick = (v) => (CHOICES.includes(v) ? v : null);
  const choices = b.choices || {};

  await db.query(
    `insert into feedbacks (google_sub, stars, text, offline, design)
     values ($1, $2, $3, $4, $5)
     on conflict (google_sub) do update
       set stars = excluded.stars, text = excluded.text,
           offline = excluded.offline, design = excluded.design, updated_at = now()`,
    [s.sub, stars, text, pick(choices.offline), pick(choices.design)]
  );
  send(res, 200, { ok: true });
}

async function remove(req, res) {
  const s = requireUser(req, res);
  if (!s) return;
  await db.query('delete from feedbacks where google_sub = $1', [s.sub]);
  send(res, 200, { ok: true });
}

module.exports = route(['GET', 'POST', 'DELETE'], (req, res) => {
  if (req.method === 'GET') return list(req, res);
  if (req.method === 'POST') return create(req, res);
  return remove(req, res);
});
