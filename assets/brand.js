/* 卯點 Dawnlit 品牌列：工具頁共用
   用法：<script src="../assets/brand.js" defer></script>
   全螢幕場景：<script src="../assets/brand.js" data-mode="full" defer></script>
   版本資訊：<script type="application/json" id="dl-info">{...}</script> */
(function () {
  var me = document.currentScript;
  var full = me && me.getAttribute('data-mode') === 'full';
  var root = '../';
  var SVG = '<svg class="mark" viewBox="18 28 115 88" aria-hidden="true"><path class="mk-dot" d="M127.1,30.58c-1.98,0-3.58,1.6-3.58,3.58s1.6,3.58,3.58,3.58,3.58-1.6,3.58-3.58-1.6-3.58-3.58-3.58Z"/><path d="M117.98,40.32h-22.31c-6.2,0-11.09,1.8-14.5,5.34-5.07,5.25-4.88,12.38-4.87,12.59v52.55c0,1.4,1.13,2.52,2.52,2.52s2.52-1.13,2.52-2.52v-52.63c0-.05-.1-5.36,3.49-9.04,2.43-2.49,6.08-3.76,10.84-3.76h19.71c-.29,5.01-1.75,16.45-8.84,22.91-4.17,3.79-9.78,5.3-16.7,4.48-1.38-.17-2.64.83-2.81,2.21-.17,1.39.83,2.64,2.21,2.81,8.45,1,15.39-.94,20.69-5.76,10.91-9.93,10.58-28.44,10.56-29.23-.03-1.37-1.15-2.46-2.52-2.46Z"/><path d="M60.93,59.81c-3.42-3.54-8.3-5.34-14.5-5.34h-22.31c-1.37,0-2.49,1.09-2.52,2.46-.02.78-.35,19.3,10.56,29.23,5.29,4.82,12.26,6.75,20.69,5.76,1.38-.17,2.37-1.42,2.21-2.81-.17-1.38-1.42-2.38-2.81-2.21-6.9.82-12.52-.68-16.68-4.47-7.08-6.43-8.55-17.9-8.85-22.92h19.71c4.76,0,8.41,1.26,10.83,3.76,3.59,3.68,3.49,8.99,3.49,9.17.08,4.53-.03,17.28-1.54,21.71-1.26,3.72-6.6,7.19-12.99,8.43-8.23,1.61-16.26-.56-22.05-5.78.17-.42.27-.88.27-1.36,0-1.98-1.6-3.58-3.58-3.58s-3.58,1.6-3.58,3.58c0,.81.28,1.54.73,2.14.07.12.11.26.21.37,5.68,6.6,13.84,10.2,22.62,10.2,2.08,0,4.2-.2,6.33-.62,8.34-1.62,14.94-6.24,16.81-11.77,2.06-6.07,1.83-21.67,1.8-23.29.01-.3.2-7.43-4.87-12.68Z"/></svg>';
  var WM = '<span class="wm">DAWNL<span class="i">ı<span class="dot"></span></span>T</span>';

  // 字型與樣式
  if (!document.querySelector('link[href*="Chiron+GoRound+TC"]')) {
    var f = document.createElement('link');
    f.rel = 'stylesheet';
    f.href = 'https://fonts.googleapis.com/css2?family=Chiron+GoRound+TC:wght@300;400&display=swap';
    document.head.appendChild(f);
  }
  var css = document.createElement('link');
  css.rel = 'stylesheet'; css.href = root + 'assets/toolbar.css';
  document.head.appendChild(css);
  if (!document.querySelector('link[rel="icon"]')) {
    var ic = document.createElement('link');
    ic.rel = 'icon'; ic.type = 'image/svg+xml'; ic.href = root + 'assets/mark.svg';
    document.head.appendChild(ic);
  }

  // 版本資訊
  var info = null;
  try { var el = document.getElementById('dl-info'); if (el) info = JSON.parse(el.textContent); } catch (e) {}
  var ver = info && info.version ? 'v' + info.version : '';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  var verBtn = ver ? '<button type="button" class="dl-ver" aria-label="版本資訊">' + ver + '</button>' : '';

  // 頂部品牌列
  document.documentElement.style.setProperty('--dl-bar-h', 'calc(46px + env(safe-area-inset-top, 0px))');
  document.body.classList.add('dl-has-bar');
  var bar = document.createElement('div');
  bar.className = 'dl-bar'; bar.setAttribute('role', 'navigation'); bar.setAttribute('aria-label', '卯點');
  bar.innerHTML = '<a class="dl-back" href="' + root + 'lab/">← 創意實驗</a>' +
    '<span class="dl-right">' + (full && !/All rights reserved/i.test(document.body.textContent) ? '<span class="dl-c">© 2026</span>' + verBtn : '') +
    '<a class="dl-brand" href="' + root + '">' + SVG + '卯點 ' + WM + '</a></span>';
  var sp = document.createElement('div');
  sp.className = 'dl-spacer'; sp.setAttribute('aria-hidden', 'true');
  document.body.insertBefore(sp, document.body.firstChild);
  document.body.insertBefore(bar, sp);

  // 底部版權（全螢幕場景放在品牌列）
  // 成品自己已經有版權列時，就不再重複加（舊成品沒有的才補上）
  var hasOwn = /All rights reserved/i.test(document.body.textContent);
  if (!full && !hasOwn) {
    var ft = document.createElement('footer');
    ft.className = 'dl-foot';
    ft.innerHTML = '© 2026-2027 <a href="' + root + '">卯點 DAWNLiT</a>. All rights reserved.' + (verBtn ? ' · ' + verBtn : '');
    document.body.appendChild(ft);
  }

  // 版本視窗
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (t.closest && t.closest('.dl-ver')) { open(); return; }
    if (t.classList && (t.classList.contains('dl-modal') || t.classList.contains('dl-x'))) close();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  function open() {
    if (!info || document.querySelector('.dl-modal')) return;
    var h = (info.history || []).map(function (x) {
      return '<li><b>v' + esc(x.v) + '</b><span>' + esc(x.date) + '</span><p>' + esc(x.note) + '</p></li>';
    }).join('');
    var m = document.createElement('div');
    m.className = 'dl-modal'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
    m.innerHTML = '<div class="dl-card"><button type="button" class="dl-x" aria-label="關閉">×</button>' +
      '<h3>' + esc(info.name || document.title) + '</h3>' +
      '<div class="dl-meta">' + ver + (info.version && /^0\./.test(info.version) ? '・試玩版' : '') + (info.updated ? '・更新於 ' + esc(info.updated) : '') + '</div>' +
      (info.summary ? '<p class="dl-sum">' + esc(info.summary) + '</p>' : '') +
      (h ? '<div class="dl-h">開發歷程</div><ol>' + h + '</ol>' : '') + '</div>';
    document.body.appendChild(m);
  }
  function close() { var m = document.querySelector('.dl-modal'); if (m) m.remove(); }
})();
