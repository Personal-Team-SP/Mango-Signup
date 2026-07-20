// POST /api/signup
//
// Receives the signup form payload from index.html and forwards it to the CRM
// table as a new row. The CRM API key lives in env (Cloudflare secret) and is
// never sent to the browser.
//
// Set the key in: Pages project -> Settings -> Variables and secrets
//   CRM_API_KEY = <key generated in the CRM webhook dialog>

const CRM_ENDPOINT =
  'https://crm.shitelogic.com/api/tables/694373fa-c6d0-4a93-a1b8-d8a61b1507ad/rows/webhook';

const json = (body, status) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

export async function onRequestPost({ request, env }) {
  if (!env.CRM_API_KEY) {
    console.log('signup: CRM_API_KEY is not set on this environment');
    return json({ ok: false, error: 'Signup is not configured.' }, 500);
  }

  let form;
  try {
    form = await request.json();
  } catch (err) {
    return json({ ok: false, error: 'Malformed request.' }, 400);
  }

  // Password is not collected during the pre-signup campaign; add it back to
  // this list when the password fields are restored in index.html.
  const required = ['firstName', 'lastName', 'username', 'email'];
  const missing = required.filter((k) => !String(form[k] || '').trim());
  if (missing.length) {
    return json({ ok: false, error: `Missing required field: ${missing.join(', ')}` }, 400);
  }

  // The CRM's Phone No column rejects anything non-numeric — a leading "+"
  // makes it 500. Strip to digits so "+91 748 697 7205" becomes 917486977205.
  const phoneDigits = String(form.phone || '').replace(/\D/g, '');

  // Campaign attribution, captured from the URL by index.html and persisted
  // first-touch for 30 days. click_id is what ties a deposit back to a specific
  // send — without it the campaign cannot be measured.
  const attr = form.attribution || {};

  const row = {
    data: {
      'Name': `${form.firstName} ${form.lastName}`.trim(),
      'Username': form.username,
      'Email': form.email,
      'Phone No': phoneDigits,
      'Password': form.password || '',
      'Referral Code': form.referrerCode || '',
      'click_id': attr.click_id || '',
      'utm_source': attr.utm_source || '',
      'utm_campaign': attr.utm_campaign || '',
      'utm_content': attr.utm_content || '',
      // captured_at is stamped when the visitor FIRST arrived with campaign
      // params (first-touch, kept for 30 days) — so the gap between these two
      // is how long a lead took to decide.
      'first_click_at': attr.captured_at || '',
      'signup_at': form.client_timestamp || new Date().toISOString(),
    },
  };

  let res;
  try {
    res = await fetch(CRM_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        // The CRM's expected auth header is unconfirmed; send both common
        // conventions. Collapse to whichever one works once verified.
        'Authorization': `Bearer ${env.CRM_API_KEY}`,
        'X-API-Key': env.CRM_API_KEY,
      },
      body: JSON.stringify(row),
    });
  } catch (err) {
    // Network-level failure reaching the CRM.
    console.log('signup: CRM unreachable', String(err));
    return json({ ok: false, error: 'Could not reach the signup service.' }, 502);
  }

  if (!res.ok) {
    // Log the CRM's own explanation so failures are diagnosable from the
    // Pages function logs without leaking detail to the page.
    const detail = await res.text().catch(() => '');
    console.log('signup: CRM rejected row', res.status, detail.slice(0, 500));
    return json({ ok: false, error: 'Signup service rejected the request.' }, 502);
  }

  return json({ ok: true }, 200);
}
