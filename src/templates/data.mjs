// YAML에서 읽은 내용을 템플릿이 쓰기 좋게 다듬고, 덜 채운 곳을 찾아 알려 줍니다.

const KIND = { keynote: '키노트', talk: '발표', case: '사례', dialogue: '대담' };
const mins = (t) => {
  const [h, m] = String(t).split(':').map(Number);
  return h * 60 + m;
};

// "이름 · 소속" 한 줄. 소속이 같은 사람이 이어지면 이름을 묶어 소속을 한 번만 적습니다.
const whoLine = (people) => {
  const groups = [];
  for (const p of people) {
    const last = groups[groups.length - 1];
    if (last && last.role === p.role) last.names.push(p.name);
    else groups.push({ role: p.role, names: [p.name] });
  }
  return groups.map((g) => (g.role ? `${g.names.join('·')} · ${g.role}` : g.names.join('·'))).join(', ');
};

// 발표 자료 주소 하나를 화면에 쓸 정보로 바꿉니다. 파일이면 내려받기, 아니면 새 탭으로 여는 웹 링크입니다.
const FILE_EXT = /\.(pdf|pptx?|key|odp|hwpx?|docx?|xlsx?|zip)$/i;
const slideFile = (item) => {
  const it = typeof item === 'string' ? { url: item } : item || {};
  if (!it.url) return null;
  let path = it.url;
  let host = '';
  try {
    const u = new URL(it.url);
    path = u.pathname;
    host = u.host.replace(/^www\./, '');
  } catch {
    path = it.url.split(/[?#]/)[0];
  }
  const m = FILE_EXT.exec(path);
  return m
    ? { url: it.url, download: true, label: it.label || '발표 자료 내려받기', note: `${m[1].toUpperCase()} 파일` }
    : { url: it.url, download: false, label: it.label || '발표 자료 열기', note: host ? `${host} · 새 탭에서 열립니다` : '새 탭에서 열립니다' };
};

export function prepareConference(raw, editions, config, photoFiles = {}) {
  const warn = [];
  const sessions = raw.sessions.map((s) => {
    const ops = s.kind === 'ops';
    const people = (s.people || []).map((p) => ({ ...p, initial: p.name.charAt(0) }));
    const video = s.video || 'none';
    const slides = s.slides || 'none';
    const files = [].concat(s.slidesUrl || []).map(slideFile).filter(Boolean);
    const chips = [];
    if (video === 'published') chips.push({ label: '영상', cls: 'on' });
    if (video === 'pending') chips.push({ label: '영상 준비 중', cls: 'wait' });
    if (video === 'private') chips.push({ label: '영상 비공개', cls: 'wait' });
    if (slides === 'published') chips.push({ label: '자료', cls: 'doc' });
    if (slides === 'pending') chips.push({ label: '자료 준비 중', cls: 'wait' });
    if (!ops) {
      if (!KIND[s.kind]) throw new Error(`세션 ${s.id}: kind 값이 올바르지 않습니다 (${s.kind})`);
      if (video === 'published' && !s.youtube) warn.push(`세션 ${s.id}: 영상이 공개 상태인데 youtube ID가 없습니다`);
      if (slides === 'published' && !files.length) warn.push(`세션 ${s.id}: 자료가 공개 상태인데 slidesUrl이 없습니다`);
      if (!s.summary) warn.push(`세션 ${s.id}: 세션 소개(summary)가 없습니다`);
      if (!people.length && s.presenter) warn.push(`세션 ${s.id}: 발표자 이름(people)이 없어 단체 이름만 보입니다`);
    }
    return {
      ...s,
      ops,
      dur: mins(s.end) - mins(s.start) + '분',
      kindLabel: KIND[s.kind] || '',
      people,
      who: people.length ? whoLine(people) : s.presenter || '',
      presenterName: s.presenter || (people[0] ? people[0].name : ''),
      projects: s.projects || [],
      video,
      slides,
      files,
      chips,
      showVideo: video === 'published' || video === 'pending',
      showSlides: slides === 'published' || slides === 'pending',
    };
  });

  const ids = new Set();
  for (const s of sessions) {
    if (!/^[a-z0-9-]+$/.test(s.id)) throw new Error(`세션 id는 영문 소문자·숫자·하이픈만 씁니다: ${s.id}`);
    if (ids.has(s.id)) throw new Error(`세션 id가 겹칩니다: ${s.id}`);
    ids.add(s.id);
  }

  const talks = sessions.filter((s) => !s.ops);
  talks.forEach((s, i) => {
    s.prev = talks[i - 1] || null;
    s.next = talks[i + 1] || null;
    s.index = i;
  });

  // 연사 카드는 사람마다 한 장. 같은 이름이 여러 세션에 나오면 한 장으로 합치고 세션을 모두 적습니다.
  const speakers = [];
  for (const s of talks) {
    for (const p of s.people) {
      const had = speakers.find((x) => x.name === p.name);
      if (!had) speakers.push({ ...p, roles: [p.role].filter(Boolean), sessions: [s] });
      else {
        if (p.role && !had.roles.includes(p.role)) had.roles.push(p.role);
        if (!had.photo && p.photo) had.photo = p.photo;
        had.sessions.push(s);
      }
    }
  }
  for (const p of speakers) p.role = p.roles.join(' · ');
  const showPhotos = raw.speakerPhotos !== false;

  const g = raw.gallery || {};
  const gallery = { show: g.show !== false, url: g.url || '' };
  // file 로 적은 사진은 npm run photos 가 만든 photos/photos.json 에서 주소와 크기를 찾습니다.
  // src·thumb 주소를 직접 적은 사진은 그대로 씁니다.
  const base = (config.photos && config.photos.baseUrl) || '';
  const noBuilt = [];
  const photos = (raw.photos || []).map((p, i) => {
    const out = { ...p, n: i + 1 };
    if (p.file && !p.src) {
      const m = photoFiles[p.file.normalize('NFC')];
      if (m) Object.assign(out, { src: `${base}/${m.id}.jpg`, thumb: `${base}/${m.id}-s.jpg`, w: m.w, h: m.h });
      else noBuilt.push(p.file);
    }
    out.thumb = out.thumb || out.src || '';
    return out;
  });
  if (gallery.show && noBuilt.length) warn.push(`사진 ${noBuilt.length}장의 웹용 파일이 없습니다. npm run photos 를 돌려 주세요 (${noBuilt.slice(0, 3).join(', ')}${noBuilt.length > 3 ? ' 등' : ''})`);
  const noFile = photos.filter((p) => !p.src && !p.file).length;
  if (!gallery.show && !gallery.url && raw.heroButtons && raw.heroButtons.secondary) warn.push('행사 사진 주소(gallery.url)가 없어 첫 화면의 "행사 사진" 버튼이 눌리지 않습니다');
  if (gallery.show && noFile) warn.push(`사진 ${photos.length}장 가운데 ${noFile}장에 파일 주소(src)가 없어 자리만 표시됩니다`);

  const partner = (p) => {
    const key = p.logo.replace(/^logo-/, '').replace(/\.\w+$/, '');
    if (!p.url) warn.push(`함께한 곳 ${p.name}: 누리집 주소(url)가 없어 링크 없이 보입니다`);
    return { ...p, key };
  };
  const hosts = raw.partners.hosts.map(partner);
  const sponsors = raw.partners.sponsors.map(partner);

  if (!raw.playlist || !raw.playlist.url) warn.push('유튜브 재생목록 주소(playlist.url)가 없습니다');

  // 지난 컨퍼런스 구역을 꺼 두면 회차 기록이 비어 있어도 알리지 않습니다.
  const showArchive = !raw.archive || raw.archive.show !== false;
  const eds = prepareEditions(editions, config, showArchive ? warn : []);

  return { ...raw, sessions, talks, speakers, showPhotos, showArchive, gallery, photos, hosts, sponsors, logos: [...hosts, ...sponsors], editions: eds, warn };
}

export function prepareEditions(editions, config, warn) {
  return editions.map((ed) => {
    const known = !!(ed.theme && ed.year);
    if (!known) warn.push(`${ed.no}: 연도·주제가 비어 있어 "기록을 정리하고 있어요"로 보입니다`);
    return { ...ed, known, href: ed.url || (ed.page ? config.pages[ed.page] : ''), links: ed.links || [] };
  });
}

export function prepareAbout(raw, editions, config) {
  const warn = [];
  return { ...raw, editions: prepareEditions(editions, config, warn), warn };
}
