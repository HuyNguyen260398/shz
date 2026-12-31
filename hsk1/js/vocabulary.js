'use strict';

function initVocabulary({ topics, cards }) {
  function cue(value) {
    if (!value) return '';
    let clock = '';
    if (value.includes(':')) {
      const [h, m] = value.split(':').map(Number);
      const line = (angle, r, w) =>
        '<path d="M20 20V' +
        (20 - r) +
        '" stroke-width="' +
        w +
        '" transform="rotate(' +
        angle +
        ' 20 20)"/>';
      clock =
        '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="20" cy="20" r="18"/>' +
        Array.from(
          { length: 12 },
          (_, i) => '<path d="M20 4v1" transform="rotate(' + i * 30 + ' 20 20)"/>',
        ).join('') +
        line(h * 30 + m / 2, 9, 3) +
        line(m * 6, 13, 2) +
        '</svg>';
    }
    return '<div class="cue">' + clock + value + '</div>';
  }
  const LOA =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9zM16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/></svg>';
  function card(c) {
    const word = escapeText(c.w),
      z = (c.m || [c.w]).reduce(
        (s, x) => s.replace(escapeText(x), '<mark>$&</mark>'),
        escapeText(c.z),
      );
    const dai =
      c.l &&
      Math.max(
        ...c.l.map((s) =>
          [...s].reduce((n, x) => n + (x > '\u2e7f' || x === '…' ? 1 : x === ' ' ? 0.3 : 0.7), 0),
        ),
      );
    return (
      '<article data-id="' +
      c.id +
      '"><div class="face"><div class="photo">' +
      c.svg +
      '</div>' +
      '<div class="answer">' +
      (c.a
        ? '<button class="nghetu" data-a="' +
          escapeText(c.a) +
          '" aria-label="Nghe ' +
          word +
          '">' +
          LOA +
          '</button>'
        : '') +
      '<div class="head' +
      (c.w.length > 2 || c.p.length > 9 ? ' long' : '') +
      '"><div class="word" lang="zh-Hans" style="font-size:' +
      (c.l
        ? Math.min(21, 46 / dai)
        : Math.min(
            c.w.length > 4 ? 12.7 : 25.5,
            (c.w.length === 2 ? 51 : 47) /
              (c.w.length > 4 ? Math.ceil(c.w.length / 2) : c.w.length),
          )) +
      'cqw">' +
      (c.l
        ? c.l.map(escapeText).join('<br>')
        : c.w.length > 4
          ? word.slice(0, Math.ceil(word.length / 2)) +
            '<br>' +
            word.slice(Math.ceil(word.length / 2))
          : word) +
      '</div><div class="side"><div class="pinyin" data-size="9.2">' +
      escapeText(c.p) +
      '</div><div class="pos">' +
      escapeText(c.pos) +
      '</div></div></div>' +
      '<div class="meaning" data-size="12.6">' +
      escapeText(c.vi) +
      '</div>' +
      '<div class="example"><div class="sentence" lang="zh-Hans" data-size="10.2">' +
      z +
      '</div><div class="roman" data-size="6.3">' +
      escapeText(c.py) +
      '</div><div class="trans" data-size="7">' +
      escapeText(c.v) +
      '</div></div></div>' +
      '<div class="question"><strong lang="zh-Hans" style="font-size:' +
      (c.l ? Math.min(26, 84 / dai) : Math.min(26, 87 / c.w.length)) +
      'cqw">' +
      (c.l ? c.l.map(escapeText).join('<br>') : word) +
      '</strong><span>Chạm để xem đáp án</span></div></div></article>'
    );
  }
  function fit(root) {
    let list = Array.from(root.querySelectorAll('[data-size]'));
    const set = (el, size) => {
      el.style.fontSize = size + 'cqw';
      el.dataset.actual = size;
    };
    list.forEach((el) => set(el, Number(el.dataset.size)));
    for (let i = 0; i < 36 && list.length; i++) {
      list = list.filter(
        (el) => el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1,
      );
      list.forEach((el) => set(el, Number(el.dataset.actual) * 0.94));
    }
  }
  function paper() {
    document.body.className = 'print';
    const pages = [];
    for (let i = 0; i < cards.length; i += 6) {
      const row = cards.slice(i, i + 6),
        a = row[0].g,
        b = row[row.length - 1].g;
      const label = a === b ? topics[a] : 'Chủ đề ' + a + ' – ' + b;
      pages.push(
        '<section class="sheet"><aside><b>HSK 1 · THẺ TỪ VỰNG</b><span>' +
          escapeText(label) +
          '</span></aside><div class="paper">' +
          row.map(card).join('') +
          '</div><aside><span>Thẻ ' +
          (i + 1) +
          ' – ' +
          (i + row.length) +
          '</span><span>' +
          (i / 6 + 1) +
          ' / ' +
          Math.ceil(cards.length / 6) +
          '</span></aside></section>',
      );
    }
    document.body.insertAdjacentHTML('beforeend', pages.join(''));
    fit(document.body);
  }
  function normal(s) {
    return s
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f\s'’]/g, '')
      .replaceAll('đ', 'd');
  }
  cards.forEach((c, i) => {
    c.id = i;
    c.search = normal([c.w, c.p, c.vi].join('|'));
  });
  const phone = matchMedia('(max-width: 615px)');
  function enableSwipe(gallery) {
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    let swipe = null;

    function cancel() {
      if (swipe) swipe.card.style.transform = '';
      swipe = null;
    }

    gallery.addEventListener(
      'touchstart',
      (e) => {
        cancel();
        if (!phone.matches || e.touches.length !== 1 || e.target.closest('button')) return;
        const card = e.target.closest('article');
        if (!card) return;
        const { clientX, clientY } = e.touches[0];
        swipe = { card, x: clientX, y: clientY };
      },
      { passive: true },
    );

    gallery.addEventListener(
      'touchmove',
      (e) => {
        if (!swipe) return;
        if (e.touches.length !== 1) return cancel();
        const dx = e.touches[0].clientX - swipe.x;
        const dy = e.touches[0].clientY - swipe.y;
        if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) return cancel();
        if (reducedMotion.matches) return;
        const atEdge = $(dx < 0 ? 'next' : 'prev').disabled;
        const offset = Math.max(-48, Math.min(48, dx * (atEdge ? 0.1 : 0.45)));
        swipe.card.style.transform = `translateX(${offset}px)`;
      },
      { passive: true },
    );

    gallery.addEventListener('touchcancel', cancel);
    gallery.addEventListener('touchend', (e) => {
      if (!swipe) return;
      const { card, x, y } = swipe;
      cancel();
      if (!phone.matches || !card.isConnected || e.touches.length) return;
      const dx = e.changedTouches[0].clientX - x;
      const dy = e.changedTouches[0].clientY - y;
      if (Math.abs(dx) < 42 || Math.abs(dx) < 1.5 * Math.abs(dy)) return;
      // Không để cú vuốt kích hoạt thao tác chạm xem đáp án.
      if (e.cancelable) e.preventDefault();
      const button = $(dx < 0 ? 'next' : 'prev');
      if (button.disabled) return;
      button.click();
      if (!reducedMotion.matches) {
        gallery.firstElementChild.animate(
          [
            { transform: `translateX(${dx < 0 ? 36 : -36}px)`, opacity: 0.7 },
            { transform: 'none', opacity: 1 },
          ],
          { duration: 160, easing: 'ease-out' },
        );
      }
    });
  }
  function study() {
    const gallery = $('gallery'),
      topic = $('topic'),
      q = $('query'),
      num = $('num');
    topics.forEach((name, i) => topic.add(new Option(name, i)));
    $('total').textContent = cards.length + ' thẻ · ' + (topics.length - 1) + ' chủ đề';
    const room = () => (phone.matches ? 1 : matchMedia('(max-width:900px)').matches ? 2 : 3);
    let want = 3;
    try {
      want = Number(localStorage.getItem('hsk1N')) || 3;
    } catch {}
    const cols = () => Math.min(want, room()),
      counts = document.querySelectorAll('.count button');
    const mark = () =>
      counts.forEach((b) => {
        const k = Number(b.dataset.n);
        b.disabled = k > room();
        b.setAttribute('aria-pressed', String(k === n));
      });
    // một thẻ âm thanh dùng chung: iPhone chỉ cho phát khi có chạm
    const am = new Audio();
    let nut = null;
    const het = () => {
      nut?.classList.remove('dang');
      nut = null;
    };
    const hong = () => {
      if (nut) $('help').textContent = 'Không phát được âm thanh. Hãy kiểm tra mạng rồi thử lại.';
      het();
    };
    am.onended = het;
    am.onerror = hong;
    gallery.addEventListener('click', (e) => {
      const b = e.target.closest('.nghetu');
      if (!b) return;
      het();
      nut = b;
      b.classList.add('dang');
      am.src = 'tu/' + encodeURIComponent(b.dataset.a) + '.mp3';
      am.play().catch((x) => {
        if (x.name !== 'AbortError') hong();
      });
    });
    let group = 0,
      start = 0,
      n = cols(),
      quiz = false,
      mixed = false,
      filtered = [],
      pageCount = 0;
    try {
      const data = JSON.parse(localStorage.getItem('hsk1B') || '{}');
      if (topics[data.group]) {
        topic.value = data.group;
        start = data.start || 0;
      }
    } catch {}
    function filter(reset = true) {
      group = Number(topic.value);
      if (reset) start = 0;
      const key = normal(q.value);
      filtered = cards.filter((c) => (!group || group === c.g) && c.search.includes(key));
      if (mixed)
        for (let i = filtered.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [filtered[i], filtered[j]] = [filtered[j], filtered[i]];
        }
      draw();
    }
    function updateHelp() {
      if (phone.matches && pageCount > 1) {
        $('help').textContent =
          'Vuốt trái hoặc phải để đổi thẻ.' + (quiz ? ' Chạm để xem đáp án.' : '');
      } else {
        $('help').textContent = quiz
          ? 'Đọc chữ Hán rồi chạm vào từng thẻ để kiểm tra.'
          : 'Bật “Tự kiểm tra” để ẩn nghĩa, pinyin và câu ví dụ.';
      }
    }
    phone.addEventListener('change', updateHelp);
    function draw() {
      am.pause();
      het();
      mark();
      pageCount = Math.ceil(filtered.length / n);
      start = Math.max(0, Math.min(pageCount - 1, Math.floor(start / n))) * n;
      const page = filtered.slice(start, start + n);
      $('status').textContent = page.length
        ? start +
          1 +
          (page.length > 1 ? ' – ' + (start + page.length) : '') +
          ' / ' +
          filtered.length +
          ' thẻ'
        : '0 thẻ';
      $('prev').disabled = start === 0;
      $('next').disabled = start + n >= filtered.length;
      num.value = pageCount ? start / n + 1 : 1;
      num.max = pageCount || 1;
      num.disabled = !pageCount;
      $('pages').textContent = '/ ' + pageCount;
      $('empty').hidden = !!page.length;
      updateHelp();
      gallery.classList.toggle('quiz', quiz);
      gallery.innerHTML = page.map(card).join('');
      fit(gallery);
      if (quiz)
        gallery.querySelectorAll('article').forEach((el) => {
          el.tabIndex = 0;
          el.setAttribute('role', 'button');
          el.setAttribute('aria-expanded', 'false');
          el.onclick = (e) =>
            e.target.closest('.nghetu') ||
            el.setAttribute('aria-expanded', String(el.classList.toggle('shown')));
          el.onkeydown = (e) => {
            if (e.target === el && (e.key === 'Enter' || e.key === ' ')) {
              e.preventDefault();
              el.click();
            }
          };
        });
      if (!q.value && !mixed)
        try {
          localStorage.setItem('hsk1B', JSON.stringify({ group, start }));
        } catch {}
    }
    counts.forEach(
      (b) =>
        (b.onclick = () => {
          want = Number(b.dataset.n);
          n = cols();
          try {
            localStorage.setItem('hsk1N', want);
          } catch {}
          draw();
        }),
    );
    $('prev').onclick = () => {
      start -= n;
      draw();
    };
    $('next').onclick = () => {
      start += n;
      draw();
    };
    enableSwipe(gallery);
    num.onchange = () => {
      start = (Math.trunc(Number(num.value) || 1) - 1) * n;
      draw();
    };
    num.onkeydown = (e) => {
      if (e.key === 'Enter') num.blur();
    };
    topic.onchange = () => filter();
    q.oninput = () => filter();
    $('shuffle').onclick = () => {
      $('shuffle').setAttribute('aria-pressed', String((mixed = !mixed)));
      filter();
    };
    $('quiz').onclick = () => {
      $('quiz').setAttribute('aria-pressed', String((quiz = !quiz)));
      draw();
    };
    window.addEventListener('keydown', (e) => {
      if (
        document.body.classList.contains('talk') ||
        document.body.classList.contains('pin') ||
        document.body.classList.contains('nghe') ||
        /INPUT|SELECT/.test(e.target.tagName) ||
        e.metaKey ||
        e.altKey ||
        e.ctrlKey
      )
        return;
      if (e.key === 'ArrowLeft') $('prev').click();
      if (e.key === 'ArrowRight') $('next').click();
    });
    window.addEventListener('resize', () => {
      if (n !== cols()) {
        n = cols();
        draw();
      } else {
        mark();
        fit(gallery);
      }
    });
    filter(false);
  }
  if (location.search === '?print') paper();
  else study();
}
