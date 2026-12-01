import './animationControl.css';

export class AnimationControl {
    constructor(container) {
        this.playing = false;

        this.element = document.createElement('div');
        this.element.className = 'anim-controls';
        this.element.setAttribute('role', 'group');
        this.element.setAttribute('aria-label', 'Animation controls');
        this.element.innerHTML = `
          <input type="range" class="ac-slider" min="0" max="0" step="1" value="0" aria-label="Go to frame">
          <button type="button" class="ac-btn" data-action="previous" aria-label="Previous frame">&#9198;</button>
          <button type="button" class="ac-btn ac-play" data-action="toggle" aria-label="Play">&#9654;</button>
          <button type="button" class="ac-btn" data-action="next" aria-label="Next frame">&#9197;</button>
          <output class="ac-text" aria-label="Current frame"></output>
        `;
        container.appendChild(this.element);

        this.playButton = this.element.querySelector('[data-action="toggle"]');
        this.slider = this.element.querySelector('.ac-slider');
        this.text = this.element.querySelector('.ac-text');

        this.element.querySelector('[data-action="previous"]')
            .addEventListener('click', () => this.#emit('previous-frame'));
        this.element.querySelector('[data-action="next"]')
            .addEventListener('click', () => this.#emit('next-frame'));
        this.playButton
            .addEventListener('click', () => this.#emit(this.playing ? 'pause' : 'play'));

        // 'input' fires only for user interaction (mouse, touch or keyboard),
        // never when the value is set from code.
        this.slider.addEventListener('input', () => {
            this.#emit('seek', { frame: Number(this.slider.value) });
        });

        this.setNumFrames(0);
    }

    #emit(name, detail = null) {
        this.element.dispatchEvent(new CustomEvent(name, { bubbles: true, detail }));
    }

    setPlaying(isPlaying) {
        this.playing = Boolean(isPlaying);
        this.playButton.innerHTML = this.playing ? '&#9208;' : '&#9654;';
        this.playButton.setAttribute('aria-label', this.playing ? 'Pause' : 'Play');
    }

    getCurrentFrame() {
        return Number(this.slider.value);
    }

    setCurrentFrame(frame) {
        // The browser clamps the value to the slider's min/max.
        if (Number.isFinite(Number(frame))) this.slider.value = Math.round(frame);
    }

    setNumFrames(numFrames) {
        const n = Number.isFinite(Number(numFrames)) ? Math.max(0, Math.floor(numFrames)) : 0;
        this.slider.min = 0;
        this.slider.max = Math.max(0, n - 1);
        this.slider.value = Math.min(Number(this.slider.value), Math.max(0, n - 1));
        // With no frames, nothing can be played or navigated.
        for (const control of this.element.querySelectorAll('button, input')) {
            control.disabled = n === 0;
        }
    }

    setText(text) {
        this.text.textContent = text == null ? '' : String(text);
    }

    destroy() {
        this.element.remove();
    }
}