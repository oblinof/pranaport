
import { BreathAction } from './types';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  
  // Reverb nodes
  private reverbNode: ConvolverNode | null = null;
  private reverbGain: GainNode | null = null;

  // Active nodes references
  private breathNodes: { source: AudioBufferSourceNode; gain: GainNode } | null = null;
  private binauralNodes: { left: OscillatorNode; right: OscillatorNode; gain: GainNode } | null = null;
  private padInterval: number | null = null;

  init() {
    if (this.ctx && this.ctx.state !== 'closed') {
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
        return;
    }

    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    this.ctx = new AudioContextClass();
    
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.6; 
    this.masterGain.connect(this.ctx.destination);

    this.setupReverb();
  }

  private setupReverb() {
    if (!this.ctx || !this.masterGain) return;

    // A slightly longer, smoother tail for "Big Hall" feel
    const duration = 3.0; 
    const decay = 2.5;
    const rate = this.ctx.sampleRate;
    const length = rate * duration;
    const impulse = this.ctx.createBuffer(2, length, rate);
    const left = impulse.getChannelData(0);
    const right = impulse.getChannelData(1);

    for (let i = 0; i < length; i++) {
        const n = i / length;
        const e = Math.pow(1 - n, decay); 
        left[i] = (Math.random() * 2 - 1) * e;
        right[i] = (Math.random() * 2 - 1) * e;
    }

    this.reverbNode = this.ctx.createConvolver();
    this.reverbNode.buffer = impulse;

    this.reverbGain = this.ctx.createGain();
    this.reverbGain.gain.value = 0.5; // Higher wet mix for smoother blending

    this.reverbNode.connect(this.reverbGain);
    this.reverbGain.connect(this.masterGain);
  }

  private createNoiseBuffer() {
    if (!this.ctx) return null;
    const bufferSize = this.ctx.sampleRate * 4; 
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    
    // Pink Noise
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
      data[i] *= 0.11; 
      b6 = white * 0.115926;
    }
    return buffer;
  }

  startBreathingSound(action: BreathAction, duration: number) {
    if (!this.ctx || !this.masterGain) return;
    
    // SMOOTH CROSSFADE: Don't kill previous sound instantly
    if (this.breathNodes) {
        const { gain, source } = this.breathNodes;
        const now = this.ctx.currentTime;
        try {
            gain.gain.cancelScheduledValues(now);
            gain.gain.setValueAtTime(gain.gain.value, now);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.5); // Very long fade out
            source.stop(now + 2.0);
        } catch(e) { /* ignore */ }
    }
    
    const now = this.ctx.currentTime;
    let isRetention = false;
    
    if (action === BreathAction.HOLD_FULL || action === BreathAction.HOLD_EMPTY) {
        isRetention = true;
    } else if (action === BreathAction.PREPARE) {
        return;
    }

    // Config Sound
    const buffer = this.createNoiseBuffer();
    if (!buffer) return;

    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = 0.3; // Very gentle filter

    const gain = this.ctx.createGain();
    gain.gain.value = 0;

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    if (this.reverbNode) {
        gain.connect(this.reverbNode); 
    }

    source.start(now);
    this.breathNodes = { source, gain };

    // Envelopes
    const fadeInTime = Math.min(duration * 0.4, 1.5);
    const fadeOutTime = Math.min(duration * 0.4, 1.5);

    if (action === BreathAction.INHALE) {
      filter.frequency.setValueAtTime(120, now);
      filter.frequency.exponentialRampToValueAtTime(1400, now + duration);
      
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.35, now + fadeInTime); 
      gain.gain.setValueAtTime(0.35, now + duration - fadeOutTime);
      gain.gain.linearRampToValueAtTime(0.0001, now + duration);

    } else if (action === BreathAction.EXHALE) {
      filter.frequency.setValueAtTime(1200, now);
      filter.frequency.exponentialRampToValueAtTime(120, now + duration);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.35, now + fadeInTime); 
      gain.gain.setValueAtTime(0.35, now + duration - fadeOutTime);
      gain.gain.linearRampToValueAtTime(0.0001, now + duration);
      
    } else if (isRetention) {
       source.stop(); 
       this.playRetentionDrone(duration);
       return; 
    }

    // Stop with plenty of tail room
    source.stop(now + duration + 3.0);
  }

  private playRetentionDrone(duration: number) {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.frequency.value = 55; // A1
      osc.type = 'sine';

      osc.connect(gain);
      gain.connect(this.masterGain);
      if (this.reverbNode) gain.connect(this.reverbNode);

      const now = this.ctx.currentTime;
      // Gentle drone
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.04, now + 1.0); 
      gain.gain.setValueAtTime(0.04, now + duration - 1.0);
      gain.gain.linearRampToValueAtTime(0, now + duration);

      osc.start(now);
      osc.stop(now + duration + 2.0);
  }

  startBinauralAndPads() {
    this.init(); 
    if (!this.ctx || !this.masterGain) return;

    if (this.binauralNodes) return; 

    const now = this.ctx.currentTime;
    const fadeTime = 4; // Slower entry

    const oscL = this.ctx.createOscillator();
    const oscR = this.ctx.createOscillator();
    const panL = this.ctx.createStereoPanner();
    const panR = this.ctx.createStereoPanner();
    const gain = this.ctx.createGain();

    oscL.frequency.value = 105.25;
    oscR.frequency.value = 106.25;
    oscL.type = 'sine';
    oscR.type = 'sine';

    panL.pan.value = -0.8; 
    panR.pan.value = 0.8; 

    oscL.connect(panL);
    oscR.connect(panR);
    panL.connect(gain);
    panR.connect(gain);
    gain.connect(this.masterGain);

    gain.gain.value = 0;
    gain.gain.linearRampToValueAtTime(0.06, now + fadeTime); // Low volume background

    oscL.start();
    oscR.start();

    this.binauralNodes = { left: oscL, right: oscR, gain };
    this.startGenerativePads();
  }

  stopBinauralAndPads() {
    if (this.binauralNodes) {
      const now = this.ctx?.currentTime || 0;
      this.binauralNodes.gain.gain.cancelScheduledValues(now);
      this.binauralNodes.gain.gain.setValueAtTime(this.binauralNodes.gain.gain.value, now);
      this.binauralNodes.gain.gain.exponentialRampToValueAtTime(0.0001, now + 3);
      
      this.binauralNodes.left.stop(now + 3.1);
      this.binauralNodes.right.stop(now + 3.1);
      this.binauralNodes = null;
    }

    if (this.padInterval) {
      window.clearInterval(this.padInterval);
      this.padInterval = null;
    }
  }

  private startGenerativePads() {
    // C Minor Pentatonic for more mysterious/hypnotic feel
    const scale = [130.81, 155.56, 196.00, 233.08, 261.63]; 
    
    const playNote = () => {
        if (!this.ctx || !this.masterGain) return;
        const freq = scale[Math.floor(Math.random() * scale.length)];
        const duration = 8 + Math.random() * 4; 
        const now = this.ctx.currentTime;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        
        osc.frequency.value = freq;
        osc.type = 'triangle'; 

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 200 + Math.random() * 200; // Very muffled pads

        osc.connect(filter);
        filter.connect(gain);
        
        if (this.reverbNode) gain.connect(this.reverbNode);
        else gain.connect(this.masterGain);

        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.04, now + duration * 0.3); 
        gain.gain.linearRampToValueAtTime(0, now + duration); 

        osc.start(now);
        osc.stop(now + duration);
    };

    playNote(); 
    this.padInterval = window.setInterval(() => {
       if (Math.random() > 0.4) playNote();
    }, 3000); 
  }

  playCompletionSound() {
    if (!this.ctx || !this.masterGain) return;
    
    const now = this.ctx.currentTime;
    
    // Create a pleasant bell/chime using additive synthesis
    const harmonics = [1, 2, 3, 4.2];
    const gains = [0.1, 0.05, 0.03, 0.01];
    const baseFreq = 523.25; // C5

    harmonics.forEach((h, i) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();

        osc.type = 'sine';
        osc.frequency.value = baseFreq * h;

        osc.connect(gain);
        gain.connect(this.masterGain!);
        if (this.reverbNode) gain.connect(this.reverbNode);

        // Bell envelope: Fast attack, long exponential decay
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(gains[i], now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 4.0);

        osc.start(now);
        osc.stop(now + 4.1);
    });
  }
}

export const soundEngine = new SoundEngine();
