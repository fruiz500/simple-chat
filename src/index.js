// Simple Chat TURN credential Worker
// Copyright (C) 2026 Francisco Ruiz
// SPDX-License-Identifier: GPL-3.0-or-later

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const allowed = (env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
    const cors = {
      'Access-Control-Allow-Origin': allowed.includes(origin) ? origin : 'null',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Vary': 'Origin'
    };

    if (request.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (request.method !== 'GET') return new Response('Method not allowed', { status: 405, headers: cors });
    if (!allowed.includes(origin)) return new Response('Forbidden', { status: 403 });

    // The Bearer value is the TURN key's own secret, not an account API token
    const r = await fetch(
      `https://rtc.live.cloudflare.com/v1/turn/keys/${env.TURN_KEY_ID}/credentials/generate-ice-servers`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${env.TURN_KEY_SECRET}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ ttl: 86400 })
      }
    );

    if (!r.ok) {
      return new Response(JSON.stringify({ error: 'TURN credential error', status: r.status }), {
        status: 502, headers: { ...cors, 'Content-Type': 'application/json' }
      });
    }

    // Keep only TURN entries, drop port 53 (blocked or slow in browsers);
    // the app already has its own STUN servers
    const data = await r.json();
    const list = Array.isArray(data.iceServers) ? data.iceServers : [data.iceServers];
    const iceServers = list
      .map(s => ({
        ...s,
        urls: [].concat(s.urls).filter(u => u.startsWith('turn') && !/:53(\?|$)/.test(u))
      }))
      .filter(s => s.urls.length);

    return new Response(JSON.stringify({ iceServers }), {
      headers: { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }
    });
  }
};
