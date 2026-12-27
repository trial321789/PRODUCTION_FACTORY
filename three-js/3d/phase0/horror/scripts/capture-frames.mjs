// Local-only frame capture sink for ?frame=N browser rendering.
// Usage: node scripts/capture-frames.mjs   (from this project folder)
// Then from the browser: POST /save?name=frame_0040 with { data: <base64 PNG> }
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve('renders', 'frames');
fs.mkdirSync(root, { recursive: true });

const server = http.createServer((req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
    if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return; }

    const url = new URL(req.url, 'http://127.0.0.1');
    if (url.pathname === '/health') {
        res.writeHead(200, { 'Content-Type': 'text/plain' });
        res.end('ok');
        return;
    }
    if (req.method !== 'POST' || url.pathname !== '/save') {
        res.writeHead(404); res.end(); return;
    }
    const name = (url.searchParams.get('name') || 'frame').replace(/[^a-zA-Z0-9_-]/g, '_');
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
        try {
            const { data } = JSON.parse(body);
            fs.writeFileSync(path.join(root, `${name}.png`), Buffer.from(data, 'base64'));
            res.writeHead(200, { 'Content-Type': 'text/plain' });
            res.end('saved');
        } catch (err) {
            res.writeHead(400, { 'Content-Type': 'text/plain' });
            res.end(String(err));
        }
    });
});

server.listen(5178, '127.0.0.1', () => console.log('capture sink ready on 127.0.0.1:5178'));
