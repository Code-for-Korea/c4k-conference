// content/ 와 src/ 를 읽어 믹스온에 붙여 넣을 HTML 조각을 dist/ 에 만듭니다.
//   npm run build
//   C4K_ASSET_BASE=https://…/assets npm run build   (그림을 주소로 불러오는 방식)

import { readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import YAML from 'yaml';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const at = (...p) => path.join(ROOT, ...p);
const read = (...p) => readFile(at(...p), 'utf8');
// dev 서버가 다시 빌드할 때 고친 파일이 반영되도록 매번 새로 불러옵니다.
const load = (rel) => import(pathToFileURL(at(rel)).href + '?t=' + Date.now());

const MIME = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml' };

async function imageUrl(file, config) {
  if (config.assets === 'url') return `${config.assetBaseUrl}/${file}`;
  const buf = await readFile(at('assets', file));
  return `data:${MIME[path.extname(file)]};base64,${buf.toString('base64')}`;
}

async function pngSize(file) {
  const buf = await readFile(at('assets', file));
  if (buf.toString('ascii', 1, 4) !== 'PNG') throw new Error(`${file}: PNG 파일이 아닙니다`);
  return [buf.readUInt32BE(16), buf.readUInt32BE(20)];
}

// 그림을 CSS 배경으로 한 번만 넣습니다. 같은 그림을 여러 곳에서 써도 용량이 늘지 않습니다.
async function imageCss(config, logos) {
  let css = `.c4kc-img-kv{background-image:url("${await imageUrl('kv-square.webp', config)}")}`;
  for (const p of logos) {
    const [w, h] = await pngSize(p.logo);
    css += `.c4kc-logo-${p.key}{background-image:url("${await imageUrl(p.logo, config)}");aspect-ratio:${w}/${h}}`;
  }
  return css;
}

function minifyCss(css) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*([{};,])\s*/g, '$1')
    .replace(/:\s+/g, ':')
    .replace(/;}/g, '}')
    .trim();
}

const FONTS =
  '<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&display=swap">';

function fragment({ name, css, html, js }) {
  return [
    `<!-- 시빅테크 컨퍼런스 · ${name} · 믹스온 HTML 블록에 통째로 붙여 넣는 파일입니다.`,
    `     직접 고치지 마세요. c4k-conference 저장소의 content/ 와 src/ 를 고친 뒤 npm run build 로 다시 만듭니다. -->`,
    FONTS,
    `<style>${css}</style>`,
    html,
    js ? `<script>\n${js}</script>` : '',
  ]
    .filter(Boolean)
    .join('\n');
}

// 믹스온 페이지와 같은 틀(붙박이 머리글, 1136px 상자, 페이지 제목, Tailwind 초기화)을 흉내 낸 미리보기
function previewPage({ title, pageTitle, body }) {
  return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} · 미리보기</title>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<style>
