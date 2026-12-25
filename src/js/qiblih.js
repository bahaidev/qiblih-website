// Import our custom CSS
import '../scss/main.scss'

// Import all of Bootstrap's JS
import 'bootstrap'

// Import all Leaflet related
import * as L from 'leaflet'
import 'leaflet.geodesic'
import * as esriLeafletGeocoder from 'esri-leaflet-geocoder'

import * as Geomag from 'geomag';

let targetBearing = 0;

const map = L.map('map').setView([50, -40], 3);
L.tileLayer(`https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png?key=${import.meta.env.VITE_CARTO_API_KEY}`, {
  maxZoom: 19,
  noWrap: true,
  subdomains: 'abcd',
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
}).addTo(map);

// FIX leaflet's default icon path problems with bundler (vite, webpack, etc)
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADIAAABSCAMAAAAhFXfZAAAC91BMVEVMaXEzeak2f7I4g7g3g7cua5gzeKg8hJo3grY4g7c3grU0gLI2frE0daAubJc2gbQwd6QzeKk2gLMtd5sxdKIua5g1frA2f7IydaM0e6w2fq41fK01eqo3grgubJgta5cxdKI1f7AydaQydaMxc6EubJgvbJkwcZ4ubZkwcJwubZgubJcydqUydKIxapgubJctbJcubZcubJcvbJYubJcvbZkubJctbJctbZcubJg2f7AubJcrbZcubJcubJcua5g3grY0fq8ubJcubJdEkdEwhsw6i88vhswuhcsuhMtBjMgthMsrg8srgss6is8qgcs8i9A9iMYtg8spgcoogMo7hcMngMonf8olfso4gr8kfck5iM8jfMk4iM8he8k1fro7itAgesk2hs8eecgzfLcofssdeMg0hc4cd8g2hcsxeLQbdsgZdcgxeLImfcszhM0vda4xgckzhM4xg84wf8Yxgs4udKsvfcQucqhUndROmdM1fK0wcZ8vb5w0eqpQm9MzeKhXoNVcpdYydKNWn9VZotVKltJFjsIwcJ1Rms9OlslLmtH///8+kc9epdYzd6dbo9VHkMM2f7FHmNBClM8ydqVcpNY9hro3gLM9hLczealQmcw3fa46f7A8gLMxc6I3eagyc6FIldJMl9JSnNRSntNNl9JPnNJFi75UnM9ZodVKksg8kM45jc09e6ZHltFBk883gbRBh7pDk9EwcaBzn784g7dKkcY2i81Om9M7j85Llc81is09g7Q4grY/j9A0eqxKmdFFltBEjcXf6fFImdBCiLxJl9FGlNFBi78yiMxVndEvbpo6js74+vx+psPP3+o/ks5HkcpGmNCjwdZCkNDM3ehYoNJEls+lxNkxh8xHks0+jdC1zd5Lg6r+/v/H2ufz9/o3jM3t8/edvdM/k89Th61OiLBSjbZklbaTt9BfptdjmL1AicBHj8hGk9FAgK1dkLNTjLRekrdClc/k7fM0icy0y9tgp9c4jc2NtM9Dlc8zicxeXZn3AAAAQ3RSTlMAHDdTb4yPA+LtnEQmC4L2EmHqB7XA0d0sr478x4/Yd5i1zOfyPkf1sLVq4Nh3FvjxopQ2/STNuFzUwFIwxKaejILpIBEV9wAABhVJREFUeF6s1NdyFEcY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',
  iconUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABkAAAApCAYAAADAk4LOAAAFgUlEQVR4Aa1XA5BjWRTN2oW17d3YaZtr2962HUzbDNpjszW24mRt28p47v7zq/bXZtrp/lWnXr337j3nPCe85NcypgSFdugCpW5YoDAMRaIMqRi6aKq5E3YqDQO3qAwjVWrD8Ncq/RBpykd8oZUb/kaJutow8r1aP9II0WmLKLIsJyv1w/kqw9Ch2MYdB++12Onxee/QMwvf4/Dk/Lfp/i4nxTXtOoQ4pW5Aj7wpici1A9erdAN2OH64x8OSP9j3Ft3b7aWkTg/Fm91siTra0f9on5sQr9INejH6CUUUpavjFNq1B+Oadhxmnfa8RfEmN8VNAsQhPqF55xHkMzz3jSmChWU6f7/XZKNH+9+hBLOHYozuKQPxyMPUKkrX/K0uWnfFaJGS1QPRtZsOPtr3NsW0uyh6NNCOkU3Yz+bXbT3I8G3xE5EXLXtCXbbqwCO9zPQYPRTZ5vIDXD7U+w7rFDEoUUf7ibHIR4y6bLVPXrz8JVZEql13trxwue/uDivd3fkWRbS6/IA2bID4uk0UpF1N8qLlbBlXs4Ee7HLTfV1j54APvODnSfOWBqtKVvjgLKzF5YdEk5ewRkGlK0i33Eofffc7HT56jD7/6U+qH3Cx7SBLNntH5YIPvODnyfIXZYRVDPqgHtLs5ABHD3YzLuespb7t79FY34DjMwrVrcTuwlT55YMPvOBnRrJ4VXTdNnYug5ucHLBjEpt30701A3Ts+HEa73u6dT3FNWwflY86eMHPk+Yu+i6pzUpRrW7SNDg5JHR4KapmM5Wv2E8Tfcb1HoqqHMHU+uWDD7zg54mz5/2BSnizi9T1Dg4QQXLToGNCkb6tb1NU+QAlGr1++eADrzhn/u8Q2YZhQVlZ5+CAOtqfbhmaUCS1ezNFVm2imDbPmPng5wmz+gwh+oHDce0eUtQ6OGDIyR0uUhUsoO3vfDmmgOezH0mZN59x7MBi++WDL1g/eEiU3avlidO671bkLfwbw5XV2P8Pzo0ydy4t2/0eu33xYSOMOD8hTf4CrBtGMSoXfPLchX+J0ruSePw3LZeK0juPJbYzrhkH0io7B3k164hiGvawhOKMLkrQLyVpZg8rHFW7E2uHOL888IBPlNZ1FPzstSJM694fWr6RwpvcJK60+0HCILTBzZLFNdtAzJaohze60T8qBzyh5ZuOg5e7uwQppofEmf2++DYvmySqGBuKaicF1blQjhuHdvCIMvp8whTTfZzI7RldpwtSzL+F1+wkdZ2TBOW2gIF88PBTzD/gpeREAMEbxnJcaJHNHrpzji0gQCS6hdkEeYt9DF/2qPcEC8RM28Hwmr3sdNyht00byAut2k3gufWNtgtOEOFGUwcXWNDbdNbpgBGxEvKkOQsxivJx33iow0Vw5S6SVTrpVq11ysA2Rp7gTfPfktc6zhtXBBC+adRLshf6sG2RfHPZ5EAc4sVZ83yCN00Fk/4kggu40ZTvIEm5g24qtU4KjBrx/BTTH8ifVASAG7gKrnWxJDcU7x8X6Ecczhm3o6YicvsLXWfh3Ch1W0k8x0nXF+0fFxgt4phz8QvypiwCCFKMqXCnqXExjq10beH+UUA7+nG6mdG/Pu0f3LgFcGrl2s0kNNjpmoJ9o4B29CMO8dMT4Q5ox8uitF6fqsrJOr8qnwNbRzv6hSnG5wP+64C7h9lp30hKNtKdWjtdkbuPA19nJ7Tz3zR/ibgARbhb4AlhavcBebmTHcFl2fvYEnW0ox9xMxKBS8btJ+KiEbq9zA4RthQXDhPa0T9TEe69gWupwc6uBUphquXgf+/FrIjweHQS4/pduMe5ERUMHUd9xv8ZR98CxkS4F2n3EUrUZ10EYNw7BWm9x1GiPssi3GgiGRDKWRYZfXlON+dfNbM+GgIwYdwAAAAASUVORK5CYII=',
  shadowUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACkAAAApCAQAAAACach9AAACMUlEQVR4Ae3ShY7jQBAE0Aoz/f9/HTMzhg1zrdKUrJbdx+Kd2nD8VNudfsL/Th///dyQN2TH6f3y/BGpC379rV+S+qqetBOxImNQXL8JCAr2V4iMQXHGNJxeCfZXhSRBcQMfvkOWUdtfzlLgAENmZDcmo2TVmt8OSM2eXxBp3DjHSMFutqS7SbmemzBiR+xpKCNUIRkdkkYxhAkyGoBvyQFEJEefwSmmvBfJuJ6aKqKWnAkvGZOaZXTUgFqYULWNSHUckZuR1HIIimUExutRxwzOLROIG4vKmCKQt364mIlhSyzAf1m9lHZHJZrlAOMMztRRiKimp/rpdJDc9Awry5xTZCte7FHtuS8wJgeYGrex28xNTd086Dik7vUMscQOa8y4DoGtCCSkAKlNwpgNtphjrC6MIHUkR6YWxxs6Sc5xqn222mmCRFzIt8lEdKx+ikCtg91qS2WpwVfBelJCiQJwvzixfI9cxZQWgiSJelKnwBElKYtDOb2MFbhmUigbReQBV0Cg4+qMXSxXSyGUn4UbF8l+7qdSGnTC0XLCmahIgUHLhLOhpVCtw4CzYXvLQWQbJNmxoCsOKAxSgBJno75avolkRw8iIAFcsdc02e9iyCd8tHwmeSSoKTowIgvscSGZUOA7PuCN5b2BX9mQM7S0wYhMNU74zgsPBj3HU7wguAfnxxjFQGBE6pwN+GjME9zHY7zGp8wVxMShYX9NXvEWD3HbwJf4giO4CFIQxXScH1/TM+04kkBiAAAAAElFTkSuQmCC'
});

