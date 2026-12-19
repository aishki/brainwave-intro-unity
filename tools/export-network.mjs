// Regenerates the Unity network data from web/network-generator.js.
//   node tools/export-network.mjs ["word"] [path/to/font.woff2]
// Needs Node 18+ and Chrome (set CHROME to its path if it isn't found).
// The lettering follows the font you pass; with none, the system font is used.
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'unity/Runtime/Resources/BrainwaveIntro/network.json');
const [text = 'Brainwave+', font] = process.argv.slice(2);
const chrome = process.env.CHROME || [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
].find((p) => fs.existsSync(p));
if (!chrome) throw new Error('Chrome not found. Set CHROME to its path.');

const files = { '/': 'tools/export-page.html', '/web/network-generator.js': 'web/network-generator.js' };
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'network-export-'));
let child;
const finish = (code, message) => {
  console.log(message);
  process.exitCode = code;
  server.close(); server.closeAllConnections();
  child.once('exit', () => { try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5 }); } catch { /* temp folder */ } });
  child.kill();
  clearTimeout(timer);
};
const server = http.createServer((req, res) => {
  const url = req.url.split('?')[0];
  if (req.method === 'POST') {
    const parts = [];
    req.on('data', (d) => parts.push(d)).on('end', () => {
      res.end();
      const body = Buffer.concat(parts).toString();
      if (url !== '/done') return finish(1, 'Export failed: ' + body);
      fs.writeFileSync(out, body);
      const d = JSON.parse(body);
      finish(0, `Wrote ${d.nodeCount} gems and ${d.curveCount} curves for "${d.text}".`);
    });
    return;
  }
  if (url === '/font' && font) return res.end(fs.readFileSync(font));
  if (!files[url]) { res.statusCode = 404; return res.end(); }
  res.setHeader('Content-Type', url === '/' ? 'text/html' : 'text/javascript');
  res.end(fs.readFileSync(path.join(root, files[url])));
});
const timer = setTimeout(() => finish(1, 'Export timed out.'), 60000);
server.listen(0, '127.0.0.1', () => {
  const q = new URLSearchParams({ text, font: font ? '1' : '0' });
  child = spawn(chrome, ['--headless=new', `--user-data-dir=${profile}`, '--no-first-run',
    `http://127.0.0.1:${server.address().port}/?${q}`], { stdio: 'ignore' });
});
