// Draws a haptic's events (from haptic-link.js) as a timeline: taps are pins, continuous events are filled shapes.
// Shapes follow the app: exact fades (HapticPatternBuilder.swift) and Apple's envelope (HapticEventModel.swift).

// `full` is the shared haptic's page and the pattern pages; `small` is the cards. tools/hapticsync-patterns draws both
// into the static pages, so a change here needs a new build there.
export const LAYOUTS = {
    full: { height: 156, left: 52, right: 14, top: 16, bottom: 28, edge: 10, tick: 54, label: 20, pin: 1, scale: true, id: '' },
    small: { height: 104, left: 12, right: 12, top: 18, bottom: 24, edge: 8, tick: 46, label: 16, pin: 0.8, scale: false, id: 'small-' },
};
const STEPS = [0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200];

const node = (name, attributes = {}, text) => {
    const element = document.createElementNS('http://www.w3.org/2000/svg', name);
    for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
    if (text !== undefined) element.textContent = text;
    return element;
};
const percent = value => `${Math.round(value * 100)}%`;
const seconds = value => `${Number(value.toFixed(value < 0.1 ? 3 : 2))} s`;
const count = (number, one, many) => `${number} ${number === 1 ? one : many}`;
const envelopeSeconds = value => 0.02 * 256 ** value;

/// A continuous event's strength as [seconds from its start, share of its intensity].
export function shape(event) {
    const length = event.duration;
    if (event.fadeIn > 0.001 || event.fadeOut > 0.001) {
        return [[0, event.fadeIn > 0.001 ? 0 : 1], [length * event.fadeIn, 1], [length * (1 - event.fadeOut), 1], [length, event.fadeOut > 0.001 ? 0 : 1]];
    }
    const attack = event.attack > 0 ? envelopeSeconds(event.attack) : 0;
    const reached = attack > length ? length / attack : 1;
    const points = attack > 0 ? [[0, 0], [Math.min(attack, length), reached]] : [[0, 1]];
    if (event.sustained) {
        points.push([length, reached]);
        const ringsOn = envelopeSeconds(event.release) - 0.04;
        if (ringsOn > 0) points.push([length + ringsOn, 0]);
    } else if (attack < length) {
        const decay = Math.max(0.02, envelopeSeconds(event.decay));
        const end = Math.min(length, attack + decay);
        points.push([end, 1 - (end - attack) / decay]);
    }
    return points;
}

/// Attack and decay lengths are the app's estimates, so those outlines are dashed, as in the app.
const isEstimate = event => event.continuous && !(event.fadeIn > 0.001 || event.fadeOut > 0.001)
    && (event.attack > 0 || event.release > 0 || !event.sustained);

/// What the drawing needs, and how to say it in words.
export function measure(haptic) {
    const taps = haptic.events.filter(event => !event.continuous);
    const holds = haptic.events.filter(event => event.continuous).map(event => ({ ...event, points: shape(event) }));
    const end = Math.max(haptic.duration, ...holds.map(event => event.time + event.points.at(-1)[0]));
    const single = haptic.events.length === 1 && taps.length === 1;
    return {
        taps, holds, end, single,
        words: { taps: count(taps.length, 'tap', 'taps'), holds: `${holds.length} continuous`, length: seconds(end) },
    };
}

export function showTimeline(figure, haptic) {
    const measured = measure(haptic);
    const { taps, holds, single, words } = measured;

    const key = figure.querySelector('.timeline-key');
    const add = (kind, text) => {
        const item = document.createElement('span');
        if (kind) item.className = kind;
        item.textContent = text;
        key.append(item);
    };
    if (taps.length) add('key-tap', words.taps);
    if (holds.length) add('key-hold', words.holds);
    if (!single) {
        add('timeline-length', words.length);
        figure.setAttribute('aria-label', `The haptic's timeline, ${words.length} long`);
    }
    figure.querySelector('.timeline-note').hidden = !holds.some(isEstimate);

    // The same information as text, for screen readers
    const list = figure.querySelector('ol');
    for (const event of haptic.events.slice(0, 60)) {
        const item = document.createElement('li');
        const faded = [event.fadeIn > 0.001 && 'fades in', event.fadeOut > 0.001 && 'fades out'].filter(event.continuous ? Boolean : () => false);
        item.textContent = [
            event.continuous ? `Continuous from ${seconds(event.time)} to ${seconds(event.time + event.duration)}` : `Tap at ${seconds(event.time)}`,
            `intensity ${percent(event.intensity)}`, `sharpness ${percent(event.sharpness)}`, ...faded
        ].join(', ');
        list.append(item);
    }
    if (haptic.events.length > 60) {
        const more = document.createElement('li');
        more.textContent = `And ${haptic.events.length - 60} more`;
        list.append(more);
    }

    const svg = figure.querySelector('svg');
    let drawn = 0;
    const draw = () => {
        const width = Math.round(svg.parentElement.clientWidth);
        if (!width || width === drawn) return;
        drawn = width;
        svg.setAttribute('viewBox', `0 0 ${width} ${LAYOUTS.full.height}`);
        svg.replaceChildren(gradients(), ...drawing(width, measured));
    };
    figure.hidden = false;
    draw();
    new ResizeObserver(draw).observe(svg.parentElement);
}

