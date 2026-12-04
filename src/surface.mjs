export const tools = {
  string:{ en:'Silly String', ru:'Цветная нить', hint:{ en:'Hold an empty spot to shoot a string. Grab a strand to stretch it.', ru:'Зажми указатель на свободном месте, чтобы выпустить нить. Нить можно схватить и растянуть.' } },
  spray:{ en:'Spray paint', ru:'Спрей', hint:{ en:'Hold and move slowly for a denser coat. A longer spray can drip.', ru:'Веди указатель медленно, чтобы след был плотнее. Если задержаться на месте, краска потечёт.' } },
  sand:{ en:'Sand', ru:'Песок', hint:{ en:'Hold to pour sand. Grains can settle on the headings.', ru:'Зажми указатель, чтобы сыпать песок. Песчинки оседают на заголовках.' } },
  confetti:{ en:'Confetti', ru:'Конфетти', hint:{ en:'Click an empty spot or hold on touch to release confetti.', ru:'Нажми на свободное место, чтобы выпустить конфетти. На телефоне удерживай касание.' } },
  letters:{ en:'Letters', ru:'Буквы', hint:{ en:'Drag a letter. It springs back when released.', ru:'Перетащи букву. После отпускания она вернётся на место.' } },
};

export const cans = {
  classic:{ en:'Classic', ru:'Классический' }, graffiti:{ en:'Graffiti', ru:'Граффити' },
  marker:{ en:'Marker', ru:'Маркер' }, crosshair:{ en:'Crosshair', ru:'Прицел' },
};
export const flows = {
  balanced:{ en:'Balanced', ru:'Обычная', gravity:.31, turn:1.75, drag:.983, length:8 },
  curly:{ en:'Curly', ru:'Кудрявая', gravity:.26, turn:3.3, drag:.982, length:7 },
  heavy:{ en:'Heavy', ru:'Тяжёлая', gravity:.73, turn:1.17, drag:.967, length:9 },
  floaty:{ en:'Floaty', ru:'Парящая', gravity:.1, turn:1.4, drag:.992, length:10 },
  chaos:{ en:'Chaos', ru:'Хаотичная', gravity:.33, turn:4, drag:.987, length:7 },
};
export const palettes = {
  section:{ en:'By section', ru:'По разделу' },
  neon:{ en:'Neon', ru:'Неон', colors:['#b8ff36','#ff4ebb','#48f9ff','#ffe051'] },
  ink:{ en:'Ink', ru:'Чернила', colors:['#a8a6bb','#f6f0e2','#80859b','#c6bdab'] },
  pastel:{ en:'Pastel', ru:'Пастель', colors:['#fbbdd3','#ffcf98','#bed6fe','#c5f3d9'] },
};

const interactive = 'a,button,input,textarea,select,dialog,summary,[contenteditable],.site-header';
const segmenter = new Intl.Segmenter(undefined,{ granularity:'grapheme' });
const random = (low,high) => low + Math.random() * (high - low);
const clamp = (value,min,max) => Math.min(max,Math.max(min,value));
const dpr = () => Math.min(2,window.devicePixelRatio || 1);
const stepMs = 1000 / 60;
const particleLimit = 420;

