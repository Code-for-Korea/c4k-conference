// 2026 컨퍼런스 페이지의 HTML. 믹스온 HTML 블록에 들어가는 조각이라
// <html>, <head>, 사이트 머리글·바닥글은 만들지 않습니다.

import { e, when, each, lines, ext, icon, playIcon, logo } from './html.mjs';

export function renderConference(d, config) {
  const hasPhotos = d.gallery.show && d.photos.length > 0;
  const hasSpeakers = d.speakers.length > 0;
  const aboutUrl = config.pages.about;

  const tabs = [
    ['about', '소개'],
    ['timetable', '시간표'],
    hasSpeakers && ['speakers', '연사'],
    hasPhotos && ['gallery', '사진'],
    ['partners', '함께한 곳'],
    ['venue', '오시는 길'],
  ].filter(Boolean);

  return `<div class="c4kc c4kc-conf" data-c4kc-page="conference-2026" lang="ko">
${hero(d, hasPhotos)}
<div class="c4kc-bg c4kc-main">
<nav class="c4kc-tabs" aria-label="페이지 안 이동"><div class="c4kc-wrap c4kc-tabs-in">${each(
    tabs,
    ([id, label]) => `<a class="c4kc-tab" href="#${id}">${label}</a>`,
  )}</div></nav>
${about(d)}
${timetable(d)}
${when(hasSpeakers, () => speakers(d))}
${when(hasPhotos, () => gallery(d))}
${partners(d)}
${venue(d, config)}
${when(d.showArchive, () => archive(d, aboutUrl))}
</div>
${each(d.talks, (s) => sessionPanel(s, d))}
${when(hasPhotos, () => lightbox(d))}
</div>`;
}

/* ── 첫 화면 ───────────────────────────────────────── */

function hero(d, hasPhotos) {
  const org = (p) => `<a class="c4kc-org" href="#partners">${logo(p)}</a>`;
  // 버튼 글자가 비어 있으면 그 버튼을 뺍니다. 둘 다 없으면 버튼 줄이 통째로 빠집니다.
  const b = d.heroButtons || {};
  const primary = b.primary ? `<a href="#timetable" class="c4kc-btn c4kc-btn-n c4kc-hero-cta">${e(b.primary)}${icon('arrow')}</a>` : '';
  const secondary = !b.secondary
    ? ''
    : hasPhotos
      ? `<a href="#gallery" class="c4kc-btn c4kc-btn-l">${e(b.secondary)}</a>`
      : d.gallery.url
        ? `<a href="${e(d.gallery.url)}" class="c4kc-btn c4kc-btn-l"${ext(d.gallery.url)}>${e(b.secondary)}</a>`
        : `<a class="c4kc-btn c4kc-btn-l" aria-disabled="true">${e(b.secondary)}</a>`;
  const btns = primary || secondary;
  return `<section class="c4kc-hero" id="c4kc-top" aria-labelledby="c4kc-title">
<div class="c4kc-wrap c4kc-hero-grid${btns ? '' : ' c4kc-hero-nobtn'}">
<div class="c4kc-hero-head">
<p class="c4kc-eb">${e(d.eyebrow)}</p>
<h1 class="c4kc-h1" id="c4kc-title">${d.title.map(e).join('<br>')}</h1>
</div>
<div class="c4kc-kv c4kc-img-kv" role="img" aria-label="${e(d.kvAlt)}"></div>
<dl class="c4kc-facts">${each(
    d.facts,
    (f) =>
      `<dt>${e(f.label)}</dt><dd${f.mono ? ' class="c4kc-mono"' : ''}>${f.dot ? '<span class="c4kc-dot" aria-hidden="true"></span>' : ''}${e(f.value)}</dd>`,
  )}</dl>
${when(btns, `<div class="c4kc-hero-btns">${primary}${secondary}</div>`)}
</div>
<div class="c4kc-wrap">
<div class="c4kc-orgs">
<span class="c4kc-lb">주최·주관</span>${each(d.hosts, org)}
<span class="c4kc-orgs-hr" aria-hidden="true"></span>
<span class="c4kc-lb">후원</span>${each(d.sponsors, org)}
</div>
</div>
</section>`;
}

