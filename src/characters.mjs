const skin = '#ffbd9e';
const dark = '#11131d';
const palette = {
  code:'#b3adff', create:'#dcfb88', explore:'#ffac98',
};
const portraits = {
  code: [
    '......hhhhh.............',
    '.....hhhhhhh............',
    '.....hssshh.............',
    '.....hshshs.............',
    '......ssss.......aaa....',
    '.....aaaa.......addda...',
    '....aaaaaa......addda...',
    '....aaaaaaa.....addda...',
    '....aaaaaa......aaaaa...',
    '....aaaaa......ddddd....',
    '..dddddddddddddddddd....',
    '...d..ddddd........d....',
    '...d...ddd.........d....',
    '...d...hh..........d....',
  ],
  create: [
    '......hhhhh.......d.....',
    '.....hhhhhhh....ddddd...',
    '.....hssshh.....dpppd...',
    '.....hshshs.....dpppd...',
    '......ssss......dpppd...',
    '.....aaaa.......ddddd...',
    '....aaaaaa.......d.d....',
    '....aaaaaaa......d.d....',
    '....aaaaaa.......d..d...',
    '....aaaaa........d..d...',
    '.....dddd.......d...d...',
    '.....d..d.......d...d...',
    '.....d..d.......d....d..',
    '.....h..h.......d....d..',
  ],
  explore: [
    '..........hhhh..........',
    '........hhhhhhhh........',
    '.....aaaa.hsshh.........',
    '.....add..hshss.........',
    '....aadd...ssss.........',
    '....aada..aaaa..........',
    '....aada.aaaaaa.........',
    '.....ada.aaaaaaa........',
    '......d..aaaaa..........',
    '.........aaaa...........',
    '.........dddd...........',
    '.........d..d...........',
    '.........d..d...........',
    '.........h..h...........',
  ],
};

function draw(canvas, elapsed, moving, react) {
  const section = canvas.dataset.character;
  const pixels = portraits[section];
  const ctx = canvas.getContext('2d');
  const phase = moving ? Math.floor(elapsed / 220) % 4 : 0;
  const step = moving && section === 'explore' ? phase % 2 : 0;
  const colors = { a:palette[section], d:'#666679', h:'#56506a', s:skin, p:'#3c512f' };
  const cell = 3;
  const point = (x,y,color) => {
    ctx.fillStyle = color;
    ctx.fillRect(x * cell,y * cell,cell,cell);
  };

  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.fillStyle = '#282833';
  ctx.fillRect(2, 48, 65, 3);

  pixels.forEach((row,y) => [...row].forEach((value,x) => {
    if (value !== '.') point(x + (y < 11 ? step : 0),y + 1 - (react ? 1 : 0),colors[value]);
  }));

  if (section === 'code') {
    point(16, 6, phase < 2 ? '#f5f2e9' : palette.code);
    point(17, 7, palette.code);
    point(10 + phase % 3, 10 - phase % 2, skin);
    point(11 + phase % 3, 10 - phase % 2, skin);
  }
  if (section === 'create') {
    for (let x = 10; x < 15; x++) point(x, 8 - Math.floor((x - 10 + phase) / 3), x < 13 ? skin : '#b2a1ff');
    point(17 + phase % 3, 4 + phase % 2, '#f4a1ac');
  }
  if (section === 'explore' && step) {
    for (let x = 8; x < 14; x++) for (let y = 12; y <= 14; y++) ctx.clearRect(x * cell, y * cell, cell, cell);
    point(9,12,colors.d); point(8,13,colors.d); point(8,14,colors.h);
    point(12,12,colors.d); point(13,13,colors.d); point(14,14,colors.h);
  }
  if (react) {
    point(19,2,palette[section]); point(20,1,palette[section]); point(20,3,palette[section]);
    point(20,2,dark); point(21,2,palette[section]);
  }
}

export function animateCharacters() {
  const sprites = [...document.querySelectorAll('[data-character]')];
  if (!sprites.length) return () => {};
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const visible = new Set();
  const reaction = new Map();
  let frame = 0;
  let previous = 0;

  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) visible.add(target);
      else visible.delete(target);
    }
    schedule();
  });

  function schedule() {
    if (!frame && visible.size && !reduced.matches) frame = requestAnimationFrame(tick);
  }

  function tick(now) {
    frame = 0;
    if (reduced.matches) return;
    if (now - previous > 65) {
      previous = now;
      for (const sprite of visible) draw(sprite,now,true,(reaction.get(sprite) || 0) > now);
    }
    schedule();
  }

  function onSpray(event) {
    for (const sprite of visible) {
      const bounds = sprite.getBoundingClientRect();
      if (Math.hypot(event.detail.x - (bounds.left + bounds.width / 2), event.detail.y - (bounds.top + bounds.height / 2)) < 115) {
        reaction.set(sprite,performance.now() + 430);
      }
    }
  }

  function preferencesChanged() {
    if (reduced.matches) sprites.forEach(sprite => draw(sprite,0,false,false));
    else schedule();
  }

  for (const sprite of sprites) {
    draw(sprite,0,false,false);
    observer.observe(sprite);
  }
  window.addEventListener('surface-spray',onSpray);
  reduced.addEventListener('change',preferencesChanged);
  return () => {
    observer.disconnect();
    cancelAnimationFrame(frame);
    window.removeEventListener('surface-spray',onSpray);
    reduced.removeEventListener('change',preferencesChanged);
  };
}
