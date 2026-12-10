// 시빅테크 컨퍼런스 소개 페이지의 HTML

import { e, when, each, ext, icon } from './html.mjs';

export function renderAbout(d, config) {
  const confUrl = config.pages.conference2026;
  return `<div class="c4kc c4kc-abt" data-c4kc-page="about" lang="ko">
${hero(d, confUrl)}
<div class="c4kc-bg c4kc-main">
${c4k(d, config)}
${history(d)}
${join(d, config)}
</div>
</div>`;
}

// 다섯 번의 컨퍼런스를 길로 이은 그림. 원의 자리는 손으로 잡은 값입니다.
function pathArt(editions) {
  const spots = [
    [80, 280],
    [200, 176],
    [336, 246],
    [300, 96],
  ];
  const past = editions.filter((ed) => !ed.current).reverse(); // 제1회부터
  const now = editions.find((ed) => ed.current);
  return `<svg class="c4kc-abt-art" viewBox="0 0 520 340" role="img" aria-label="${editions.length}번의 컨퍼런스를 길로 이은 그림">
<g fill="none" stroke="#D5D9EC" stroke-width="16" stroke-linecap="round"><path d="M84 272C120 236 150 214 186 188"/><path d="M232 182C270 196 290 214 318 236"/><path d="M352 214C356 170 336 140 306 112"/><path d="M350 92C386 98 410 116 432 138"/></g>
<g fill="#F3F4FA" stroke="#C9CCF0" stroke-width="1.5">${spots.map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="62" ry="30"/>`).join('')}</g>
<ellipse cx="448" cy="150" rx="68" ry="33" fill="#25245E"/>
<ellipse cx="448" cy="150" rx="78" ry="40" fill="none" stroke="#B7B0E3" stroke-width="2"/>
<g font-family="IBM Plex Mono, ui-monospace, monospace" font-size="14" text-anchor="middle" fill="#4A5068">${spots
    .map(([x, y], i) => (past[i] ? `<text x="${x}" y="${y + 5}">${e(past[i].no)}</text>` : ''))
    .join('')}</g>
${when(
    now,
    () => `<text x="448" y="146" font-family="IBM Plex Mono, ui-monospace, monospace" font-size="13" text-anchor="middle" fill="#C9CCF0">${e(now.year)}</text>
<text x="448" y="166" font-size="15" font-weight="800" text-anchor="middle" fill="#fff">${e(now.no)}</text>`,
  )}
</svg>`;
}

function hero(d, confUrl) {
  return `<section class="c4kc-hero" aria-labelledby="c4kc-title">
<div class="c4kc-wrap c4kc-abt-hero">
<div class="c4kc-abt-head">
<nav class="c4kc-crumb" aria-label="현재 위치"><a href="${e(confUrl)}">컨퍼런스</a>${icon('right', 'c4kc-ic-xs')}<span aria-current="page">시빅테크 컨퍼런스 소개</span></nav>
<h1 class="c4kc-h1 c4kc-abt-h1" id="c4kc-title">${d.title.map(e).join('<br>')}</h1>
<p class="c4kc-abt-lead">${e(d.lead)}</p>
<div class="c4kc-hero-btns c4kc-abt-btns">
<a href="${e(confUrl)}" class="c4kc-btn c4kc-btn-n c4kc-hero-cta">2026 컨퍼런스 보기${icon('arrow')}</a>
<a href="#history" class="c4kc-btn c4kc-btn-l">지난 컨퍼런스</a>
</div>
</div>
${pathArt(d.editions)}
</div>
<div class="c4kc-wrap">
<div class="c4kc-points">${each(
    d.points,
    (p) => `<div class="c4kc-point"><p class="c4kc-eb">${e(p.label)}</p><h2 class="c4kc-point-h">${e(p.heading)}</h2><p class="c4kc-point-p">${e(p.body)}</p></div>`,
  )}</div>
</div>
</section>`;
}

function c4k(d, config) {
  return `<section class="c4kc-abt-c4k" aria-labelledby="c4kc-c4k-h">