/* ── 주제 ──────────────────────────────────────────── */

function about(d) {
  const [lead, ...rest] = d.theme.paragraphs;
  return `<section class="c4kc-sec c4kc-about" id="about" aria-labelledby="c4kc-theme-h">
<div class="c4kc-wrap">
<article class="c4kc-panel c4kc-theme">
<div class="c4kc-theme-top">
<div class="c4kc-theme-ttl">
<p class="c4kc-theme-lb">${e(d.theme.label)}</p>
<h2 class="c4kc-theme-h" id="c4kc-theme-h">${e(d.theme.title)}</h2>
</div>
</div>
<div class="c4kc-theme-body">
<p class="c4kc-theme-lead">${e(lead)}</p>
${when(
    rest.length,
    () => `<div class="c4kc-theme-rest" id="c4kc-theme-rest">${each(rest, (p) => `<p>${e(p)}</p>`)}</div>
<button type="button" class="c4kc-btn c4kc-btn-l c4kc-btn-s c4kc-theme-more" data-c4kc-more aria-expanded="false" aria-controls="c4kc-theme-rest" data-open="접기" data-closed="전문 펼치기 · ${rest.length}문단 더"><span data-c4kc-more-label>전문 펼치기 · ${rest.length}문단 더</span>${icon('down', 'c4kc-ic-s')}</button>`,
  )}
</div>
</article>
</div>
</section>`;
}

/* ── 시간표 ────────────────────────────────────────── */

function timetable(d) {
  const opsRow = (s) => `<li class="c4kc-orow">
<span class="c4kc-o-time">${e(s.start)}</span>
<span class="c4kc-node c4kc-node-ops" aria-hidden="true"></span>
<span class="c4kc-o-bar"><span class="c4kc-o-title">${e(s.title)}</span><span class="c4kc-o-meta"><span class="c4kc-pc">${e(s.start)}</span>–${e(s.end)} · ${e(s.dur)}</span></span>
</li>`;

  const talkRow = (s) => `<li>
<a class="c4kc-trow" href="#session-${s.id}" data-turbo="false">
<span class="c4kc-t-time"><span class="c4kc-t-start">${e(s.start)}</span><span class="c4kc-t-range"><span class="c4kc-pc">–${e(s.end)} · </span>${e(s.dur)}</span><span class="c4kc-t-kind c4kc-pc">${e(s.kindLabel)}</span></span>
<span class="c4kc-node c4kc-node-${s.kind === 'keynote' ? 'key' : 'talk'}" aria-hidden="true"></span>
<span class="c4kc-t-body">
<span class="c4kc-t-kind c4kc-mo">${e(s.kindLabel)}</span>
<span class="c4kc-t-title">${e(s.title)}</span>
${when(s.who, `<span class="c4kc-t-who">${e(s.who)}</span>`)}
${when(s.projects.length, () => `<span class="c4kc-t-proj c4kc-pc">${each(s.projects, (p) => `<span class="c4kc-pill">${e(p.name)}</span>`)}</span>`)}
</span>
<span class="c4kc-t-chips">${each(s.chips, (c) => `<span class="c4kc-chip c4kc-chip-${c.cls}">${e(c.label)}</span>`)}</span>
</a>
</li>`;

  return `<section class="c4kc-sec c4kc-tt-sec" id="timetable" aria-labelledby="c4kc-tt-h">
<div class="c4kc-wrap">
<div class="c4kc-panel c4kc-tt-panel">
<div class="c4kc-tt-hd">
<p class="c4kc-eb">${e(d.timetable.eyebrow)}</p>
<h2 class="c4kc-h2" id="c4kc-tt-h">시간표</h2>
${when(d.timetable.intro, () => `<p class="c4kc-sub">${e(d.timetable.intro)}</p>`)}
</div>
<ol class="c4kc-tt">${each(d.sessions, (s) => (s.ops ? opsRow(s) : talkRow(s)))}</ol>
</div>
</div>
</section>`;
}

/* ── 연사 ──────────────────────────────────────────── */

