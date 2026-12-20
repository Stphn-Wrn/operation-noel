// Adaptateur vers l'audio de Foundry. Sons du cœur de Foundry, joués chez toute la table par le MJ.
const SOUNDS = {
  catastrophe: "sounds/drums.wav",
  denied: "sounds/lock.wav",
  unlocked: "sounds/notify.wav",
  serverOpened: "sounds/drums.wav",
  fragmentFound: "sounds/notify.wav"
};

export const SoundAdapter = {
  play(soundId) {
    const src = SOUNDS[soundId];
    if (!src) {
      return;
    }
    foundry.audio.AudioHelper.play({ src, volume: 0.8, autoplay: true, loop: false }, true);
  }
};
