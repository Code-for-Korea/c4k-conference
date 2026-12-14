// 미리보기 서버. 파일을 고치면 다시 빌드합니다. 브라우저는 직접 새로 고침 하세요.
//   npm run dev            → http://localhost:4173/preview/
//   PORT=5000 npm run dev

import http from 'node:http';
import { readFile, watch } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { execFile } from 'node:child_process';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const PORT = Number(process.env.PORT) || 4173;
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp' };

// 빌드는 매번 새 프로세스로 돌립니다. 같은 프로세스에서 다시 불러오면
// 템플릿이 가져다 쓰는 파일(html.mjs 등)의 옛 내용이 남아 고친 것이 반영되지 않습니다.
const BUILD = path.join(ROOT, 'tools', 'build.mjs');
function rebuild(why) {
  return new Promise((resolve) => {
    execFile(process.execPath, [BUILD], { cwd: ROOT, env: process.env }, (err, stdout, stderr) => {
      if (err) {
        console.error(`[빌드 실패] ${(stderr || err.message).trim().split('\n').slice(-3).join('\n')}`);
      } else {
        const m = /아직 채우지 않은 내용 (\d+)건/.exec(stdout);
        console.log(`[${new Date().toLocaleTimeString()}] 빌드 완료${why ? ' (' + why + ')' : ''} · 채울 내용 ${m ? m[1] : 0}건`);
      }
      resolve();
    });
  });
}

await rebuild();

http
  .createServer(async (req, res) => {
    let rel = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (rel === '/') {
      res.writeHead(302, { Location: '/preview/' }).end();
      return;
    }
    if (rel.endsWith('/')) rel += 'index.html';
    // /assets/… 와 /photos/… 는 저장소의 폴더에서, 나머지는 dist 에서 꺼냅니다.
    const base = rel.startsWith('/assets/') || rel.startsWith('/photos/') ? ROOT : DIST;
    const file = path.join(base, rel);
    if (!file.startsWith(base + path.sep)) {
      res.writeHead(403).end();
      return;
    }
    try {
      const body = await readFile(file);
      res.writeHead(200, {
        'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream',
        'Cache-Control': 'no-store',
        // 실제 codefor.kr 페이지에 조각을 끼워 보는 점검 때 필요합니다.
        'Access-Control-Allow-Origin': '*',
      });
      res.end(body);
    } catch {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('없는 파일입니다');
    }
  })
  .listen(PORT, () => console.log(`미리보기  http://localhost:${PORT}/preview/`));

let timer;
for (const dir of ['content', 'src', 'assets', 'photos']) {
  (async () => {
    for await (const ev of watch(path.join(ROOT, dir), { recursive: true })) {
      clearTimeout(timer);
      timer = setTimeout(() => rebuild(ev.filename), 120);
    }
  })().catch(() => {}); // 폴더가 없으면(아직 npm run photos 전) 지켜보지 않습니다
}
