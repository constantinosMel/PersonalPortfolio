// A line that follows a haptic's sound across its timeline (haptic-timeline.js), with the sound's waveform below it on the
// same time scale. Drag or tap the drawing to choose where to play from. The page's <audio> does the playing.

const POINTS = 240;

/** The sound's length in seconds, or 0 when it can't be played. Some browsers only find out once it plays. */
export function soundLength(audio) {
    return new Promise(resolve => {
        const done = () => resolve(Number.isFinite(audio.duration) ? audio.duration : 0);
        if (audio.readyState > 0) return done();
        audio.addEventListener('loadedmetadata', done, { once: true });
        audio.addEventListener('error', done, { once: true });
    });
}

/** How loud the sound is along its length, 0...1. */
export function loudness(samples, points = POINTS) {
    const size = Math.max(1, Math.ceil(samples.length / points)), levels = [];
    for (let start = 0; start < samples.length; start += size) {
        const end = Math.min(start + size, samples.length);
        let sum = 0;
        for (let i = start; i < end; i++) sum += samples[i] * samples[i];
        levels.push(Math.sqrt(sum / (end - start)));
    }
    const loudest = levels.reduce((a, b) => Math.max(a, b), 0);
    return loudest ? levels.map(level => level / loudest) : levels;
}

/** `length` is what the timeline's right end stands for, in seconds. */
export function followSound(stage, audio, length) {
    const track = stage.querySelector('.timeline-track'), line = track.firstElementChild;
    track.hidden = false;
    stage.classList.add('playable');

    const show = () => { line.style.left = `${Math.min(audio.currentTime / length, 1) * 100}%`; };
    let frame = 0;
    const follow = () => { show(); frame = audio.paused ? 0 : requestAnimationFrame(follow); };
    audio.addEventListener('play', () => { if (!frame) follow(); });
    for (const event of ['pause', 'seeking', 'seeked', 'timeupdate', 'ended']) audio.addEventListener(event, show);
    show();

    let dragging = false;
    const seek = event => {
        const box = track.getBoundingClientRect();
        const time = Math.min(Math.max((event.clientX - box.left) / box.width, 0), 1) * length;
        audio.currentTime = Math.min(time, audio.duration || time);
        show();
    };
    stage.addEventListener('pointerdown', event => {
        if (event.button) return;
        dragging = true;
        stage.setPointerCapture(event.pointerId);
        seek(event);
    });
    stage.addEventListener('pointermove', event => { if (dragging) seek(event); });
    for (const event of ['pointerup', 'pointercancel']) stage.addEventListener(event, () => { dragging = false; });
}

export async function drawWaveform(stage, address, length) {
    const response = await fetch(address);
    if (!response.ok) throw new Error(`Answered ${response.status}`);
    const sound = await new OfflineAudioContext(1, 1, 22050).decodeAudioData(await response.arrayBuffer());
    const levels = loudness(sound.getChannelData(0));
    const width = sound.duration / length * 1000;
    const at = (i, side) => `${(i / Math.max(levels.length - 1, 1) * width).toFixed(1)},${(50 + side * Math.max(levels[i] * 46, 1)).toFixed(1)}`;
    const top = levels.map((_, i) => at(i, -1)), bottom = levels.map((_, i) => at(i, 1)).reverse();
    const waveform = stage.querySelector('.timeline-waveform');
    waveform.querySelector('path').setAttribute('d', `M${[...top, ...bottom].join('L')}Z`);
    waveform.removeAttribute('hidden');
}