const avatar = (p) =>
  p.photo
    ? `<span class="c4kc-av" aria-hidden="true" style="background-image:url('${e(p.photo)}')"></span>`
    : `<span class="c4kc-av" aria-hidden="true">${e(p.initial)}</span>`;

function speakers(d) {
  return `<section class="c4kc-sec c4kc-spk-sec" id="speakers" aria-labelledby="c4kc-spk-h">
<div class="c4kc-wrap c4kc-col">
<div class="c4kc-hd">
<p class="c4kc-eb c4kc-eb-d">SPEAKERS</p>
<h2 class="c4kc-h2 c4kc-h2-d" id="c4kc-spk-h">연사</h2>
</div>
<ul class="c4kc-spk-grid">${each(
    d.speakers,
    (p) => {
      const who = `${when(d.showPhotos, () => avatar(p))}
<span class="c4kc-spk-who"><span class="c4kc-spk-name">${e(p.name)}</span><span class="c4kc-spk-role">${e(p.role)}</span></span>`;
      // 세션이 하나면 카드 전체가 링크, 여러 개면 세션마다 링크를 둡니다.
      if (p.sessions.length === 1) {
        return `<li><a class="c4kc-tile c4kc-spk" href="#session-${p.sessions[0].id}" data-turbo="false">
${who}
<span class="c4kc-spk-sess">${playIcon(14)}<span>${e(p.sessions[0].title)}</span></span>
</a></li>`;
      }
      return `<li><div class="c4kc-tile c4kc-spk">
${who}
<span class="c4kc-spk-more">${each(p.sessions, (s) => `<a class="c4kc-spk-sess" href="#session-${s.id}" data-turbo="false">${playIcon(14)}<span>${e(s.title)}</span></a>`)}</span>
</div></li>`;
    },
  )}</ul>
</div>
</section>`;
}

/* ── 사진 ──────────────────────────────────────────── */

// 사진 크기(가로·세로)를 알면 작은 사진의 크기를 미리 적어 둡니다. 불러오는 동안 칸이 흔들리지 않습니다.
const thumbSize = (p) => {
  if (!p.w || !p.h) return '';
  const k = 640 / Math.max(p.w, p.h);
  return ` width="${Math.round(p.w * k)}" height="${Math.round(p.h * k)}"`;
};

// 사진은 시간표 순서대로 모두 보여 줍니다. 누르면 그 사진부터 크게 보며 넘겨 볼 수 있습니다.
function gallery(d) {
  const tile = (p) => `<li><a class="c4kc-ph${p.thumb ? ' has-img' : ''}" href="#photo-${p.n}" data-turbo="false" aria-label="${e(p.caption)} 사진 크게 보기">
${p.thumb ? `<img src="${e(p.thumb)}" alt=""${thumbSize(p)} loading="lazy" decoding="async">` : icon('photo', 'c4kc-ph-ic')}
<span class="c4kc-ph-cap">${e(p.caption)}</span>
</a></li>`;
  return `<section class="c4kc-sec c4kc-gal-sec" id="gallery" aria-labelledby="c4kc-gal-h">
<div class="c4kc-wrap c4kc-col">
<div class="c4kc-gal-hd">
<div class="c4kc-hd">
<p class="c4kc-eb c4kc-eb-d">PHOTOS</p>
<h2 class="c4kc-h2 c4kc-h2-d" id="c4kc-gal-h">행사 사진</h2>
<p class="c4kc-sub c4kc-sub-d">행사 순서대로 모았어요. 사진을 누르면 크게 보며 넘겨 볼 수 있어요</p>
</div>
<a href="#photo-1" data-turbo="false" class="c4kc-btn c4kc-btn-g c4kc-gal-all">${icon('photo')}슬라이드로 보기 · ${d.photos.length}장</a>
</div>
<ul class="c4kc-gal">${each(d.photos, tile)}</ul>
</div>
</section>`;
}

/* ── 함께한 곳 ─────────────────────────────────────── */

