let musicInterval: NodeJS.Timeout | null = null;
let musicCtx: AudioContext | null = null;

export const playMusic = (start: boolean) => {
  if (!start) {
    if (musicInterval) clearInterval(musicInterval);
    if (musicCtx) musicCtx.close();
    musicInterval = null;
    musicCtx = null;
    return;
  }

  if (musicInterval) return; // Already playing

  try {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) return;
    musicCtx = new AudioContext();

    const playNote = (freq: number, time: number, duration: number) => {
      if (!musicCtx) return;
      const osc = musicCtx.createOscillator();
      const gain = musicCtx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, time);
      gain.gain.setValueAtTime(0.1, time);
      gain.gain.exponentialRampToValueAtTime(0.01, time + duration);
      osc.connect(gain);
      gain.connect(musicCtx.destination);
      osc.start(time);
      osc.stop(time + duration);
    };

    const playMelody = () => {
      if (!musicCtx) return;
      const now = musicCtx.currentTime;
      // Upbeat celebratory melody
      const notes = [
        { f: 523.25, t: 0, d: 0.1 }, // C5
        { f: 659.25, t: 0.2, d: 0.1 }, // E5
        { f: 783.99, t: 0.4, d: 0.1 }, // G5
        { f: 1046.50, t: 0.6, d: 0.3 }, // C6
      ];
      notes.forEach(n => playNote(n.f, now + n.t, n.d));
    };

    playMelody();
    musicInterval = setInterval(playMelody, 1200);
  } catch (e) {
    console.error("Music playback failed", e);
  }
};

export const playSound = (type: 'hit' | 'defend' | 'cheer') => {
  try {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();

    if (type === 'hit') {
      // Bat crack: sharp attack, quick decay
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(800, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.1);
      
      gain.gain.setValueAtTime(1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.1);
    } else if (type === 'defend') {
      // Dull thud
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(150, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(50, ctx.currentTime + 0.1);
      
      gain.gain.setValueAtTime(0.5, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.1);
    } else if (type === 'cheer') {
      // White noise burst with envelope for crowd cheer
      const bufferSize = ctx.sampleRate * 2; // 2 seconds
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1000;
      
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 0.5);
      gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 2);
      
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      
      noise.start();
    }
  } catch (e) {
    console.error("Audio playback failed", e);
  }
};
