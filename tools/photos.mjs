// images/ 의 원본 사진을 웹용으로 줄여 photos/ 에 만듭니다.
//   npm run photos
//
// content/conference-2026.yaml 의 photos 에 적힌 file 만 만듭니다.
//   photos/<해시>.jpg    큰 사진 (긴 변 1600px). 크게 보기와 "원본 내려받기"에 씁니다.
//   photos/<해시>-s.jpg  작은 사진 (긴 변 640px). 사진 구역과 크게 보기 아래 줄에 씁니다.
//   photos/photos.json   원본 파일 이름 → 해시·크기. 빌드가 이 파일을 읽습니다.
// 해시는 원본 내용으로 만들어서, 같은 이름으로 사진을 바꿔도 주소가 바뀌어 캐시에 옛 사진이 남지 않습니다.
// 촬영 정보(EXIF, 위치 등)는 지우고, 세로로 찍은 사진은 바로 세워 저장합니다.

import { readFile, writeFile, mkdir, readdir, rm, access } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import YAML from 'yaml';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'images');
const OUT = path.join(ROOT, 'photos');
const exists = (p) => access(p).then(() => true, () => false);

const SIZES = [
  { suffix: '', long: 1600, quality: 80 },
  { suffix: '-s', long: 640, quality: 74 },
];

const raw = YAML.parse(await readFile(path.join(ROOT, 'content', 'conference-2026.yaml'), 'utf8'));
const wanted = [...new Set((raw.photos || []).map((p) => p.file && p.file.normalize('NFC')).filter(Boolean))];

// 맥에서는 한글 파일 이름이 풀어 쓴 꼴(NFD)로 저장되기도 해서 맞춰 찾습니다.
const onDisk = new Map((await readdir(SRC)).map((f) => [f.normalize('NFC'), f]));

await mkdir(OUT, { recursive: true });
const manifest = {};
let made = 0;
const missing = [];

for (const name of wanted) {
  const real = onDisk.get(name);
  if (!real) {
    missing.push(name);
    continue;
  }
  const buf = await readFile(path.join(SRC, real));
  const id = createHash('sha1').update(buf).digest('hex').slice(0, 10);
  let size;
  for (const s of SIZES) {
    const out = path.join(OUT, `${id}${s.suffix}.jpg`);
    const img = sharp(buf).rotate().resize({ width: s.long, height: s.long, fit: 'inside', withoutEnlargement: true });
    if (!(await exists(out))) {
      await img.jpeg({ quality: s.quality, mozjpeg: true }).toFile(out);
      made++;
    }
    if (!s.suffix) {
      const m = await sharp(out).metadata();
      size = [m.width, m.height];
    }
  }
  manifest[name] = { id, w: size[0], h: size[1] };
}

// 목록에서 빠진 사진의 파일은 지웁니다.
const keep = new Set(Object.values(manifest).flatMap((m) => SIZES.map((s) => `${m.id}${s.suffix}.jpg`)));
let removed = 0;
for (const f of await readdir(OUT)) {
  if (/^[0-9a-f]{10}(-s)?\.jpg$/.test(f) && !keep.has(f)) {
    await rm(path.join(OUT, f));
    removed++;
  }
}

await writeFile(path.join(OUT, 'photos.json'), JSON.stringify(manifest, null, 2) + '\n');

console.log(`사진 ${Object.keys(manifest).length}장 · 새로 만든 파일 ${made}개 · 지운 파일 ${removed}개 → photos/`);
if (missing.length) {
  console.log(`\nimages/ 에 없는 사진 ${missing.length}장`);
  for (const m of missing) console.log('  · ' + m);
  process.exitCode = 1;
}
