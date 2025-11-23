class PWAService {
  constructor() {
    this.isServiceWorkerSupported = 'serviceWorker' in navigator;
  }

  async registerServiceWorker() {
    if (!this.isServiceWorkerSupported) {
      console.warn('Service workers are not supported in this browser');
      return false;
    }

    try {
      const registration = await navigator.serviceWorker.register('/sw.js');
      console.log('Service Worker registered successfully');
      
      registration.onupdatefound = () => {
        const installingWorker = registration.installing;
        if (installingWorker == null) return;
        
        installingWorker.onstatechange = () => {
          if (installingWorker.state === 'installed') {
            if (navigator.serviceWorker.controller) {
              console.log('New content available; please refresh.');
            } else {
              console.log('Content cached for offline use.');
            }
          }
        };
      };

      return true;
    } catch (error) {
      console.error('Service Worker registration failed:', error);
      return false;
    }
  }

  async checkForUpdates() {
    if (!this.isServiceWorkerSupported) return;
    const registration = await navigator.serviceWorker.ready;
    await registration.update();
  }
}

export const pwaService = new PWAService();