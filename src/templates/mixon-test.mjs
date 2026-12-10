// 믹스온 HTML 블록이 무엇을 남기고 무엇을 지우는지 알아보는 작은 조각.
// 본 페이지를 붙여 넣기 전에 이것부터 넣어 보면, 어떤 방식으로 올려야 할지 알 수 있습니다.

export function renderMixonTest() {
  const row = (key, label, noMsg) =>
    `<li data-t="${key}"><b>${label}</b> <span class="c4kt-ok" hidden>✓ 됩니다</span><span class="c4kt-no">✗ ${noMsg}</span></li>`;
  return `<style>
.mix-container:has(> .c4kt){max-width:none!important;padding-left:0!important;padding-right:0!important}
.c4kt{font:15px/1.7 system-ui,sans-serif;color:#1B1E3A;background:#F3F4FA;border:2px solid #25245E;border-radius:12px;padding:20px 24px;margin:16px 32px}
.c4kt h3{margin:0 0 4px;font-size:18px;font-weight:800}
.c4kt p{margin:0 0 10px;font-size:13px;color:#4A5068}
.c4kt ul{margin:0;padding:0;list-style:none}
.c4kt li{padding:6px 0;border-top:1px solid #D5D9EC}
.c4kt b{display:inline-block;min-width:13em;font-weight:700}
.c4kt-ok{color:#1F6B3A;font-weight:700}
.c4kt-no{color:#A32222;font-weight:700}
.c4kt li.is-ok .c4kt-ok{display:inline!important}
.c4kt li.is-ok .c4kt-no{display:none}
.c4kt li[data-t="style"] .c4kt-ok{display:inline!important}
.c4kt li[data-t="style"] .c4kt-no{display:none}
.c4kt li[data-t="target"] .c4kt-ok{display:none!important}
.c4kt li[data-t="target"]:target .c4kt-ok{display:inline!important}
.c4kt li[data-t="target"]:target .c4kt-no{display:none}
.c4kt a{color:#33397C;text-decoration:underline}
.c4kt iframe{display:block;width:240px;height:135px;border:0;margin-top:6px}
</style>
<div class="c4kt" id="c4kt" data-c4kt="1">
<h3>믹스온 HTML 블록 점검</h3>
<p>저장한 뒤 <u>공개 페이지</u>에서 이 상자를 봐 주세요. 편집 화면에서는 결과가 다를 수 있습니다.</p>
<ul>
${row('style', '&lt;style&gt; 태그', '지워집니다 (이 상자에 테두리와 색이 없다면 지워진 것)')}
${row('script', '&lt;script&gt; 태그', '지워지거나 실행되지 않습니다')}
${row('inline', '태그 안의 style 속성', '지워집니다')}
${row('attr', 'id · data-* 속성', '지워집니다')}
${row('svg', '&lt;svg&gt;', '지워집니다')}
${row('link', '&lt;link&gt; (글꼴 불러오기)', '지워집니다')}
${row('iframe', '&lt;iframe&gt; (유튜브)', '지워집니다')}
${row('has', '화면 폭 전체 쓰기', '안 됩니다 (아래 줄이 화면 양끝에 닿지 않음)')}
<li data-t="target" id="c4kt-target"><b>주소의 # 로 열기</b> <span class="c4kt-ok" hidden>✓ 됩니다</span><span class="c4kt-no">아직 확인 전 — <a href="#c4kt-target" data-turbo="false">여기를 눌러 확인</a></span></li>
</ul>
<span data-c4kt-inline style="display:none">x</span>
<svg data-c4kt-svg width="1" height="1" viewBox="0 0 1 1" aria-hidden="true"><path d="M0 0h1v1z"/></svg>
<link data-c4kt-link rel="preconnect" href="https://fonts.googleapis.com">
<iframe data-c4kt-iframe src="https://www.youtube-nocookie.com/embed/jNQXAC9IVRw" title="유튜브 영상 넣기 점검" loading="lazy" allowfullscreen></iframe>
</div>
<div class="c4kt-wide" data-c4kt-wide style="height:6px;background:#25245E"></div>
<script>
(function () {
  var box = document.querySelector('.c4kt');
  if (!box) return;
  function ok(key, yes) { var li = box.querySelector('li[data-t="' + key + '"]'); if (li && yes) li.className = 'is-ok'; }
  ok('script', true);
  var inl = box.querySelector('[data-c4kt-inline]');
  ok('inline', !!inl && inl.style.display === 'none');
  ok('attr', box.id === 'c4kt' && box.getAttribute('data-c4kt') === '1');
  ok('svg', !!box.querySelector('svg path'));
  ok('link', !!box.querySelector('link[data-c4kt-link]'));
  ok('iframe', !!box.querySelector('iframe'));
  var wide = document.querySelector('[data-c4kt-wide]');
  ok('has', !!wide && Math.abs(wide.getBoundingClientRect().width - document.documentElement.clientWidth) < 2);
})();
</script>`;
}
