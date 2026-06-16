// Web Audio API Synthesizer & Sound FX Generator
// This provides zero-dependency, failure-proof audio synthesis for alarms and focus ambiance.

class FocusAudioController {
  private ctx: AudioContext | null = null;
  
  // Ambiance nodes
  private noiseNode: AudioWorkletNode | ScriptProcessorNode | null = null;
  private lofiOscillator: OscillatorNode | null = null;
  private lofiLfo: OscillatorNode | null = null;
  private ambianceGain: GainNode | null = null;
  private isAmbiancePlaying = false;
  private activeAmbianceType: 'none' | 'whitenoise' | 'lofi' | 'rain' = 'none';

  // Alarm nodes
  private alarmInterval: any = null;
  private alarmOscillators: OscillatorNode[] = [];
  private alarmGain: GainNode | null = null;
  private isAlarmPlaying = false;

  private initContext() {
    if (!this.ctx) {
      // @ts-ignore
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioContextClass();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  // --- AMBIENCE SYNTHESIZER ---

  public startAmbiance(type: 'whitenoise' | 'lofi' | 'rain', volume: number = 0.5) {
    this.initContext();
    if (!this.ctx) return;

    if (this.isAmbiancePlaying) {
      this.stopAmbiance();
    }

    this.activeAmbianceType = type;
    this.isAmbiancePlaying = true;
    
    // Ambient sound gain node
    this.ambianceGain = this.ctx.createGain();
    this.ambianceGain.gain.setValueAtTime(volume * 0.15, this.ctx.currentTime); // keep ambiance subtle
    this.ambianceGain.connect(this.ctx.destination);

    if (type === 'whitenoise') {
      this.createWhiteNoise();
    } else if (type === 'rain') {
      this.createRainSound();
    } else if (type === 'lofi') {
      this.createLofiDrone();
    }
  }

  public setAmbianceVolume(volume: number) {
    if (this.ctx && this.ambianceGain) {
      this.ambianceGain.gain.setValueAtTime(volume * 0.15, this.ctx.currentTime);
    }
  }

  public stopAmbiance() {
    this.isAmbiancePlaying = false;
    this.activeAmbianceType = 'none';

    // Stop noise node
    if (this.noiseNode) {
      try {
        this.noiseNode.disconnect();
      } catch (e) {}
      this.noiseNode = null;
    }

    // Stop lofi nodes
    if (this.lofiOscillator) {
      try { this.lofiOscillator.stop(); this.lofiOscillator.disconnect(); } catch (e) {}
      this.lofiOscillator = null;
    }
    if (this.lofiLfo) {
      try { this.lofiLfo.stop(); this.lofiLfo.disconnect(); } catch (e) {}
      this.lofiLfo = null;
    }

    if (this.ambianceGain) {
      try { this.ambianceGain.disconnect(); } catch (e) {}
      this.ambianceGain = null;
    }
  }

  private createWhiteNoise() {
    if (!this.ctx || !this.ambianceGain) return;

    // Create custom noise using ScriptProcessor (legacy but robust & cross-browser)
    const bufferSize = 4096;
    const proc = this.ctx.createScriptProcessor(bufferSize, 1, 1);
    
    proc.onaudioprocess = (e) => {
      const output = e.outputBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2.0 - 1.0;
      }
    };

    // Filter to make it warmer (brownish/pinkish)
    const lowpass = this.ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(800, this.ctx.currentTime);

    proc.connect(lowpass);
    lowpass.connect(this.ambianceGain);
    this.noiseNode = proc;
  }

  private createRainSound() {
    if (!this.ctx || !this.ambianceGain) return;

    const bufferSize = 4096;
    const proc = this.ctx.createScriptProcessor(bufferSize, 1, 1);
    
    // Synthesize raindrops + crackles + low pass rumble
    proc.onaudioprocess = (e) => {
      const output = e.outputBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2.0 - 1.0;
        // Periodic extra sizzles for droplets hitting leaves
        const droplet = Math.random() > 0.992 ? (Math.random() - 0.5) * 8.0 : 0;
        output[i] = white * 0.4 + droplet * 0.6;
      }
    };

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'peaking';
    filter.frequency.setValueAtTime(400, this.ctx.currentTime);
    filter.Q.setValueAtTime(1.0, this.ctx.currentTime);
    filter.gain.setValueAtTime(-5, this.ctx.currentTime);

    const lpf = this.ctx.createBiquadFilter();
    lpf.type = 'lowpass';
    lpf.frequency.setValueAtTime(1200, this.ctx.currentTime);

    proc.connect(filter);
    filter.connect(lpf);
    lpf.connect(this.ambianceGain);
    this.noiseNode = proc;
  }

