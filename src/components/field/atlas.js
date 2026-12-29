import data from './coasts.json';
import { controls } from './controls.js';
export function mount(root) {
  const { $, on, reduce, clamp, moveToTop, mode, predict } = controls(root);
  const rad = Math.PI / 180,
    chart = $('#chart'),
    scale = 80;
  const { sin, cos, atan2, asin, log, tan, atan, exp, PI } = Math;
  const merc = ([lon, lat]) => [
    194 + scale * lon * rad,
    248 - scale * log(tan(PI / 4 + (clamp(lat, -85, 85) * rad) / 2)),
  ];
  const unproject = ([x, y]) => [
    (x - 194) / scale / rad,
    (2 * atan(exp((248 - y) / scale)) - PI / 2) / rad,
  ];
  const home = { greenland: [-42, 73], africa: [18, 3] };
  const pieces = ['greenland', 'africa'];
  let selected = 'greenland',
    coord = home.greenland,
    drag,
    timer = 0,
    settled = false;
  function drawPath(rings, project) {
    return rings
      .map(
        (points) =>
          points
            .map((v, i) => {
              const [x, y] = project(v);
              return (i ? 'L' : 'M') + x.toFixed(2) + ' ' + y.toFixed(2);
            })
            .join('') + 'Z',
      )
      .join('');
  }
  function local(key, [lon, lat]) {
    const x = (lon - home[key][0]) * rad,
      y = lat * rad,
      a = home[key][1] * rad;
    return [
      cos(y) * sin(x),
      cos(a) * sin(y) - sin(a) * cos(y) * cos(x),
      sin(a) * sin(y) + cos(a) * cos(y) * cos(x),
    ];
  }
  function rotate(key, center) {
    const b = center[1] * rad;
    return (point) => {
      const [east, north, up] = local(key, point);
      const lat = asin(clamp(north * cos(b) + up * sin(b), -1, 1));
      const lon = atan2(east, up * cos(b) - north * sin(b));
      return merc([center[0] + lon / rad, lat / rad]);
    };
  }
  function setup() {
    let lines = '';
    for (let x = -150; x <= 150; x += 15) {
      const vx = merc([x, 0])[0];
      lines += 'M' + vx + ' 0v320';
    }
    for (let y = -45; y <= 83; y += 15) {
      const vy = merc([0, y])[1];
      lines += 'M0 ' + vy + 'h400';
    }
    $('#grid').innerHTML =
      '<path d="' +
      lines +
      '"/><path d="M0 248h400" stroke="#17698b" stroke-dasharray="4 6" stroke-width="1.3"/><text x="11" y="241" stroke="none" fill="#19485a" style="font:700 15px DM Sans">Equator</text>';
    $('#world').setAttribute('d', drawPath(data.world, merc));
    $('#where').setAttribute('transform', 'translate(137 79)');
    $('#africaText').setAttribute('x', 191);
    $('#africaText').setAttribute('y', 237);
    $('#africaText').style.fontSize = '15px';

    drawBase();
    drawCount();
  }
  function drawBase() {
    for (const k of pieces) $('#' + k).setAttribute('d', drawPath(data[k], merc));
  }
  function movePiece(key) {
    cancelAnimationFrame(timer);
    drawBase();
    selected = key;
    coord = home[key];
    chart.append($('#' + key));
    chart.append($('#where'));
    chart.append($('#mapLabels'));
    $('#ghost').setAttribute('d', drawPath(data[key], merc));
    $('#mapLabels').style.display = 'none';
    $('#where').style.display = 'none';
    $('.mapInfo').hidden = false;
  }
  function update(pos) {
    const isGreen = selected === 'greenland';
    coord = [clamp(pos[0], -100, 109), clamp(pos[1], -25, isGreen ? 73 : 45)];
    $('#' + selected).setAttribute('d', drawPath(data[selected], rotate(selected, coord)));
    const lat = Math.round(coord[1]);
    $('.mapInfo').style.top = coord[1] > 42 && coord[0] > 5 ? 'auto' : '6%';
    $('.mapInfo').style.bottom = coord[1] > 42 && coord[0] > 5 ? '5%' : 'auto';
    $('.mapInfo').textContent =
      (isGreen ? 'Greenland' : 'Africa') +
      ' · ' +
      Math.abs(lat) +
      '°' +
      (lat < 0 ? 'S' : lat > 0 ? 'N' : '');
    $('#mapCaption').textContent = isGreen ? 'Drag it north again' : 'Try moving it south';
  }
  function reveal(guess) {
    const p = $('#geoPrediction');
    const prefix =
      guess === '14'
        ? 'You’ve got it. '
        : guess === '1'
          ? 'The map makes one look plausible. '
          : guess === '4'
            ? 'Even four would cover less than a third of Africa. '
            : '';
    p.textContent =
      prefix +
      (selected === 'greenland'
        ? 'Watch Greenland as you move it. The closer it gets to the equator, the less this map stretches it.'
        : 'Watch Africa swell as you drag it north. That same stretch makes Greenland look huge on the map.');
    if (!settled) {
      mode('map', 'react');
    }
    settled = true;
  }
  function ride(key, guess) {
    const same = selected === key && settled;
    const start = same ? coord : home[key];
    const goal =
      key === 'greenland'
        ? start[1] > 46
          ? [18, 3]
          : home.greenland
        : start[1] < 25
          ? [-24, 45]
          : home.africa;
    movePiece(key);
    reveal(guess);
    update(start);
    const time = performance.now();
    function step(now) {
      const f = reduce() ? 1 : clamp((now - time) / 1550, 0, 1);
      const t = (1 - cos(PI * f)) / 2;
      update([start[0] + t * (goal[0] - start[0]), start[1] + t * (goal[1] - start[1])]);
      if (f < 1) timer = requestAnimationFrame(step);
      else caption();
    }
    timer = requestAnimationFrame(step);
  }
  function caption() {
    $('#mapCaption').textContent =
      selected === 'greenland'
        ? coord[1] < 40
          ? 'Drag it north again'
          : 'Drag it south'
        : coord[1] < 24
          ? 'Drag Africa north'
          : 'Drag it south again';
    chart.setAttribute(
      'aria-label',
      $('.mapInfo').textContent +
        '. Near the poles land looks larger on this Mercator map. Use the move buttons to compare.',
    );
  }
  function pointer(e) {
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(chart.getScreenCTM().inverse());
    return [p.x, p.y];
  }
  // Some touch browsers still pan the parent SVG when the finger starts on a path.
  // Cancel the native pan on the two actual drag targets only.
  for (const piece of pieces) {
    $('#' + piece).addEventListener(
      'touchstart',
      (event) => {
        if (event.touches.length === 1 && event.cancelable) event.preventDefault();
      },
      { passive: false },
    );
  }
  chart.addEventListener('pointerdown', (e) => {
    if (drag || e.button !== 0) return;
    let key = e.target.id;
    if (!pieces.includes(key)) return;
    // A shrunken outline may sit over the other one. Give the last move
    // a 44 CSS pixel target on land without ever intercepting open water.
    if (settled && key !== selected) {
      const centre = new DOMPoint(...merc(coord)).matrixTransform(chart.getScreenCTM());
      if (Math.hypot(e.clientX - centre.x, e.clientY - centre.y) <= 22) key = selected;
    }
    e.preventDefault();
    chart.setPointerCapture(e.pointerId);
    const p = pointer(e);
    const prev = selected === key ? coord : home[key];
    drag = { id: e.pointerId, p, start: merc(prev), key, active: false };
  });
  chart.addEventListener('pointermove', (e) => {
    if (drag?.id !== e.pointerId) return;
    const p = pointer(e),
      dx = p[0] - drag.p[0],
      dy = p[1] - drag.p[1];
    if (!drag.active && Math.hypot(dx, dy) < 4) return;
    if (!drag.active) {
      movePiece(drag.key);
      drag.active = true;
    }
    update(unproject([drag.start[0] + dx, drag.start[1] + dy]));
  });
  function end(e) {
    if (drag?.id !== e.pointerId) return;
    if (drag.active) {
      caption();
      reveal();
    } else if (e.type === 'pointerup') ride(drag.key);
    drag = null;
  }
  for (const evt of ['pointerup', 'pointercancel', 'lostpointercapture']) chart.addEventListener(evt, end);
  on('#ride', () => ride('greenland'));
  on('#north', () => ride('africa'));
  predict('land', (guess) => ride('greenland', guess));
  function counted(k) {
    // Lambert azimuthal equal area, centred individually, with a common scale.
    const rings = data[k].map((r) =>
      r.map((p) => {
        const [e, n, u] = local(k, p),
          f = 132 * Math.sqrt(2 / (1 + u));
        return [e * f, -n * f];
      }),
    );
    const xs = rings.flat().map((p) => p[0]),
      ys = rings.flat().map((p) => p[1]);
    const x = (Math.min(...xs) + Math.max(...xs)) / 2,
      y = (Math.min(...ys) + Math.max(...ys)) / 2;
    return drawPath(rings, (p) => [p[0] - x, p[1] - y]);
  }
  function drawCount() {
    const outline = counted('greenland');
    let islands = '';
    for (let i = 0; i < 14; i++) {
      const x = 235 + (i % 4) * 40 + (i > 11 ? 40 : 0),
        y = 63 + Math.floor(i / 4) * 61;
      islands += '<use href="#mini" x="' + x + '" y="' + y + '" style="animation-delay:' + i * 95 + 'ms"/>';
    }
    $('#numbers').innerHTML =
      '<svg viewBox="0 0 400 320" role="img" aria-label="One orange Africa next to fourteen separate green outlines of Greenland at the same area scale."><defs><path d="' +
      outline +
      '" id="mini" fill="#00705b"/></defs><path d="' +
      counted('africa') +
      '" transform="translate(105 151)" fill="#f57937" stroke="#b45422" stroke-width="1.5"/>' +
      islands +
      '<g fill="#142139" style="font:700 19px DM Sans" text-anchor="middle"><text x="103" y="304">Africa</text><text x="295" y="304">14 Greenlands</text></g></svg>';
  }
  function count(state) {
    cancelAnimationFrame(timer);
    $('#numbers').hidden = !state;
    chart.style.visibility = state ? 'hidden' : '';
    $('#map .mapActions').hidden = state;
    $('.mapInfo').hidden = state;
    mode('map', state ? 'learn' : 'react');
    moveToTop();
    if (state) $('#mapCaption').textContent = 'Same area scale';
    else caption();
  }
  on('#compare', () => count(true));
  on('#backMap', () => count(false));
  on('#map .tiny', () => {
    cancelAnimationFrame(timer);
    drag = null;
    settled = false;
    selected = 'greenland';
    coord = home.greenland;
    $('#numbers').hidden = true;
    chart.style.visibility = '';
    $('.mapInfo').hidden = true;
    $('#map .mapActions').hidden = false;
    $('#ghost').removeAttribute('d');
    $('#where').style.display = '';
    $('#mapLabels').style.display = '';
    $('#mapCaption').textContent = 'Greenland + Africa';
    chart.setAttribute('aria-label', 'Mercator map, Greenland in green and Africa in orange.');
    drawBase();
    mode('map', 'ask');
    moveToTop();
  });
  setup();
}
