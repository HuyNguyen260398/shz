'use strict';

function initConversation({ topics, cards }, T) {
  const root = $('talk'),
    byW = new Map(cards.map((c) => [c.w, c])),
    esc = escapeText;
  const ic = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9zM16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/></svg>',
    l: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    r: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
    re: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.5-5.8M4 4v5h5"/></svg>',
    on: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 15v-3a8 8 0 0 1 16 0v3M4 14h3v6H5.5A1.5 1.5 0 0 1 4 18.5zM20 14h-3v6h1.5a1.5 1.5 0 0 0 1.5-1.5z"/></svg>',
    tam: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 5.5v13M15.5 5.5v13"/></svg>',
    chay: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10-6.5z"/></svg>',
    ok: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13l4.5 4.5L19 7"/></svg>',
  };
  const S = {
    d: 0,
    role: 'A',
    py: true,
    vi: true,
    rate: 0.8,
    doc: true,
    done: [],
    last: {},
    fav: {},
    i: 0,
    alt: {},
    run: 0,
    an: false,
    lap: false,
  };
  // đang nghe cả đoạn: k = câu hiện tại, on = đang phát, mo = các câu đã mở khi ẩn lời
  let N = null;
  try {
    Object.assign(S, JSON.parse(localStorage.getItem('hsk1HT') || '{}'));
  } catch {}
  if (!T.out[S.d]) S.d = 0;
  const save = () => {
    try {
      const { d, role, py, vi, rate, doc, done, last, fav, an, lap } = S;
      localStorage.setItem(
        'hsk1HT',
        JSON.stringify({ d, role, py, vi, rate, doc, done, last, fav, an, lap }),
      );
    } catch {}
  };
  let D, L;
  const cur = (i) => L[i].c[S.alt[i] || 0],
    mine = (i) => !!S.role && L[i].r.includes(S.role);
  // hai nhóm: 0 = hội thoại trong bài, 1 = tự tạo
  const nh = (d) => (d.kb == null ? 0 : 1),
    key = (d) => d.id || d.so,
    xong = (d) => S.done.includes(key(d)),
    trong = (g) => T.out.map((d, k) => [d, k]).filter(([d]) => nh(d) === g),
    ke = (q) =>
      T.out[S.d + q] && nh(T.out[S.d + q]) === nh(D) && T.out[S.d + q].kb === D.kb ? S.d + q : -1;
  const av = (r) =>
    '<span class="avs">' +
    [...r]
      .map((x) => '<span class="av">' + (T.face[D.hinh[x]] || T.face[D.hinh[x] + x]) + '</span>')
      .join('') +
    '</span>';
  // --- giọng đọc của máy
  const syn = window.speechSynthesis;
  let voices = [];
  const load = () => {
    voices = syn ? syn.getVoices().filter((v) => /^zh([-_](CN|Hans)|$)/i.test(v.lang)) : [];
    const n = $('novoice');
    if (n) n.hidden = !!voices.length;
  };
  if (syn) {
    load();
    syn.addEventListener?.('voiceschanged', load);
  }
  const tua = new Audio();
  function halt() {
    S.run++;
    syn?.cancel();
    tua.pause();
  }
  // dừng mọi tiếng; đang nghe cả đoạn thì chuyển sang tạm dừng
  function stop() {
    halt();
    if (N?.on) {
      N.on = false;
      dockN();
    }
  }
  // thẻ có bản thu người thật thì phát bản thu, không có mới dùng giọng máy
  function docThe(c) {
    if (!c.a) return speak(c.w);
    stop();
    tua.src = 'tu/' + encodeURIComponent(c.a) + '.mp3';
    tua.play().catch((e) => {
      if (e.name !== 'AbortError') speak(c.w);
    });
  }
  let loi; // giữ tham chiếu để trình duyệt không bỏ mất sự kiện onend
  function speak(t, r = 'A') {
    halt();
    const my = S.run;
    return new Promise((ok) => {
      let canh;
      const done = () => {
        clearInterval(canh);
        ok(my === S.run);
      };
      if (!syn || !voices.length) return setTimeout(done, 500 + (t.length * 230) / S.rate);
      const u = (loi = new SpeechSynthesisUtterance(t));
      u.lang = 'zh-CN';
      u.voice = voices.find((v) => /ting|xiaoxiao|google/i.test(v.name)) || voices[0];
      u.rate = S.rate;
      u.pitch = { B: 0.78, H: 0.78, L: 1.2, D: 0.95, M: 0.9 }[r] || 1.08;
      u.onend = u.onerror = done;
      syn.speak(u);
      // phòng khi trình duyệt không báo đã đọc xong
      const t0 = Date.now(),
        max = 8000 + (t.length * 900) / S.rate;
      canh = setInterval(() => {
        const q = Date.now() - t0;
        if (my !== S.run || q > max || (q > 3000 && !syn.speaking && !syn.pending)) done();
      }, 500);
    });
  }
  // --- tách câu thành từ theo bộ thẻ
  function cut(z) {
    const o = [];
    let b = '';
    for (let i = 0; i < z.length;) {
      let n = Math.min(8, z.length - i);
      while (n > 1 && !byW.has(z.substr(i, n))) n--;
      if (n === 1 && !byW.has(z[i])) {
        const m = z.slice(i).match(/^(\d+|[A-Za-zÀ-ỹ]+(?: [A-Za-zÀ-ỹ]+)*)/);
        if (m) n = m[0].length;
      }
      const t = z.substr(i, n);
      i += n;
      if (/[（“]/.test(t)) b += t;
      else if (/^[，。？！、；：）”\s]$/.test(t) && o.length) o[o.length - 1].e += t;
      else {
        o.push({ t, b, e: '' });
        b = '';
      }
    }
    return o;
  }
  const hz = (z) =>
    cut(z)
      .map(
        (x) =>
          '<span' +
          (x.t.length > 5 ? '' : ' class="nb"') +
          '>' +
          x.b +
          (byW.has(x.t)
            ? '<button class="w" data-w="' + esc(x.t) + '">' + esc(x.t) + '</button>'
            : /^[A-Za-zÀ-ỹ]/.test(x.t)
              ? '<span class="la">' + esc(x.t) + '</span>'
              : esc(x.t)) +
          x.e +
          '</span>',
      )
      .join('<wbr>');
  const three = (c) =>
    '<div class="zh" lang="zh-Hans">' +
    hz(c.z) +
    '</div>' +
    (S.py ? '<div class="py">' + esc(c.p) + '</div>' : '') +
    (S.vi ? '<div class="vi">' + esc(c.v) + '</div>' : '');
  const altBtn = (i) =>
    L[i].c.length > 1
      ? '<button class="alt" data-do="alt" data-i="' +
        i +
        '">Cách nói khác</button>' +
        (cur(i).note ? ' <small style="display:inline">' + esc(cur(i).note) + '</small>' : '')
      : '';
  const say = (i) =>
    '<button class="ib" data-do="say" data-i="' +
    i +
    '" aria-label="Nghe câu này">' +
    ic.play +
    '</button>';
  const read = (i) => speak(cur(i).s || cur(i).z, L[i].r);
  // --- nghe cả đoạn
  const dt = () => (D.kb == null ? 'đoạn' : 'cảnh');
  async function phat(k) {
    const n = N;
    n.k = k;
    n.on = true;
    n.het = false;
    dockN();
    danhDau();
    for (;;) {
      if (!(await read(n.k)) || N !== n) return;
      const my = S.run,
        cuoi = n.k === L.length - 1;
      if (cuoi && !S.lap) {
        n.on = false;
        n.het = true;
        dockN();
        return;
      }
      await new Promise((ok) => setTimeout(ok, cuoi ? 1500 : 600));
      if (N !== n || my !== S.run) return;
      n.k = cuoi ? 0 : n.k + 1;
      dockN();
      danhDau();
    }
  }
  function danhDau(nhay) {
    const g = $('body').querySelector('.log');
    g.querySelectorAll('.msg').forEach((m, k) => m.classList.toggle('dang', k === N.k));
    const m = g.querySelector('.dang'),
      y = m.getBoundingClientRect().top - g.getBoundingClientRect().top;
    g.scrollTo({
      top: N.k ? g.scrollTop + y - Math.max(12, (g.clientHeight - m.offsetHeight) / 2) : 0,
      behavior: nhay || matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  }
  const nutN = (k, t) =>
    '<button class="sec" data-do="nt" data-k="' + k + '" aria-pressed="' + S[k] + '">' + t + '</button>';
  function dockN() {
    const d = $('body').querySelector('.dock'),
      a = d.contains(document.activeElement) ? document.activeElement.dataset : null,
      nx = ke(1),
      n = L.length;
    d.innerHTML =
      '<p class="ask">' +
      (N.het
        ? 'Đã nghe hết ' + n + ' câu'
        : (N.on ? 'Đang nghe' : 'Tạm dừng ở') + ' câu ' + (N.k + 1) + '/' + n) +
      '</p><div class="may"><button class="ib" data-do="nk" data-q="-1" aria-label="Câu trước"' +
      (N.k ? '' : ' disabled') +
      '>' +
      ic.l +
      '</button><button class="pri" data-do="np">' +
      (N.on ? ic.tam + 'Tạm dừng' : N.het ? ic.re + 'Nghe lại' : ic.chay + 'Nghe tiếp') +
      '</button><button class="ib" data-do="nk" data-q="1" aria-label="Câu sau"' +
      (N.k < n - 1 ? '' : ' disabled') +
      '>' +
      ic.r +
      '</button></div><div class="row">' +
      nutN('an', 'Ẩn lời') +
      nutN('lap', 'Lặp lại') +
      (N.het && nx >= 0
        ? '<button class="sec" data-do="nsau">Nghe ' + dt() + ' sau</button>'
        : '<button class="sec" data-do="nghe">Thoát</button>') +
      '</div>';
    if (a)
      (
        [...d.querySelectorAll('button:not(:disabled)')].find(
          (b) => b.dataset.do === a.do && b.dataset.k === a.k && b.dataset.q === a.q,
        ) || d.querySelector('.pri')
      ).focus({ preventScroll: true });
  }
  // --- thẻ từ
  let pop;
  function closePop() {
    pop?.remove();
    pop = null;
  }
  function showPop(b) {
    closePop();
    if (N?.on) stop();
    const c = byW.get(b.dataset.w),
      r = b.getBoundingClientRect();
    pop = document.createElement('div');
    pop.id = 'pop';
    pop.setAttribute('role', 'dialog');
    pop.setAttribute('aria-label', 'Thẻ từ ' + c.w);
    pop.innerHTML =
      '<div class="pic">' +
      c.svg +
      '</div><div class="bd"><div class="zh" lang="zh-Hans">' +
      esc(c.w) +
      '</div><button class="ib" aria-label="Nghe từ này">' +
      ic.play +
      '</button><div><div class="py">' +
      esc(c.p) +
      '</div><div>' +
      esc(c.vi) +
      '</div><span class="ps">' +
      esc(c.pos) +
      '</span></div></div>';
    root.append(pop);
    const h = pop.offsetHeight,
      w = pop.offsetWidth;
    pop.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px';
    pop.style.top =
      (r.bottom + h + 10 < innerHeight ? r.bottom + 8 : Math.max(8, r.top - h - 8)) + 'px';
    pop.querySelector('button').onclick = () => docThe(c);
  }
  document.addEventListener('click', (e) => {
    const w = e.target.closest?.('[data-w]');
    if (w && root.contains(w)) showPop(w);
    else if (pop && !pop.contains(e.target)) closePop();
  });
  addEventListener('scroll', closePop, true);
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closePop();
  });
  // --- khung trang
  const low = (s) => s[0].toLowerCase() + s.slice(1),
    ten = (r) =>
      /^(Người|Học|Bạn (mới|bè|n)|Giáo|Du|Thu|Khách|Nhân|Chị|Mẹ)/.test(D.vai[r])
        ? low(D.vai[r])
        : D.vai[r];
  const tg = (k, t, x = '') =>
    '<button data-do="tg" data-k="' +
    k +
    '"' +
    x +
    ' aria-pressed="' +
    S[k] +
    '">' +
    t +
    '</button>';
  const kbn = (b, ds) => {
    const c = ds.filter(([d]) => d.kb === b),
      x = c.filter(([d]) => xong(d)).length;
    return (
      '<li class="kb"><button data-do="kb" data-b="' +
      b +
      '" aria-expanded="' +
      (b === D.kb) +
      '"><b>' +
      T.kb[b] +
      '</b><span>' +
      (x === c.length ? ic.ok : x + '/' + c.length) +
      '</span></button></li>'
    );
  };
  const op = ([d, k]) =>
    '<option value="' +
    k +
    '"' +
    (k === S.d ? ' selected' : '') +
    '>' +
    d.so +
    '. ' +
    esc(d.ten) +
    (xong(d) ? ' ✓' : '') +
    '</option>';
  function frame() {
    closePop();
    D = T.out[S.d];
    L = D.lines;
    const g = nh(D),
      ds = trong(g),
      vs = Object.keys(D.vai),
      dx = ds.filter(([d]) => xong(d)).length;
    S.last[g] = S.d;
    const f = S.fav[g] ?? S.role;
    S.role = f === '' ? '' : D.vai[f] ? f : vs[0];
    root.innerHTML =
      '<div class="hoc"><div class="nhom" role="group" aria-label="Nhóm hội thoại">' +
      ['Trong bài học', 'Tự tạo']
        .map(
          (t, k) =>
            '<button data-do="nhom" data-g="' +
            k +
            '" aria-pressed="' +
            (k === g) +
            '">' +
            t +
            '</button>',
        )
        .join('') +
      '</div><nav class="list" aria-label="Các đoạn hội thoại"><h2>' +
      (g ? T.kb.length + ' kịch bản' : ds.length + ' đoạn hội thoại') +
      '<span>Đã luyện ' +
      dx +
      (g ? '/' + ds.length + ' cảnh' : '') +
      '</span></h2><ol>' +
      ds
        .map(
          ([d, k]) =>
            (g && d.so === 1 ? kbn(d.kb, ds) : '') +
            (g && d.kb !== D.kb
              ? ''
              : '<li><button data-do="pick" data-k="' +
                k +
                '"' +
                (k === S.d ? ' aria-current="true"' : '') +
                '><i>' +
                d.so +
                '</i><span>' +
                esc(d.ten) +
                '</span>' +
                (xong(d) ? '<span title="Đã luyện">' + ic.ok + '</span>' : '') +
                '</button></li>'),
        )
        .join('') +
      '</ol></nav>' +
      '<div class="pickm"><button class="ib" data-do="pick" data-k="' +
      (S.d - 1) +
      '" aria-label="' +
      (g ? 'Cảnh' : 'Đoạn') +
      ' trước"' +
      (ds[0][1] < S.d ? '' : ' disabled') +
      '>' +
      ic.l +
      '</button><select data-do="pick" aria-label="Chọn đoạn hội thoại">' +
      (g
        ? T.kb
            .map(
              (t, b) =>
                '<optgroup label="' +
                t +
                '">' +
                ds
                  .filter(([d]) => d.kb === b)
                  .map(op)
                  .join('') +
                '</optgroup>',
            )
            .join('')
        : ds.map(op).join('')) +
      '</select><button class="ib" data-do="pick" data-k="' +
      (S.d + 1) +
      '" aria-label="' +
      (g ? 'Cảnh' : 'Đoạn') +
      ' sau"' +
      (S.d < ds[ds.length - 1][1] ? '' : ' disabled') +
      '>' +
      ic.r +
      '</button></div>' +
      '<div class="top"><div><h2>' +
      esc(D.ten) +
      '</h2><p>' +
      (g
        ? T.kb[D.kb] + ' · Cảnh ' + D.so + ' · ' + L.length + ' câu' + (D.on ? '<br>' + D.on : '')
        : 'Hội thoại ' + D.so + ' · ' + L.length + ' câu · Chạm vào từ để xem thẻ') +
      '</p></div><div class="opts"><select data-do="role" aria-label="Vai của bạn">' +
      vs
        .map(
          (r) =>
            '<option value="' +
            r +
            '"' +
            (S.role === r ? ' selected' : '') +
            '>Mình là ' +
            ten(r) +
            '</option>',
        )
        .join('') +
      '<option value=""' +
      (S.role ? '' : ' selected') +
      '>Chỉ xem và nghe</option></select><button class="ng" data-do="nghe" aria-pressed="' +
      !!N +
      '">' +
      ic.on +
      'Nghe cả ' +
      dt() +
      '</button>' +
      tg('py', 'Pinyin') +
      tg('vi', 'Nghĩa') +
      tg('doc', 'Tự đọc', ' title="Tự động đọc mỗi câu khi câu hiện ra"') +
      '<button data-do="rate" aria-label="Đổi tốc độ đọc">' +
      (S.rate < 0.7 ? 'Đọc chậm' : S.rate < 1 ? 'Đọc vừa' : 'Đọc nhanh') +
      '</button></div></div><div id="body"></div><p class="note" id="novoice" hidden>Máy này chưa có giọng đọc tiếng Trung nên nút loa không phát tiếng.</p></div>';
    root.style.setProperty(
      '--dau',
      Math.ceil(document.querySelector('header').getBoundingClientRect().height) + 'px',
    );
    load();
    chat();
    const c = root.querySelector('.list [aria-current]'),
      o = c.closest('ol');
    o.scrollTop = S.ls ?? Math.max(0, c.offsetTop - o.offsetTop - 150);
    o.onscroll = () => {
      S.ls = o.scrollTop;
    };
    if (
      c.getBoundingClientRect().bottom > o.getBoundingClientRect().bottom ||
      c.getBoundingClientRect().top < o.getBoundingClientRect().top
    )
      o.scrollTop = c.offsetTop - o.offsetTop - 150;
  }
  function chat() {
    const n = L.length,
      den = N ? n : S.i,
      end = !N && S.i >= n,
      me = !end && mine(S.i),
      vs = Object.keys(D.vai),
      right = S.role || vs[0],
      sys = (g) =>
        '<div class="sys">' +
        (g.z ? '<div>' + esc(g.t) + '</div>' + three(g) : esc(g.t)) +
        '</div>',
      at = (k) =>
        D.ghi
          .filter((g) => g.i === k)
          .map(sys)
          .join('');
    let h = D.ghi
      .filter((g) => g.i == null)
      .map(sys)
      .join('');
    for (let k = 0; k < den; k++)
      h +=
        '<div class="msg' +
        (L[k].r.includes(right) ? ' me' : '') +
        (!N && k === S.i - 1 ? ' new' : '') +
        '">' +
        av(L[k].r) +
        '<div class="bb">' +
        (vs.length > 2 || D.kb != null
          ? '<small style="margin:0">' +
            (L[k].n || [...L[k].r].map((x) => D.vai[x]).join(' và ')) +
            '</small>'
          : '') +
        (N && S.an && !N.mo.has(k)
          ? '<button class="alt mo" data-do="mo" data-i="' +
            k +
            '">Hiện câu ' +
            (k + 1) +
            '</button>'
          : three(cur(k)) + altBtn(k)) +
        '</div>' +
        say(k) +
        '</div>' +
        at(k + 1);
    if (end && D.ket)
      h +=
        '<div class="sys ket"><b>' +
        D.ket.ten +
        '</b><ol' +
        (D.ket.tu || D.ket.bai.length < 2 ? ' class="tron"' : '') +
        '>' +
        D.ket.bai.map((x) => '<li>' + esc(x) + '</li>').join('') +
        '</ol>' +
        (D.ket.them
          ? '<details><summary>' + D.ket.nhan + '</summary>' + esc(D.ket.them) + '</details>'
          : '') +
        '</div>';
    if (!N && !S.i)
      h +=
        '<p class="note" style="text-align:center;margin:auto">' +
        (me
          ? 'Bạn là người mở lời. Đọc gợi ý bên dưới rồi nói to bằng tiếng Trung.'
          : 'Bấm “Câu đầu tiên” để bắt đầu.') +
        '</p>';
    const nx = ke(1),
      kt = D.kb != null && nx < 0,
      last = nx < 0 && (!kt || D.kb === T.kb.length - 1);
    let d;
    if (N) d = '';
    else if (end)
      d =
        '<p class="ask">' +
        (D.kb == null ? 'Hết đoạn hội thoại' : kt ? 'Hết kịch bản' : 'Hết cảnh ' + D.so) +
        '</p><p class="say">Bạn đã đi hết ' +
        n +
        ' câu.</p><div class="row"><button class="sec" data-do="again">' +
        ic.re +
        'Luyện lại</button>' +
        (S.role ? '<button class="sec" data-do="swap">Đổi vai</button>' : '') +
        (last
          ? ''
          : '<button class="pri" data-do="pick" data-k="' +
            (S.d + 1) +
            '">' +
            (D.kb == null ? 'Đoạn' : kt ? 'Kịch bản' : 'Cảnh') +
            ' tiếp theo</button>') +
        '</div>';
    else if (me)
      d =
        '<p class="ask">Đến lượt bạn. Nói câu này bằng tiếng Trung:</p><p class="say">“' +
        esc(cur(S.i).v) +
        '”</p><div class="row"><button class="pri" data-do="next">Hiện câu tiếng Trung</button></div>';
    else
      d =
        '<div class="row"><button class="pri" data-do="next">' +
        (S.i ? (S.doc ? 'Nghe câu tiếp' : 'Câu tiếp theo') : 'Câu đầu tiên') +
        '</button></div>';
    $('body').innerHTML =
      '<div class="chat"><div class="log"' +
      (N ? '' : ' aria-live="polite"') +
      '>' +
      h +
      '</div><div class="dock">' +
      d +
      '</div></div>';
    const g = $('body').querySelector('.log');
    if (N) {
      dockN();
      danhDau(true);
    } else g.scrollTop = S.i ? g.scrollHeight : 0;
  }
  // vẽ lại lời thoại mà giữ nguyên chỗ đang cuộn
  function chatN() {
    const y = $('body').querySelector('.log').scrollTop;
    chat();
    $('body').querySelector('.log').scrollTo({ top: y, behavior: 'instant' });
  }
  const reset = () => {
      S.i = 0;
      S.alt = {};
      N = null;
      halt();
    },
    focus = () => $('body').querySelector('.dock .pri,.dock .sec')?.focus({ preventScroll: true });
  const act = {
    kb(b) {
      const c = trong(1).filter(([d]) => d.kb === +b.dataset.b);
      S.d = (c.find(([d]) => !xong(d)) || c[0])[1];
      S.ls = null;
      reset();
      save();
      frame();
      root.querySelector('.kb [aria-expanded=true]').focus({ preventScroll: true });
    },
    nhom(b) {
      const g = +b.dataset.g,
        l = S.last[g];
      S.d = T.out[l] && nh(T.out[l]) === g ? l : trong(g)[0][1];
      S.ls = null;
      reset();
      save();
      frame();
      root.querySelector('.nhom [aria-pressed=true]').focus({ preventScroll: true });
    },
    pick(b) {
      const k = +(b.value || b.dataset.k);
      if (!T.out[k]) return;
      S.d = k;
      reset();
      save();
      frame();
    },
    tg(b) {
      const k = b.dataset.k;
      S[k] = !S[k];
      if (k === 'doc' && !S.doc && !N) stop();
      save();
      frame();
      root.querySelector('.opts [data-k=' + k + ']').focus({ preventScroll: true });
    },
    rate() {
      S.rate = S.rate < 0.7 ? 0.8 : S.rate < 1 ? 1 : 0.6;
      save();
      frame();
    },
    say(b) {
      if (N) phat(+b.dataset.i);
      else read(+b.dataset.i);
    },
    nghe() {
      halt();
      N = N ? null : { k: 0, on: false, het: false, mo: new Set() };
      frame();
      root.querySelector('.ng').focus({ preventScroll: true });
      if (N) phat(0);
    },
    np() {
      if (N.on) stop();
      else phat(N.het ? 0 : N.k);
    },
    nk(b) {
      const k = N.k + +b.dataset.q;
      if (L[k]) phat(k);
    },
    nt(b) {
      const k = b.dataset.k;
      S[k] = !S[k];
      save();
      if (k === 'an') {
        N.mo.clear();
        chat();
      }
      dockN();
      $('body')
        .querySelector('.dock [data-k=' + k + ']')
        .focus({ preventScroll: true });
    },
    nsau() {
      S.d = ke(1);
      reset();
      save();
      act.nghe();
    },
    mo(b) {
      N.mo.add(+b.dataset.i);
      chatN();
    },
    alt(b) {
      const i = +b.dataset.i;
      S.alt[i] = ((S.alt[i] || 0) + 1) % L[i].c.length;
      const y = $('body').querySelector('.log').scrollTop;
      chat();
      $('body').querySelector('.log').scrollTop = y;
      $('body').querySelector('.new')?.classList.remove('new');
      if (N) phat(i);
      else if (S.doc) read(i);
    },
    next() {
      const i = S.i++;
      if (S.i >= L.length && !xong(D)) {
        S.done.push(key(D));
        save();
        frame();
      } else chat();
      focus();
      if (S.doc) read(i);
      else stop();
    },
    again() {
      reset();
      frame();
      focus();
    },
    swap() {
      const k = Object.keys(D.vai);
      S.fav[nh(D)] = S.role = k[(k.indexOf(S.role) + 1) % k.length];
      save();
      reset();
      frame();
      focus();
    },
  };
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-do]');
    if (b) act[b.dataset.do]?.(b);
  });
  root.addEventListener('change', (e) => {
    const x = e.target;
    if (x.dataset.do === 'role') {
      S.fav[nh(D)] = S.role = x.value;
      save();
      reset();
      frame();
    } else if (x.dataset.do === 'pick') act.pick(x);
  });
  // --- chuyển giữa Từ vựng và Hội thoại
  const TAB = ['tu-vung', 'hoi-thoai', 'pinyin', 'bai-nghe'];
  function tab(k) {
    const t = k === 1,
      c = document.body.classList;
    c.toggle('talk', t);
    c.toggle('pin', k === 2);
    c.toggle('nghe', k === 3);
    document
      .querySelectorAll('.tabs button')
      .forEach((b, i) => b.setAttribute('aria-selected', String(i === k)));
    stop();
    closePop();
    window.tabPinyin?.(k === 2);
    window.tabNghe?.(k === 3);
    $('total').textContent = [
      cards.length + ' thẻ · ' + (topics.length - 1) + ' chủ đề',
      trong(0).length + ' đoạn trong bài · ' + T.kb.length + ' kịch bản tự tạo',
      '21 thanh mẫu · 36 vận mẫu · 4 thanh',
      '39 bài nghe · 4 bài học',
    ][k];
    if (t) {
      reset();
      frame();
    } else if (!k) dispatchEvent(new Event('resize'));
  }
  document.querySelectorAll('.tabs button').forEach(
    (b, i) =>
      (b.onclick = () => {
        tab(i);
        history.replaceState(null, '', '#' + TAB[i]);
      }),
  );
  const moDau = () => {
    const k = TAB.indexOf(location.hash.slice(1));
    if (k > 0) tab(k);
  };
  setTimeout(moDau);
}
