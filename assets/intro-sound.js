(() => {
  'use strict';

  function release(context) {
    try {
      const request = context.close ? context.close() : context.suspend?.();
      Promise.resolve(request).catch(() => {});
    } catch {
      // The browser may have already released the audio context.
    }
  }

  window.createCourseIntroSound = () => {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;

    let audio;

    function open() {
      let context;
      try {
        context = new AudioContext();
        const noise = context.createBuffer(1, Math.ceil(context.sampleRate * .12), context.sampleRate);
        const samples = noise.getChannelData(0);
        for (let index = 0; index < samples.length; index += 1) samples[index] = Math.random() * 2 - 1;

        const output = context.createGain();
        output.gain.value = .28;
        output.connect(context.destination);
        return { context, noise, output };
      } catch {
        if (context) release(context);
        return null;
      }
    }

    async function enable() {
      audio ||= open();
      if (!audio) return false;
      const { context } = audio;
      if (context.state === 'running') return true;

      let timeout;
      try {
        // A blocked resume can stay pending until the next user gesture.
        const deadline = new Promise((resolve) => { timeout = window.setTimeout(resolve, 450); });
        await Promise.race([context.resume(), deadline]);
        return audio?.context === context && context.state === 'running';
      } catch {
        return false;
      } finally {
        window.clearTimeout(timeout);
      }
    }

    function play({ enter = false } = {}) {
      if (audio?.context.state !== 'running') return;
      const { context, noise, output } = audio;
      const variation = .88 + Math.random() * .24;
      const start = context.currentTime + .003;
      const end = start + (enter ? .073 : .047) * variation;

      try {
        // Filtered noise supplies the snap. A small descending tone gives the key some weight.
        const snap = context.createBufferSource();
        const filter = context.createBiquadFilter();
        const snapGain = context.createGain();
        const body = context.createOscillator();
        const bodyGain = context.createGain();

        snap.buffer = noise;
        filter.type = 'bandpass';
        filter.frequency.value = (enter ? 2320 : 3300) * variation;
        filter.Q.value = .72;
        snapGain.gain.setValueAtTime(.001, start);
        snapGain.gain.linearRampToValueAtTime((enter ? .26 : .22) * variation, start + .0015);
        snapGain.gain.exponentialRampToValueAtTime(.001, end);
        snap.connect(filter);
        filter.connect(snapGain);
        snapGain.connect(output);

        body.type = 'triangle';
        body.frequency.setValueAtTime((enter ? 150 : 205) * variation, start);
        body.frequency.exponentialRampToValueAtTime((enter ? 88 : 124) * variation, end);
        bodyGain.gain.setValueAtTime(.001, start);
        bodyGain.gain.linearRampToValueAtTime(enter ? .13 : .075, start + .003);
        bodyGain.gain.exponentialRampToValueAtTime(.001, end);
        body.connect(bodyGain);
        bodyGain.connect(output);

        snap.onended = () => {
          snap.disconnect();
          filter.disconnect();
          snapGain.disconnect();
        };
        body.onended = () => {
          body.disconnect();
          bodyGain.disconnect();
        };
        snap.start(start, Math.random() * .028);
        body.start(start);
        snap.stop(end);
        body.stop(end);
      } catch {
        // Sound should never interrupt the intro if audio is unavailable.
      }
    }

    function close() {
      if (!audio) return;
      const { context, output } = audio;
      audio = null;
      output.disconnect();
      release(context);
    }

    return { enable, play, close };
  };
})();
