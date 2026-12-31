'use strict';

function initPinyin({ cards }, { audio, ...N }) {
  const AM = (() => {
      const o = {};
      audio.syllables.forEach((s) => {
        for (let t = 1; t < 5; t++) o[s + t] = 'am/' + s + t + '.mp3';
      });
      audio.words.forEach((w) => (o[w] = 'am/' + encodeURIComponent(w) + '.mp3'));
      return o;
    })(),
    root = $('pin'),
    esc = escapeText,
    FN = N.TT;
  const loa =
    '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9zM16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/></svg>';
  const MUC = ['Thanh mẫu', 'Vận mẫu', 'Thanh điệu', 'Ghép âm', 'Quy tắc', 'Luyện nghe'];
  const S = { m: 0, tm: 'b', vm: 'a', am: 'ma', g: ['m', 'a', 1], k: 0 };
  // đặt dấu thanh theo quy tắc a > o, e > chữ sau của iu, ui
  const DAU = { a: 'āáǎà', e: 'ēéěè', i: 'īíǐì', o: 'ōóǒò', u: 'ūúǔù', ü: 'ǖǘǚǜ' };
  const dau = (s, t) => {
    s = s.replace(/v/g, 'ü');
    if (!t) return s;
    const i = /a/.test(s)
      ? s.indexOf('a')
      : /[oe]/.test(s)
        ? s.search(/[oe]/)
        : Math.max(...[...'iuü'].map((c) => s.lastIndexOf(c)));
    return s.slice(0, i) + DAU[s[i]][t - 1] + s.slice(i + 1);
  };
  // ghép thanh mẫu + vận mẫu thành cách viết chuẩn (v = ü)
  const RIENG = {};
  N.VM.forEach((g) => g[1].forEach((v) => (RIENG[v[0]] = v[2])));
  const ghep = (a, b) => {
    let s;
    if (!a) return (RIENG[b] || '').replace('ü', 'v');
    b = { iou: 'iu', uei: 'ui', uen: 'un' }[b] || b;
    if (/^[jqx]$/.test(a)) {
      if (/^u/.test(b)) return '';
      b = b.replace('ü', 'u');
    } else b = b.replace('ü', 'v');
    if (/^(zh|ch|sh|r|z|c|s)$/.test(a) && /^i./.test(b)) return '';
    return a + b;
  };
  // --- phát âm: ưu tiên file ghi âm, không có thì dùng giọng của máy
  // một thẻ âm thanh dùng lại cho mọi âm: iPhone chỉ cho phát tiếp khi thẻ đã được chạm mở
  const au = new Audio();
  let luot = 0;
  const co = (s) => AM[s] != null;
  const phat = (s) =>
    new Promise((ok) => {
      if (!co(s)) return ok();
      au.pause();
      au.src = AM[s];
      au.onended = au.onerror = () => ok();
      au.play().catch(() => ok());
    });
  async function nghe(...ds) {
    const m = ++luot;
    speechSynthesis?.cancel();
    for (const s of ds) {
      if (m !== luot) return;
      await phat(s);
    }
  }
  const ve = (s) => s.normalize('NFD').toLowerCase();
  function tu(z, p) {
    if (co(z)) return nghe(z);
    const u = new SpeechSynthesisUtterance(z),
      v = (window.speechSynthesis?.getVoices() || []).filter((v) =>
        /^zh([-_](CN|Hans)|$)/i.test(v.lang),
      );
    if (v.length) {
      au.pause();
      luot++;
      speechSynthesis.cancel();
      u.lang = 'zh-CN';
      u.voice = v[0];
      u.rate = 0.8;
      return speechSynthesis.speak(u);
    }
    // không có giọng: đọc từng âm tiết bằng file ghi âm
    nghe(
      ...p
        .split(/[ ’]/)
        .flatMap(tach)
        .map(([s, t]) => s + (t || 1)),
    );
  }
  const DB = Object.keys(AM)
    .filter((k) => /^[a-z]+1$/.test(k))
    .map((k) => k.slice(0, -1))
    .sort((a, b) => b.length - a.length);
  function tach(w) {
    const o = [];
    let t = 0;
    const raw = [...ve(w)];
    let s = '';
    const ts = [];
    for (const c of raw) {
      const i = '\u0304\u0301\u030c\u0300'.indexOf(c);
      if (i >= 0) ts[s.length - 1] = i + 1;
      else if (c === '\u0308') s = s.slice(0, -1) + 'v';
      else s += c;
    }
    const di = (i) => {
      if (i === s.length) return [];
      for (const d of DB)
        if (s.startsWith(d, i)) {
          const r = di(i + d.length);
          if (r) {
            const q = ts.slice(i, i + d.length).find(Boolean) || 0;
            return [[d, q], ...r];
          }
        }
      return null;
    };
    return di(0) || (/r$/.test(s) ? tach(w.replace(/r$/, '')) : []);
  }
  const B = (cl, d, t, x = '') =>
    '<button class="' + cl + '" data-p="' + d + '"' + x + '>' + t + '</button>';
  const bon = (s) =>
    '<div class="bon">' +
    [1, 2, 3, 4]
      .map((t) => B('t' + t, 'am:' + s + t, dau(s, t), ' aria-label="Nghe ' + dau(s, t) + '"'))
      .join('') +
    '</div>';
  const vidu = (ds) =>
    ds.length
      ? '<ul class="vd">' +
        ds
          .map(
            (c) =>
              '<li><span class="z" lang="zh-Hans">' +
              esc(c.w) +
              '</span><span><b>' +
              esc(c.p) +
              '</b>' +
              esc(c.vi) +
              '</span>' +
              B(
                'nghe',
                'tu:' + esc(c.w) + ':' + esc(c.p),
                loa,
                ' aria-label="Nghe ' + esc(c.w) + '"',
              ) +
              '</li>',
          )
          .join('') +
        '</ul>'
      : '';
  const BAT = new Set(['p', 't', 'k', 'q', 'ch', 'c']),
    KBAT = new Set(['b', 'd', 'g', 'j', 'zh', 'z']);
  const an = (s) =>
    s
      .normalize('NFD')
      .replace(/[\u0304\u0301\u030c\u0300]/g, '')
      .normalize('NFC')
      .toLowerCase();
  const tmDau = (p) => an(p).match(/^(zh|ch|sh|[bpmfdtnlgkhjqxrzcs])/)?.[0] || '';
  const vdTM = (a) =>
    cards
      .filter((c) => [...c.w].length < 3 && tmDau(c.p) === a && /^[\u4e00-\u9fff]+$/.test(c.w))
      .slice(0, 3);
  const vmCua = (p) => {
    const s = an(p);
    if (/[ ’']/.test(s)) return '';
    const a = tmDau(s),
      b = s.slice(a.length);
    for (const g of N.VM)
      for (const v of g[1])
        if (ghep(a, v[0]).replace('v', 'ü') === s || (!a && v[2] === s)) return v[0];
    return b;
  };
  const vdVM = (b) => cards.filter((c) => [...c.w].length === 1 && vmCua(c.p) === b).slice(0, 3);
  const tim = (ds, x) => ds.flatMap((g) => g[1]).find((v) => v[0] === x);
  const M = [
    () => {
      const v = tim(N.TM, S.tm);
      return (
        '<div class="pcot"><div><h2>21 thanh mẫu</h2><p>Âm đứng đầu âm tiết. Chạm để nghe, kèm cách đặt lưỡi và hơi.</p>' +
        '%CT%<div class="nhomtm">' +
        N.TM.map(
          (g) =>
            '<div><h3>' +
            g[0] +
            '</h3><div class="pg">' +
            g[1]
              .map((x) => B('o', 'tm:' + x[0], x[0], ' aria-pressed="' + (x[0] === S.tm) + '"'))
              .join('') +
            '</div></div>',
        ).join('') +
        '</div><h3>Cặp dễ nhầm: không bật hơi và bật hơi</h3><div class="cap">' +
        N.CAP.map(
          (c) =>
            '<div>' +
            c.map((x) => B('', 'am:' + tim(N.TM, x)[1] + '1', x)).join('<i>và</i>') +
            '</div>',
        ).join('') +
        '</div></div>' +
        '<aside class="ct" aria-live="polite"><div class="to">' +
        v[0] +
        '</div><div>' +
        (BAT.has(v[0])
          ? '<span class="hoi co">Bật hơi mạnh</span>'
          : KBAT.has(v[0])
            ? '<span class="hoi">Không bật hơi</span>'
            : '') +
        '<p>' +
        v[2] +
        '</p></div>' +
        bon(v[1]) +
        vidu(vdTM(v[0])) +
        '</aside></div>'
      );
    },
    () => {
      const v = tim(N.VM, S.vm);
      return (
        '<div class="pcot"><div><h2>36 vận mẫu</h2><p>Phần vần của âm tiết. Chữ nhỏ là cách viết khi không có thanh mẫu.</p>%CT%' +
        N.VM.map(
          (g) =>
            '<h3>' +
            g[0] +
            '</h3><div class="pg">' +
            g[1]
              .map((x) =>
                B(
                  'o',
                  'vm:' + x[0],
                  x[0] + (x[2] && x[2] !== x[0] ? '<small>' + x[2] + '</small>' : ''),
                  ' aria-pressed="' + (x[0] === S.vm) + '"',
                ),
              )
              .join('') +
            '</div>',
        ).join('') +
        '</div>' +
        '<aside class="ct" aria-live="polite"><div class="to">' +
        v[0] +
        '</div><div>' +
        (v[2] && v[2] !== v[0]
          ? '<span class="hoi">Đứng một mình viết là ' + v[2] + '</span>'
          : '') +
        '<p>' +
        v[3] +
        '</p></div>' +
        bon(v[1]) +
        vidu(vdVM(v[0])) +
        '</aside></div>'
      );
    },
    () =>
      '<h2>4 thanh điệu và thanh nhẹ</h2><p>Cùng một âm nhưng khác thanh là khác nghĩa. Chạm vào từng thanh để nghe và xem đường lên xuống của giọng.</p><h3>Nghe với âm</h3><div class="am">' +
      N.TU.map((a) => B('', 'a:' + a, a, ' aria-pressed="' + (a === S.am) + '"')).join('') +
      '</div><div class="tg">' +
      N.TT.map((t, i) => {
        const n = [...t[3]].map(Number),
          pt = n.map((v, k) => [24 + (k * 152) / (n.length - 1), 104 - (v - 1) * 22]);
        const D =
          n.length === 3
            ? 'M24 82C52 100 66 104 86 104S140 88 176 38'
            : 'M' + pt.map((p) => p.join(' ')).join('L');
        return B(
          'tt',
          'tt:' + (i + 1),
          '<svg viewBox="0 0 200 122" class="t' +
            (i + 1) +
            '" aria-hidden="true">' +
            [1, 2, 3, 4, 5]
              .map(
                (v) =>
                  '<path d="M14 ' +
                  (104 - (v - 1) * 22) +
                  'H186" stroke="#e3ebe6" stroke-width="1.5"/>',
              )
              .join('') +
            '<path class="duong" pathLength="1" d="' +
            D +
            '"/></svg><span class="d"><b class="t' +
            (i + 1) +
            '">' +
            dau(S.am, i + 1) +
            '</b><span>' +
            (S.am === 'ma' ? t[4] + ' ' + t[5] : '') +
            '</span></span><strong>' +
            t[0] +
            ': ' +
            t[1].toLowerCase() +
            '</strong><em>' +
            t[2] +
            '</em>',
        );
      }).join('') +
      '</div><div class="nhe"><p><b>Thanh nhẹ</b> đọc ngắn và nhẹ, không ghi dấu: <b>māma</b> (妈妈, mẹ), <b>xièxie</b> (谢谢, cảm ơn).</p>' +
      B('nghe', 'tu:妈妈:māma', loa, ' aria-label="Nghe 妈妈"') +
      '</div>',
    () => {
      const [a, b, t] = S.g,
        s = ghep(a, b),
        ok = (x) => co(x + '1');
      return (
        '<h2>Ghép âm</h2><p>Chọn thanh mẫu, vận mẫu rồi chạm vào một thanh để nghe. Ô mờ là âm không có trong tiếng Trung.</p><div class="gh"><div><h3>Thanh mẫu</h3><div class="chon">' +
        N.TM.flatMap((g) => g[1])
          .map((x) => B('', 'ga:' + x[0], x[0], ' aria-pressed="' + (x[0] === a) + '"'))
          .join('') +
        B('', 'ga:', '–', ' aria-label="Không có thanh mẫu" aria-pressed="' + !a + '"') +
        '</div></div><div><h3>Vận mẫu</h3><div class="chon">' +
        N.VM.flatMap((g) => g[1])
          .map((x) =>
            B(
              '',
              'gb:' + x[0],
              x[0],
              ' aria-pressed="' + (x[0] === b) + '"' + (ok(ghep(a, x[0])) ? '' : ' disabled'),
            ),
          )
          .join('') +
        '</div></div><aside class="ct" aria-live="polite"><div class="cg">' +
        (a ? a + ' + ' : '') +
        b +
        '</div><div class="to">' +
        dau(s, t) +
        '</div>' +
        bon(s) +
        '</aside></div>'
      );
    },
    () =>
      '<h2>Quy tắc đọc và viết</h2><p>Phần tô màu cam là cách đọc thật khi khác với cách viết.</p>' +
      N.QT.map(
        (g) =>
          '<h3>' +
          g[0] +
          '</h3><div class="ql">' +
          g[1]
            .map(
              (q) =>
                '<section class="qv"><h4>' +
                q[0] +
                '</h4><p>' +
                q[1] +
                '</p><ul>' +
                q[2]
                  .map(
                    (e) =>
                      '<li><span class="z" lang="zh-Hans">' +
                      e[0] +
                      '</span><span><b>' +
                      e[1] +
                      '</b>' +
                      (e[2] ? '<i>→</i><b class="doc">' + e[2] + '</b>' : '') +
                      '<br>' +
                      e[3] +
                      '</span>' +
                      B(
                        'nghe',
                        'tu:' + e[0] + ':' + (e[2] && !/[+ǜ]/.test(e[2]) ? e[2] : e[1]),
                        loa,
                        ' aria-label="Nghe ' + e[0] + '"',
                      ) +
                      '</li>',
                  )
                  .join('') +
                '</ul></section>',
            )
            .join('') +
          '</div>',
      ).join(''),
    () => {
      if (!Q) taoCau();
      const kq = Q.chon != null;
      return (
        '<div class="kieu" role="group" aria-label="Kiểu luyện">' +
        ['Nghe thanh điệu', 'Nghe thanh mẫu']
          .map((t, k) => B('', 'k:' + k, t, ' aria-pressed="' + (k === S.k) + '"'))
          .join('') +
        '</div><div class="do"><div class="tl"><span>Câu ' +
        (diem.n + 1) +
        ' / 10</span><span>Đúng ' +
        diem.d +
        '</span></div>' +
        B('lon', 'lai', loa, ' aria-label="Nghe lại"') +
        '<p>' +
        (S.k ? 'Bạn nghe thấy âm nào?' : 'Bạn nghe thấy thanh nào?') +
        '</p><div class="da">' +
        Q.ds
          .map((x, i) =>
            B(
              kq ? (x === Q.d ? 'dung' : i === Q.chon ? 'sai' : '') : '',
              'da:' + i,
              dau(x.slice(0, -1), +x.slice(-1)),
              kq ? ' disabled' : '',
            ),
          )
          .join('') +
        '</div><p class="kq" aria-live="polite">' +
        (kq
          ? (Q.ds[Q.chon] === Q.d
              ? 'Đúng rồi! '
              : 'Chưa đúng. Đáp án là ' + dau(Q.d.slice(0, -1), +Q.d.slice(-1)) + '. ') +
            (diem.n === 9 ? 'Hết lượt: đúng ' + diem.d + '/10 câu.' : '')
          : '') +
        '</p>' +
        B(
          'tiep',
          'tiep',
          diem.n === 9 && kq ? 'Luyện lượt mới' : 'Câu tiếp theo',
          kq ? '' : ' disabled',
        ) +
        '</div>'
      );
    },
  ];
  let Q = null,
    diem = { n: 0, d: 0 };
  const rd = (a) => a[(Math.random() * a.length) | 0];
  function taoCau() {
    if (S.k) {
      let c, b, x, y;
      do {
        c = rd(N.TMTT);
        b = rd(['a', 'u', 'an', 'ao', 'i', 'ia', 'en', 'ou', 'iao', 'ong']);
        x = ghep(c[0], b);
        y = ghep(c[1], b);
      } while (!x || !y || !co(x + 1) || !co(y + 1));
      const t = 1 + ((Math.random() * 4) | 0);
      Q = { ds: [x + t, y + t], d: rd([x, y]) + t };
    } else {
      const s = rd([
        'ma',
        'ba',
        'da',
        'shi',
        'yu',
        'mai',
        'jiao',
        'wen',
        'qing',
        'tang',
        'hao',
        'fei',
        'you',
        'guo',
        'xue',
        'lan',
      ]);
      Q = { ds: [1, 2, 3, 4].map((t) => s + t), d: s + (1 + ((Math.random() * 4) | 0)) };
    }
  }
  function hien() {
    const y = scrollY;
    let h = M[S.m]();
    const ct = h.match(/<aside class="ct"[\s\S]*<\/aside>/)?.[0];
    // trên điện thoại, khung chi tiết nằm ngay trên lưới âm để luôn nhìn thấy
    if (h.includes('%CT%'))
      h = innerWidth <= 615 ? h.replace(ct, '').replace('%CT%', () => '') : h.replace('%CT%', '');
    if (S.m < 2 && innerWidth <= 615)
      h = h.replace('<div class="pcot"><div>', () => '<div class="pcot">' + ct + '<div>');
    root.innerHTML =
      '<nav class="pnav" aria-label="Các phần pinyin">' +
      MUC.map((t, i) => B('', 'm:' + i, t, ' aria-pressed="' + (i === S.m) + '"')).join('') +
      '</nav>' +
      h +
      '<p class="nguon">Giọng đọc âm tiết: Chen Wang, Yue Tan, Hugo Pierre Lopez, <a href="https://github.com/hugolpz/audio-cmn">Audio-CMN</a> (CC BY-SA 4.0).</p>';
    scrollTo(0, y);
  }
  const L = {
    m(x) {
      S.m = +x;
      if (S.m === 5) {
        Q = null;
        diem = { n: 0, d: 0 };
      }
      hien();
      scrollTo(0, 0);
    },
    tm(x) {
      S.tm = x;
      hien();
      nghe(tim(N.TM, x)[1] + 1);
    },
    vm(x) {
      S.vm = x;
      hien();
      nghe(tim(N.VM, x)[1] + (x === 'er' ? 2 : 1));
    },
    am(x) {
      if (S.m === 3) {
        S.g[2] = +x.slice(-1);
        hien();
      }
      nghe(x);
    },
    a(x) {
      S.am = x;
      hien();
      nghe(x + 1, x + 2, x + 3, x + 4);
    },
    tt(x, b) {
      nghe(S.am + x);
      b.classList.remove('chay');
      void b.offsetWidth;
      b.classList.add('chay');
    },
    tu(z, b, p) {
      tu(z, p);
    },
    ga(x) {
      S.g[0] = x;
      if (!co(ghep(x, S.g[1]) + 1))
        S.g[1] = N.VM.flatMap((g) => g[1]).find((v) => co(ghep(x, v[0]) + 1))[0];
      hien();
      nghe(ghep(x, S.g[1]) + S.g[2]);
    },
    gb(x) {
      S.g[1] = x;
      hien();
      nghe(ghep(S.g[0], x) + S.g[2]);
    },
    k(x) {
      S.k = +x;
      Q = null;
      diem = { n: 0, d: 0 };
      hien();
      nghe(Q.d);
    },
    lai() {
      nghe(Q.d);
    },
    da(x) {
      Q.chon = +x;
      if (Q.ds[Q.chon] === Q.d) diem.d++;
      hien();
      root.querySelector('.tiep').focus({ preventScroll: true });
    },
    tiep() {
      if (diem.n === 9) diem = { n: 0, d: 0 };
      else diem.n++;
      taoCau();
      hien();
      nghe(Q.d);
    },
  };
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-p]');
    if (!b) return;
    const [k, x, p] = b.dataset.p.split(':'),
      d = b.dataset.p;
    L[k](x, b, p);
    if (!b.isConnected)
      [...root.querySelectorAll('[data-p]')]
        .find((q) => q.dataset.p === d && !q.disabled)
        ?.focus({ preventScroll: true });
  });
  let rong = innerWidth <= 615;
  addEventListener('resize', () => {
    if (rong !== innerWidth <= 615) {
      rong = !rong;
      if (root.firstChild) hien();
    }
  });
  window.pinyinTest = { ghep, dau, tach, co, N, vmCua, AM, vdTM, vdVM };
  window.tabPinyin = (mo) => {
    luot++;
    au.pause();
    if (mo) hien();
    else root.innerHTML = '';
  };
}