/* 믹스온(Tailwind) 초기화 가운데 영향이 큰 것만 옮겼습니다 */
*,::before,::after{box-sizing:border-box;border:0 solid #e5e7eb}
html{line-height:1.5;-webkit-text-size-adjust:100%;font-family:"Pretendard Variable",Pretendard,system-ui,sans-serif}
body{margin:0;line-height:inherit;color:#111827;background:#fff}
h1,h2,h3,h4,h5,h6{font-size:inherit;font-weight:inherit;margin:0}
p,dl,dd,figure,blockquote{margin:0}
ol,ul,menu{list-style:none;margin:0;padding:0}
a{color:inherit;text-decoration:inherit}
button{font-family:inherit;font-size:100%;line-height:inherit;color:inherit;margin:0;padding:0;background:transparent;cursor:pointer}
img,svg,video,canvas,iframe{display:block;vertical-align:middle}
img,video{max-width:100%;height:auto}
.mix-container{width:100%;max-width:1136px;margin-left:auto;margin-right:auto;padding-left:32px;padding-right:32px}
.pv-header{position:sticky;top:0;z-index:40;background:#fff;border-bottom:1px solid #e5e7eb}
.pv-header .mix-container{height:64px;display:flex;align-items:center;justify-content:space-between;gap:24px}
.pv-header nav{display:flex;gap:28px;font-size:15px;font-weight:500;overflow:hidden;white-space:nowrap}
.pv-logo{font-weight:800;font-size:18px;white-space:nowrap}
.pv-note{font-size:12px;color:#6b7280;white-space:nowrap}
main{min-height:60vh}
.py-8{padding-top:32px;padding-bottom:32px}
.my-16{margin-top:64px;margin-bottom:64px}
.pv-title{display:flex;justify-content:space-between}
.pv-title h2{font-size:36px;font-weight:800;letter-spacing:-.025em}
.pv-footer{border-top:1px solid #e5e7eb;background:#fff;padding:28px 0;font-size:14px;color:#6b7280}
@media (max-width:767px){.pv-header nav,.pv-note{display:none}.mix-container{padding-left:16px;padding-right:16px}}
</style>
</head>
<body>
<header class="pv-header"><div class="mix-container"><a class="pv-logo" href="./index.html">코드포코리아</a><nav><a href="#">코드포코리아</a><a href="#">소식</a><a href="#">프로젝트</a><a href="./conference-2026.html"><b>컨퍼런스</b></a><a href="#">시빅테크 아카이브</a></nav><span class="pv-note">미리보기 · 사이트 머리글 흉내</span></div></header>
<main>
<section class="py-8">
<div class="mix-container pv-title"><h2>${pageTitle}</h2></div>
<div>
<section id="page_block_types_html_0" class="group group-page-block-type my-16">
<div class="mix-container">
${body}
</div>
</section>
</div>
</section>
</main>
<footer class="pv-footer"><div class="mix-container">© 코드포코리아 (Code for Korea) · 미리보기용 바닥글</div></footer>
</body>
</html>`;
}

const kb = (s) => (Buffer.byteLength(s) / 1024).toFixed(0) + ' KB';

export async function build() {
  const { default: config } = await load('site.config.mjs');
  const { prepareConference, prepareAbout } = await load('src/templates/data.mjs');
  const { renderConference } = await load('src/templates/conference.mjs');
  const { renderAbout } = await load('src/templates/about.mjs');
  const { renderMixonTest } = await load('src/templates/mixon-test.mjs');

  if (config.assets === 'url' && !config.assetBaseUrl) throw new Error("assets 가 'url' 이면 assetBaseUrl 이 필요합니다");

  const editions = YAML.parse(await read('content', 'editions.yaml'));
  const confRaw = YAML.parse(await read('content', 'conference-2026.yaml'));
  const aboutRaw = YAML.parse(await read('content', 'about.yaml'));
  // npm run photos 가 만든 사진 목록. 아직 없으면 빈 목록으로 두고 빌드가 알려 줍니다.
  const photoFiles = JSON.parse(await read('photos', 'photos.json').catch(() => '{}'));

  const baseCss = await read('src', 'css', 'base.css');
  const confCss = await read('src', 'css', 'conference.css');
  const aboutCss = await read('src', 'css', 'about.css');
  const js = await read('src', 'js', 'embed.js');

  // 미리보기에서는 페이지끼리 서로의 미리보기 파일로 연결합니다.
  // 사진도 미리보기에서는 내 컴퓨터의 photos/ 를 씁니다(npm run dev 가 /photos/ 로 내어 줍니다).
  const previewConfig = {
    ...config,
    pages: { conference2026: './conference-2026.html', about: './civic-tech-conference.html' },
    photos: { ...config.photos, baseUrl: '../photos' },
  };

  const withAbout = !config.publish || config.publish.about !== false;
  const conf = prepareConference(confRaw, editions, config, photoFiles);
  const about = prepareAbout(aboutRaw, editions, config);
  const confImg = await imageCss(config, conf.logos);
  const aboutImg = await imageCss(config, []);

  const make = (cfg) => ({
    conference: fragment({
      name: '2026 컨퍼런스',
      css: minifyCss(baseCss + confCss) + confImg,
      html: renderConference(prepareConference(confRaw, editions, cfg, photoFiles), cfg),
      js,
    }),
    about: fragment({
      name: '컨퍼런스 소개',
      css: minifyCss(baseCss + aboutCss) + aboutImg,
      html: renderAbout(prepareAbout(aboutRaw, editions, cfg), cfg),
      js,
    }),
  });
  const out = make(config);
  const pv = make(previewConfig);
  const test = renderMixonTest();

  await rm(at('dist'), { recursive: true, force: true });
  await mkdir(at('dist', 'preview'), { recursive: true });

  const files = {
    'conference-2026.embed.html': out.conference,
    ...(withAbout ? { 'civic-tech-conference.embed.html': out.about } : {}),
    'mixon-test.embed.html': test,
    'preview/conference-2026.html': previewPage({ title: '2026 컨퍼런스', pageTitle: '컨퍼런스', body: pv.conference }),
    'preview/conference-2026.nojs.html': previewPage({
      title: '2026 컨퍼런스 (스크립트 없이)',
      pageTitle: '컨퍼런스',
      body: pv.conference.replace(/<script>[\s\S]*<\/script>\s*$/, ''),
    }),
    ...(withAbout ? { 'preview/civic-tech-conference.html': previewPage({ title: '컨퍼런스 소개', pageTitle: '시빅테크 컨퍼런스', body: pv.about }) } : {}),
    'preview/mixon-test.html': previewPage({ title: '믹스온 점검', pageTitle: '점검', body: test }),
    'preview/index.html': `<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>시빅테크 컨퍼런스 미리보기</title>
<body style="font:16px/1.8 system-ui,sans-serif;max-width:560px;margin:48px auto;padding:0 20px;color:#1B1E3A">
<h1 style="font-size:22px">시빅테크 컨퍼런스 미리보기</h1>
<ul>
<li><a href="./conference-2026.html">2026 컨퍼런스</a> · <a href="./conference-2026.nojs.html">스크립트 없이</a></li>
${withAbout ? '<li><a href="./civic-tech-conference.html">시빅테크 컨퍼런스 소개</a></li>' : '<li style="color:#5E6873">시빅테크 컨퍼런스 소개 (꺼 둠 · site.config.mjs 의 publish.about)</li>'}
<li><a href="./mixon-test.html">믹스온 점검 조각</a></li>
</ul>
<p style="font-size:14px;color:#5E6873">믹스온에 붙여 넣을 파일은 dist/ 의 *.embed.html 입니다.</p>
</body></html>`,
  };
  for (const [name, text] of Object.entries(files)) await writeFile(at('dist', name), text + '\n');

  const warn = [...conf.warn, ...(withAbout ? about.warn.filter((w) => !conf.warn.includes(w)) : [])];
  return { config, files, warn };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { config, files, warn } = await build();
  console.log(`그림 넣는 방식: ${config.assets === 'url' ? '주소 (' + config.assetBaseUrl + ')' : 'HTML 안에 포함'}`);
  console.log(`사진 주소: ${config.photos.baseUrl}/`);
  console.log('\n믹스온에 붙여 넣을 파일');
  for (const name of Object.keys(files).filter((n) => n.endsWith('.embed.html'))) console.log(`  dist/${name}  ${kb(files[name])}`);
  console.log('\n미리보기: npm run dev');
  if (warn.length) {
    console.log(`\n아직 채우지 않은 내용 ${warn.length}건`);
    for (const w of warn) console.log('  · ' + w);
  }
}
