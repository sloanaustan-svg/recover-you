// The paths illustrate a mechanical analogy. No risk factors or health data are inputs.
(function () {
  'use strict';
  const game = document.querySelector('.gn-game');
  if (!game) return;
  const pegs = [[70,90,15],[222,92,24],[380,90,15],[129,174,23],[311,171,24],[55,250,13],[218,245,19],[404,252,14],[141,300,13],[320,299,13]];
  const bumper = [300, 88, 22];
  const buttons = game.querySelectorAll('button');
  const ball = game.querySelector('.gn-ball');
  const trail = game.querySelector('.gn-path');
  const last = game.querySelector('.gn-last');
  const status = game.querySelector('.gn-status');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const messages = [
    'Level table. The ball finishes near the middle.',
    'Tilted to the right. The same ball now finishes on the right.',
    'Same tilt, one extra bumper. This time the ball finishes on the left.'
  ];

  function addPost([x,y,r]) {
    const post = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    post.setAttribute('href', '#gn-post');
    post.setAttribute('transform', 'translate(' + x + ' ' + y + ') scale(' + (r / 24) + ')');
    game.querySelector('.gn-posts').append(post);
    return post;
  }
  pegs.forEach(addPost);
  const extra = addPost(bumper);
  extra.setAttribute('class', 'gn-extra');

  function trace(pegs, tilt) {
    // Fixed 4 ms steps so the same release follows the same path on every screen.
    const dt = .004;
    let x = 211, y = 29, vx = 0, vy = 0;
    const path = [[x,y]];
    for (let step = 1; step <= 1500; step++) {
      vx += tilt * dt;
      vy += 730 * dt;
      x += vx * dt;
      y += vy * dt;
      if (x < 24 || x > 436) {
        x = Math.max(24, Math.min(x,436));
        vx *= -.63;
      }
      for (const [cx,cy,r] of pegs) {
        const dx = x - cx, dy = y - cy;
        const distance = Math.hypot(dx,dy);
        if (distance >= r + 10) continue;
        const nx = dx / distance, ny = dy / distance;
        x = cx + nx * (r + 10);
        y = cy + ny * (r + 10);
        const impulse = 1.57 * Math.min(0, vx * nx + vy * ny);
        vx -= impulse * nx;
        vy -= impulse * ny;
      }
      if (y >= 355) {
        path.push([x,355]);
        break;
      }
      path.push([x,y]);
    }
    return path;
  }

  let frame;
  let previous = '';
  let selected = -1;
  function run(mode, animate) {
    cancelAnimationFrame(frame);
    const path = trace(mode === 2 ? pegs.concat([bumper]) : pegs, mode === 0 ? 0 : 180);
    const points = path.map(([x,y]) => x.toFixed(1) + ' ' + y.toFixed(1));
    extra.style.display = mode === 2 ? '' : 'none';
    buttons.forEach((button,i) => button.setAttribute('aria-pressed', String(i === mode)));
    if (mode !== selected) last.setAttribute('d', previous);
    selected = mode;
    previous = 'M' + points.join('L');
    const start = performance.now();
    function draw(now) {
      const index = animate && !reduced.matches
        ? Math.min(points.length - 1, Math.max(0, Math.floor((now - start) / 4)))
        : points.length - 1;
      ball.setAttribute('transform', 'translate(' + points[index] + ')');
      trail.setAttribute('d', 'M' + points.slice(0,index + 1).join('L'));
      if (index < points.length - 1) frame = requestAnimationFrame(draw);
      else status.textContent = messages[mode];
    }
    status.textContent = 'Following the ball…';
    draw(start);
  }

  buttons.forEach((button,i) => button.addEventListener('click', () => run(i,true)));
  game.hidden = false;
  run(0,false);
})();
