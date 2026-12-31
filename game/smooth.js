// Keeps the browser version smooth: caps how many pixels are drawn, then lowers that if frames run late.
(() => {
  const real = Object.getOwnPropertyDescriptor(window, 'devicePixelRatio');
  const actual = () => (real && real.get ? real.get.call(window) : 1) || 1;
  let cap = 1600;
  Object.defineProperty(window, 'devicePixelRatio', { configurable: true, get: () => Math.min(actual(), cap / Math.max(1, innerWidth, innerHeight)) });
  let times = [], last = 0, before = 0, oldCap = 0, done = false, skip = 0;
  const watch = now => {
    if (done) return;
    requestAnimationFrame(watch);
    const gap = now - last; last = now;
    if (!window.gulpUp || document.hidden || gap > 500) { times = []; skip = 60; return; }
    if (skip-- > 0) return;
    times.push(gap);
    if (times.length < 90) return;
    const mid = times.sort((a, b) => a - b)[45]; times = []; skip = 20;
    if (oldCap && mid > before * 0.93) { cap = oldCap; done = true; return; } // fewer pixels did not help
    if (mid < 21) { oldCap = 0; return; }
    const wide = Math.min(cap, Math.max(innerWidth, innerHeight) * actual());
    if (wide <= 700) { done = true; return; }
    oldCap = cap; before = mid; cap = Math.max(700, wide * 0.72);
  };
  requestAnimationFrame(watch);
  // Tell people when the browser is not using the graphics card at all.
  const look = setInterval(() => {
    if (!window.gulpUp) return;
    clearInterval(look);
    const gl = document.querySelector('canvas').getContext('webgl2'), info = gl && gl.getExtension('WEBGL_debug_renderer_info');
    if (!info || !/swiftshader|llvmpipe|software|basic render/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL))) return;
    const b = document.createElement('button');
    b.textContent = 'This browser isn\u2019t using your graphics card, so the game will be slow. Turn on graphics acceleration in the browser\u2019s settings, then restart it. (Tap to hide)';
    b.style.cssText = 'position:fixed;left:50%;bottom:12px;transform:translateX(-50%);z-index:50;max-width:92vw;border:0;border-radius:14px;padding:10px 18px;background:#ffe14a;color:#3a1258;font:800 14px system-ui;cursor:pointer';
    b.onclick = () => { b.remove(); document.querySelector('canvas').focus(); };
    document.body.append(b);
  }, 1000);
})();
