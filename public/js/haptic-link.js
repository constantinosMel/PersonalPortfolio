// Reads a haptic out of a HapticSync link (kmeletiou.me/hs?h=…). The whole haptic is in the link.
// Same format as HapticsBuilder/HapticsBuilder/Models/HapticLink.swift: change both together.

const LIMITS = { characters: 6000, events: 2000, seconds: 600 };

export async function readHaptic(text) {
    if (!text || text.length > LIMITS.characters || !/^[A-Za-z0-9_-]+$/.test(text)) throw new Error('damaged');
    const data = Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
    let bytes = data.subarray(1);
    if (data[0] === 2) {
        const plain = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
        bytes = new Uint8Array(await new Response(plain).arrayBuffer());
    } else if (data[0] !== 1) {
        throw new Error('newer version');
    }

    let position = 0;
    const byte = () => { if (position >= bytes.length) throw new Error('damaged'); return bytes[position++]; };
    const varint = () => {
        let value = 0;
        for (let shift = 0; shift < 28; shift += 7) {
            const next = byte();
            value |= (next & 0x7f) << shift;
            if (!(next & 0x80)) return value;
        }
        throw new Error('damaged');
    };
    const seconds = () => { const s = varint() / 1000; if (s > LIMITS.seconds) throw new Error('damaged'); return s; };
    const unit = () => Math.min(byte() / 200, 1);

    const nameLength = byte();
    if (nameLength > bytes.length - position) throw new Error('damaged');
    const name = new TextDecoder().decode(bytes.subarray(position, position += nameLength)).replace(/[\u0000-\u001f\u007f]/g, '').trim();
    let duration = seconds();
    const count = varint();
    if (count < 1 || count > LIMITS.events) throw new Error('damaged');
    const events = [];
    let time = 0;
    for (let i = 0; i < count; i++) {
        const flags = byte();
        time += seconds();
        const event = { time, continuous: !!(flags & 1), intensity: unit(), sharpness: unit(), duration: 0,
            sustained: !(flags & 2), attack: 0, decay: 0, release: 0, fadeIn: 0, fadeOut: 0 };
        if (event.continuous) event.duration = seconds();
        if (flags & 4) { event.attack = unit(); event.decay = unit(); event.release = unit(); }
        if (flags & 8) { event.fadeIn = unit(); event.fadeOut = Math.min(unit(), 1 - event.fadeIn); }
        if (flags & 16) byte();
        events.push(event);
        duration = Math.max(duration, time + event.duration);
    }
    return { name, duration: Math.max(duration, 0.1), events };
}
