self.addEventListener('push', (event) => {
  const data = event.data ? event.data.json() : { title: 'Naya Order!', body: 'Aap ke paas naya order aaya hai.' };

  const options = {
    body: data.body || 'Order ki details dekhne ke liye click karein.',
    icon: '/icon.png',
    badge: '/icon.png',
    vibrate: [200, 100, 200],
    data: {
      url: '/dashboard',
    },
  };

  event.waitUntil(
    self.registration.showNotification(data.title || 'Naya Order Aaya!', options)
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    clients.matchAll({ type: 'window' }).then((clientList) => {
      for (const client of clientList) {
        if (client.url.includes('/dashboard') && 'focus' in client) {
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow('/dashboard');
      }
    })
  );
});