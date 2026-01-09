/**
 * 💎 Minesweeper Deluxe - Sound System
 * Web Audio API-based sound effects
 */

// Audio Context (created on first user interaction)
let audioContext = null;

// Sound enabled state
let soundEnabled = localStorage.getItem('minesweeper-sound') !== 'false';

// Initialize audio on first interaction
document.addEventListener('click', initAudio, { once: true });

function initAudio() {
  try {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
  } catch (e) {
    console.log('Web Audio API not supported');
  }
}

function getSoundEnabled() {
  return soundEnabled;
}

function setSoundEnabled(enabled) {
  soundEnabled = enabled;
  localStorage.setItem('minesweeper-sound', enabled);
}

/**
 * Play a sound effect
 * @param {'click'|'reveal'|'cascade'|'flag'|'unflag'|'explosion'|'victory'|'newGame'|'hover'|'chord'|'clear'} type
 */
function playSound(type) {
  if (!soundEnabled || !audioContext) return;
  
  // Resume audio context if suspended (browser autoplay policy)
  if (audioContext.state === 'suspended') {
    audioContext.resume();
  }
  
  switch (type) {
    case 'click':
      playTone(800, 0.05, 'square', 0.1);
      break;
    case 'reveal':
      playTone(600, 0.08, 'sine', 0.15);
      break;
    case 'cascade':
      playTone(400 + Math.random() * 200, 0.06, 'sine', 0.1);
      break;
    case 'flag':
      playTone(500, 0.1, 'triangle', 0.2);
      setTimeout(() => playTone(700, 0.1, 'triangle', 0.15), 50);
      break;
    case 'unflag':
      playTone(700, 0.1, 'triangle', 0.2);
      setTimeout(() => playTone(500, 0.1, 'triangle', 0.15), 50);
      break;
    case 'explosion':
      playExplosion();
      break;
    case 'victory':
      playVictoryFanfare();
      break;
    case 'newGame':
      playTone(523, 0.1, 'sine', 0.2);
      setTimeout(() => playTone(659, 0.1, 'sine', 0.2), 100);
      setTimeout(() => playTone(784, 0.15, 'sine', 0.25), 200);
      break;
    case 'hover':
      playTone(1200, 0.02, 'sine', 0.03);
      break;
    case 'chord':
      playTone(440, 0.08, 'sine', 0.15);
      playTone(550, 0.08, 'sine', 0.15);
      playTone(660, 0.08, 'sine', 0.15);
      break;
    case 'clear':
      playTone(300, 0.2, 'sawtooth', 0.3);
      break;
  }
}

/**
 * Play a simple tone
 */
function playTone(frequency, duration, type = 'sine', volume = 0.2) {
  if (!audioContext) return;
  
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();
  
  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);
  
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
  
  gainNode.gain.setValueAtTime(volume, audioContext.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);
  
  oscillator.start(audioContext.currentTime);
  oscillator.stop(audioContext.currentTime + duration);
}

/**
 * Play explosion sound effect
 */
function playExplosion() {
  if (!audioContext) return;
  
  const duration = 0.5;
  const sampleRate = audioContext.sampleRate;
  const buffer = audioContext.createBuffer(1, sampleRate * duration, sampleRate);
  const data = buffer.getChannelData(0);
  
  // Generate noise-based explosion
  for (let i = 0; i < buffer.length; i++) {
    const t = i / sampleRate;
    const envelope = Math.exp(-t * 8);
    data[i] = (Math.random() * 2 - 1) * envelope;
  }
  
  const source = audioContext.createBufferSource();
  const gainNode = audioContext.createGain();
  const filter = audioContext.createBiquadFilter();
  
  source.buffer = buffer;
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(1000, audioContext.currentTime);
  filter.frequency.exponentialRampToValueAtTime(100, audioContext.currentTime + duration);
  
  source.connect(filter);
  filter.connect(gainNode);
  gainNode.connect(audioContext.destination);
  
  gainNode.gain.setValueAtTime(0.4, audioContext.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);
  
  source.start();
}

/**
 * Play victory fanfare
 */
function playVictoryFanfare() {
  if (!audioContext) return;
  
  const notes = [
    { freq: 523, time: 0, dur: 0.15 },     // C5
    { freq: 659, time: 0.15, dur: 0.15 },  // E5
    { freq: 784, time: 0.3, dur: 0.15 },   // G5
    { freq: 1047, time: 0.45, dur: 0.3 },  // C6
    { freq: 784, time: 0.6, dur: 0.15 },   // G5
    { freq: 1047, time: 0.75, dur: 0.5 },  // C6
  ];
  
  notes.forEach(note => {
    setTimeout(() => {
      playTone(note.freq, note.dur, 'sine', 0.25);
    }, note.time * 1000);
  });
}
