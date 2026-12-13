// claude.ai 아티팩트로 올릴 미리보기 파일을 artifact/ 에 만듭니다.
//   npm run artifact
//
// 아티팩트는 바깥 그림과 다른 사이트의 iframe 을 막습니다. 그래서 미리보기 페이지를 이렇게 바꿉니다.
//   · 유튜브 썸네일  → artifact/thumbs/ 에 받아 둔 파일
//   · 오픈스트리트맵 → 뺌 (그림 지도와 "지도 열기" 링크가 대신 보입니다)
//   · Pretendard     → 아티팩트가 허용하는 주소(cdn.jsdelivr.net/npm)
//   · 세션 링크 복사 → 숨김 (아티팩트 안의 주소는 바깥에서 열리지 않습니다)
//   · 행사 사진      → artifact/photos/ 에 복사한 파일
// 믹스온에 붙여 넣는 dist/*.embed.html 은 바뀌지 않습니다.

import { writeFile, mkdir, access, rm, copyFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { build } from './build.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'artifact');
const exists = (p) => access(p).then(() => true, () => false);

const SEARCH = {
  'index.html':
    '제5회 코드포코리아 시빅테크 컨퍼런스 2026 ‘다시 시빅해킹’ 행사 페이지의 미리보기입니다. 시간표에서 세션을 누르면 발표 영상과 발표 자료 링크, 연사 소개가 열리고, 연사 목록과 함께한 곳, 오시는 길을 볼 수 있습니다. 남색 바탕에 흰 카드가 놓인 한 장짜리 행사 누리집입니다.',
  'about.html':
    '코드포코리아 시빅테크 컨퍼런스 소개 페이지의 미리보기입니다. 컨퍼런스가 무엇인지와 회차별 기록을 보여 주고, 2026년 행사 페이지로 이동할 수 있습니다. 남색과 흰색을 쓴 한 장짜리 소개 누리집입니다.',
};

async function thumb(id) {
  const file = path.join(OUT, 'thumbs', `${id}.jpg`);
  if (await exists(file)) return;
  const res = await fetch(`https://i.ytimg.com/vi/${id}/hqdefault.jpg`);
  if (!res.ok) throw new Error(`썸네일을 받지 못했습니다: ${id} (${res.status})`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf[0] !== 0xff || buf[1] !== 0xd8) throw new Error(`썸네일이 JPEG 파일이 아닙니다: ${id}`);
  await writeFile(file, buf);
}

async function convert(html, name, title) {
  const ids = [...new Set([...html.matchAll(/https:\/\/i\.ytimg\.com\/vi\/([\w-]{11})\/hqdefault\.jpg/g)].map((m) => m[1]))];
  for (const id of ids) await thumb(id);
  const photos = [...new Set([...html.matchAll(/\.\.\/photos\/([0-9a-f]{10}(?:-s)?\.jpg)/g)].map((m) => m[1]))];
  for (const f of photos) await copyFile(path.join(ROOT, 'photos', f), path.join(OUT, 'photos', f));
  return html
    .replaceAll('../photos/', 'photos/')
    .replace(/https:\/\/i\.ytimg\.com\/vi\/([\w-]{11})\/hqdefault\.jpg/g, 'thumbs/$1.jpg')
    .replace(/<iframe class="c4kc-map-frame"[^>]*><\/iframe>/g, '')
    .replace(/<button type="button" class="c4kc-map-on[^>]*>[\s\S]*?<\/button>/g, '')
    .replace('https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/', 'https://cdn.jsdelivr.net/npm/pretendard@1.3.9/dist/')
    .replaceAll('./conference-2026.html', './index.html')
    .replaceAll('./civic-tech-conference.html', './about.html')
    .replace(/<title>[^<]*<\/title>/, `<title>${title}</title>\n<meta name="claude:search" content="${SEARCH[name]}">\n<style>.c4kc-copy{display:none!important}</style>`);
}

const { files } = await build();
await mkdir(path.join(OUT, 'thumbs'), { recursive: true });
await rm(path.join(OUT, 'photos'), { recursive: true, force: true });
await mkdir(path.join(OUT, 'photos'), { recursive: true });
const pages = {
  'index.html': [files['preview/conference-2026.html'], '시빅테크 컨퍼런스 2026 · 미리보기'],
};
// 소개 페이지는 site.config.mjs 의 publish.about 을 켰을 때만 만듭니다.
if (files['preview/civic-tech-conference.html']) pages['about.html'] = [files['preview/civic-tech-conference.html'], '시빅테크 컨퍼런스 소개 · 미리보기'];
else await rm(path.join(OUT, 'about.html'), { force: true });
for (const [name, [html, title]] of Object.entries(pages)) {
  const out = await convert(html, name, title);
  const left = out.match(/(?:src=|url\()["']?https?:\/\/(?!fonts\.|cdn\.jsdelivr\.net\/npm\/)[^"')\s]+/g);
  if (left) throw new Error(`${name}: 아티팩트에서 막히는 주소가 남아 있습니다\n  ${[...new Set(left)].join('\n  ')}`);
  await writeFile(path.join(OUT, name), out + '\n');
  console.log(`artifact/${name}  ${(Buffer.byteLength(out) / 1024).toFixed(0)} KB`);
}
