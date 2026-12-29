import { controls } from './controls.js';
export function mount(root) {
  const { $, all, on, reduce, clamp, moveToTop, mode, predict } = controls(root);
  const cloth = $('#cloth'),
    stain = $('#stain'),
    paint = stain.getContext('2d');
  let phase = 'ask',
    blots = [],
    frame = 0,
    dropTimer,
    firstSpot;
  const width = stain.width,
    height = stain.height;
  function spot(x, y) {
    const t = performance.now(),
      seed = Math.random() * 100;
    const radius = blots.length ? 121 : 176;
    const r = Math.min(radius, x + 38, width - x + 38);
    const centerY = (0.42 - (0.18 * x) / width - 0.094) * width + 20;
    y = clamp(y, centerY + r * 0.77, height - 22);
    x = clamp(x, 30, width - 30);
    const rim = [];
    for (let i = 0; i < 175; i++) {
      const angle = (i * 2 * Math.PI) / 175;
      const d =
        r *
        (1 +
          Math.sin(angle * 3 + seed) * 0.045 +
          Math.cos(angle * 8 - seed) * 0.046 +
          Math.sin(angle * 17 + seed) * 0.019 +
          Math.random() * 0.045);
      rim.push([Math.cos(angle) * d, Math.sin(angle) * d * 0.79]);
    }
    blots.push({ x, y, t, rim });
    if (blots.length > 18) blots.splice(1, 1);
    if (!frame) drawStains(t);
  }
  function drawStains(now) {
    let animate = false;
    paint.clearRect(0, 0, width, height);
    const soft = reduce() ? 0 : 1130;
    paint.fillStyle = '#193269';
    for (const blot of blots) {
      const { x, y, t, rim } = blot;
      const p = soft ? clamp((now - t) / soft, 0, 1) : 1;
      const q = 0.08 + 0.92 * Math.pow(1 - Math.pow(1 - p, 3), 0.62);
      animate ||= p < 1;
      paint.save();
      paint.translate(x, y);
      paint.scale(q, q);
      for (let n = 0; n < 11; n++) {
        const f = 1.08 - n * 0.026;
        paint.globalAlpha = 0.055 + 0.022 * n;
        paint.beginPath();
        rim.forEach(([a, b]) => paint.lineTo(a * f, b * f));
        paint.closePath();
        paint.fill();
      }
      paint.restore();
    }
    frame = animate ? requestAnimationFrame(drawStains) : 0;
  }
  // Keep as much cotton as possible above the controls, clear of the phone navigation.
  function frameTowel(landing) {
    $('#towel').scrollIntoView({ block: 'end', behavior: 'instant' });
    // On short landscape screens let the explanation follow the patch.
    if (landing && landing.getBoundingClientRect().top < 24)
      landing.scrollIntoView({ block: 'center', behavior: 'instant' });
  }
  function wet(guess) {
    if (phase !== 'ask') return;
    frameTowel($('.bull'));
    phase = 'falling';
    cloth.classList.add('falling');
    dropTimer = setTimeout(
      () => {
        phase = 'react';
        spot(width * 0.5, height * 0.69);
        firstSpot = blots[0];
        cloth.className = 'cloth splash';
        cloth.setAttribute('aria-label', 'Draw on the cotton with water. Tap the sparkle to look inside.');
        $('#clothCaption').textContent = 'Draw with water!';
        $('#towel .tiny').hidden = false;
        $('#prediction').textContent = {
          dark: 'You called it. Less light reaches your eyes, so the wet patch looks darker. Where did the rest go?',
          light:
            'That tiny glint does look brighter. But away from the glint, the wet cotton is darker. What happened to the light?',
          same: 'The dye stays the same. But less light comes back to your eyes. That’s why the patch looks darker.',
          see: 'Same blue dye. Same light falling on it. Less comes back to your eyes. Where did the rest go?',
        }[guess];
        mode('towel', 'react');
        moveGlint(0);
        frameTowel($('.glint'));
      },
      reduce() ? 0 : 428,
    );
  }
  function moveGlint(shift) {
    if (!firstSpot) return;
    const glint = $('.glint');
    glint.style.left = (clamp(firstSpot.x + shift * 27, width * 0.12, width * 0.88) / width) * 100 + '%';
    glint.style.top = clamp((firstSpot.y / height) * 100, 53, 85) + '%';
  }
  // The paper print is rotated, so project the touch back into the cotton.
  function onCloth(e) {
    const box = cloth.getBoundingClientRect();
    const rot = new DOMMatrix(getComputedStyle(cloth.closest('figure')).transform);
    const point = new DOMPoint(
      e.clientX - box.left - box.width / 2,
      e.clientY - box.top - box.height / 2,
    ).matrixTransform(rot.inverse());
    return [
      clamp(point.x / cloth.offsetWidth + 0.5, 0, 1) * width,
      clamp(point.y / cloth.offsetHeight + 0.5, 0, 1) * height,
    ];
  }
  const ink = $('#trail').getContext('2d');
  ink.beginPath();
  ink.moveTo(0, 321);
  ink.lineTo(950, 156);
  ink.lineTo(950, 760);
  ink.lineTo(0, 760);
  ink.closePath();
  ink.clip();
  ink.lineCap = 'round';
  ink.lineJoin = 'round';
  let finger,
    suppress = false;
  cloth.addEventListener('pointerdown', (e) => {
    suppress = false;
    if (phase !== 'react' || e.button !== 0 || finger) return;
    const p = onCloth(e);
    if (p[1] < 321 - 0.174 * p[0]) return;
    finger = { id: e.pointerId, point: p };
  });
  cloth.addEventListener('pointermove', (e) => {
    if (!finger || e.pointerId !== finger.id) return;
    const [x, y] = onCloth(e),
      [a, b] = finger.point;
    if (Math.hypot(x - a, y - b) < (suppress ? 3 : 13)) return;
    if (!suppress) cloth.setPointerCapture(e.pointerId);
    suppress = true;
    ink.beginPath();
    ink.moveTo(a, b);
    ink.lineTo(x, y);
    for (const [size, opacity] of [
      [54, 0.16],
      [47, 0.27],
      [40, 0.91],
    ]) {
      ink.lineWidth = size;
      ink.strokeStyle = 'rgba(42,64,126,' + opacity + ')';
      ink.stroke();
    }
    finger.point = [x, y];
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'])
    cloth.addEventListener(type, (e) => {
      if (e.pointerId === finger?.id) finger = null;
    });
  cloth.addEventListener('pointermove', (e) => {
    if (phase !== 'react' || e.pointerType !== 'mouse') return;
    const box = cloth.getBoundingClientRect();
    moveGlint((2 * (e.clientX - box.left)) / box.width - 1);
  });
  on('#cloth', (e) => {
    if (suppress && e.detail) {
      suppress = false;
      return;
    }
    if (phase === 'ask') {
      const cue = $('#towel .guess');
      cue.textContent = cue.textContent === 'Pick one or skip below' ? 'More, the same or less?' : 'Pick one or skip below';
      $('#towel .point span').textContent = 'Guess!';
      cloth.setAttribute('aria-label', 'Show the question and choices');
      $('#waterQuestion').focus({ preventScroll: true });
      frameTowel();
      return;
    }
    if (phase !== 'react') return;
    if (!e.detail || e.target.closest('.glint')) {
      inside();
      return;
    }
    const [px, py] = onCloth(e);
    if (py >= 321 - 0.174 * px)
      spot(clamp(px / width, 0.075, 0.925) * width, clamp(py / height, 0, 0.96) * height);
  });
  predict('water', wet);
  function showRays(dry) {
    all('[data-dry]').forEach((b) => b.setAttribute('aria-pressed', (b.dataset.dry === 'yes') === dry));
    const ray = dry ? 'M100 31L189 99L283 29' : 'M100 31L189 99L228 176L244 197';
    const strands = [
      'M-8 125C71 183 145 102 209 125S341 160 417 105',
      'M-9 206C56 237 159 161 240 195S325 215 417 175',
      'M-8 274C116 225 161 293 269 259S363 240 421 240',
    ];
    const bed = strands
      .map(
        (s) =>
          '<g fill="none" stroke-linecap="round"><path d="' +
          s +
          '" stroke="#1d469a" stroke-width="44"/><path d="' +
          s +
          '" stroke="url(#thread)" stroke-width="41"/>' +
          [-13, -6, 1, 9, 15]
            .map(
              (dy, j) =>
                '<path transform="translate(0 ' +
                dy +
                ')" d="' +
                s +
                '" stroke="' +
                (j % 2 ? '#133281' : '#e6ffff') +
                '" stroke-width="1.8" opacity=".36"/>',
            )
            .join('') +
          '</g>',
      )
      .join('');
    const animate = reduce()
      ? ''
      : '<circle r="6.5" fill="#fff" stroke="#ffa31c" stroke-width="2.5"><animateMotion dur="2.7s" path="' +
        ray +
        '" keyPoints="0;1;1" keyTimes="0;0.74;1" calcMode="linear" repeatCount="1"/></circle>';
    $('#raysPanel').innerHTML =
      '<svg viewBox="0 0 400 320" role="img" aria-label="' +
      (dry
        ? 'Light reflects at the first fibre and returns to the surface.'
        : 'Light enters another fibre and the dye absorbs it.') +
      '" stroke="none"><defs><linearGradient id="thread" x1="0" y1="0" x2="0.2" y2="1"><stop stop-color="#478eef"/><stop offset=".35" stop-color="#7ab9ff"/><stop offset=".77" stop-color="#316cd7"/><stop offset="1" stop-color="#103795"/></linearGradient></defs><rect width="400" height="320" fill="' +
      (dry ? '#182c53' : '#116188') +
      '"/>' +
      bed +
      '<path d="' +
      ray +
      '" fill="none" stroke="#76480e" stroke-width="8"/><path d="' +
      ray +
      '" fill="none" stroke="#ffcf40" stroke-width="5"/><path d="M132 65l15 2-6-14" fill="#ffcf40" stroke="#ffcf40"/>' +
      (dry
        ? '<path d="M264 33l19-4-5 18" fill="none" stroke="#ffcf40" stroke-width="5"/>'
        : '<circle cx="244" cy="197" r="8" fill="#17254a" stroke="#ffd846" stroke-width="3"/>') +
      animate +
      '<g fill="white" stroke="none" style="font:700 25px Caveat"><text x="18" y="64">Light</text><text x="314" y="93">' +
      (dry ? 'Air' : 'Water') +
      '</text><text x="18" y="191" stroke="#162956" stroke-width="3.5" paint-order="stroke">Cotton</text></g></svg>';
    $('#rayTitle').textContent = dry ? 'More light gets out.' : 'More light goes in.';
    $('#rayText').textContent = dry
      ? 'Air fills the gaps between dry cotton fibres. When light hits a fibre, some bounces back towards you. Tap Wet to see where else it can go.'
      : 'Water fills the gaps. Light slows down less on the way from water into cotton than it does from air. Less bounces back. More goes deeper, where the blue dye can absorb it.';
    $('#clothCaption').textContent = dry ? 'One way light escapes' : 'The dye catches it';
  }
  function inside() {
    phase = 'learn';
    cloth.hidden = true;
    $('#cottonDetail').hidden = false;
    mode('towel', 'learn');
    showRays(true);
    moveToTop();
  }
  on('#inside', inside);
  on('#backTowel', () => {
    phase = 'react';
    mode('towel', 'react');
    cloth.hidden = false;
    $('#cottonDetail').hidden = true;
    $('#clothCaption').textContent = 'Draw with water!';
    moveToTop();
  });
  all('[data-dry]').forEach((b) => (b.onclick = () => showRays(b.dataset.dry === 'yes')));
  on('#towel .tiny', () => {
    clearTimeout(dropTimer);
    cancelAnimationFrame(frame);
    frame = 0;
    phase = 'ask';
    blots = [];
    paint.clearRect(0, 0, width, height);
    ink.clearRect(0, 0, width, height);
    finger = null;
    suppress = false;
    cloth.className = 'cloth';
    $('#towel .point span').textContent = 'Tap me!';
    $('#towel .guess').textContent = 'Make a guess';
    cloth.hidden = false;
    $('#cottonDetail').hidden = true;
    $('#towel .tiny').hidden = true;
    $('#clothCaption').textContent = 'Clear water + blue cotton';
    cloth.setAttribute('aria-label', 'Tap me! Make a prediction before the drop lands');
    mode('towel', 'ask');
    moveToTop();
  });
}
