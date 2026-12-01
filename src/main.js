import { map } from "./map.js";
import { AnimationControl } from "./animationControl.js";
import { InfoLayer } from "./InfoLayer.js";
import { getHSList, fetchSoilData } from "./api.js";

const FRAME_INTERVAL_MS = 800;

// Surface moisture color scale (dry -> wet). Values outside [0, 50] are clamped
// for coloring; negative readings are treated as sensor errors (see isValid).
const SCALE_MIN = 0;
const SCALE_MAX = 50;
const COLOR_STOPS = [
    [0.00, [140, 81, 10]],   // dry: brown
    [0.25, [216, 179, 101]],
    [0.50, [246, 232, 195]],
    [0.75, [90, 180, 172]],
    [1.00, [1, 102, 94]],    // wet: teal
];

const playerEl = document.getElementById("player");
const animationControl = new AnimationControl(playerEl);

const [hsList, soilData] = await Promise.all([getHSList(), fetchSoilData()]);

// ifis_id -> station, built once so each lookup is O(1).
const stationsById = new Map(hsList.map(hs => [hs.ifis_id, hs]));

function getLocationById(id) {
    const hs = stationsById.get(Number(id));
    return hs ? { lat: hs.lat, lng: hs.lng } : null;
}

// One frame per day, sorted by date: { date, readings: { [id]: { surface, deep } } }
const frames = soilData
    .flatMap(entry => Object.entries(entry))
    .map(([date, readings]) => ({ date, readings }))
    .sort((a, b) => a.date.localeCompare(b.date));

// ---- Color helpers ---------------------------------------------------------

function isValid(value) {
    return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

function colorFor(value) {
    const t = Math.min(1, Math.max(0, (value - SCALE_MIN) / (SCALE_MAX - SCALE_MIN)));
    for (let i = 1; i < COLOR_STOPS.length; i++) {
        const [t1, c1] = COLOR_STOPS[i];
        if (t <= t1) {
            const [t0, c0] = COLOR_STOPS[i - 1];
            const f = (t - t0) / (t1 - t0);
            return c0.map((c, k) => Math.round(c + (c1[k] - c) * f));
        }
    }
    return COLOR_STOPS[COLOR_STOPS.length - 1][1];
}

// function textColorFor([r, g, b]) {
//     // Perceived luminance; dark text on light backgrounds.
//     return (0.299 * r + 0.587 * g + 0.114 * b) > 150 ? '#1d2330' : '#fff';
// }

// ---- Markers (created once, updated per frame) -----------------------------

const layer = new InfoLayer(map);
const markers = new Map(); // id -> element

const allStationIds = new Set(frames.flatMap(f => Object.keys(f.readings)));
for (const id of allStationIds) {
    const loc = getLocationById(id);
    if (!loc) {
        console.warn(`No location for soil station ${id}; skipping.`);
        continue;
    }
    const el = document.createElement('div');
    el.className = 'sm-tag';
    layer.add(id, loc.lat, loc.lng, el);
    markers.set(id, el);
}

function render(frameIndex) {
    const frame = frames[frameIndex];
    if (!frame) return;

    animationControl.setText(frame.date);

    for (const [id, el] of markers) {
        const reading = frame.readings[id];
        const hs = stationsById.get(Number(id));
        const name = hs?.town ?? `Station ${id}`;

        if (reading && isValid(reading.surface)) {
            const rgb = colorFor(reading.surface);
            el.textContent = reading.surface.toFixed(1);
            el.style.setProperty('--tag-bg', `rgb(${rgb.join(',')})`);
            el.classList.remove('sm-tag--nodata');
            el.title = `${name} (${id})`;
        } else {
            el.textContent = '–';
            el.style.removeProperty('--tag-bg');
            el.style.removeProperty('color');
            el.classList.add('sm-tag--nodata');
            el.title = `${name} (${id})\n${frame.date}\nNo valid surface reading`;
        }
    }
}

// ---- Playback ---------------------------------------------------------------

let timer = null;

function goToFrame(index) {
    animationControl.setCurrentFrame(index); // slider clamps to [0, n-1]
    render(animationControl.getCurrentFrame());
}

function play() {
    if (timer || frames.length < 2) return;
    animationControl.setPlaying(true);
    timer = setInterval(() => {
        const next = (animationControl.getCurrentFrame() + 1) % frames.length;
        goToFrame(next);
    }, FRAME_INTERVAL_MS);
}

function pause() {
    clearInterval(timer);
    timer = null;
    animationControl.setPlaying(false);
}

playerEl.addEventListener('play', play);
playerEl.addEventListener('pause', pause);

playerEl.addEventListener('seek', (e) => {
    goToFrame(e.detail.frame);
});

playerEl.addEventListener('previous-frame', () => {
    goToFrame(animationControl.getCurrentFrame() - 1);
});

playerEl.addEventListener('next-frame', () => {
    goToFrame(animationControl.getCurrentFrame() + 1);
});

// ---- Legend -----------------------------------------------------------------

function buildLegend() {
    const gradient = COLOR_STOPS
        .map(([t, rgb]) => `rgb(${rgb.join(',')}) ${t * 100}%`)
        .join(', ');
    const legend = document.createElement('div');
    legend.id = 'legend';
    legend.innerHTML = `
      <div class="legend-title">Surface soil moisture</div>
      <div class="legend-bar" style="background: linear-gradient(to right, ${gradient})"></div>
      <div class="legend-labels"><span>${SCALE_MIN} (dry)</span><span>${SCALE_MAX}+ (wet)</span></div>
      <div class="legend-nodata"><span class="sm-tag sm-tag--nodata">–</span> no data</div>
    `;
    document.body.appendChild(legend);
}

// ---- Start ------------------------------------------------------------------

buildLegend();
animationControl.setNumFrames(frames.length);
goToFrame(frames.length - 1); // start on the most recent day