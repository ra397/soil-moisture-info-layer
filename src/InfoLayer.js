const { OverlayView } = await google.maps.importLibrary('maps');

export class InfoLayer extends OverlayView {
    constructor(map) {
        super();
        this.items = new Map();
        this.setMap(map);
    }

    onAdd() {
        this.container = document.createElement('div');
        this.getPanes().floatPane.appendChild(this.container);
        this.items.forEach(({ el }) => this.container.appendChild(el));
    }

    onRemove() {
        this.container.remove();
        this.container = null;
    }

    draw() {
        const proj = this.getProjection();
        if (!proj) return;
        this.items.forEach(({ el, pos }) => {
            const p = proj.fromLatLngToDivPixel(pos);
            el.style.left = p.x + 'px';
            el.style.top = p.y + 'px';
        });
    }

    add(id, lat, lng, content) {
        this.remove(id);
        const el = document.createElement('div');
        el.style.position = 'absolute';
        el.style.transform = 'translate(-50%, -100%)'; // anchor bottom-center on the point
        if (typeof content === 'string') el.innerHTML = content;
        else el.appendChild(content);
        google.maps.OverlayView.preventMapHitsAndGesturesFrom(el); // clicks/scroll stay in your HTML
        this.items.set(id, { el, pos: new google.maps.LatLng(lat, lng) });
        if (this.container) {
            this.container.appendChild(el);
            this.draw();
        }
    }

    remove(id) {
        const item = this.items.get(id);
        if (!item) return;
        item.el.remove();
        this.items.delete(id);
    }

    removeAll() {
        this.items.forEach(({ el }) => el.remove());
        this.items.clear();
    }

    destroy() {
        this.removeAll();
        this.setMap(null);
    }
}