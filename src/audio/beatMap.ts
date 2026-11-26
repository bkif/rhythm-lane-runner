export interface BeatNote {
  lane: number; // 0..3
  timeSec: number;
  hit: boolean;
}

export function generateBeatMap(bpm = 120, bars = 8): BeatNote[] {
  const beatSec = 60 / bpm;
  const notes: BeatNote[] = [];
  for (let i = 0; i < bars * 4; i++) {
    notes.push({
      lane: (i * 3 + 1) % 4,
      timeSec: 1.0 + i * beatSec,
      hit: false,
    });
  }
  return notes;
}

export function playSynthTick(ctx: AudioContext, freq = 440): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sawtooth";
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.08, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.13);
}
