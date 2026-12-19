export const settings = {
  soundEnabled: "On",
  musicEnabled: "On",
  vibration: "Off",
  notifications: "On",
  bubbles: "On",
  jobs: "On",
  dirt: "On",
  difficulty: "Cozy",
  reducedEffects: "Off",
  quality:
    typeof matchMedia !== "undefined" && matchMedia("(pointer: coarse)").matches
      ? "Low"
      : "Auto",
  alerts: "On",
  sensitivity: 50,
  battery: "Off",
  master: 85,
  brightness: 55,
  music: 40,
  effects: 60,
  window: 1.5,
};
try {
  Object.assign(
    settings,
    JSON.parse(
      localStorage.getItem("ohpets.options9") ??
        localStorage.getItem("ohpets.options8") ??
        localStorage.getItem("ohpets.options7") ??
        localStorage.getItem("ohpets.options") ??
        "{}",
    ),
  );
} catch {}
const options = {
  soundEnabled: ["On", "Off"],
  musicEnabled: ["On", "Off"],
  vibration: ["On", "Off"],
  notifications: ["On", "Off"],
  bubbles: ["On", "Off"],
  jobs: ["On", "Off"],
  dirt: ["On", "Off"],
  difficulty: ["Cozy", "Realistic", "Challenge"],
  reducedEffects: ["Off", "On"],
  alerts: ["On", "Off"],
  quality: ["Auto", "Low", "Medium", "High"],
  battery: ["Off", "On"],
  window: [1.5, 2, 3, 1],
  music: [0, 20, 40, 60, 80, 100],
  effects: [0, 20, 40, 60, 80, 100],
};
export function configure(k: string) {
  const list: unknown[] = options[k as keyof typeof options];
  Object.assign(settings, {
    [k]: list[
      (list.indexOf(settings[k as keyof typeof settings]) + 1) % list.length
    ],
  });
  mix();
  try {
    localStorage.setItem("ohpets.options9", JSON.stringify(settings));
  } catch {}
}
let ac: AudioContext | undefined,
  step = 0;
let master: GainNode, musicBus: GainNode, effectsBus: GainNode;
export function mix() {
  if (!ac) return;
  for (const [bus, v] of [
    [master, settings.master],
    [musicBus, settings.musicEnabled === "On" ? settings.music : 0],
    [effectsBus, settings.soundEnabled === "On" ? settings.effects : 0],
  ] as const)
    bus.gain.setTargetAtTime(v / 100, ac.currentTime, 0.025);
}
function audio() {
  if (!ac) {
    ac = new AudioContext();
    const limiter = ac.createDynamicsCompressor();
    limiter.threshold.value = -12;
    limiter.ratio.value = 10;
    limiter.attack.value = 0.003;
    master = ac.createGain();
    musicBus = ac.createGain();
    effectsBus = ac.createGain();
    musicBus.connect(master);
    effectsBus.connect(master);
    master.connect(limiter).connect(ac.destination);
    mix();
  }
  if (ac.state !== "running" && !document.hidden)
    void ac.resume().catch(() => {});
  return ac;
}
document.addEventListener("pointerdown", () => {
  if (window.AudioContext) audio();
});
document.addEventListener("visibilitychange", () => {
  if (ac) {
    if (document.hidden) void ac.suspend();
    else audio();
  }
});
export function sound(freq: number, len = 0.14, music = false, volume = 1) {
  if (
    (music ? settings.musicEnabled : settings.soundEnabled) === "Off" ||
    document.hidden ||
    !window.AudioContext
  )
    return;
  const a = audio();

  const v = volume;
  if (!v) return;
  const o = a.createOscillator(),
    g = a.createGain(),
    t = a.currentTime;
  o.frequency.value = freq;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(v * (music ? 0.125 : 0.29), t + 0.018);
  g.gain.exponentialRampToValueAtTime(0.00001, t + len);
  o.connect(g).connect(music ? musicBus : effectsBus);
  o.start();
  o.stop(t + len);
}
setInterval(() => {
  if (ac && settings.music && !document.hidden) {
    const notes = [
        262, 330, 392, 494, 440, 392, 330, 0, 220, 330, 392, 440, 349, 294, 262,
        0,
      ],
      n = notes[step++ % 16];
    if (n) sound(n, 1.26, true);
  }
}, 580);

// Filtered noise uses one shared buffer. Audio is activated by the first gesture.
let noise: AudioBuffer | undefined;
export function rustle(frequency: number, duration: number, volume = 0.12) {
  if (
    settings.soundEnabled === "Off" ||
    !ac ||
    !settings.effects ||
    document.hidden
  )
    return;
  if (!noise) {
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const samples = noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  }
  const src = ac.createBufferSource(),
    filter = ac.createBiquadFilter(),
    gain = ac.createGain(),
    t = ac.currentTime;
  src.buffer = noise;
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(frequency, t);
  filter.frequency.exponentialRampToValueAtTime(frequency * 0.56, t + duration);
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(volume * 1.9, t + 0.018);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  src.connect(filter).connect(gain).connect(effectsBus);
  src.start(t);
  src.stop(t + duration);
}