const searchControl = esriLeafletGeocoder.geosearch({
  providers: [
    esriLeafletGeocoder.arcgisOnlineProvider({
      // API Key to be passed to the ArcGIS Online Geocoding Service
      apikey: import.meta.env.VITE_ARCGIS_API_KEY
    })
  ],
  useMapBounds: false,
  allowMultipleResults: false,
  placeholder: 'Search for your address',
  expanded: false,
  position: 'topleft'
}).addTo(map);

searchControl.on('results', function (data) {
  for (let i = data.results.length - 1; i >= 0; i--) {
    const home = data.results[i].latlng;
    drawLine(home);
    map.setView(home, 19);
  }
});

// Put the result in a layer so that we can clear it
const result = L.layerGroup().addTo(map);

function drawLine(d) {
  result.clearLayers();
  const bahji = new L.LatLng(32.943529, 35.091834);
  const home = d;
  const A = L.marker(bahji, {draggable: false}).addTo(result);
  const B = L.marker(home, {draggable: true}).addTo(result)
    .bindPopup('You can reposition this marker. <br> The line points to <b>Bahjí</b>.').openPopup();

  const geodesic = L.geodesic([A.getLatLng(), B.getLatLng()], {
    weight: 7,
    opacity: 0.5,
    color: 'blue',
    steps: 50
  }).addTo(result);

  const vector = geodesic.geom.geodesic.inverse(B.getLatLng(), A.getLatLng());
  const {declination} = Geomag.field(B.getLatLng().lat, B.getLatLng().lng);
  const trueBearing = Number.isFinite(vector.initialBearing) ? vector.initialBearing.toFixed(0) : undefined;
  info.update(
    geodesic.statistics,
    magBearing(vector.initialBearing, declination),
    trueBearing,
    declination
  );

  // update the geodesic line when the B marker is dragged
  // also update the bearing and Geomag calculation
  B.on('drag', (e) => {
    geodesic.setLatLngs([A.getLatLng(), e.latlng])
    const vector = geodesic.geom.geodesic.inverse(e.latlng, A.getLatLng());
    const {declination} = Geomag.field(e.latlng.lat, e.latlng.lng);
    const trueBearing = Number.isFinite(vector.initialBearing) ? vector.initialBearing.toFixed(0) : undefined;
    info.update(
      geodesic.statistics,
      magBearing(vector.initialBearing, declination),
      trueBearing,
      declination
    );
  });
}