function textNodes(element) {
  const walker = document.createTreeWalker(element,NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  return nodes;
}

function headingLetters(heading) {
  return textNodes(heading).flatMap(node => [...segmenter.segment(node.data)]
    .filter(({segment}) => segment.trim())
    .map(({segment,index}) => {
      const range = document.createRange();
      range.setStart(node,index);
      range.setEnd(node,index + segment.length);
      return { segment,range };
    }));
}

function wrapLetters(heading) {
  if (heading.querySelector('.letter-unit')) return;
  for (const node of textNodes(heading)) {
    const fragment = document.createDocumentFragment();
    for (const {segment} of segmenter.segment(node.data)) {
      if (segment.trim()) {
        const letter = document.createElement('span');
        letter.className = 'letter-unit';
        letter.textContent = segment;
        fragment.append(letter);
      } else fragment.append(segment);
    }
    node.replaceWith(fragment);
  }
}

function ledgeOf(image, bounds) {
  const card = image.closest('.postcard');
  const transform = card ? getComputedStyle(card).transform : 'none';
  if (transform === 'none') return [bounds.left,bounds.top,bounds.right,bounds.top];
  const matrix = new DOMMatrixReadOnly(transform);
  const rect = card.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const x = image.offsetLeft - card.offsetWidth / 2;
  const y = image.offsetTop - card.offsetHeight / 2;
  const project = distance => [cx + (x + distance) * matrix.a + y * matrix.c, cy + (x + distance) * matrix.b + y * matrix.d];
  return [...project(0), ...project(image.offsetWidth)];
}

function createCollision() {
  const resolution = .55;
  const mask = document.createElement('canvas');
  const ctx = mask.getContext('2d',{ willReadFrequently:true });
  let headings = [];
  let masks = new WeakMap();
  let images = [];
  let boxes = [];
  let ledges = [];
  let viewportWidth;

  function connect() {
    headings = [...document.querySelectorAll('[data-letter-surface]')].map(element => ({ element, letters:headingLetters(element) }));
    images = [...document.querySelectorAll('[data-ledge]')];
    invalidateMasks();
  }

  function invalidateMasks() {
    masks = new WeakMap();
  }

  function invalidateHeading(letter) {
    masks.delete(letter.closest('[data-letter-surface]'));
  }

  // Store each glyph mask relative to its heading, so scrolling a sticky
  // heading moves the mask without another rasterization or canvas readback.
  function rasterize({element,letters}, bounds) {
    const style = getComputedStyle(element);
    const font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    ctx.font = font;
    const metrics = ctx.measureText('Hg');
    const ascent = metrics.fontBoundingBoxAscent ?? parseFloat(style.fontSize) * .8;
    const descent = metrics.fontBoundingBoxDescent ?? parseFloat(style.fontSize) * .2;
    let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
    const glyphs = letters.map(({segment,range}) => {
      const rect = range.getBoundingClientRect();
      const x = rect.left - bounds.left;
      const y = rect.top - bounds.top;
      const glyph = ctx.measureText(segment);
      left = Math.min(left,x - glyph.actualBoundingBoxLeft);
      right = Math.max(right,x + glyph.actualBoundingBoxRight);
      top = Math.min(top,y);
      bottom = Math.max(bottom,y + ascent + descent);
      return {segment,x,y};
    });
    left = Math.floor(left - 2);
    top = Math.floor(top - 2);
    const width = Math.ceil((right - left + 2) * resolution);
    const height = Math.ceil((bottom - top + 2) * resolution);
    mask.width = width;
    mask.height = height;
    ctx.setTransform(resolution,0,0,resolution,-left * resolution,-top * resolution);
    ctx.fillStyle = '#fff';
    ctx.textBaseline = 'alphabetic';
    ctx.font = font;
    for (const {segment,x,y} of glyphs) ctx.fillText(segment,x,y + ascent);
    const rgba = ctx.getImageData(0,0,width,height).data;
    const alpha = new Uint8Array(width * height);
    for (let i = 0; i < alpha.length; i++) alpha[i] = rgba[i * 4 + 3];
    return {alpha,left,top,width,height};
  }

  function refreshHeadings() {
    viewportWidth = innerWidth;
    boxes = [];
    for (const heading of headings) {
      const {element,letters} = heading;
      if (!letters.length) continue;
      const bounds = element.getBoundingClientRect();
      if (!bounds.width || !bounds.height) continue;
      let glyphMask = masks.get(element);
      if (!glyphMask) {
        glyphMask = rasterize(heading,bounds);
        masks.set(element,glyphMask);
      }
      const left = bounds.left + glyphMask.left;
      const top = bounds.top + glyphMask.top;
      boxes.push({element,bounds,glyphMask,left,top,right:left + glyphMask.width / resolution,bottom:top + glyphMask.height / resolution});
    }
  }

  function refreshLedges() {
    ledges = [];
    for (const element of images) {
      const bounds = element.getBoundingClientRect();
      if (!bounds.width || !bounds.height) continue;
      ledges.push({element,bounds,line:ledgeOf(element,bounds)});
    }
  }

  function supportsGlyph({element,x,y}) {
    const mask = masks.get(element);
    if (!mask) return false;
    const column = Math.floor((x - mask.left) * resolution);
    // A heading contact is stored one pixel above its glyph.
    const row = Math.floor((y + 1 - mask.top) * resolution);
    return column >= 0 && column < mask.width && row >= 0 && row < mask.height &&
      mask.alpha[row * mask.width + column] >= 105;
  }

  function hit(fromX,fromY,toX,toY) {
    const dx = toX - fromX;
    const dy = toY - fromY;
    if (dy <= 0) return;
    let first = 1;
    let imageHit;

    for (const {element,bounds,line:[left,top,right,bottom]} of ledges) {
      if (right <= left || toY < Math.min(top,bottom) || fromY > Math.max(top,bottom)) continue;
      const slope = (bottom - top) / (right - left);
      const approach = dy - slope * dx;
      if (approach <= 0) continue;
      const crossing = (top + slope * (fromX - left) - fromY) / approach;
      if (crossing < 0 || crossing > first) continue;
      const x = fromX + dx * crossing;
      if (x < left || x > right) continue;
      first = crossing;
      imageHit = {element,bounds,x,y:fromY + dy * crossing,edgeFraction:(x - left) / (right - left)};
    }

    let headingHit;
    for (const {element,bounds,glyphMask,left,top,right,bottom} of boxes) {
      if (fromY >= bottom || toY < top || Math.max(fromX,toX) < left || Math.min(fromX,toX) >= right) continue;
      const samples = Math.max(1,Math.ceil(Math.max(Math.abs(dx),dy) * first * resolution));
      for (let sample = 0; sample <= samples; sample++) {
        const progress = first * sample / samples;
        const x = fromX + dx * progress;
        const y = fromY + dy * progress;
        if (x < 0 || x >= viewportWidth) continue;
        if (x < left || x >= right || y < top || y >= bottom) continue;
        const index = Math.floor((y - top) * resolution) * glyphMask.width + Math.floor((x - left) * resolution);
        if (glyphMask.alpha[index] < 105) continue;
        first = progress;
        headingHit = {element,bounds,x,y:y - 1};
        break;
      }
    }
    return headingHit || imageHit;
  }

  return { connect,invalidateMasks,invalidateHeading,refreshHeadings,refreshLedges,supportsGlyph,hit };
}

export function createSurface(canvas) {
  const ctx = canvas.getContext('2d');
  const collision = createCollision();
  const paintCache = document.createElement('canvas');
  const paintCtx = paintCache.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const settings = { tool:'string', can:'classic', flow:'balanced', palette:'section' };
  let frame = 0, lastTime = null, frameDebt = 0, paintDebt = 0, geometryDirty = true;
  let active, touch, touchTimer, hover, dragged, demoTimer;
  let strings = [], particles = [], marks = [], springs = [];
  let paintedMarks = 0, lastDrawX, lastDrawY;
  let documentFloor = 0, floorDirty = true;
  let stillFrames = 0, scrollYAt = window.scrollY, scrollForce = 0;
  let targets = [];
  let themeColors;
  const movingLedges = new Set();

  const pageX = x => x + window.scrollX;
  const pageY = y => y + window.scrollY;

  function schedule() {
    stillFrames = 0;
    if (!frame) frame = requestAnimationFrame(tick);
  }

  function invalidatePosition() {
    geometryDirty = true;
    paintedMarks = 0;
    if (marks.length || strings.length || particles.length || active || hover) schedule();
  }

  function invalidateLayout() {
    floorDirty = true;
    collision.invalidateMasks();
    invalidatePosition();
  }

  function refreshFloor() {
    // Keep resting material relative to the document as its height changes.
    const nextFloor = document.scrollingElement.scrollHeight - 12;
    const shift = nextFloor - documentFloor;
    documentFloor = nextFloor;
    floorDirty = false;
    if (!shift) return;
    for (const {points} of strings) {
      const resting = points.every(point => point.settled && !point.grabbed);
      for (const point of points) {
        if (!point.settled || point.grabbed) continue;
        point.settled = resting;
        point.y = point.py = resting ? point.y + shift : Math.min(point.y,nextFloor);
      }
    }
  }

  function resize() {
    const ratio = dpr();
    canvas.width = Math.round(innerWidth * ratio);
    canvas.height = Math.round(innerHeight * ratio);
    invalidateLayout();
  }

  function refreshCursor() {
    document.documentElement.classList.toggle('letters-mode',settings.tool === 'letters');
    if (settings.tool === 'letters') for (const element of targets) wrapLetters(element);
    collision.connect();
    geometryDirty = true;
    schedule();
  }

  function setOption(field,value) {
    if (settings[field] === value) return;
    settings[field] = value;
    if (field === 'tool') refreshCursor();
    else if (field === 'can') schedule();
  }

  function refreshTheme() {
    const style = getComputedStyle(document.documentElement);
    const color = key => style.getPropertyValue(key).trim();
    themeColors = {
      code: color('--code-accent'),
      create: color('--create-accent'),
      explore: color('--explore-accent'),
      default: color('--hero-accent'),
      cursor: color('--draw-cursor'),
      demo: color('--accent'),
    };
    invalidateLayout();
    schedule();
  }

  function colorAt(x,y) {
    const options = palettes[settings.palette].colors;
    if (options) return options[Math.floor(Math.random() * options.length)];
    const candidate = document.elementsFromPoint(x,y).map(element => element.closest('[data-section]')).find(Boolean);
    return themeColors[candidate?.dataset.section] || themeColors.default;
  }

  function start(x,y,target,pointerType) {
    const mode = settings.tool;
    const letter = target.closest('.letter-unit');
    if (mode === 'letters' && !letter) return false;
    active = { x,y,lastX:x,lastY:y, mode, pointerType, speed:0, since:performance.now(), sprayed:0 };
    if (mode === 'letters') {
      springs = springs.filter(item => item.element !== letter);
      letter.classList.add('letter-moving');
      dragged = { element:letter, startX:x, startY:y, dx:0, dy:0 };
    }
    if (mode === 'string') {
      let found;
      for (const strand of strings) {
        const point = strand.points.find(point => !point.anchor && Math.hypot(point.x - pageX(x),point.y - pageY(y)) < 12);
        if (point) { found = point; break; }
      }
      if (found) {
        found.grabbed = true;
        active.point = found;
      } else {
        const strand = { points:[], color:colorAt(x,y), model:flows[settings.flow], phase:random(0,6), angle:random(-1,1) };
        strings.push(strand);
        if (strings.length > 22) strings.shift();
        active.strand = strand;
      }
    }
    if (mode === 'confetti') {
      if (reduced.matches) createStaticBurst(x,y);
      else {
        const colors = colorsAt(x,y);
        for (let i = 0; i < 36; i++) spawn('confetti',x,y,colors[i % colors.length]);
      }
    }
    if (mode === 'spray') addSpray(active, 1);
    schedule();
    return true;
  }

  function move(x,y) {
    if (!active) return;
    active.speed = Math.hypot(x - active.x,y - active.y);
    active.x = x;
    active.y = y;
    if (dragged) {
      dragged.dx = x - dragged.startX;
      dragged.dy = y - dragged.startY;
      transformLetter(dragged);
    }
    schedule();
  }

  function end() {
    if (!active) return;
    if (active.point) {
      const point = active.point;
      point.grabbed = false;
      point.px = point.x;
      point.py = point.y;
    }
    if (dragged) {
      if (reduced.matches) resetLetter(dragged.element);
      else springs.push({ ...dragged, vx:0,vy:0 });
      dragged = undefined;
    }
    active = undefined;
    paintDebt = 0;
    schedule();
  }

  function transformLetter(letter) {
    letter.element.style.transform = `translate(${letter.dx}px,${letter.dy}px) rotate(${clamp(letter.dx / 4,-16,16)}deg)`;
    collision.invalidateHeading(letter.element);
    geometryDirty = true;
    paintedMarks = 0;
  }

  function resetLetter(element) {
    element.style.removeProperty('transform');
    element.classList.remove('letter-moving');
    collision.invalidateHeading(element);
    geometryDirty = true;
    paintedMarks = 0;
  }

  function addSpray(pen,intensity) {
    const distance = Math.hypot(pen.x - pen.lastX,pen.y - pen.lastY);
    const count = Math.ceil(clamp(10 - pen.speed * .24,2,10) * intensity);
    const radius = settings.can === 'marker' ? 8 : settings.can === 'graffiti' ? 22 : 14;
    const color = colorAt(pen.x,pen.y);
    for (let i = 0; i < count; i++) {
      const mix = distance ? Math.random() : 1;
      const angle = random(0,Math.PI * 2);
      const spread = Math.sqrt(Math.random()) * radius;
      marks.push({
        x:pageX(pen.lastX + (pen.x - pen.lastX) * mix + Math.cos(angle) * spread),
        y:pageY(pen.lastY + (pen.y - pen.lastY) * mix + Math.sin(angle) * spread),
        size:random(.75,2.4),color,opacity:random(.26,.86),mode:'dot',
      });
    }
    if (distance < 7) pen.sprayed += count;
    else pen.sprayed = 0;
    if (pen.sprayed > 33 && !reduced.matches) {
      spawn('drip',pen.x + random(-9,9),pen.y + random(3,10),color);
      pen.sprayed = 0;
    }
    pen.lastX = pen.x;
    pen.lastY = pen.y;
    pen.speed *= .78;
    if (performance.now() - pen.since > 80) window.dispatchEvent(new CustomEvent('surface-spray',{ detail:{ x:pen.x,y:pen.y } }));
  }

  function colorsAt(x,y) {
    return palettes[settings.palette].colors || [colorAt(x,y)];
  }

  function createStaticBurst(x,y) {
    const colors = colorsAt(x,y);
    for (let i = 0; i < 26; i++) marks.push({
      mode:'confetti', x:pageX(x + random(-80,80)), y:pageY(y + random(-52,52)),
      size:random(2.2,5.6), angle:random(0,6.3), color:colors[i % colors.length], opacity:.88,
    });
  }

  function spawn(kind,x,y,color) {
    if (particles.length >= particleLimit) return;
    const burst = kind === 'confetti';
    particles.push({
      x:pageX(x) + (kind === 'sand' ? random(-6,6) : 0),
      y:pageY(y),
      vx:burst ? random(-5,5) : random(-.5,.5),
      vy:burst ? random(-9,-1.5) : random(.2,1.3),
      size:burst ? random(2.5,5) : kind === 'drip' ? random(1.1,2.2) : random(.95,1.75),
      angle:random(0,6.3), spin:random(-.17,.17), color, mode:kind, opacity:kind === 'drip' ? .74 : .9, life:0,
    });
  }

  function pointFor(x,y,vx,vy) {
    return { x,y,px:x-vx,py:y-vy,cooldown:0 };
  }

  function stringEmission(strand,x,y) {
    if (strand.points.length >= 72) return;
    const direction = strand.angle + Math.sin(strand.phase + strand.points.length * .63) * .91;
    const velocity = strand.model.turn;
    strand.points.unshift(pointFor(pageX(x),pageY(y),Math.cos(direction) * velocity,Math.sin(direction) * velocity - 2));
  }

  function pin({element,bounds,x,y,edgeFraction},offsetY = 0) {
    if (edgeFraction !== undefined) return {element,edgeFraction,offsetY};
    return {element,x:x - bounds.left,y:y - bounds.top,offsetY};
  }

  function anchorGeometry(element,boundsCache) {
    if (!boundsCache.has(element)) boundsCache.set(element,{bounds:element.getBoundingClientRect()});
    return boundsCache.get(element);
  }

  function anchorPosition(attachment, boundsCache) {
    const {element,edgeFraction,x,y,offsetY} = attachment;
    const geometry = anchorGeometry(element,boundsCache);
    const {bounds} = geometry;
    if (edgeFraction !== undefined) {
      const [left,top,right,bottom] = geometry.line ??= ledgeOf(element,bounds);
      return {x:pageX(left + (right - left) * edgeFraction),y:pageY(top + (bottom - top) * edgeFraction + offsetY)};
    }
    return {x:pageX(bounds.left + x),y:pageY(bounds.top + y + offsetY)};
  }

  function supportsAnchor(anchor,boundsCache) {
    if (anchor.edgeFraction === undefined) return collision.supportsGlyph(anchor);
    const {bounds} = anchorGeometry(anchor.element,boundsCache);
    return bounds.width > 0 && bounds.height > 0;
  }

  function releaseUnsupportedAnchors(boundsCache) {
    for (const {points} of strings) {
      for (const point of points) {
        if (!point.anchor || supportsAnchor(point.anchor,boundsCache)) continue;
        point.anchor = undefined;
        point.px = point.x;
        point.py = point.y;
      }
    }
    marks = marks.filter(mark => {
      if (!mark.anchor || supportsAnchor(mark.anchor,boundsCache)) return true;
      mark.anchor = undefined;
      if (reduced.matches || particles.length >= particleLimit) {
        mark.onFloor = true;
        return true;
      }
      particles.push({...mark,vx:0,vy:0,spin:0,life:0});
      return false;
    });
  }

  function updateStrings(boundsCache) {
    const scrollLeft = scrollX, scrollTop = scrollY;
    let lively = false;
    for (const strand of strings) {
      const { points, model } = strand;
      let attached = points.some(point => point.anchor);
      let moving = false;
      for (const point of points) {
        if (point.grabbed && active) {
          point.x = pageX(active.x);
          point.y = pageY(active.y);
          continue;
        }
        if (point.anchor) {
          const position = anchorPosition(point.anchor,boundsCache);
          point.x = point.px = position.x;
          point.y = point.py = position.y;
          continue;
        }
        if (point.settled) continue;
        const {x,y} = point;
        const vx = clamp((x - point.px) * model.drag,-11,11);
        const vy = clamp((y - point.py) * model.drag,-18,18);
        point.px = x;
        point.py = y;
        point.x += vx + scrollForce * .09;
        point.y += vy + model.gravity;
        if (hover && !active && !reduced.matches) {
          const dx = x - (hover.x + scrollLeft), dy = y - (hover.y + scrollTop);
          const distance = Math.hypot(dx,dy);
          if (distance > 1 && distance < 35 && hover.force > .2) {
            point.x += dx / distance * hover.force * .21;
            point.y += dy / distance * hover.force * .18;
          }
        }
        if (point.cooldown > 0) point.cooldown--;
        if (point.y > documentFloor && point.y > y) {
          const travel = clamp((documentFloor - y) / (point.y - y),0,1);
          point.x = x + (point.x - x) * travel;
          point.y = documentFloor;
        }
        const hit = point.cooldown ? null : collision.hit(x - scrollLeft,y - scrollTop,point.x - scrollLeft,point.y - scrollTop);
        if (hit) {
          point.x = pageX(hit.x);
          point.y = pageY(hit.y);
          if (!attached || Math.random() < .05) {
            point.anchor = pin(hit);
            attached = true;
          } else {
            point.py = point.y + Math.abs(vy) * .29;
            point.cooldown = 2;
          }
        }
        if (point.y >= documentFloor && !point.anchor) {
          point.y = point.py = documentFloor;
          point.px = point.x;
          point.settled = true;
        }
        if (!point.anchor && !point.settled && (!attached || Math.abs(vx) + Math.abs(vy) > .16)) moving = true;
      }
      for (let pass = 0; pass < 4; pass++) {
        for (let i = 1; i < points.length; i++) {
          const previous = points[i-1];
          const next = points[i];
          const dx = next.x - previous.x, dy = next.y - previous.y;
          const distance = Math.hypot(dx,dy) || 1;
          const correction = (distance - model.length) / distance * .5;
          if (!previous.anchor && !previous.grabbed && !previous.settled) { previous.x += dx * correction; previous.y += dy * correction; }
          if (!next.anchor && !next.grabbed && !next.settled) { next.x -= dx * correction; next.y -= dy * correction; }
        }
      }
      if (!attached && active?.strand !== strand && points.some(point => point.settled) &&
          points.every(point => !point.grabbed && point.y >= documentFloor - model.length)) {
        // Keep the coil where it landed instead of letting the remaining joints jitter.
        for (const point of points) point.settled = true;
        moving = false;
      }
      lively ||= moving;
    }
    return lively;
  }

  function settleParticle(particle,hit,onFloor) {
    const { x,y,size,color,angle,mode,opacity } = particle;
    const mark = { x,y,size,color,angle,mode,opacity };
    if (hit) mark.anchor = pin(hit,-size * .5);
    else if (onFloor) mark.onFloor = true;
    marks.push(mark);
  }

  function updateParticles() {
    const scrollLeft = scrollX, scrollTop = scrollY;
    particles = particles.filter(particle => {
      const {x,y,vx,vy,mode} = particle;
      // Stop at the floor before testing the swept segment for an earlier contact.
      const travel = vy > 0 ? Math.min(1,Math.max(0,documentFloor - y) / vy) : 1;
      particle.x += vx * travel;
      particle.y += vy * travel;
      particle.angle += particle.spin * travel;
      const drip = mode === 'drip';
      if (drip) particle.life++;
      const hit = drip ? null : collision.hit(x - scrollLeft,y - scrollTop,particle.x - scrollLeft,particle.y - scrollTop);
      const onFloor = travel < 1 || particle.y >= documentFloor;
      if (hit || onFloor || (drip && particle.life >= 36)) {
        settleParticle(particle,hit,onFloor);
        return false;
      }
      if (drip && particle.life % 2 === 0 && particle.life < 33) {
        const {x,y,size,color} = particle;
        marks.push({ x,y,size:size * .76,color,mode:'dot',opacity:.41 });
      }
      particle.vx *= drip ? .91 : .94;
      particle.vy += drip ? .11 : mode === 'confetti' ? .16 : .21;
      return true;
    });
  }

  function updateSprings() {
    springs = springs.filter(letter => {
      letter.vx = (letter.vx - letter.dx * .15) * .71;
      letter.vy = (letter.vy - letter.dy * .15) * .71;
      letter.dx += letter.vx;
      letter.dy += letter.vy;
      if (Math.hypot(letter.dx,letter.dy,letter.vx,letter.vy) > .25) {
        transformLetter(letter);
        return true;
      }
      resetLetter(letter.element);
      return false;
    });
  }

  function drawMarks(layer,items,boundsCache,viewport,start = 0) {
    const {left,top,right,bottom} = viewport;
    for (let i = start; i < items.length; i++) {
      const mark = items[i];
      if (mark.anchor) {
        // Remember the rendered world position in case a layout change removes the support.
        const position = anchorPosition(mark.anchor,boundsCache);
        mark.x = position.x;
        mark.y = position.y;
      }
      const {x} = mark;
      const y = mark.onFloor ? documentFloor : mark.y;
      if (x < left - 12 || x > right + 12 || y < top - 12 || y > bottom + 12) continue;
      layer.globalAlpha = mark.opacity;
      layer.fillStyle = mark.color;
      if (mark.mode === 'confetti') {
        layer.save();
        layer.translate(x,y);
        layer.rotate(mark.angle);
        layer.fillRect(-mark.size / 2,-mark.size / 2,mark.size * 1.35,mark.size);
        layer.restore();
      } else {
        layer.beginPath();
        layer.arc(x,y,mark.size,0,Math.PI * 2);
        layer.fill();
      }
    }
  }

  function drawMaterial(boundsCache) {
    const ratio = dpr();
    const width = innerWidth, height = innerHeight, left = scrollX, top = scrollY;
    const viewport = {left,top,right:left + width,bottom:top + height};
    const scrolled = left !== lastDrawX || top !== lastDrawY;
    lastDrawX = left;
    lastDrawY = top;
    ctx.setTransform(ratio,0,0,ratio,0,0);
    ctx.clearRect(0,0,width,height);
    ctx.save();
    // Settled paint is incremental while the viewport and its anchors are at rest.
    const cacheable = marks.length >= 128 && !scrolled && !movingLedges.size && !dragged && !springs.length;
    if (cacheable) {
      if (paintCache.width !== canvas.width || paintCache.height !== canvas.height) {
        paintCache.width = canvas.width;
        paintCache.height = canvas.height;
        paintedMarks = 0;
      }
      if (!paintedMarks) {
        paintCtx.setTransform(1,0,0,1,0,0);
        paintCtx.clearRect(0,0,paintCache.width,paintCache.height);
      }
      if (paintedMarks < marks.length) {
        paintCtx.setTransform(ratio,0,0,ratio,-left * ratio,-top * ratio);
        drawMarks(paintCtx,marks,boundsCache,viewport,paintedMarks);
        paintedMarks = marks.length;
      }
      ctx.setTransform(1,0,0,1,0,0);
      ctx.drawImage(paintCache,0,0);
      ctx.setTransform(ratio,0,0,ratio,0,0);
    } else paintedMarks = 0;
    ctx.translate(-left,-top);
    if (!cacheable) drawMarks(ctx,marks,boundsCache,viewport);
    drawMarks(ctx,particles,boundsCache,viewport);
    ctx.globalAlpha = .9;
    ctx.lineWidth = 2.45;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const { points,color } of strings) {
      if (points.length < 2) continue;
      ctx.strokeStyle = color;
      ctx.beginPath();
      ctx.moveTo(points[0].x,points[0].y);
      for (let i = 1; i < points.length; i++) ctx.lineTo(points[i].x,points[i].y);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawCursor() {
    const visible = Boolean(hover && ['string','spray'].includes(settings.tool) && !document.querySelector('dialog[open]'));
    document.documentElement.classList.toggle('tool-cursor',visible);
    if (!visible) return;
    const {x,y} = hover;
    const can = settings.can;
    ctx.save();
    ctx.translate(x,y);
    ctx.strokeStyle = themeColors.cursor;
    ctx.lineWidth = 1;
    ctx.beginPath();
    if (can === 'classic') {
      ctx.arc(0,0,5,0,Math.PI * 2); ctx.moveTo(6,6); ctx.lineTo(13,13);
    }
    if (can === 'graffiti') {
      ctx.arc(0,0,10,0,Math.PI * 2); ctx.moveTo(-2,0); ctx.lineTo(2,0); ctx.moveTo(0,-2); ctx.lineTo(0,2);
    }
    if (can === 'marker') ctx.rect(-3,-8,6,16);
    if (can === 'crosshair') {
      ctx.moveTo(-9,0);ctx.lineTo(9,0);ctx.moveTo(0,-9);ctx.lineTo(0,9);
    }
    ctx.stroke();
    ctx.restore();
  }

  function advance(boundsCache) {
    if (active) {
      paintDebt++;
      if (active.point) {
        active.point.x = pageX(active.x);
        active.point.y = pageY(active.y);
        active.point.settled = false;
      }
      if (active.strand && active.strand.points.length < 72) {
        stringEmission(active.strand,active.x,active.y);
        if (reduced.matches) {
          if (active.strand.points.length > 1) {
            const previous = active.strand.points[1];
            if (Math.hypot(previous.x - pageX(active.x),previous.y - pageY(active.y)) < 2) active.strand.points.shift();
          }
        } else if (active.strand.points.length === 1) {
          const point = active.strand.points[0];
          active.strand.points.push(pointFor(point.x + 7,point.y + 2,3,-1));
        }
      }
      if (paintDebt >= 2) {
        if (active.mode === 'spray') addSpray(active,1);
        if (active.mode === 'sand') {
          const colors = colorsAt(active.x,active.y);
          for (let i = 0; i < 8; i++) spawn('sand',active.x,active.y,colors[i % colors.length]);
        }
        paintDebt = 0;
      }
    }
    const lively = !reduced.matches && updateStrings(boundsCache);
    if (particles.length) updateParticles();
    if (springs.length) updateSprings();
    if (marks.length > 3800) {
      // Rebuild once per batch of oldest marks instead of once per emitted mark.
      marks.splice(0,256);
      paintedMarks = 0;
    }
    if (hover) hover.force *= .84;
    scrollForce *= .75;
    stillFrames = lively ? 0 : stillFrames + 1;
  }

  function tick(now) {
    frame = 0;
    const layoutChanged = floorDirty;
    if (layoutChanged) refreshFloor();
    const checkAnchors = layoutChanged && (strings.length || marks.some(mark => mark.anchor));
    // Verlet displacements are per step. A slow frame adds a few steps rather
    // than multiplying the previous displacement and accelerating the strand.
    frameDebt += lastTime === null ? stepMs : clamp(now - lastTime,0,3 * stepMs);
    lastTime = now;
    if (checkAnchors || active?.mode === 'sand' || active?.mode === 'string' || strings.length || particles.some(particle => particle.mode !== 'drip')) {
      if (geometryDirty) {
        collision.refreshHeadings();
        collision.refreshLedges();
        geometryDirty = false;
      } else if (movingLedges.size) {
        collision.refreshLedges();
      }
    }
    const boundsCache = new Map();
    if (checkAnchors) releaseUnsupportedAnchors(boundsCache);
    while (frameDebt >= stepMs - .001) {
      frameDebt = Math.max(0,frameDebt - stepMs);
      advance(boundsCache);
    }
    drawMaterial(boundsCache);
    drawCursor();
    const emitting = active && ['string','sand','spray'].includes(active.mode);
    const followingLedge = movingLedges.size && (marks.length || strings.length);
    if (emitting || particles.length || springs.length || followingLedge || (strings.length && stillFrames < 15)) frame = requestAnimationFrame(tick);
    else {
      lastTime = null;
      frameDebt = 0;
    }
  }

  function clear() {
    clearTimeout(demoTimer);
    clearTimeout(touchTimer);
    touch = undefined;
    if (dragged) resetLetter(dragged.element);
    for (const spring of springs) resetLetter(spring.element);
    strings = [];
    particles = [];
    marks = [];
    paintCache.width = paintCache.height = 0;
    paintedMarks = 0;
    springs = [];
    active = undefined;
    dragged = undefined;
    hover = undefined;
    paintDebt = 0;
    geometryDirty = true;
    schedule();
  }

  function connect() {
    targets = [...document.querySelectorAll('[data-letter-surface]')];
    movingLedges.clear();
    clear();
    refreshCursor();
  }

  function demo() {
    const art = document.querySelector('.hero-art');
    if (!art || reduced.matches || settings.tool !== 'string') return;
    const rect = art.getBoundingClientRect();
    const x = Math.round(rect.left + rect.width * .52);
    const y = Math.round(rect.top + rect.height * .18);
    if (y < 0 || y > innerHeight - 25 || active) return;
    const strand = { points:[], color:themeColors.demo, model:flows.curly, phase:.2, angle:-.5 };
    for (let i = 0; i < 19; i++) {
      const at = i / 18;
      strand.points.push(pointFor(pageX(x - at * 101),pageY(y + Math.sin(at * 5.6) * 24 + at * 29),-at * 1.8,Math.sin(at * 8) * 2));
    }
    strings.push(strand);
    schedule();
    demoTimer = setTimeout(() => {
      strings = strings.filter(item => item !== strand);
      schedule();
    },1800);
  }

  function blocked(target) {
    return target.closest(interactive) || document.querySelector('dialog[open]');
  }

  document.addEventListener('pointerdown',event => {
    if (event.pointerType === 'touch' || event.button !== 0 || blocked(event.target)) return;
    if (start(event.clientX,event.clientY,event.target,event.pointerType)) event.preventDefault();
  });
  document.addEventListener('pointermove',event => {
    if (event.pointerType === 'touch') return;
    if (active) move(event.clientX,event.clientY);
    const previousHover = hover;
    hover = !blocked(event.target) ? {
      x:event.clientX,y:event.clientY,
      force:previousHover ? Math.min(12,Math.hypot(event.clientX - previousHover.x,event.clientY - previousHover.y)) : 0,
    } : undefined;
    if (hover || previousHover) schedule();
  },{ passive:true });
  window.addEventListener('pointerup',event => { if (event.pointerType !== 'touch') end(); });
  window.addEventListener('pointercancel',event => { if (event.pointerType !== 'touch') end(); });
  document.documentElement.addEventListener('pointerleave',event => {
    if (event.pointerType === 'touch') return;
    hover = undefined;
    schedule();
  });
  document.addEventListener('touchstart',event => {
    if (event.touches.length !== 1 || blocked(event.target)) return;
    const { clientX:x,clientY:y } = event.touches[0];
    const target = event.target;
    touch = { x,y };
    touchTimer = setTimeout(() => {
      if (touch) touch.started = start(x,y,target,'touch');
    },300);
  },{ passive:true });
  document.addEventListener('touchmove',event => {
    if (!touch) return;
    const first = event.touches[0];
    if (event.touches.length !== 1 || !first) { clearTimeout(touchTimer); touch = undefined; end(); return; }
    const { clientX:x,clientY:y } = first;
    if (touch.started) {
      if (event.cancelable) event.preventDefault();
      move(x,y);
    } else if (Math.hypot(x - touch.x,y - touch.y) > 8) {
      clearTimeout(touchTimer);
      touch = undefined;
    }
  },{ passive:false });
  document.addEventListener('touchend',event => {
    if (touch?.started && event.cancelable) event.preventDefault();
    clearTimeout(touchTimer);
    touch = undefined;
    if (active?.pointerType === 'touch') end();
  },{ passive:false });
  document.addEventListener('touchcancel',() => {
    clearTimeout(touchTimer);
    touch = undefined;
    if (active?.pointerType === 'touch') end();
  });
  document.addEventListener('contextmenu',event => {
    if (touch?.started) event.preventDefault();
  });
  // A landed mark still needs drawing while its image moves under a CSS transform.
  for (const type of ['transitionrun','transitionend','transitioncancel']) {
    document.addEventListener(type,event => {
      if (event.propertyName !== 'transform' || !event.target.matches('.postcard,[data-ledge]')) return;
      if (event.type === 'transitionrun') movingLedges.add(event.target);
      else movingLedges.delete(event.target);
      invalidatePosition();
    });
  }
  window.addEventListener('blur',end);
  window.addEventListener('resize',resize);
  window.addEventListener('scroll',() => {
    if (!reduced.matches) scrollForce = clamp((scrollY - scrollYAt) * .27,-12,12);
    scrollYAt = scrollY;
    invalidatePosition();
  },{ passive:true });
  const observer = new ResizeObserver(invalidateLayout);
  observer.observe(document.querySelector('#app'));
  document.fonts.ready.then(invalidateLayout);
  resize();
  refreshTheme();
  return { settings, setOption, connect, clear, refreshCursor, refreshTheme, demo };
}
