'use strict';

// Installable app: registers /sw.js and offers a reload when a new version is ready.
// 127.0.0.1 is left out so that local previews always show the files just edited.
if (
  'serviceWorker' in navigator &&
  location.protocol !== 'file:' &&
  location.hostname !== '127.0.0.1'
) {
  const offerUpdate = (worker) => {
    document.getElementById('update')?.remove();
    const box = document.createElement('div');
    box.id = 'update';
    box.setAttribute('role', 'status');
    box.innerHTML = '<span>Đã có bản mới</span><button>Tải lại</button>';
    box.querySelector('button').onclick = () => {
      navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), {
        once: true,
      });
      // Another tab may have switched to the new version already.
      if (worker.state === 'activated') location.reload();
      else worker.postMessage('update');
    };
    document.body.append(box);
  };

  const register = async () => {
    const registration = await navigator.serviceWorker.register('../sw.js');
    const watch = (worker) => {
      if (!worker) return;
      const check = () => {
        // Without a controller this is the first visit, so there is nothing to replace.
        if (worker.state === 'installed' && navigator.serviceWorker.controller) offerUpdate(worker);
      };
      worker.addEventListener('statechange', check);
      check();
    };
    watch(registration.waiting);
    watch(registration.installing);
    registration.addEventListener('updatefound', () => watch(registration.installing));
    // An installed app can stay open for days without loading the page again.
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) registration.update().catch(() => {});
    });
  };
  // Lessons come first; saving the app starts once the page has loaded.
  addEventListener('load', () => register().catch((error) => console.warn(error)));
}