// Convert true bearing to magnetic bearing (subtract east declination, add west)
// and normalize the rounded result to [0, 359]
function magBearing(bearing, declination) {
  if (!Number.isFinite(bearing) || !Number.isFinite(declination)) {
    return undefined;
  }
  targetBearing = ((Math.round(bearing - declination) % 360) + 360) % 360;
  return targetBearing;
}

function onLocationFound(e) {
  const home = e.latlng;
  drawLine(home);

}

function onLocationError(/* e */) {
  const home = new L.LatLng(42.074481, -87.684267);
  drawLine(home);
  map.setView(home, 16);
  displayAlert(`<b>We were unable to access geolocation services on your device.</b><br>
    Please update your location permission settings or simply find your address using the search button on the upper left of the map.`);
}

// Auto detect user location if supported
map.on('locationfound', onLocationFound);
map.on('locationerror', onLocationError);
map.locate({setView: true, maxZoom: 16});

const info = {
  _div: document.querySelector('#map-info')
};
L.DomEvent.disableClickPropagation(info._div);
L.DomEvent.disableScrollPropagation(info._div);

info.update = function (stats, bearing, trueBearing, declination) {
  const distance = stats
    ? (stats.totalDistance > 10000)
      ? `${(stats.totalDistance / 1000).toFixed(0)} km / ${(stats.totalDistance / 1609.344).toFixed(0)} mi`
      : `${(stats.totalDistance).toFixed(0)} m`
    : 'invalid';
  const magneticBearing = bearing !== undefined ? `${bearing}°` : 'invalid';
  const displayedTrueBearing = trueBearing !== undefined ? `${trueBearing}°` : 'invalid';
  const magneticDeclination = Number.isFinite(declination) ? `${declination.toFixed(1)}°` : 'invalid';

  this._div.innerHTML = `<div class="info-grid">
    <div class="info-item"><h4>Distance</h4><p>${distance}</p></div>
    <div class="info-item"><h4>Magnetic Bearing</h4><p>${magneticBearing}</p></div>
    <div class="info-item"><h4>True Bearing</h4><p>${displayedTrueBearing}</p></div>
    <div class="info-item"><h4>Magnetic Declination</h4><p>${magneticDeclination}</p></div>
  </div>`;
};
info.update();


