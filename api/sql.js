// POST /api/sql : Jira 티켓 제목·본문 → 바로 실행할 SELECT 1문장
const E = require('./_engine.js');
const pick = (o, ks) => { for (const k of ks) if (o && typeof o[k] === 'string' && o[k].trim()) return o[k].trim(); return ''; };
const kst = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
module.exports = (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST만 지원합니다', usage: 'POST /api/sql {"title":"...","body":"..."}' });
  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch { b = { body: b }; } }
  b = b || {};
  const f = b.fields || b.issue?.fields || {};
  const title = pick(b, ['title', 'summary', '제목', 'subject']) || pick(f, ['summary']);
  const body = pick(b, ['body', 'description', '본문', 'content', 'text', 'request', 'ticket', 'prompt', 'question', 'query']) || pick(f, ['description']);
  if (!title && !body) return res.status(400).json({ error: 'title 또는 body가 필요합니다' });
  const reg = (pick(b, ['reg', 'created', 'date', 'base_date']) || kst()).slice(0, 10);
  const g = E.ev({ key: pick(b, ['key', 'id']) || 'API', title, body, reg });
  const out = {
    ok: g.yes, sql: g.sql || null,
    type: g.s.type || null, period: g.s.a ? { from: g.s.a, to: g.s.b, how: g.s.how } : null,
    criteria: g.C.map(([name, pass, detail]) => ({ name, pass, detail })),
    assumptions: g.A, rules: g.r.N, checks: g.L.map(([level, msg]) => ({ level, msg })),
  };
  if (!g.yes) out.error = g.s.type ? '실행 전 점검 미통과' : '지원하는 요청 유형을 찾지 못했습니다';
  return res.status(200).json(out);
};
