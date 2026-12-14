// 冰川回声 · an original 12-phrase soundscape. The audio clock stops between visits.
(() => {
  'use strict';

  // Root, four open pad voices, then sparse glints as [beat, MIDI note] pairs.
  const score = [
    [38, 50, 57, 64, 66, [[0, 74], [1.5, 81], [2, 78], [5, 76]]],
    [35, 50, 54, 57, 64, [[1, 71], [3.5, 78], [4, 76]]],
    [31, 50, 57, 59, 66, [[.5, 74], [3, 69], [6, 81]]],
    [33, 52, 57, 62, 71, [[2, 76], [2.75, 74]]],
    [30, 49, 57, 62, 64, [[0, 69], [2, 76], [3.5, 78], [6.5, 81]]],
    [31, 50, 54, 59, 69, [[1, 83], [2.5, 81], [4, 78]]],
    [40, 52, 55, 62, 66, [[1, 71], [2, 74], [4.5, 78], [5, 76]]],
    [33, 52, 57, 62, 71, [[1.5, 74], [5.5, 69]]],
    [35, 54, 57, 62, 69, [[.25, 78], [1, 81], [3, 86], [5, 83]]],
    [31, 50, 57, 59, 66, [[0, 81], [1.5, 78], [2.5, 74], [6, 71]]],
    [40, 52, 55, 62, 71, [[1.5, 69], [2, 71], [4.5, 76]]],
    [33, 52, 57, 61, 64, [[1, 76], [3.5, 73], [6, 69]]]
  ];

  function build(ctx) {
    const beat = 60 / 66;
    const bar = beat * 8;
    const meter=ctx.createAnalyser();
    meter.fftSize=256;
    const bins=new Uint8Array(meter.frequencyBinCount);
    window.lanshanSoundLevel=()=>{
      if(ctx.state!=='running')return null;
      meter.getByteFrequencyData(bins);
      return [ctx.currentTime / beat,Math.min(1,(bins[0]+bins[1]+bins[2])/480)];
    };
    const gain = (level, destination) => {
      const node = ctx.createGain();
      node.gain.value = level;
      node.connect(destination);
      return node;
    };
    const master = gain(0, ctx.destination);
    const mix = gain(1, master);
    mix.connect(meter);
    const pads = ctx.createBiquadFilter();
    pads.type = 'lowpass';
    pads.frequency.value = 720;
    pads.Q.value = -.5;
    pads.connect(mix);

    // Diffuse stereo reflections, with a quiet pre-delay and an ice-cavern tail.
    const impulse = ctx.createBuffer(2, Math.floor(ctx.sampleRate * 4.5), ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const s = impulse.getChannelData(c);
      let energy = 0;
      for (let i = Math.ceil(.035 * ctx.sampleRate); i < s.length; i++) {
        const t = i / ctx.sampleRate - .035;
        s[i] = (Math.random() * 2 - 1) * Math.min(1, t * 24) * Math.exp(-1.55 * t);
        energy += s[i] * s[i];
      }
      const norm = 1 / Math.sqrt(energy);
      for (let i = 0; i < s.length; i++) s[i] *= norm;
    }
    const reverb = ctx.createConvolver();
    reverb.normalize = false;
    reverb.buffer = impulse;
    const high = ctx.createBiquadFilter();
    high.type = 'highpass';
    high.frequency.value = 165;
    mix.connect(high).connect(reverb).connect(gain(.59, master));
    const glass = gain(1, mix);
    const delay = ctx.createDelay(1);
    delay.delayTime.value = beat * .75;
    const reflections = ctx.createBiquadFilter();
    reflections.frequency.value = 1450;
    glass.connect(delay).connect(reflections).connect(gain(.22, mix));
    reflections.connect(gain(.29, delay));

    const spectrum = weights => ctx.createPeriodicWave(
      new Float32Array(weights.length), new Float32Array(weights)
    );
    const velvet = spectrum([0, 1, .34, .2, .09, .11, .06, .03, .01]);
    const floor = spectrum([0, 1, .56, .22, .12]);
    const chime = spectrum([0, 1, .18, .045]);
    function tone(out, wave, note, at, attack, hold, decay, peak, pan = 0, cents = 0) {
      const src = ctx.createOscillator();
      src.setPeriodicWave(wave);
      src.frequency.value = 440 * 2 ** ((note - 69) / 12);
      src.detune.value = cents;
      const spatial = ctx.createStereoPanner();
      spatial.pan.value = pan;
      spatial.connect(out);
      const env = gain(0, spatial);
      const crest = at + attack, end = crest + hold + decay;
      env.gain.setValueAtTime(0, at);
      env.gain.linearRampToValueAtTime(peak, crest);
      env.gain.linearRampToValueAtTime(peak * .77, crest + hold);
      env.gain.exponentialRampToValueAtTime(.00001, end);
      src.connect(env);
      src.start(at);
      src.stop(end + .04);
      src.onended = () => {src.disconnect(); env.disconnect(); spatial.disconnect()};
    }

    let barIndex = 0, next = ctx.currentTime + .045, timer;
    function schedule() {
      if (next > ctx.currentTime + .6) return;
      const at = Math.max(next, ctx.currentTime + .02);
      const part = score[barIndex];
      pads.frequency.setValueAtTime(720, at);
      pads.frequency.linearRampToValueAtTime(1480, at + bar * .61);
      pads.frequency.linearRampToValueAtTime(720, at + bar);
      tone(pads, floor, part[0], at, 1.6, bar - 1.86, 4.5, .095);
      part.slice(1, 5).forEach((note, i) => {
        for (const side of [-1, 1]) {
          tone(pads, velvet, note, at + i * .105, 1.35 + i * .32,
            5.65 - i * .32, 5, .029, side * (.31 + .13 * i), side * (2 + i * .79));
        }
      });
      part[5].forEach(([offset, note], i) => {
        const t = at + beat * offset, pos = .5 * Math.sin(barIndex * 3 + i * 2);
        const level = (i === 0 ? .064 : .043) * (note > 80 ? .6 : 1);
        tone(glass, chime, note, t, .075, .12, 5.7, level, pos);
        tone(glass, chime, note + 12, t + .013, .17, .1, 2.6, level * .13, -pos, 6);
      });
      barIndex = (barIndex + 1) % score.length;
      next = at + bar;
    }
    return playing => {
      clearInterval(timer);
      master.gain.setTargetAtTime(playing ? .78 : 0, ctx.currentTime, playing ? .25 : .038);
      if (playing) {
        schedule();
        timer = setInterval(schedule, 250);
      }
    };
  }

  function init() {
    const button = document.querySelector('button#sound');
    if (!button) return;
    let ctx, play, stopTimer, generation = 0, enabled = false, away = false;
    function display() {
      button.setAttribute('aria-pressed', String(enabled));
      button.title = enabled ? '关闭背景音乐' : '播放背景音乐';
      button.setAttribute('aria-label', button.title);
    }
    function sync() {
      const current = ++generation;
      clearTimeout(stopTimer);
      display();
      if (!enabled || away || document.hidden) {
        if (!ctx) return;
        play(false);
        stopTimer = setTimeout(() => ctx.suspend().catch(() => {}), 230);
        return;
      }
      function failed() {
        if (current !== generation) return;
        play?.(false);
        ctx?.close().catch(() => {});
        ctx = play = null;
        enabled = false;
        display();
        window.notify?.('当前浏览器无法播放背景音乐');
      }
      try {
        if (!ctx || ctx.state === 'closed') {
          ctx = new (window.AudioContext || window.webkitAudioContext)();
          play = build(ctx);
        }
        ctx.resume().catch(failed);
        play(true);
      } catch { failed() }
    }
    button.addEventListener('click', () => {
      away = false;
      enabled = !enabled;
      sync();
    });
    document.addEventListener('visibilitychange', sync);
    for (const type of ['focus', 'blur', 'pagehide', 'pageshow']) {
      window.addEventListener(type, () => {
        away = type === 'blur' || type === 'pagehide';
        sync();
      });
    }
    display();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once: true});
  else init();
})();
