/** Daktilonun sesleri; dosyadan çalınmaz, tarayıcıda üretilir. */
export type KeySound = { strike: (isWide: boolean) => void; bell: () => void; comeBack: () => void; close: () => void };

export function createKeySound(): KeySound {
  const context = new AudioContext();
  const master = new GainNode(context, { gain: 0.35 });
  master.connect(context.destination);
  const buffer = context.createBuffer(1, context.sampleRate / 4, context.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let index = 0; index < samples.length; index += 1) samples[index] = Math.random() * 2 - 1;

  const fade = (from: number, at: number, length: number) => {
    const gain = new GainNode(context, { gain: 0 });
    gain.gain.setValueAtTime(from, at);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
    gain.connect(master);
    return gain;
  };
  const tap = (at: number, frequency: number, volume: number, length: number) => {
    const source = new AudioBufferSourceNode(context, { buffer });
    source
      .connect(new BiquadFilterNode(context, { type: "bandpass", frequency, Q: 1.1 }))
      .connect(fade(volume, at, length));
    source.start(at, Math.random() * 0.15, length);
  };
  const thud = (at: number, frequency: number, volume: number, length: number) => {
    const tone = new OscillatorNode(context, { frequency });
    tone.connect(fade(volume, at, length));
    tone.start(at);
    tone.stop(at + length);
  };

  return {
    strike: (isWide) => {
      const at = context.currentTime;
      const change = 0.9 + Math.random() * 0.2;
      tap(at, (isWide ? 900 : 2300) * change, isWide ? 0.5 : 0.75, 0.035);
      tap(at + 0.012, 4200 * change, 0.3, 0.018);
      thud(at, (isWide ? 95 : 150) * change, 0.4, 0.05);
    },
    bell: () => {
      const at = context.currentTime;
      thud(at, 2093, 0.22, 0.9);
      thud(at, 5274, 0.06, 0.5);
    },
    comeBack: () => {
      const at = context.currentTime;
      for (let tooth = 0; tooth < 11; tooth += 1) tap(at + tooth * 0.017, 1500 + tooth * 60, 0.22, 0.014);
      thud(at + 0.2, 110, 0.45, 0.07);
      tap(at + 0.2, 1100, 0.4, 0.04);
    },
    close: () => void context.close(),
  };
}
