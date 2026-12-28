// Recharge les fenêtres déjà ouvertes quand une nouvelle version prend la main,
// sinon l'ancienne interface reste visible depuis le cache.
self.addEventListener('activate', (event) => {
  event.waitUntil(
    self.clients.claim().then(() =>
      self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) =>
        Promise.all(
          windowClients.map((client) => ('navigate' in client ? client.navigate(client.url) : undefined)),
        ),
      ),
    ),
  );
});
