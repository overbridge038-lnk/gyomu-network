/* =========================================================
   五和業務ツール ― あんどん記録（エラーの記録）  ops-log.js
   ---------------------------------------------------------
   ・ツールで起きたエラー（画面の不具合・通信の失敗）を、その端末の中だけに記録する
     （localStorage 'opsLog'。同じ github.io の中は保存場所が同じなので、表紙で全ツール分を見られる）
   ・表紙の右上「🚨」で件数と一覧を見る（見える化・あんどん）
   ・どこにも送らない。URL の合言葉・Apps Script の ID・メールアドレスなどは伏せ字にして残す
   ・使い方（各ツールの <head> の最初のほうに1行）
       このリポジトリの tools/ … <script src="../ops-log.js"></script>
       別リポジトリのツール   … <script src="https://overbridge038-lnk.github.io/gyomu-network/ops-log.js"></script>
     ツールの中から自分で残すとき：  window.OpsLog && OpsLog.add('err', '同期できません：…');
     裏での確認で記録したくない通信：  fetch(url, { opsQuiet: true })
   ・記録は最新300件まで。同じ内容は10分以内なら1件にまとめて回数（×n）を数える
   ========================================================= */
(function () {
  if (window.OpsLog) return;                 // 2回読み込まれても1回だけ
  var KEY = 'opsLog', MAX = 300, MERGE_MS = 10 * 60 * 1000, busy = false;

  function mask(s) {
    s = String(s == null ? '' : s);
    return s
      .replace(/(script\.google(?:usercontent)?\.com\/macros\/s\/)[\w-]+/g, '$1***')
      .replace(/([?&](?:key|pass|password|pw|token|secret|auth|aikotoba)=)[^&#\s"']*/gi, '$1***')
      .replace(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, '***@***')
      .slice(0, 300);
  }
  function read() {
    try { var a = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(a) ? a : []; }
    catch (e) { return []; }
  }
  function write(a) {
    try { localStorage.setItem(KEY, JSON.stringify(a)); }
    catch (e) {                                // いっぱいなら古い分を半分捨てて、もう1回だけ
      try { localStorage.setItem(KEY, JSON.stringify(a.slice(-Math.floor(MAX / 2)))); } catch (e2) {}
    }
  }
  function where() {
    var p = location.pathname.replace(/\/index\.html$/, '/');
    return p || '/';
  }
  function add(lvl, msg, extra) {
    if (busy) return;                          // 記録中のエラーで記録しない（くり返し防止）
    busy = true;
    try {
      lvl = (lvl === 'warn' || lvl === 'net') ? lvl : 'err';
      var m = mask(msg), now = Date.now(), path = where(), a = read();
      if (!m) return;
      for (var i = a.length - 1; i >= 0 && i >= a.length - 30; i--) {
        var x = a[i];
        if (x.p === path && x.m === m && x.l === lvl && now - x.u < MERGE_MS) {
          x.n = (x.n || 1) + 1; x.u = now; write(a); return;
        }
      }
      a.push({ t: now, u: now, n: 1, l: lvl, p: path, ttl: mask(document.title).slice(0, 60),
               m: m, x: extra ? mask(extra) : '' });
      if (a.length > MAX) a = a.slice(-MAX);
      write(a);
    } catch (e) { /* 記録の失敗で画面を止めない */ }
    finally { busy = false; }
  }
  function txt(v) {
    if (v == null) return '';
    if (v instanceof Error) return (v.name ? v.name + ': ' : '') + v.message;
    if (typeof v === 'object') { try { return JSON.stringify(v); } catch (e) { return String(v); } }
    return String(v);
  }

  /* ① 画面のエラー（JavaScript）・読み込めなかったファイル */
  window.addEventListener('error', function (e) {
    var el = e.target;
    if (el && el !== window && (el.src || el.href)) {           // <script>・<img>・<link> が読めない
      if (navigator.onLine) add('net', '読み込めません：' + (el.src || el.href));
      return;
    }
    var at = e.filename ? (e.filename.split('/').pop() + ':' + e.lineno) : '';
    add('err', e.message || txt(e.error), at);
  }, true);
  window.addEventListener('unhandledrejection', function (e) {
    var r = e.reason;
    if (navigator.onLine === false && /fetch|network/i.test(txt(r))) return; // 電波なしの失敗は記録しない
    add('err', '処理の失敗：' + txt(r));
  });

  /* ② ツールが自分で出したエラー（console.error） */
  if (window.console && console.error) {
    var ce = console.error;
    console.error = function () {
      try { add('err', Array.prototype.map.call(arguments, txt).join(' ')); } catch (e) {}
      return ce.apply(console, arguments);
    };
  }

  /* ③ 通信の失敗（Wi-Fi につながっているのに返事がない・サーバーのエラー） */
  if (window.fetch) {
    var f0 = window.fetch;
    window.fetch = function (input, init) {
      var u = typeof input === 'string' ? input : (input && input.url) || '';
      if (init && init.opsQuiet) return f0.apply(this, arguments);   // 裏での確認（ver の読み取りなど）は記録しない
      return f0.apply(this, arguments).then(function (r) {
        if (r && r.status >= 500) add('net', '通信エラー ' + r.status + '：' + u);
        return r;
      }, function (err) {
        if (navigator.onLine !== false && !(err && err.name === 'AbortError'))
          add('net', 'つながりません：' + u, txt(err));
        throw err;
      });
    };
  }

  window.OpsLog = {
    add: add,
    list: read,
    clear: function () { try { localStorage.removeItem(KEY); } catch (e) {} },
    KEY: KEY
  };
})();
