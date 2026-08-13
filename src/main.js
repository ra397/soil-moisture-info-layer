import { setOptions, importLibrary } from "@googlemaps/js-api-loader";

setOptions({ key: 'AIzaSyDgaNWOMekRyGIxLp4WBm1RFHoLQOOkSvc' });

const libs = ['maps', 'marker'];
await Promise.all(libs.map(lib => importLibrary(lib)));

const mapEl = document.getElementById('map');

export const map = new google.maps.Map(mapEl, {
    center: { lat: 42.0656, lng: -93.38978 },
    zoom: 8,
    minZoom: 5,
    maxZoom: 18,
    clickableIcons: false,
    streetViewControl: false,
    cameraControl: false,
    fullscreenControl: false,
    mapTypeControl: false,
});