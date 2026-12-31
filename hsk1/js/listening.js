'use strict';

function initListening({ D, PD }, CANH) {
  const $ = (q) => root.querySelector(q),
    root = document.getElementById('nghe'),
    K = 'hsk1-nghe';
  const NH = [
    ['k', 'Bài khóa'],
    ['p', 'Phát âm'],
    ['n', 'Luyện tập nghe nói'],
    ['b', 'Điền từ và nghe đoạn văn'],
  ];
  const MEO = {
    k: [
      'Nghe hết một lượt, chưa nhìn sách.',
      'Nghe lại, dừng sau mỗi câu và nói theo.',
      'Mở sách, kiểm tra những chỗ chưa nghe ra.',
    ],
    p: [
      'Nghe một âm rồi dừng, đọc to theo.',
      'Chú ý thanh điệu và hơi bật.',
      'Ghi lại pinyin nghe được rồi so với sách.',
    ],
    n: [
      'Mở sách đúng phần có số bài này.',
      'Nghe câu hỏi, dừng lại và tự trả lời thành tiếng.',
      'Nghe tiếp để so câu trả lời.',
    ],
    b: [
      'Đọc trước câu hỏi trong sách.',
      'Nghe lượt đầu để nắm ý chính.',
      'Nghe lại, ghi đáp án vào ô bên dưới.',
    ],
  };
  let L = {};
  try {
    L = JSON.parse(localStorage.getItem(K)) || {};
  } catch {}
  L.x = L.x || {};
  L.g = L.g || {};
  const luu = () => {
    try {
      localStorage.setItem(K, JSON.stringify(L));
    } catch {}
  };
  const V =
      '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    e = (s) =>
      s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const ph = (s) => ((s / 60) | 0) + ':' + String(s % 60).padStart(2, '0'),
    ten = (x) => (x[1] ? x[1] + '. ' + x[2] : x[2]);
  let b = Math.min(L.b || 0, D.length - 1),
    c = null;
  const ds = () => NH.flatMap((n) => D[b][1].filter((x) => x[3] === n[0])),
    xong = (i) => D[i][1].filter((x) => L.x[x[0]]).length;
  const hep = matchMedia('(max-width:900px)');
  function hien() {
    root.innerHTML =
      '<div class="nnav">' +
      D.map(
        (d, i) =>
          '<button data-b="' +
          i +
          '" aria-pressed="' +
          (i === b) +
          '">Bài ' +
          (i + 1) +
          '<small>' +
          xong(i) +
          '/' +
          d[1].length +
          '</small></button>',
      ).join('') +
      '</div><div class="ncot"><div><h2>Bài ' +
      (b + 1) +
      '</h2><p>' +
      D[b][1].length +
      ' bài nghe của Tiếng Trung Ứng Dụng 1. Chọn một bài để nghe.</p>' +
      NH.map((n) => {
        const x = D[b][1].filter((x) => x[3] === n[0]);
        return x.length
          ? '<h3>' +
              n[1] +
              '</h3><div class="nds">' +
              x
                .map(
                  (x) =>
                    '<button class="nb' +
                    (L.x[x[0]] ? ' xong' : '') +
                    '" data-i="' +
                    x[0] +
                    '" aria-expanded="false"><i>' +
                    (x[1] || x[2].slice(-1)) +
                    '</i><span>' +
                    x[2] +
                    '</span><time>' +
                    ph(x[4]) +
                    '</time>' +
                    V +
                    '</button>',
                )
                .join('') +
              '</div>'
          : '';
      }).join('') +
      '<p class="nguonn">Âm thanh và lời thoại thuộc giáo trình Tiếng Trung Ứng Dụng 1 của SHZ, đăng khi trung tâm đã đồng ý. <a href="https://drive.google.com/drive/folders/1XAQJtiaWnj1g_Q49SioQlQC0xqZTYUyb" target="_blank" rel="noopener">Thư mục gốc trên Google Drive</a>.</p></div><div id="npanel"></div></div>';
    mo(hep.matches ? null : ds()[0]);
  }
  function dat() {
    const p = $('.nct');
    if (!p) return;
    const cho = hep.matches ? $('[data-i="' + c[0] + '"]') : null;
    if (cho) cho.after(p);
    else $('#npanel').append(p);
  }
  function mo(x, cuon) {
    tat();
    c = x;
    $('.nct')?.remove();
    root
      .querySelectorAll('.nb')
      .forEach((n) => n.setAttribute('aria-expanded', String(!!x && n.dataset.i === x[0])));
    if (!x) return;
    const s = ds(),
      k = s.indexOf(x),
      p = document.createElement('div');
    p.className = 'nct';
    p.innerHTML =
      '<h2>' +
      ten(x) +
      '</h2>' +
      (PD[x[0]] ? khung(x) : nhung(x)) +
      '<p class="mo">Không nghe được? <a href="https://drive.google.com/file/d/' +
      x[0] +
      '/view" target="_blank" rel="noopener">Mở bài này trong Google Drive</a></p><h3>Cách luyện</h3><ol>' +
      MEO[x[3]].map((m) => '<li>' + m + '</li>').join('') +
      '</ol><label for="ngchu">Ghi lại điều bạn nghe được</label><textarea id="ngchu" placeholder="Chữ Hán, pinyin hoặc đáp án. Chỉ lưu trên máy của bạn.">' +
      e(L.g[x[0]] || '') +
      '</textarea><div class="nnut"><button data-d="-1" aria-label="Bài trước"' +
      (k ? '' : ' disabled') +
      '>←</button><button class="x" data-x aria-pressed="' +
      !!L.x[x[0]] +
      '"></button><button data-d="1" aria-label="Bài sau"' +
      (k < s.length - 1 ? '' : ' disabled') +
      '>→</button></div>';
    $('#npanel').append(p);
    dat();
    nut();
    if (PD[x[0]]) video(x);
    if (cuon)
      $('[data-i="' + x[0] + '"]').scrollIntoView({
        block: hep.matches ? 'start' : 'nearest',
      });
  }
  const nguonAm = (x) =>
    'nghe/' + (b + 1) + '-' + String(D[b][1].indexOf(x) + 1).padStart(2, '0') + '.mp3';
  const nhung = (x) =>
    '<iframe src="https://drive.google.com/file/d/' +
    x[0] +
    '/preview" allow="autoplay" title="Trình phát: ' +
    ten(x) +
    '"></iframe>';
  // Khung video: hình nền tĩnh, âm thanh thật và phụ đề chạy theo giây
  const S = (d, f) =>
      '<svg class="ic' +
      (f ? ' dac' : '') +
      '" viewBox="0 0 24 24" aria-hidden="true">' +
      d +
      '</svg>',
    PHAT = S('<path d="M8 5l11 7-11 7z"/>', 1),
    DUNG = S('<path d="M8 5v14M16 5v14"/>');
  let au = null,
    ray = 0;
  const tat = () => {
    cancelAnimationFrame(ray);
    if (au) {
      au.pause();
      au.removeAttribute('src');
      au = null;
    }
  };
  L.s = L.s || { h: 1, p: 1 };
  L.v = L.v || 1;
  // Ghép nền với nhân vật, chia đều trong 720 đơn vị ở giữa
  const VT = [
    [],
    [480],
    [340, 620],
    [250, 480, 710],
    [205, 390, 574, 756],
    [186, 333, 480, 627, 774],
  ];
  const hinh = (s) => {
    const [b, ...n] = s.split(' '),
      z = n.length > 4 ? 0.86 : 1,
      vt =
        (b === 'bang' || b === 'xe') && n.length < 3
          ? [205, 750]
          : b === 'lich' && n.length === 1
            ? [270]
            : VT[n.length],
      y = b === 'thuyen' ? 176 : 216;
    return (
      '<svg viewBox="0 0 960 540" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      CANH.B[b] +
      n
        .map(
          (w, i) =>
            '<g transform="translate(' +
            vt[i] +
            ' ' +
            (y + (1 - z) * 190) +
            ') scale(' +
            z +
            ')">' +
            CANH.N[w] +
            '</g>',
        )
        .join('') +
      (CANH.B[b + '2'] || '') +
      '</svg>'
    );
  };
  const khung = (x) =>
    '<div class="vp"><div class="man" data-v="phat">' +
    hinh(PD[x[0]].canh) +
    '<div class="sub" lang="zh"><span class="sh"></span><span class="sp"></span></div><button class="to" data-v="phat" aria-label="Phát">' +
    PHAT +
    '</button></div><div class="tua"><input type="range" min="0" max="' +
    x[4] +
    '" step="0.1" value="0" aria-label="Vị trí đang phát"><time>0:00 / ' +
    ph(x[4]) +
    '</time></div><div class="dk"><button data-v="lui" aria-label="Câu trước">' +
    S('<path d="M18 6l-8 6 8 6zM6 6v12"/>') +
    '</button><button class="pl" data-v="phat" aria-label="Phát">' +
    PHAT +
    '</button><button data-v="toi" aria-label="Câu sau">' +
    S('<path d="M6 6l8 6-8 6zM18 6v12"/>') +
    '</button><button data-v="lap" aria-pressed="false">Lặp câu</button><button data-v="tocdo" aria-label="Tốc độ phát">' +
    L.v +
    'x</button></div><div class="bat" role="group" aria-label="Phụ đề"><span>Phụ đề</span><button data-s="h" aria-pressed="' +
    !!L.s.h +
    '">Chữ Hán</button><button data-s="p" aria-pressed="' +
    !!L.s.p +
    '">Pinyin</button></div></div>';
  function video(x) {
    const q = PD[x[0]].c,
      b = $('.vp'),
      r = b.querySelector('input'),
      t = b.querySelector('time'),
      h = b.querySelector('.sh'),
      p = b.querySelector('.sp'),
      sub = b.querySelector('.sub');
    let k = -2,
      lap = -1;
    const a = (au = new Audio());
    a.preload = 'auto';
    a.src = nguonAm(x);
    a.playbackRate = a.defaultPlaybackRate = L.v;
    const tim = (s) => {
      let i = -1;
      q.forEach((y, j) => {
        if (s >= y[0] - 0.12) i = j;
      });
      return i;
    };
    const phuDe = () => {
      h.hidden = !L.s.h || !h.textContent;
      p.hidden = !L.s.p;
      p.classList.toggle('am', !h.textContent);
      sub.hidden = k < 0 || (h.hidden && p.hidden);
    };
    const ve = () => {
      if (au !== a) return;
      let s = a.currentTime;
      if (lap >= 0 && (s > q[lap][1] + 0.15 || a.ended)) {
        a.currentTime = s = Math.max(0, q[lap][0] - 0.1);
        if (a.ended || a.paused) a.play();
      }
      const i = tim(s);
      if (i !== k) {
        k = i;
        h.textContent = i < 0 ? '' : q[i][2];
        p.textContent = i < 0 ? '' : q[i][3];
      }
      phuDe();
      if (document.activeElement !== r || !r.keo) r.value = s;
      r.style.setProperty('--p', (s / (a.duration || x[4])) * 100 + '%');
      t.textContent = ph(Math.floor(s)) + ' / ' + ph(x[4]);
    };
    const chay = () => {
      ve();
      if (!a.paused && au === a) ray = requestAnimationFrame(chay);
    };
    const doi = () => {
      const o = !a.paused;
      b.classList.toggle('chay', o);
      b.querySelectorAll('[data-v=phat]:not(.man)').forEach((n) => {
        n.innerHTML = o ? DUNG : PHAT;
        n.setAttribute('aria-label', o ? 'Tạm dừng' : 'Phát');
      });
      cancelAnimationFrame(ray);
      chay();
    };
    ['play', 'pause', 'ended'].forEach((n) =>
      a.addEventListener(n, () => {
        if (n === 'ended' && lap >= 0) return ve();
        doi();
      }),
    );
    a.addEventListener('seeked', ve);
    a.addEventListener('timeupdate', ve);
    a.addEventListener('error', () => {
      if (au !== a) return;
      tat();
      b.outerHTML = nhung(x);
    });
    const nhay = (i) => {
      i = Math.max(0, Math.min(q.length - 1, i));
      if (lap >= 0) lap = i;
      a.currentTime = Math.max(0, q[i][0] - 0.1);
      ve();
    };
    r.addEventListener('input', () => {
      r.keo = 1;
      a.currentTime = +r.value;
      if (lap >= 0) lap = Math.max(0, tim(+r.value));
      ve();
    });
    r.addEventListener('change', () => {
      r.keo = 0;
    });
    b.addEventListener('click', (v) => {
      const n = v.target.closest('[data-v],[data-s]');
      if (!n) return;
      const d = n.dataset;
      if (d.s) {
        L.s[d.s] = L.s[d.s] ? 0 : 1;
        n.setAttribute('aria-pressed', String(!!L.s[d.s]));
        luu();
        return phuDe();
      }
      if (d.v === 'phat') a.paused ? a.play().catch(() => {}) : a.pause();
      else if (d.v === 'toi') nhay(tim(a.currentTime) + 1);
      else if (d.v === 'lui') {
        const i = tim(a.currentTime);
        nhay(i >= 0 && a.currentTime - q[i][0] > 1 ? i : i - 1);
      } else if (d.v === 'lap') {
        lap = lap >= 0 ? -1 : Math.max(0, tim(a.currentTime));
        n.setAttribute('aria-pressed', String(lap >= 0));
      } else if (d.v === 'tocdo') {
        L.v = { 1: 0.75, 0.75: 0.5, 0.5: 1 }[L.v] || 1;
        luu();
        a.playbackRate = a.defaultPlaybackRate = L.v;
        n.textContent = L.v + 'x';
      }
    });
    window.ngheTest = { a, q };
    phuDe();
  }
  const nut = () => {
    const o = !!L.x[c[0]],
      n = $('[data-x]');
    n.setAttribute('aria-pressed', String(o));
    n.innerHTML = o ? V + 'Đã nghe xong' : 'Đánh dấu đã nghe';
  };
  root.addEventListener('click', (v) => {
    const n = v.target.closest('button');
    if (!n) return;
    const d = n.dataset;
    if (d.b != null) {
      b = +d.b;
      L.b = b;
      luu();
      hien();
    } else if (d.i) {
      const x = D[b][1].find((x) => x[0] === d.i);
      if (x !== c) mo(x, hep.matches);
      else if (hep.matches) mo(null);
    } else if (d.d) mo(ds()[ds().indexOf(c) + +d.d], true);
    else if ('x' in d) {
      L.x[c[0]] ? delete L.x[c[0]] : (L.x[c[0]] = 1);
      luu();
      nut();
      $('[data-i="' + c[0] + '"]').classList.toggle('xong', !!L.x[c[0]]);
      root
        .querySelectorAll('.nnav small')
        .forEach((s, i) => (s.textContent = xong(i) + '/' + D[i][1].length));
    }
  });
  root.addEventListener('input', (v) => {
    if (v.target.id === 'ngchu') {
      const t = v.target.value;
      t ? (L.g[c[0]] = t) : delete L.g[c[0]];
      luu();
    }
  });
  hep.addEventListener('change', () => {
    if (root.firstChild) {
      if (!c) mo(ds()[0]);
      else dat();
    }
  });
  window.tabNghe = (m) => {
    tat();
    if (m) hien();
    else root.innerHTML = '';
  };
}
