self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('message', event => {
  const data = event.data || {};
  if (data.type === 'SET_APP_BADGE' && self.registration && typeof self.navigator?.setAppBadge === 'function') {
    const count = Math.max(0, parseInt(data.count, 10) || 0);
    event.waitUntil(
      (count > 0 ? self.navigator.setAppBadge(count) : self.navigator.clearAppBadge()).catch(() => {})
    );
  } else if (data.type === 'CLEAR_APP_BADGE' && self.registration && typeof self.navigator?.clearAppBadge === 'function') {
    event.waitUntil(self.navigator.clearAppBadge().catch(() => {}));
  }
});

self.addEventListener('push', event => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch (e) {
    payload = { body: event.data ? event.data.text() : '收到新訊息' };
  }
  const unread = Math.max(0, parseInt(payload.unreadCount, 10) || 0);
  const tasks = [];
  if (typeof self.navigator?.setAppBadge === 'function') {
    tasks.push((unread > 0 ? self.navigator.setAppBadge(unread) : self.navigator.clearAppBadge()).catch(() => {}));
  }
  tasks.push(
    self.registration.showNotification(payload.title || '收到新訊息', {
      body: payload.body || '請開啟系統查看最新客戶訊息。',
      icon: './icon-192.png',
      badge: './icon-192.png',
      tag: 'gx-unread-summary',
      renotify: true
    })
  );
  event.waitUntil(Promise.all(tasks));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(clients => {
      for (let i = 0; i < clients.length; i++) {
        if ('focus' in clients[i]) return clients[i].focus();
      }
      return self.clients.openWindow('./');
    })
  );
});
