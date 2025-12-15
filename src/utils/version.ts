export const APP_VERSION = '3.0.0';
export const BUILD_TIMESTAMP = '1734207000000';

export function checkVersion() {
  const storedVersion = localStorage.getItem('app-version');
  const storedTimestamp = localStorage.getItem('app-build-timestamp');

  if (storedVersion !== APP_VERSION || storedTimestamp !== BUILD_TIMESTAMP.toString()) {
    console.log('Nueva versión detectada, limpiando caché...');

    const keysToKeep = ['sb-todnyoexvraswmdviyan-auth-token'];
    const allKeys = Object.keys(localStorage);

    allKeys.forEach(key => {
      if (!keysToKeep.includes(key)) {
        localStorage.removeItem(key);
      }
    });

    localStorage.setItem('app-version', APP_VERSION);
    localStorage.setItem('app-build-timestamp', BUILD_TIMESTAMP.toString());

    if ('caches' in window) {
      caches.keys().then(names => {
        names.forEach(name => {
          caches.delete(name);
        });
      });
    }

    console.log('Caché limpiado. Recargando...');
    window.location.reload();
  }
}