function partners(d) {
  const card = (p) => {
    const inner = `${logo(p, false)}<span class="c4kc-lg-name">${e(p.name)}</span>`;
    return p.url
      ? `<li><a class="c4kc-lg" href="${e(p.url)}"${ext(p.url)}>${inner}</a></li>`
      : `<li><div class="c4kc-lg">${inner}</div></li>`;
  };
  return `<section class="c4kc-sec c4kc-pt-sec" id="partners" aria-labelledby="c4kc-pt-h">
<div class="c4kc-wrap">
<div class="c4kc-panel c4kc-pt">
<div class="c4kc-pt-hd">
<p class="c4kc-eb">PARTNERS</p>
<h2 class="c4kc-h2" id="c4kc-pt-h">함께한 곳</h2>
<p class="c4kc-sub">${e(d.partners.intro)}</p>
</div>
<div class="c4kc-pt-g">
<h3 class="c4kc-ln">주최·주관</h3>
<ul class="c4kc-lg-grid c4kc-lg-4">${each(d.hosts, card)}</ul>
</div>
<div class="c4kc-pt-g">
<h3 class="c4kc-ln">후원</h3>
<ul class="c4kc-lg-grid c4kc-lg-3">${each(d.sponsors, card)}</ul>
</div>
</div>
</div>
</section>`;
}

/* ── 오시는 길 ─────────────────────────────────────── */

