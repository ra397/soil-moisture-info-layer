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

map.setMapTypeId('roadmap');
map.setOptions({
    styles: [
        {
            "featureType": "administrative",
            "elementType": "labels.text.fill",
            "stylers": [{ "color": "#6b6b6b" }]
        },
        {
            "featureType": "landscape",
            "elementType": "all",
            "stylers": [{ "color": "#f2f2f2" }, { "visibility": "on" }]
        },
        {
            "featureType": "poi",
            "elementType": "all",
            "stylers": [{ "visibility": "off" }]
        },
        {
            "featureType": "road",
            "elementType": "all",
            "stylers": [{ "saturation": -100 }, { "lightness": 45 }]
        }, {
            "featureType": "road.highway",
            "elementType": "all",
            "stylers": [{ "visibility": "simplified" }]
        }, {
            "featureType": "road.arterial",
            "elementType": "labels.icon",
            "stylers": [{ "visibility": "off" }]
        }, {
            "featureType": "transit",
            "elementType": "all",
            "stylers": [{ "visibility": "off" }]
        }, {
            "featureType": "water",
            "elementType": "all",
            "stylers": [{ "color": "#46bcec" }, { "visibility": "on" }]
        }]
});