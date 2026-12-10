// 템플릿에서 같이 쓰는 작은 도구들

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** 글자를 HTML에 안전하게 넣습니다. */
export const e = (v) => (v == null ? '' : String(v).replace(/[&<>"']/g, (c) => ESC[c]));

/** 조건이 참일 때만 조각을 넣습니다. */
export const when = (cond, fn) => (cond ? (typeof fn === 'function' ? fn() : fn) : '');

/** 목록을 조각으로 바꿔 이어 붙입니다. */
export const each = (list, fn) => (list || []).map(fn).join('');

/** 줄 배열을 <br>로 이어 붙입니다. */
export const lines = (arr) => (arr || []).map(e).join('<br>');

/** 바깥 주소면 새 탭으로 엽니다. */
export const ext = (url) => (/^https?:\/\//.test(url || '') && !/^https?:\/\/codefor\.kr\//.test(url) ? ' target="_blank" rel="noopener"' : '');

const PATHS = {
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  left: '<path d="M15 6l-6 6 6 6"/>',
  right: '<path d="M9 6l6 6-6 6"/>',
  down: '<path d="M6 9l6 6 6-6"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  slides: '<rect x="3" y="4" width="18" height="13" rx="1.5"/><path d="M8 21h8M12 17v4"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  photo: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 17l-5-5-9 7"/>',
  download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  ext: '<path d="M14 5h5v5M19 5l-8 8M11 7H6a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-5"/>',
  file: '<path d="M14 3H7a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V7l-4-4zM14 3v4h4M9 13h6M9 17h4"/>',
};

/** 선으로 그린 아이콘. 장식이라 화면낭독기에서는 숨깁니다. */
export const icon = (name, cls = '') =>
  `<svg class="c4kc-ic${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${PATHS[name]}</svg>`;

/** 채워진 재생 삼각형 */
export const playIcon = (size) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" style="display:block;width:${size}px;height:${size}px;flex:none"><path d="M8 5l11 7-11 7z" fill="currentColor"/></svg>`;

/** 로고. 배경 그림으로 넣기 때문에 role 과 이름을 따로 줍니다. */
export const logo = (p, label = true) =>
  `<span class="c4kc-logo c4kc-logo-${p.key}"${label ? ` role="img" aria-label="${e(p.name)}"` : ' aria-hidden="true"'} style="--h:${p.size[0]}px;--hm:${p.size[1]}px;--hc:${p.size[2]}px;--hcm:${p.size[3]}px"></span>`;