  private createLofiDrone() {
    if (!this.ctx || !this.ambianceGain) return;

    // Generates a cozy nostalgic vinyl crackle + deep warm synth pad note
    const bufferSize = 4096;
    const crackle = this.ctx.createScriptProcessor(bufferSize, 1, 1);
    crackle.onaudioprocess = (e) => {
      const output = e.outputBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        // Random clicks and dust
        const isCrack = Math.random() > 0.997;
        output[i] = isCrack ? (Math.random() * 0.15 - 0.075) : (Math.random() * 0.004 - 0.002);
      }
    };

    // Deep warm synth note (chord drone) modulated by a very slow LFO for warm tape-warble pitch drift
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.value = 110; // A2 (warm root chord)

    const osc2 = this.ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.value = 165; // E3 (fifth)

    // Warble LFO
    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 0.25; // 0.25 Hz drift
    
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 1.5; // slight detune amount

    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);
    lfoGain.connect(osc2.frequency);

    // Filter to cut harsh highs & emphasize cozy lows
    const lpf = this.ctx.createBiquadFilter();
    lpf.type = 'lowpass';
    lpf.frequency.setValueAtTime(320, this.ctx.currentTime);

    // Connect chord pad
    const synthGain = this.ctx.createGain();
    synthGain.gain.setValueAtTime(0.35, this.ctx.currentTime);

    osc.connect(synthGain);
    osc2.connect(synthGain);
    synthGain.connect(lpf);
    lpf.connect(this.ambianceGain);

    // Connect crackles through a higher tone filter
    const crackleFilter = this.ctx.createBiquadFilter();
    crackleFilter.type = 'bandpass';
    crackleFilter.frequency.setValueAtTime(2500, this.ctx.currentTime);
    crackleFilter.Q.setValueAtTime(1.5, this.ctx.currentTime);

    crackle.connect(crackleFilter);
    crackleFilter.connect(this.ambianceGain);

    // Start nodes
    osc.start();
    osc2.start();
    lfo.start();

    this.lofiOscillator = osc;
    this.lofiLfo = lfo;
    this.noiseNode = crackle;
  }

  // --- SMART ALARM SYNTHESIZER ---
  private activeAlarmOscs: { osc: OscillatorNode; gain: GainNode }[] = [];

  public startAlarm(soundId: string = 'classic') {
    this.initContext();
    if (!this.ctx || this.isAlarmPlaying) return;

    this.isAlarmPlaying = true;
    
    this.alarmGain = this.ctx.createGain();
    this.alarmGain.gain.setValueAtTime(0.6, this.ctx.currentTime);
    this.alarmGain.connect(this.ctx.destination);

    const now = this.ctx.currentTime;

    if (soundId === 'interstellar') {
      // --- INTERSTELLAR CINEMATIC TONE ---
      // Beautiful deep bass drone + majestic organic ticking notes
      let pulseCount = 0;
      this.alarmInterval = setInterval(() => {
        if (!this.ctx || !this.alarmGain) return;
        const time = this.ctx.currentTime;
        
        // 1. Deep cinematic bass pluck (every 2.4s)
        if (pulseCount % 2 === 0) {
          const bassOsc = this.ctx.createOscillator();
          const bassGain = this.ctx.createGain();
          bassOsc.type = 'triangle';
          bassOsc.frequency.setValueAtTime(110, time); // A2
          
          bassGain.gain.setValueAtTime(0.0, time);
          bassGain.gain.linearRampToValueAtTime(0.3, time + 0.1);
          bassGain.gain.exponentialRampToValueAtTime(0.001, time + 1.8);
          
          bassOsc.connect(bassGain);
          bassGain.connect(this.alarmGain);
          bassOsc.start(time);
          bassOsc.stop(time + 2.0);
        }

        // 2. High clock bell ticking tick (every 1.2s)
        const tickOsc = this.ctx.createOscillator();
        const tickGain = this.ctx.createGain();
        tickOsc.type = 'sine';
        // Alternating gorgeous ambient notes: E5 (659Hz) and A5 (880Hz)
        const noteFreq = pulseCount % 2 === 0 ? 659.25 : 880.00;
        tickOsc.frequency.setValueAtTime(noteFreq, time);
        
        tickGain.gain.setValueAtTime(0.0, time);
        tickGain.gain.linearRampToValueAtTime(0.18, time + 0.05);
        tickGain.gain.exponentialRampToValueAtTime(0.001, time + 0.9);
        
        tickOsc.connect(tickGain);
        tickGain.connect(this.alarmGain);
        tickOsc.start(time);
        tickOsc.stop(time + 1.1);

        pulseCount++;
      }, 1200);

    } else if (soundId === 'galaxy_bell') {
      // --- GALAXY BELL ---
      // Sparkling radiant celestial digital bells - arpeggio sequence
      this.alarmInterval = setInterval(() => {
        if (!this.ctx || !this.alarmGain) return;
        const time = this.ctx.currentTime;
        
        // Sparkling C major/Lydian arpeggio notes
        const chord = [523.25, 659.25, 783.99, 987.77, 1318.51]; // C5, E5, G5, B5, E6
        
        chord.forEach((freq, index) => {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, time + index * 0.12);
          
          // Cosmic slight vibrato
          const vibrato = this.ctx.createOscillator();
          const vibratoGain = this.ctx.createGain();
          vibrato.frequency.value = 8; // 8Hz sparkle
          vibratoGain.gain.value = 4; // micro-frequency shift
          vibrato.connect(vibratoGain);
          vibratoGain.connect(osc.frequency);
          
          gain.gain.setValueAtTime(0.0, time + index * 0.12);
          gain.gain.linearRampToValueAtTime(0.15, time + index * 0.12 + 0.01);
          gain.gain.exponentialRampToValueAtTime(0.001, time + index * 0.12 + 0.8);
          
          osc.connect(gain);
          gain.connect(this.alarmGain!);
          
          vibrato.start(time + index * 0.12);
          osc.start(time + index * 0.12);
          osc.stop(time + index * 0.12 + 0.95);
          vibrato.stop(time + index * 0.12 + 0.95);
        });
      }, 1500);

    } else if (soundId === 'atomic_bell') {
      // --- ATOMIC BELL ---
      // Clean modern electronic bell signal
      this.alarmInterval = setInterval(() => {
        if (!this.ctx || !this.alarmGain) return;
        const time = this.ctx.currentTime;
        
        const mainOsc = this.ctx.createOscillator();
        const metalOsc = this.ctx.createOscillator();
        const bellGain = this.ctx.createGain();
        
        mainOsc.type = 'sine';
        mainOsc.frequency.setValueAtTime(1046.50, time); // C6 clear bell
        
        metalOsc.type = 'triangle';
        metalOsc.frequency.setValueAtTime(1567.98, time); // detuned fifth ring modulation effect
        
        bellGain.gain.setValueAtTime(0.0, time);
        bellGain.gain.linearRampToValueAtTime(0.28, time + 0.01);
        bellGain.gain.exponentialRampToValueAtTime(0.001, time + 0.65);
        
        mainOsc.connect(bellGain);
        metalOsc.connect(bellGain);
        bellGain.connect(this.alarmGain);
        
        mainOsc.start(time);
        metalOsc.start(time);
        mainOsc.stop(time + 0.7);
        metalOsc.stop(time + 0.7);
      }, 750);

    } else if (soundId === 'iphone') {
      // --- IPHONE RADER / CHIME CHIRP ---
      // Signature clean bright double chime pulse
      this.alarmInterval = setInterval(() => {
        if (!this.ctx || !this.alarmGain) return;
        const time = this.ctx.currentTime;
        
        // Double pulse chime (Chirp 1 at 0s, Chirp 2 at 0.18s)
        const chirps = [
          { timeOffset: 0.0, freq: 880 }, // A5
          { timeOffset: 0.18, freq: 1109 } // C#6
        ];
        
        chirps.forEach((chirp) => {
          const osc1 = this.ctx.createOscillator();
          const osc2 = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          
          osc1.type = 'sine';
          osc2.type = 'triangle'; // adds woody marimba touch
          
          osc1.frequency.setValueAtTime(chirp.freq, time + chirp.timeOffset);
          osc2.frequency.setValueAtTime(chirp.freq * 1.005, time + chirp.timeOffset); // chorus detune
          
          gain.gain.setValueAtTime(0.0, time + chirp.timeOffset);
          gain.gain.linearRampToValueAtTime(0.22, time + chirp.timeOffset + 0.01);
          gain.gain.exponentialRampToValueAtTime(0.001, time + chirp.timeOffset + 0.15); // snap decay
          
          osc1.connect(gain);
          osc2.connect(gain);
          gain.connect(this.alarmGain!);
          
          osc1.start(time + chirp.timeOffset);
          osc2.start(time + chirp.timeOffset);
          osc1.stop(time + chirp.timeOffset + 0.2);
          osc2.stop(time + chirp.timeOffset + 0.2);
        });
      }, 1100);

    } else {
      // --- CLASSIC BUZZERALARM (Default) ---
      let beepOn = false;
      this.alarmInterval = setInterval(() => {
        if (!this.ctx || !this.alarmGain) return;

        if (!beepOn) {
          const osc1 = this.ctx.createOscillator();
          const osc2 = this.ctx.createOscillator();
          
          osc1.type = 'sawtooth';
          osc2.type = 'sine';

          osc1.frequency.setValueAtTime(880, this.ctx.currentTime);
          osc2.frequency.setValueAtTime(885, this.ctx.currentTime);

          osc1.connect(this.alarmGain);
          osc2.connect(this.alarmGain);

          osc1.start();
          osc2.start();

          this.alarmOscillators = [osc1, osc2];
          beepOn = true;
        } else {
          this.alarmOscillators.forEach(osc => {
            try { osc.stop(); osc.disconnect(); } catch (e) {}
          });
          this.alarmOscillators = [];
          beepOn = false;
        }
      }, 450);
    }
  }

  public stopAlarm() {
    if (this.alarmInterval) {
      clearInterval(this.alarmInterval);
      this.alarmInterval = null;
    }

    this.alarmOscillators.forEach(osc => {
      try { osc.stop(); osc.disconnect(); } catch (e) {}
    });
    this.alarmOscillators = [];

    if (this.alarmGain) {
      try { this.alarmGain.disconnect(); } catch (e) {}
      this.alarmGain = null;
    }

    this.isAlarmPlaying = false;
  }

  // Quick sound click cue for buttons
  public playClick() {
    try {
      this.initContext();
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(600, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(150, this.ctx.currentTime + 0.08);
      
      gain.gain.setValueAtTime(0.04, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.08);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.08);
    } catch (e) {}
  }

  // Quick success audio reward (chime sound for checking complete)
  public playSuccessChime() {
    try {
      this.initContext();
      if (!this.ctx) return;
      const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6 (Ascending Arpeggio)
      const now = this.ctx.currentTime;

      notes.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.09);
        
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.06, now + idx * 0.09 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.25);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        
        osc.start(now + idx * 0.09);
        osc.stop(now + idx * 0.09 + 0.3);
      });
    } catch (e) {}
  }
}

export const FocusAudio = new FocusAudioController();