// on mobile hide menu on click
window.addEventListener('DOMContentLoaded', () => {
  // Collapse responsive navbar when toggler is visible
  const navbarToggler = document.body.querySelector('.navbar-toggler');
  const responsiveNavItems = [].slice.call(
    document.querySelectorAll('#navbarResponsive .nav-link')
  );
  responsiveNavItems.map(function (responsiveNavItem) {
    responsiveNavItem.addEventListener('click', () => {
      if (window.getComputedStyle(navbarToggler).display !== 'none') {
        navbarToggler.click();
      }
    });
  });

});

// Show alert message above map / compass tabs
function displayAlert(message) {
  document.querySelector('#alertMessage').innerHTML = [
    '<div class="alert alert-warning alert-dismissible" role="alert">',
    `   <div>${message}</div>`,
    '   <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>',
    '</div>'
  ].join('');

};

// Reload map tiles. Need to do this after the map has been hidden
function reloadMap() {
  map.invalidateSize();
};

// Compass stuff
const compassCircle = document.querySelector('.compass-circle');
const compassBtn = document.querySelector('#compass-tab');
const mapBtn = document.querySelector('#map-tab');
const triangle = document.querySelector('.triangle');
let magneticBearing;
const isIOS = (
  navigator.userAgent.match(/(iPod|iPhone|iPad)/) &&
  navigator.userAgent.match(/AppleWebKit/)
);

function initCompass() {
  compassBtn.addEventListener('click', startCompass);
  mapBtn.addEventListener('click', reloadMap);
}

function startCompass() {
  if (isIOS) {
    console.log('is IOS');
    DeviceOrientationEvent.requestPermission()
      .then((response) => {
        if (response === 'granted') {
          window.addEventListener('deviceorientation', compHandler, true);
        } else {
          alert('The requested permission must be allowed for the compass to function.');
        }
      })
      .catch(() => alert('DeviceOrientation not supported'));
  } else {
    window.addEventListener('deviceorientationabsolute', compHandler, true);
    window.addEventListener('compassneedscalibration', function () {
      alert('Compass needs calibrating! Wave your device in a figure-eight motion');
    });
  }
}

function compHandler(e) {
  magneticBearing = Math.round(e.webkitCompassHeading ?? Math.abs(e.alpha - 360));
  const relativeBearing = (360 + targetBearing - magneticBearing) % 360;
  compassCircle.style.transform = `translate(-50%, -50%) rotate(${relativeBearing}deg)`;

  if (relativeBearing < 5 || relativeBearing > 355) {
    triangle.style.opacity = 1;
  } else {
    triangle.style.opacity = 0;
  }
  let accurangeString = '';
  if (e.webkitCompassAccuracy) {
    if (e.webkitCompassAccuracy < 0) {
      accurangeString = '<br> Compass is not giving usable readings';
    } else {
      accurangeString = `<br> Compass Accuracy: ±${Math.round(e.webkitCompassAccuracy)}°`
    }
  }

  document.querySelector('#compassDetails').innerHTML = `<p>Current Magnetic Bearing: ${magneticBearing}° ${accurangeString} <br> Intended Bearing to Bahjí: ${targetBearing}°</p>`;
}

initCompass();