function venue(d, config) {
  const v = d.venue;
  const mail = config.links.contactEmail;
  // 오픈스트리트맵 넣기 주소. 좌표가 없으면 그림 지도만 보입니다.
  const m = v.map && v.map.lat && v.map.lon ? v.map : null;
  const dx = m ? Number(m.span) || 0.004 : 0;
  const dy = dx * 0.6;
  const osm = m
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${[m.lon - dx, m.lat - dy, m.lon + dx, m.lat + dy].map((n) => n.toFixed(5)).join('%2C')}&layer=mapnik&marker=${m.lat}%2C${m.lon}`
    : '';
  return `<section class="c4kc-sec c4kc-venue-sec" id="venue" aria-labelledby="c4kc-venue-h">
<div class="c4kc-wrap">
<div class="c4kc-panel c4kc-venue">
<div class="c4kc-hd c4kc-hd-s">
<p class="c4kc-eb">VENUE · INFO</p>
<h2 class="c4kc-h2" id="c4kc-venue-h">${e(v.heading)}</h2>
</div>
<div class="c4kc-venue-grid">
<div class="c4kc-map" data-c4kc-map>
<a class="c4kc-map-fb" href="${e(v.mapUrl)}" target="_blank" rel="noopener" aria-label="${e(v.place)} 위치를 카카오맵에서 보기">
<span class="c4kc-map-r1" aria-hidden="true"></span><span class="c4kc-map-r2" aria-hidden="true"></span>
<span class="c4kc-map-pin" aria-hidden="true"><span class="c4kc-map-lb">${e(v.place)}</span><svg viewBox="0 0 24 24" focusable="false" class="c4kc-map-ic"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z" fill="#25245E"/><circle cx="12" cy="10" r="2.6" fill="#fff"/></svg></span>
<span class="c4kc-map-cta" aria-hidden="true">카카오맵에서 열기</span>
</a>
${when(
    osm,
    () => `<iframe class="c4kc-map-frame" src="${osm}" title="${e(v.place)} 위치 지도 (오픈스트리트맵)" loading="lazy"></iframe>
<button type="button" class="c4kc-map-on c4kc-jsonly" data-c4kc-map-on><span class="c4kc-map-hint">눌러서 지도 움직이기</span></button>`,
  )}
</div>
<div class="c4kc-venue-r">
<dl class="c4kc-info">${each(v.info, (r) => `<dt>${e(r.label)}</dt><dd>${lines(r.lines)}</dd>`)}<dt>문의</dt><dd><a class="c4kc-mail" href="mailto:${e(mail)}">${e(mail)}</a></dd></dl>
<div class="c4kc-venue-btns">
<a href="${e(v.mapUrl)}" target="_blank" rel="noopener" class="c4kc-btn c4kc-btn-n c4kc-btn-m">지도에서 보기</a>
${when(v.noticeUrl, () => `<a href="${e(v.noticeUrl)}"${ext(v.noticeUrl)} class="c4kc-btn c4kc-btn-l c4kc-btn-m">밋앤핵 공지 원문</a>`)}
</div>
</div>
</div>
</div>
</div>
</section>`;
}

/* ── 지난 컨퍼런스 ─────────────────────────────────── */

function archive(d, aboutUrl) {
  const past = d.editions.filter((ed) => !ed.current);
  const tile = (ed) => {
    const inner = ed.known
      ? `<span class="c4kc-arch-no">${e(ed.no)} · ${e(ed.year)}</span><span class="c4kc-arch-t">${e(ed.theme)}</span>${when(ed.meta, `<span class="c4kc-arch-m">${e(ed.meta)}</span>`)}`
      : `<span class="c4kc-arch-no">${e(ed.no)}</span><span class="c4kc-arch-t c4kc-arch-tbd">기록을 정리하고 있어요</span>`;
    return ed.href ? `<li><a class="c4kc-tile c4kc-arch-tile" href="${e(ed.href)}"${ext(ed.href)}>${inner}</a></li>` : `<li><div class="c4kc-tile c4kc-arch-tile">${inner}</div></li>`;
  };
  return `<section class="c4kc-arch" aria-labelledby="c4kc-arch-h">
<div class="c4kc-wrap c4kc-col">
<div class="c4kc-gal-hd">
<div class="c4kc-hd">
<p class="c4kc-eb c4kc-eb-d">ARCHIVE</p>
<h2 class="c4kc-h2 c4kc-h2-d" id="c4kc-arch-h">지난 컨퍼런스</h2>
<p class="c4kc-sub c4kc-sub-d">${e(d.archive.intro)}</p>
</div>
<a href="${e(aboutUrl)}" class="c4kc-btn c4kc-btn-g c4kc-arch-more">시빅테크 컨퍼런스 소개${icon('arrow', 'c4kc-ic-s')}</a>
</div>
<ul class="c4kc-arch-grid">${each(past, tile)}</ul>
</div>
</section>`;
}

/* ── 세션 상세 ─────────────────────────────────────── */

// 영상 썸네일로 쓸 키비주얼 부분. 유튜브 ID가 있으면 유튜브 썸네일을 씁니다.
const CROPS = ['130% 60% 40%', '180% 12% 20%', '170% 88% 85%', '190% 20% 85%', '160% 85% 15%', '150% 45% 70%'];

function videoBlock(s, d) {
  if (s.video === 'pending') {
    return `<div class="c4kc-empty">${icon('clock', 'c4kc-ic-l')}<span class="c4kc-empty-t">영상을 편집하고 있어요</span><span class="c4kc-empty-s">공개되면 이 자리에서 바로 볼 수 있어요</span></div>`;
  }
  const [size, x, y] = CROPS[s.index % CROPS.length].split(' ');
  const thumb = s.youtube
    ? `<span class="c4kc-video-img" style="background-image:url('https://i.ytimg.com/vi/${e(s.youtube)}/hqdefault.jpg')"></span>`
    : `<span class="c4kc-video-img c4kc-img-kv" style="background-size:${size};background-position:${x} ${y}"></span>`;
  const inner = `${thumb}<span class="c4kc-video-play">${playIcon(30)}</span><span class="c4kc-video-cap"><span>${e(d.playlist.label)}</span><span class="c4kc-mono">${e(s.dur)}</span></span>`;
  if (s.youtube) {
    // playlist.embed 가 false 면 페이지 안에서 재생하지 않고 유튜브를 새 탭으로 엽니다.
    const inPage = d.playlist.embed !== false;
    return `<div class="c4kc-video"><a class="c4kc-video-link" href="https://www.youtube.com/watch?v=${e(s.youtube)}" target="_blank" rel="noopener"${inPage ? ` data-c4kc-yt="${e(s.youtube)}"` : ''} aria-label="${inPage ? '발표 영상 재생' : '유튜브에서 발표 영상 보기'}: ${e(s.title)}">${inner}</a></div>`;
  }
  if (d.playlist.url) {
    return `<div class="c4kc-video"><a class="c4kc-video-link" href="${e(d.playlist.url)}" target="_blank" rel="noopener" aria-label="유튜브 재생목록에서 발표 영상 보기">${inner}</a></div>`;
  }
  return `<div class="c4kc-video"><span class="c4kc-video-link">${inner}</span></div>`;
}

// 발표 자료는 페이지 안에서 펼쳐 보여 주지 않고, 내려받거나 웹 링크로 엽니다.
function slidesBlock(s) {
  const body = s.files.length
    ? each(
        s.files,
        (f) => `<a class="c4kc-file" href="${e(f.url)}" target="_blank" rel="noopener"${f.download ? ' download' : ''}>
<span class="c4kc-file-ic">${icon('file')}</span>
<span class="c4kc-file-t"><span class="c4kc-file-n">${e(f.label)}</span><span class="c4kc-file-s">${e(f.note)}</span></span>
${icon(f.download ? 'download' : 'ext', 'c4kc-file-go')}
</a>`,
      )
    : `<p class="c4kc-note">${icon('clock')}발표 자료를 정리하고 있어요</p>`;
  return `<section class="c4kc-dsec"><h3 class="c4kc-dh3">발표 자료</h3>${body}</section>`;
}

function sessionPanel(s, d) {
  const id = `session-${s.id}`;
  return `<div class="c4kc-modal" id="${id}" role="dialog" aria-modal="true" aria-labelledby="c4kc-st-${s.id}" tabindex="-1">
<a class="c4kc-ov" href="#timetable" data-turbo="false" data-c4kc-close tabindex="-1" aria-label="세션 상세 닫기"></a>
<div class="c4kc-drawer">
<span class="c4kc-dr-grip" aria-hidden="true"></span>
<div class="c4kc-dr-hd">
<div class="c4kc-dr-ttl">
<p class="c4kc-dr-meta"><span class="c4kc-dr-time">${e(s.start)}–${e(s.end)} · ${e(s.dur)}</span><span class="c4kc-kchip c4kc-k-${s.kind}">${e(s.kindLabel)}</span></p>
<h2 class="c4kc-dr-h" id="c4kc-st-${s.id}">${e(s.title)}</h2>
${when(s.who, `<p class="c4kc-dr-who">${e(s.who)}</p>`)}
</div>
<button type="button" class="c4kc-ibtn c4kc-copy c4kc-jsonly" data-c4kc-copy="${id}" aria-label="세션 링크 복사">${icon('link', 'c4kc-copy-a')}${icon('check', 'c4kc-copy-b')}</button>
<a class="c4kc-ibtn" href="#timetable" data-turbo="false" data-c4kc-close data-c4kc-focus aria-label="닫기">${icon('close')}</a>
</div>
<div class="c4kc-dr-body">
${when(s.showVideo, () => `<div class="c4kc-media">${videoBlock(s, d)}</div>`)}
${when(s.video === 'private', () => `<p class="c4kc-note">${icon('lock')}영상은 발표자 요청으로 공개하지 않아요</p>`)}
${when(s.showSlides, () => slidesBlock(s))}
${when(!s.showVideo && !s.showSlides && s.video !== 'private', `<p class="c4kc-note">이 세션은 공개할 영상과 자료가 없어요</p>`)}
${when(s.summary, () => `<section class="c4kc-dsec"><h3 class="c4kc-dh3">세션 소개</h3><p class="c4kc-dsum">${e(s.summary)}</p></section>`)}
${when(
    s.people.length || s.presenter,
    () => `<section class="c4kc-dsec c4kc-dsec-p"><h3 class="c4kc-dh3">${s.people.length ? '연사' : '발표'}</h3>${
      s.people.length
        ? each(s.people, (p) => `<div class="c4kc-person">${when(d.showPhotos, () => avatar(p))}<span class="c4kc-person-t"><span class="c4kc-person-n">${e(p.name)}</span><span class="c4kc-person-r">${e(p.role)}</span></span></div>`)
        : `<p class="c4kc-dsum">${e(s.presenter)}</p>`
    }</section>`,
  )}
${when(
    s.projects.length,
    () => `<section class="c4kc-dsec c4kc-dsec-p"><h3 class="c4kc-dh3">소개된 프로젝트</h3><ul class="c4kc-pj-grid">${each(
      s.projects,
      (p) => `<li class="c4kc-pj"><span class="c4kc-pj-n">${e(p.name)}</span><span class="c4kc-pj-d">${e(p.desc)}</span>${when(p.url, () => `<a class="c4kc-pj-l" href="${e(p.url)}"${ext(p.url)}>프로젝트 보기</a>`)}</li>`,
    )}</ul></section>`,
  )}
</div>
<div class="c4kc-dr-ft">
${s.prev ? `<a href="#session-${s.prev.id}" data-turbo="false" class="c4kc-btn c4kc-btn-l c4kc-btn-s">${icon('left', 'c4kc-ic-s')}<span class="c4kc-cut">이전 · ${e(s.prev.title)}</span></a>` : `<span class="c4kc-dr-end">첫 세션</span>`}
${s.next ? `<a href="#session-${s.next.id}" data-turbo="false" class="c4kc-btn c4kc-btn-n c4kc-btn-s">${`<span class="c4kc-cut">다음 · ${e(s.next.title)}</span>`}${icon('right', 'c4kc-ic-s')}</a>` : `<span class="c4kc-dr-end">마지막 세션</span>`}
</div>
</div>
</div>`;
}

/* ── 사진 크게 보기 ────────────────────────────────── */

function lightbox(d) {
  const total = d.photos.length;
  const item = (p) => `<li class="c4kc-lb-item" id="photo-${p.n}" data-caption="${e(p.caption)}"${p.src ? ` data-src="${e(p.src)}"` : ''}>
<figure class="c4kc-lb-fig">
<div class="c4kc-lb-frame"${p.w && p.h ? ` style="--c4kc-ar:${(p.w / p.h).toFixed(4)}"` : ''}>${p.src ? `<img src="${e(p.src)}" alt="${e(p.caption)}" loading="lazy" decoding="async">` : icon('photo', 'c4kc-lb-ic')}${when(p.credit, () => `<span class="c4kc-lb-credit">촬영 ${e(p.credit)}</span>`)}</div>
<figcaption class="c4kc-lb-figcap c4kc-nojs">${p.n} / ${total} · ${e(p.caption)}</figcaption>
</figure>
</li>`;
  const th = (p) =>
    `<a class="c4kc-lb-th" href="#photo-${p.n}" data-turbo="false" aria-label="${e(p.caption)} 사진 보기"${p.thumb ? ` style="background-image:url('${e(p.thumb)}')"` : ''}></a>`;
  return `<div class="c4kc-modal c4kc-lb-modal" id="photos" role="dialog" aria-modal="true" aria-label="행사 사진 크게 보기" tabindex="-1" data-c4kc-lb>
<a class="c4kc-ov" href="#gallery" data-turbo="false" data-c4kc-close tabindex="-1" aria-label="사진 보기 닫기"></a>
<div class="c4kc-lbox">
<div class="c4kc-lb-top">
<p class="c4kc-lb-ttl"><span class="c4kc-lb-count" data-c4kc-count>행사 사진 ${total}장</span><span class="c4kc-lb-cap" data-c4kc-cap aria-live="polite"></span></p>
<span class="c4kc-lb-acts"><a class="c4kc-btn c4kc-btn-g c4kc-btn-s c4kc-jsonly" data-c4kc-dl href="#" download hidden>원본 내려받기</a><a class="c4kc-ibtn c4kc-ibtn-d" href="#gallery" data-turbo="false" data-c4kc-close data-c4kc-focus aria-label="닫기">${icon('close')}</a></span>
</div>
<div class="c4kc-lb-stage">
<button type="button" class="c4kc-ibtn c4kc-ibtn-d c4kc-lb-prev c4kc-jsonly" data-c4kc-step="-1" aria-label="이전 사진">${icon('left')}</button>
<ol class="c4kc-lb-list">${each(d.photos, item)}</ol>
<button type="button" class="c4kc-ibtn c4kc-ibtn-d c4kc-lb-next c4kc-jsonly" data-c4kc-step="1" aria-label="다음 사진">${icon('right')}</button>
</div>
<div class="c4kc-lb-thumbs c4kc-jsonly">${each(d.photos, th)}</div>
</div>
</div>`;
}
