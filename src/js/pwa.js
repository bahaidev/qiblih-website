import {Modal} from 'bootstrap';

function isStandalone() {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
  );
}

function isIOS() {
  return (
    /iP(ad|hone|od)/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  );
}

function ensureBannerSlots(container) {
  let offlineSlot = container.querySelector('#offline-notice');
  if (!offlineSlot) {
    offlineSlot = document.createElement('div');
    offlineSlot.id = 'offline-notice';
    container.appendChild(offlineSlot);
  }
  let updateSlot = container.querySelector('#update-notice');
  if (!updateSlot) {
    updateSlot = document.createElement('div');
    updateSlot.id = 'update-notice';
    container.appendChild(updateSlot);
  }
  return {offlineSlot, updateSlot};
}

function initInstallPrompt() {
  const installItem = document.querySelector('#install-app-item');
  const installBtn = document.querySelector('#install-app-btn');
  const iosModalEl = document.querySelector('#iosInstallModal');

  if (!installItem || !installBtn || isStandalone()) {
    return;
  }

  let deferredPrompt = null;

  if (isIOS()) {
    installItem.classList.remove('d-none');
  }

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredPrompt = event;
    installItem.classList.remove('d-none');
  });

  installBtn.addEventListener('click', async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const {outcome} = await deferredPrompt.userChoice;
      deferredPrompt = null;
      if (outcome === 'accepted') {
        installItem.classList.add('d-none');
      }
      return;
    }

    if (isIOS() && iosModalEl) {
      Modal.getOrCreateInstance(iosModalEl).show();
    }
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    installItem.classList.add('d-none');
  });
}

function initOfflineIndicator(offlineSlot) {
  const update = () => {
    if (navigator.onLine) {
      offlineSlot.innerHTML = '';
    } else {
      offlineSlot.innerHTML = [
        '<div class="alert alert-secondary mb-2" role="status">',
        'You appear to be offline. Saved location, bearing calculations, and the Compass continue to work; address search and new map tiles require an internet connection.',
        '</div>'
      ].join('');
    }
  };

  window.addEventListener('online', update);
  window.addEventListener('offline', update);
  update();
}

function showUpdateBanner(updateSlot, waitingWorker) {
  updateSlot.innerHTML = [
    '<div class="alert alert-info alert-dismissible d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2" role="alert">',
    '  <span>A new version of Qiblih.com is available.</span>',
    '  <div class="d-flex align-items-center gap-2">',
    '    <button type="button" class="btn btn-sm btn-primary" id="sw-reload-btn">Reload</button>',
    '    <button type="button" class="btn-close position-static" data-bs-dismiss="alert" aria-label="Close"></button>',
    '  </div>',
    '</div>'
  ].join('');

  const reloadBtn = updateSlot.querySelector('#sw-reload-btn');
  if (reloadBtn) {
    reloadBtn.addEventListener('click', () => {
      reloadBtn.disabled = true;
      reloadBtn.textContent = 'Reloading…';
      waitingWorker.postMessage({type: 'SKIP_WAITING'});
    });
  }
}

function initServiceWorker(updateSlot) {
  if (!('serviceWorker' in navigator) || !import.meta.env.PROD) {
    return;
  }

  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reloading) {
      return;
    }
    reloading = true;
    window.location.reload();
  });

  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then((registration) => {
        if (registration.waiting && navigator.serviceWorker.controller) {
          showUpdateBanner(updateSlot, registration.waiting);
        }

        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing;
          if (!newWorker) {
            return;
          }
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              showUpdateBanner(updateSlot, newWorker);
            }
          });
        });
      })
      .catch(() => {
        // Ignore registration failures (e.g., unsupported contexts or privacy restrictions)
      });
  });
}

export function initPwa() {
  initInstallPrompt();

  const bannerContainer = document.querySelector('#pwaBanner');
  if (!bannerContainer) {
    return;
  }

  const {offlineSlot, updateSlot} = ensureBannerSlots(bannerContainer);
  initOfflineIndicator(offlineSlot);
  initServiceWorker(updateSlot);
}
