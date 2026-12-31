'use strict';

const $ = (s) => document.getElementById(s);
const escapeText = (s) =>
  s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

async function loadLessons() {
  // Browsers cannot reliably fetch sibling JSON files via file://.
  if (location.protocol === 'file:') {
    await new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'data/offline.js';
      script.onload = resolve;
      script.onerror = reject;
      document.head.append(script);
    });
    return window.HSK_OFFLINE;
  }

  const names = ['tu-vung', 'hoi-thoai', 'pinyin', 'bai-nghe'];
  const entries = await Promise.all(
    names.map(async (name) => {
      const response = await fetch('data/' + name + '.json', { cache: 'no-cache' });
      if (!response.ok) throw new Error(name + ' (' + response.status + ')');
      return [name, await response.json()];
    }),
  );
  return Object.fromEntries(entries);
}

async function start() {
  const data = await loadLessons();
  const vocab = data['tu-vung'];
  const art = window.HSK_IMAGES;
  for (const c of vocab.cards) {
    c.svg =
      art.cards[c.w] ||
      '<svg viewBox="0 0 400 400"><rect width="400" height="400" fill="#e0f7ef"/><text x="200" y="220" font-size="' +
        Math.min(90, 340 / c.w.length) +
        '" text-anchor="middle" fill="#075444">' +
        escapeText(c.w) +
        '</text></svg>';
  }
  initVocabulary(vocab);
  if (location.search === '?print') return;
  initConversation(vocab, { ...data['hoi-thoai'], face: art.face });
  initPinyin(vocab, data.pinyin);
  initListening(data['bai-nghe'], art.CANH);
}

start().catch((error) => {
  console.error(error);
  $('total').textContent =
    'Không tải được dữ liệu bài học. Hãy kiểm tra thư mục data và tải lại trang.';
});