/// The colours the drawings use. A page needs them once per layout.
export function gradients(layout = LAYOUTS.full) {
    const defs = node('defs');
    const stops = (gradient, color, first, last) => {
        gradient.append(node('stop', { offset: 0, 'stop-color': color, 'stop-opacity': first }), node('stop', { offset: 1, 'stop-color': color, 'stop-opacity': last }));
        defs.append(gradient);
    };
    const down = { gradientUnits: 'userSpaceOnUse', x1: 0, x2: 0, y1: layout.top, y2: layout.height - layout.bottom };
    stops(node('linearGradient', { id: `${layout.id}hold-fill`, ...down }), '#4a8df0', 0.5, 0.12);
    stops(node('linearGradient', { id: `${layout.id}tap-stem`, ...down }), '#0fb5ae', 1, 0.45);
    stops(node('radialGradient', { id: `${layout.id}tap-glow` }), '#0fb5ae', 0.38, 0);
    return defs;
}

export function drawing(width, { taps, holds, end, single }, layout = LAYOUTS.full) {
    const { left, right, top: peak, pin } = layout;
    const base = layout.height - layout.bottom;
    const y = intensity => base - intensity * (base - peak);
    // Pins at the first and last moment stay clear of the edges
    const from = left + layout.edge, to = width - right - 6;
    const x = single ? () => Math.round(width / 2) : time => from + time / end * (to - from);
    const color = name => `url(#${layout.id}${name})`;
    const parts = [];

    for (const level of [1, 0.5, 0]) {
        const line = Math.round(y(level)) + 0.5;
        parts.push(node('line', { class: level ? 'grid' : 'axis', x1: left, x2: width - right, y1: line, y2: line }));
        if (layout.scale) parts.push(node('text', { x: left - 8, y: line + 4, 'text-anchor': 'end' }, percent(level)));
    }

    const mark = (time, label, anchor = 'middle') => {
        const at = Math.round(x(time)) + 0.5;
        parts.push(node('line', { class: 'axis', x1: at, x2: at, y1: base, y2: base + 5 }));
        parts.push(node('text', { class: 'time', x: at, y: base + layout.label, 'text-anchor': anchor }, label));
    };
    if (single) {
        mark(taps[0].time, seconds(taps[0].time));
    } else {
        const step = STEPS.find(size => size / end * (to - from) >= layout.tick) ?? end;
        const digits = Math.max(0, Math.ceil(-Math.log10(step) - 1e-9));
        for (let i = 0; i * step <= end + 1e-6; i++) {
            const nearEdge = x(i * step) > width - 18;
            mark(i * step, i ? `${(i * step).toFixed(digits)} s` : '0 s', nearEdge ? 'end' : 'middle');
        }
    }

    for (const event of holds) {
        const points = event.points.map(([time, share]) => `${x(event.time + time).toFixed(2)},${y(event.intensity * share).toFixed(2)}`);
        const start = x(event.time).toFixed(2), stop = x(event.time + event.points.at(-1)[0]).toFixed(2);
        const line = `M${start},${base}L${points.join('L')}L${stop},${base}`;
        parts.push(node('path', { class: 'hold', fill: color('hold-fill'), d: `${line}Z` }));
        parts.push(node('path', { class: isEstimate(event) ? 'hold-line estimate' : 'hold-line', d: line }));
    }

    // Closer taps get slimmer pins, so a fast roll still shows every one
    const places = taps.map(event => x(event.time));
    const gaps = places.slice(1).map((place, i) => place - places[i]).sort((a, b) => a - b);
    const gap = gaps.length ? gaps[gaps.length >> 1] : Infinity;
    const radius = single ? 6 * pin : Math.min(5 * pin, Math.max(1, gap * 0.38));
    const stem = single ? 4 * pin : Math.min(2.5, Math.max(0.75, gap * 0.3));
    if (single) parts.push(node('circle', { cx: places[0], cy: y(taps[0].intensity), r: 34 * pin, fill: color('tap-glow') }));
    taps.forEach((event, i) => {
        const top = y(event.intensity);
        parts.push(node('line', { class: 'tap', stroke: color('tap-stem'), x1: places[i], x2: places[i], y1: base, y2: top, 'stroke-width': stem }));
        parts.push(node('circle', { class: 'tap-head', cx: places[i], cy: top, r: radius, 'stroke-width': radius > 3 ? 2 : 0 }));
    });
    if (single) {
        // Beside the pin's head, but clear of the baseline when the tap is weak
        const top = Math.min(y(taps[0].intensity), base - 40), side = places[0] + 18 * pin;
        parts.push(node('text', { class: 'value', x: side, y: top + 14 }, `${percent(taps[0].intensity)} intensity`));
        if (layout.scale) parts.push(node('text', { x: side, y: top + 31 }, `${percent(taps[0].sharpness)} sharpness`));
    }
    return parts;
}
