// Reads a published HapticSync community haptic (kmeletiou.me/hs?c=<id>), when its maker allowed a public link.
// Server side: HapticsBuilder/web/functions (communityHaptic). The pattern becomes the same shape as haptic-link.js.

const SOURCE = 'https://us-central1-hapticsync-eda1f.cloudfunctions.net/communityHaptic';
const within01 = value => Math.min(Math.max(Number(value) || 0, 0), 1);

/** An .ahap pattern's haptic events. */
export function readPattern(ahap) {
    const events = [];
    for (const { Event: event } of ahap?.Pattern ?? []) {
        if (!event || !['HapticTransient', 'HapticContinuous'].includes(event.EventType) || !(event.Time >= 0)) continue;
        const continuous = event.EventType === 'HapticContinuous';
        const set = Object.fromEntries((event.EventParameters ?? []).map(p => [p.ParameterID, p.ParameterValue]));
        events.push({ time: event.Time, continuous, duration: continuous ? Math.max(Number(event.EventDuration ?? 0.1) || 0, 0) : 0,
            intensity: within01(set.HapticIntensity ?? 1), sharpness: within01(set.HapticSharpness ?? 0.5), sustained: (set.Sustained ?? 1) > 0.5,
            attack: within01(set.AttackTime), decay: within01(set.DecayTime), release: within01(set.ReleaseTime), fadeIn: 0, fadeOut: 0 });
    }
    return events.sort((a, b) => a.time - b.time);
}

/** The haptic, or null when it isn't public (any more). */
export async function readCommunityHaptic(id, source = SOURCE) {
    if (!/^[A-Za-z0-9-]{20,40}$/.test(id)) return null;
    const response = await fetch(`${source}?id=${encodeURIComponent(id)}&pattern=1`);
    if (response.status === 404) return null;
    if (!response.ok) throw new Error(`Answered ${response.status}`);
    const { title, author, files, pattern } = await response.json();
    const events = readPattern(pattern);
    if (!events.length) return null;
    return { name: title, author, audio: files.audio?.url ?? null, events,
        // The same sound from an address this page may read, for its waveform
        audioData: files.audio ? `${source}?id=${encodeURIComponent(id)}&audio=1` : null,
        duration: Math.max(...events.map(e => e.time + e.duration), 0.1) };
}
