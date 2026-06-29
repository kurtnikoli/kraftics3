// /api/contact.js  — Vercel Serverless Function (Node 18+)
// Receives the intake form, validates it, and forwards a tidy
// message to the Discord webhook. The webhook URL lives only in
// the DISCORD_WEBHOOK_URL environment variable — never in the browser.

const ACCENT = 0xc9f24e; // lime

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const webhook = process.env.DISCORD_WEBHOOK_URL;
  if (!webhook) {
    return res.status(500).json({ ok: false, error: 'Server is not configured.' });
  }

  // Body may arrive parsed (Vercel) or as a raw string.
  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch { body = {}; }
  }
  body = body || {};

  const clean = (v, max = 1000) =>
    String(v == null ? '' : v).replace(/[\u0000-\u001F\u007F]/g, ' ').trim().slice(0, max);

  const name = clean(body.name, 120);
  const email = clean(body.email, 160);
  const company = clean(body.company, 160);
  const website = clean(body.website, 200);
  const interest = clean(body.interest, 120);
  const budget = clean(body.budget, 80);
  const timeline = clean(body.timeline, 80);
  const message = clean(body.message, 1800);
  const source = clean(body.source, 60) || 'unknown';

  // ---- Validation ----
  const errors = [];
  if (!name) errors.push('name');
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) errors.push('email');
  if (!message) errors.push('message');
  if (errors.length) {
    return res.status(400).json({ ok: false, error: 'Invalid fields', fields: errors });
  }

  const payload = {
    username: 'Kraftics Intake',
    embeds: [
      {
        title: '🆕 New project enquiry',
        color: ACCENT,
        fields: [
          { name: 'Name', value: name, inline: true },
          { name: 'Email', value: email, inline: true },
          { name: 'Company', value: company || '—', inline: true },
          { name: 'Website', value: website || '—', inline: true },
          { name: 'Interested in', value: interest || '—', inline: true },
          { name: 'Budget', value: budget || '—', inline: true },
          { name: 'Timeline', value: timeline || '—', inline: true },
          { name: 'From page', value: source, inline: true },
          { name: 'Project', value: message }
        ],
        timestamp: new Date().toISOString()
      }
    ]
  };

  try {
    const r = await fetch(webhook, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!r.ok) {
      const text = await r.text().catch(() => '');
      console.error('Discord webhook failed', r.status, text);
      return res.status(502).json({ ok: false, error: 'Could not deliver message.' });
    }
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('Forwarding error', err);
    return res.status(500).json({ ok: false, error: 'Unexpected error.' });
  }
}
