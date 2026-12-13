// Feel: floating damage numbers, screen shake, card flight and a tiny
// WebAudio synth — no audio files, every sound is two oscillators.

let audioCtx = null;
export function sound(kind) {
  try {
    audioCtx ??= new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const t = audioCtx.currentTime;
    const notes = {
      play: [520, 780], hit: [180, 90], block: [300, 240], hurt: [140, 70],
      draw: [660, 880], win: [523, 659, 784], lose: [392, 311, 233],
      coin: [988, 1319], click: [440, 440],
    }[kind] ?? [440];
    notes.forEach((freq, i) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = kind === 'hit' || kind === 'hurt' ? 'sawtooth' : 'sine';
      osc.frequency.setValueAtTime(freq, t + i * 0.07);
      gain.gain.setValueAtTime(0.08, t + i * 0.07);
      gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.07 + 0.16);
      osc.connect(gain).connect(audioCtx.destination);
      osc.start(t + i * 0.07);
      osc.stop(t + i * 0.07 + 0.18);
    });
  } catch { /* sound is decoration; never break the game for it */ }
}

export function floatText(anchorEl, text, className = '') {
  if (!anchorEl) return;
  const stage = document.getElementById('stage');
  const a = anchorEl.getBoundingClientRect();
  const s = stage.getBoundingClientRect();
  const scale = s.width / 1280;
  const el = document.createElement('div');
  el.className = `floater ${className}`;
  el.textContent = text;
  el.style.left = `${(a.left - s.left) / scale + a.width / scale / 2}px`;
  el.style.top = `${(a.top - s.top) / scale + 6}px`;
  stage.appendChild(el);
  setTimeout(() => el.remove(), 1150);
}

export function shake(el, strength = 1) {
  if (!el) return;
  el.classList.remove('shake');
  void el.offsetWidth;
  el.style.setProperty('--shake', `${6 * strength}px`);
  el.classList.add('shake');
}

export function flash(el) {
  if (!el) return;
  el.classList.remove('flash');
  void el.offsetWidth;
  el.classList.add('flash');
}