<div class="c4kc-wrap c4kc-about-grid">
<div class="c4kc-hd c4kc-abt-c4k-l">
<p class="c4kc-eb c4kc-eb-d">CODE FOR KOREA</p>
<h2 class="c4kc-about-h" id="c4kc-c4k-h">${e(d.c4k.heading)}</h2>
</div>
<div class="c4kc-abt-c4k-r">
<p class="c4kc-abt-c4k-p">${e(d.c4k.body)}</p>
<a href="${e(config.links.c4kAbout)}" class="c4kc-lk-d">${e(d.c4k.linkLabel)}${icon('arrow', 'c4kc-ic-s')}</a>
</div>
</div>
</section>`;
}

function history(d) {
  const card = (ed) => {
    const body = ed.known
      ? `<span class="c4kc-ed-thumb${ed.current ? ' c4kc-img-kv c4kc-ed-thumb-kv' : ''}" aria-hidden="true">${ed.current ? '' : e(ed.year)}</span>
<span class="c4kc-ed-txt"><span class="c4kc-ed-no"><span class="c4kc-ed-nolb">${e(ed.no)}<span class="c4kc-mo"> · ${e(ed.year)}</span></span>${when(ed.current, `<span class="c4kc-ed-now">올해</span>`)}</span><span class="c4kc-ed-theme">${e(ed.theme)}</span>${when(ed.meta, `<span class="c4kc-ed-meta">${e(ed.meta)}</span>`)}</span>
<span class="c4kc-ed-links">${each(ed.links, (l) => `<span class="c4kc-lp">${e(l)}</span>`)}${when(ed.href, icon('right', 'c4kc-ed-go'))}</span>`
      : `<span class="c4kc-ed-thumb c4kc-ed-thumb-tbd" aria-hidden="true">${e(ed.no)}</span>
<span class="c4kc-ed-txt"><span class="c4kc-ed-no"><span class="c4kc-ed-nolb">${e(ed.no)}</span></span><span class="c4kc-ed-theme c4kc-ed-tbd">기록을 정리하고 있어요</span></span>
<span class="c4kc-ed-links"></span>`;
    const cls = `c4kc-ed-card${ed.current ? ' is-now' : ''}`;
    return `<li class="c4kc-ed">
<span class="c4kc-ed-year">${e(ed.year || '')}</span>
<span class="c4kc-ed-node${ed.current ? ' is-now' : ''}" aria-hidden="true"></span>
${ed.href ? `<a class="${cls}" href="${e(ed.href)}"${ext(ed.href)}>${body}</a>` : `<div class="${cls}">${body}</div>`}
</li>`;
  };
  return `<section class="c4kc-sec c4kc-abt-hist" id="history" aria-labelledby="c4kc-hist-h">
<div class="c4kc-wrap">
<div class="c4kc-panel c4kc-hist">
<div class="c4kc-hd c4kc-hd-s">
<p class="c4kc-eb">HISTORY</p>
<h2 class="c4kc-h2" id="c4kc-hist-h">${e(d.history.heading)}</h2>
<p class="c4kc-sub">${e(d.history.intro)}</p>
</div>
<ol class="c4kc-eds">${each(d.editions, card)}</ol>
</div>
</div>
</section>`;
}

function join(d, config) {
  return `<section class="c4kc-abt-join" aria-labelledby="c4kc-join-h">
<div class="c4kc-wrap">
<div class="c4kc-join">
<div class="c4kc-join-t">
<p class="c4kc-eb c4kc-eb-d">JOIN</p>
<h2 class="c4kc-join-h" id="c4kc-join-h">${e(d.join.heading)}</h2>
<p class="c4kc-join-p">${e(d.join.body)}</p>
</div>
<div class="c4kc-join-btns">
<a href="mailto:${e(config.links.contactEmail)}" class="c4kc-btn c4kc-btn-w">후원·협업 문의</a>
<a href="${e(config.links.meetHack)}" class="c4kc-btn c4kc-btn-g">밋앤핵 소식 보기</a>
</div>
</div>
</div>
</section>`;
}
