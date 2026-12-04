(function (root) {
  'use strict';
  const VERBS = new Set(['flow', 'set', 'glow', 'ok', 'warn', 'fail', 'dim', 'clear', 'show', 'hide', 'link', 'unlink', 'cut']);
  const STATUS = new Set(['ok', 'warn', 'fail', 'dim']);
  function parseClause(clause) {
    const [verb, ...args] = clause.trim().split(/\s+/).filter(Boolean);
    if (!VERBS.has(verb)) throw new Error(`Unknown scene verb: ${verb}`);
    if (verb === 'flow' && args.length >= 2) return { verb, targets: args.slice(0, 2), text: args.slice(2).join(' ') };
    if (verb === 'set' && args.length >= 2) return { verb, targets: args.slice(0, 1), text: args.slice(1).join(' ') };
    if (['link', 'unlink', 'cut'].includes(verb) && args.length === 2) return { verb, targets: args, text: '' };
    if (!['flow', 'set', 'link', 'unlink', 'cut'].includes(verb) && args.length) return { verb, targets: args, text: '' };
    throw new Error(`Wrong arguments for scene verb: ${clause.trim()}`);
  }
  function parseActs(text) {
    return String(text).split(';').filter(part => part.trim()).map(parseClause);
  }
  function wireKey(a, b) {
    return a < b ? `${a}|${b}` : `${b}|${a}`;
  }
  function initialState(model) {
    return {
      actors: Object.fromEntries(model.actors.map(actor => [actor.id, { value: actor.value, status: '', hidden: actor.hidden }])),
      wires: Object.fromEntries(model.wires.map(wire => [wireKey(wire.from, wire.to), { hidden: wire.hidden, cut: false }])),
    };
  }
  function apply(state, clause) {
    const { verb, targets, text } = clause;
    if (verb === 'set') state.actors[targets[0]].value = text;
    else if (STATUS.has(verb)) targets.forEach(id => { state.actors[id].status = verb; });
    else if (verb === 'clear') targets.forEach(id => { state.actors[id].status = ''; });
    else if (verb === 'show' || verb === 'hide') targets.forEach(id => { state.actors[id].hidden = verb === 'hide'; });
    else if (verb === 'unlink') Object.assign(state.wires[wireKey(...targets)], { hidden: true, cut: false });
    else if (verb === 'link' || verb === 'cut') Object.assign(state.wires[wireKey(...targets)], { hidden: false, cut: verb === 'cut' });
  }
  function stateAt(model, step) {
    const state = initialState(model);
    model.steps.slice(0, step).forEach(clauses => clauses.forEach(clause => apply(state, clause)));
    return state;
  }
  const api = { parseClause, parseActs, stateAt, wireKey };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (!root.document) return;

  const doc = root.document;
  const SVG = 'http://www.w3.org/2000/svg';
  const motion = root.matchMedia('(prefers-reduced-motion: reduce)');
  const ICONS = {
    device: 'M5 3h14v18H5zM9 7h6M9 11h6M9 15h2M15 15h.01',
    motor: 'M3 8h12v9H3zM15 11h4M19 9v5M6 8V5h6v3',
    node: 'M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12L4 7.5',
    type: 'M8 8h12v12H8zM4 16V4h12',
    screen: 'M3 4h18v12H3zM8 20h8M12 16v4',
    server: 'M4 4h16v6H4zM4 14h16v6H4zM8 7h.01M8 17h.01',
    client: 'M5 5h14v10H5zM2 19h20',
    phone: 'M7 2h10v20H7zM11 18h2',
    browser: 'M3 4h18v16H3zM3 9h18M6 6.5h.01M9 6.5h.01',
    web: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
    broker: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 3v6M12 15v6M3 12h6M15 12h6',
    network: 'M3 9h18v6H3zM7 12h.01M11 12h.01M15 12h.01M7 15v4M17 15v4',
    cloud: 'M7 18h10a4 4 0 0 0 .5-8 6 6 0 0 0-11.4 1A3.5 3.5 0 0 0 7 18z',
    db: 'M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3',
    table: 'M3 5h18v14H3zM3 10h18M3 15h18M9 5v14',
    chart: 'M4 4v16h16M7 15l4-5 3 3 5-6',
    doc: 'M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h7',
    folder: 'M3 6h6l2 2h10v11H3z',
    package: 'M12 3l8 4v10l-8 4-8-4V7zM4 7l8 4 8-4M12 11v10',
    code: 'M8 8l-4 4 4 4M16 8l4 4-4 4M14 5l-4 14',
    gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9L7 7M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1',
    event: 'M13 2L4 14h7l-1 8 9-12h-7z',
    alarm: 'M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 21h4',
    timer: 'M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 9v4l3 2M10 2h4',
    user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 3.6-6 8-6s8 2 8 6',
    key: 'M8 15a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 11h9M18 11v3M21 11v2',
    lock: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4',
    cert: 'M3 4h18v12H3zM7 8h6M7 12h4M17 14v6l-2-1.5-2 1.5v-6',
    shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',
    git: 'M6 3v12M6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18 9c0 5-6 4-12 8',
    mail: 'M3 5h18v14H3zM3 6l9 7 9-7',
    tag: 'M3 12V4h8l10 10-8 8zM7.5 7.5h.01',
    language: 'M4 5h8M8 3v2M6 5c0 4 2 7 5 8M10 5c0 3-2 6-6 8M13 21l4-10 4 10M14.5 17h5',
  };
  function element(tag, className, text) {
    const node = doc.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function icon(path, className) {
    const svg = doc.createElementNS(SVG, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('class', className);
    const shape = doc.createElementNS(SVG, 'path');
    shape.setAttribute('d', path);
    svg.append(shape);
    return svg;
  }
  function control(text, handler, label) {
    const button = element('button', 'scene-button', text);
    button.type = 'button';
    if (label) { button.setAttribute('aria-label', label); button.title = label; }
    button.addEventListener('click', handler);
    return button;
  }
  function edgePoint(box, x, y, gap) {
    const cx = box.x + box.w / 2, cy = box.y + box.h / 2, dx = x - cx, dy = y - cy;
    if (!dx && !dy) return [cx, cy];
    const scale = Math.min(dx ? (box.w / 2 + gap) / Math.abs(dx) : Infinity, dy ? (box.h / 2 + gap) / Math.abs(dy) : Infinity);
    return [cx + dx * scale, cy + dy * scale];
  }
  function wait(ms, scene) {
    return new Promise(resolve => {
      scene.resolveWait = resolve;
      scene.timer = root.setTimeout(resolve, ms);
    });
  }

  let sceneCount = 0;
  class Scene {
    constructor(figure) {
      this.figure = figure;
      this.demo = figure.dataset.demo || '';
      const [cols, rows] = figure.dataset.scene.split('x').map(Number);
      const actorItems = Array.from(figure.querySelectorAll(':scope > [data-actors] > li'));
      const wireItems = Array.from(figure.querySelectorAll(':scope > [data-wires] > li'));
      this.stepsList = figure.querySelector(':scope > [data-steps]');
      this.stepItems = Array.from(this.stepsList.children);
      this.texts = this.stepItems.map(item => item.textContent.trim().replace(/\s+/g, ' '));
      this.model = {
        actors: actorItems.map(item => ({ id: item.dataset.id, value: item.dataset.value || null, hidden: item.hasAttribute('data-hidden') })),
        wires: wireItems.map(item => ({ from: item.dataset.from, to: item.dataset.to, hidden: item.hasAttribute('data-hidden') })),
        steps: this.stepItems.map(item => parseActs(item.dataset.act || '')),
      };
      this.total = this.model.steps.length;
      this.step = 0;
      this.run = 0;
      this.session = 0;
      this.playing = false;
      this.animations = new Set();
      this.stage = element('div', 'scene-stage');
      this.stage.setAttribute('aria-hidden', 'true');
      this.stage.style.gridTemplateColumns = `repeat(${cols}, minmax(0, 1fr))`;
      this.stage.style.gridTemplateRows = `repeat(${rows}, minmax(0, 1fr))`;
      this.svg = doc.createElementNS(SVG, 'svg');
      this.svg.setAttribute('class', 'scene-wires');
      this.stage.append(this.svg);
      this.actors = new Map();
      for (const item of actorItems) {
        const actor = element('div', 'actor');
        actor.dataset.shape = item.dataset.shape;
        const [col, row] = item.dataset.at.split(',').map(Number);
        actor.style.gridColumn = String(col);
        actor.style.gridRow = String(row);
        const label = element('span', 'actor-label');
        item.childNodes.forEach(child => label.append(child.cloneNode(true)));
        const value = element('span', 'actor-value');
        actor.append(icon(ICONS[item.dataset.shape], 'actor-icon'), label, value);
        this.stage.append(actor);
        this.actors.set(item.dataset.id, { element: actor, value });
      }
      this.wires = new Map();
      for (const item of wireItems) {
        const line = doc.createElementNS(SVG, 'line');
        this.svg.append(line);
        const label = element('span', 'wire-label', item.textContent.trim());
        if (!label.textContent) label.classList.add('is-empty');
        this.stage.append(label);
        this.wires.set(wireKey(item.dataset.from, item.dataset.to), { from: item.dataset.from, to: item.dataset.to, line, label, points: [0, 0, 0, 0] });
      }
      this.stepsList.id = this.stepsList.id || `scene-steps-${++sceneCount}`;
      this.bar = element('div', this.demo ? 'scene-bar demo-panel' : 'scene-bar');
      if (this.demo) {
        this.controls = element('div', 'demo-controls');
        this.output = element('p', 'demo-output');
        this.output.setAttribute('role', 'status');
        this.bar.append(this.controls, this.output);
      } else {
        this.playButton = control('Play', () => this.play());
        this.backButton = control('‹', () => { this.pause(); this.go(this.step - 1, false); }, 'Previous step');
        this.nextButton = control('›', () => { this.pause(); this.go(this.step + 1, true); }, 'Next step');
        this.resetButton = control('↺', () => { this.pause(); this.go(0, false); }, 'Restart animation');
        this.counter = element('span', 'scene-counter');
        this.narration = element('p', 'scene-narration');
        this.narration.setAttribute('aria-live', 'polite');
        this.bar.append(this.playButton, this.backButton, this.nextButton, this.resetButton, this.counter, this.narration);
      }
      this.textButton = control('Text', () => {
        const open = this.textButton.getAttribute('aria-expanded') !== 'true';
        this.textButton.setAttribute('aria-expanded', String(open));
        this.stepsList.classList.toggle('is-open', open);
      });
      this.textButton.classList.add('scene-text-toggle');
      this.textButton.setAttribute('aria-expanded', 'false');
      this.textButton.setAttribute('aria-controls', this.stepsList.id);
      this.textButton.title = 'Show the steps as text';
      this.bar.append(this.textButton);
      figure.prepend(this.stage, this.bar);
      figure.classList.add('is-live');
      this.observer = new root.ResizeObserver(() => this.layout());
      this.observer.observe(this.stage);
      this.go(0, false);
    }
    box(id) {
      const node = this.actors.get(id).element;
      return { x: node.offsetLeft, y: node.offsetTop, w: node.offsetWidth, h: node.offsetHeight };
    }
    layout() {
      const width = this.stage.clientWidth, height = this.stage.clientHeight;
      if (!width) return;
      this.svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
      for (const wire of this.wires.values()) {
        const a = this.box(wire.from), b = this.box(wire.to);
        const [x1, y1] = edgePoint(a, b.x + b.w / 2, b.y + b.h / 2, 3);
        const [x2, y2] = edgePoint(b, a.x + a.w / 2, a.y + a.h / 2, 3);
        wire.points = [x1, y1, x2, y2];
        wire.line.setAttribute('x1', x1); wire.line.setAttribute('y1', y1);
        wire.line.setAttribute('x2', x2); wire.line.setAttribute('y2', y2);
        wire.label.style.left = `${(x1 + x2) / 2}px`;
        wire.label.style.top = `${(y1 + y2) / 2}px`;
      }
    }
    render(state) {
      this.state = state;
      for (const [id, actor] of this.actors) {
        const data = state.actors[id];
        actor.element.dataset.status = data.status;
        actor.element.classList.toggle('is-hidden', data.hidden);
        if (actor.value.textContent !== (data.value || '')) {
          actor.value.textContent = data.value || '';
          actor.value.classList.remove('is-changed');
          if (this.ready) { void actor.value.offsetWidth; actor.value.classList.add('is-changed'); }
        }
        actor.value.hidden = !data.value;
      }
      for (const [key, wire] of this.wires) {
        const data = state.wires[key];
        const hidden = data.hidden || state.actors[wire.from].hidden || state.actors[wire.to].hidden;
        for (const part of [wire.line, wire.label]) {
          part.classList.toggle('is-hidden', hidden);
          part.classList.toggle('is-cut', data.cut);
        }
      }
      this.ready = true;
    }
    glow(ids) {
      if (!ids) { this.actors.forEach(actor => actor.element.classList.remove('is-glow')); return; }
      ids.forEach(id => {
        const node = this.actors.get(id).element;
        node.classList.remove('is-glow');
        void node.offsetWidth;
        node.classList.add('is-glow');
      });
    }
    blocked(from, to) {
      const data = this.state.wires[wireKey(from, to)];
      return data.cut || data.hidden || this.state.actors[from].hidden || this.state.actors[to].hidden;
    }
    flow(from, to, text) {
      const wire = this.wires.get(wireKey(from, to));
      const cut = this.blocked(from, to);
      if (motion.matches || !this.stage.clientWidth) return Promise.resolve(!cut);
      const forward = wire.from === from;
      const [x1, y1, x2, y2] = wire.points;
      const [sx, sy] = forward ? [x1, y1] : [x2, y2];
      let [ex, ey] = forward ? [x2, y2] : [x1, y1];
      if (cut) { ex = (sx + ex) / 2; ey = (sy + ey) / 2; }
      const token = element('span', text ? 'token' : 'token is-dot', text);
      this.stage.append(token);
      const half = [token.offsetWidth / 2, token.offsetHeight / 2];
      const at = (x, y, scale) => `translate(${x - half[0]}px, ${y - half[1]}px) scale(${scale})`;
      wire.line.classList.add('is-active');
      const animation = token.animate([
        { transform: at(sx, sy, 0.5), opacity: 0 },
        { transform: at(sx, sy, 1), opacity: 1, offset: 0.12 },
        { transform: at(ex, ey, 1), opacity: 1, offset: 0.86 },
        { transform: at(ex, ey, cut ? 1.6 : 0.5), opacity: 0 },
      ], { duration: cut ? 800 : 1000, easing: 'ease-in-out', fill: 'forwards' });
      if (cut) token.classList.add('is-lost');
      this.animations.add(animation);
      return animation.finished.then(() => !cut, () => false).finally(() => {
        token.remove();
        wire.line.classList.remove('is-active');
        this.animations.delete(animation);
      });
    }
    stop() {
      this.epoch = (this.epoch || 0) + 1;
      this.animations.forEach(animation => animation.cancel());
      this.stage.querySelectorAll('.token').forEach(token => token.remove());
    }
    update() {
      this.stepItems.forEach((item, index) => {
        const current = index === this.step - 1;
        item.classList.toggle('is-current', current);
        if (current) item.setAttribute('aria-current', 'step');
        else item.removeAttribute('aria-current');
      });
      if (this.demo) return;
      this.narration.textContent = this.step ? this.texts[this.step - 1] : `${this.total} steps. Press Play, or › to go step by step.`;
      this.narration.classList.toggle('is-idle', !this.step);
      this.counter.textContent = `${this.step}/${this.total}`;
      this.backButton.disabled = this.step === 0;
      this.nextButton.disabled = this.step === this.total;
      this.playButton.textContent = this.playing ? 'Pause' : this.step === this.total ? 'Replay' : 'Play';
      this.playButton.classList.toggle('is-playing', this.playing);
    }
    async go(target, animate) {
      const run = ++this.run;
      this.stop();
      target = Math.max(0, Math.min(target, this.total));
      const forward = target === this.step + 1;
      this.step = target;
      this.update();
      const state = stateAt(this.model, Math.max(0, target - 1));
      this.render(state);
      this.glow(null);
      if (!target) return;
      for (const clause of this.model.steps[target - 1]) {
        if (run !== this.run) return;
        if (clause.verb === 'flow') {
          const [from, to] = clause.targets;
          const arrived = animate && forward ? await this.flow(from, to, clause.text) : !this.blocked(from, to);
          if (run !== this.run) return;
          if (arrived) this.glow([to]);
        } else {
          apply(state, clause);
          this.render(state);
          if (clause.verb === 'set' || clause.verb === 'glow') this.glow(clause.targets);
        }
      }
    }
    async play() {
      if (this.playing) { this.pause(); return; }
      if (this.step >= this.total) await this.go(0, false);
      this.playing = true;
      const session = ++this.session;
      this.update();
      while (this.playing && session === this.session && this.step < this.total) {
        await this.go(this.step + 1, true);
        if (session !== this.session) return;
        if (this.step < this.total) await wait(motion.matches ? 2500 : 900 + this.texts[this.step - 1].split(' ').length * 180, this);
      }
      if (session !== this.session) return;
      this.playing = false;
      this.update();
    }
    pause() {
      this.session++;
      root.clearTimeout(this.timer);
      if (this.resolveWait) this.resolveWait();
      if (this.playing) { this.playing = false; this.update(); }
    }
    reset() {
      this.pause();
      this.stop();
      this.busy = false;
      if (this.demoReset) this.demoReset();
      else this.go(0, false);
    }
    // Demo helpers mutate the live state directly.
    set(id, value) { this.state.actors[id].value = value; this.render(this.state); }
    mark(id, status) { this.state.actors[id].status = status; this.render(this.state); }
    visible(id, shown) { this.state.actors[id].hidden = !shown; this.render(this.state); }
    wire(a, b, options) { Object.assign(this.state.wires[wireKey(a, b)], options); this.render(this.state); }
    async send(from, to, text) {
      const epoch = this.epoch;
      const arrived = await this.flow(from, to, text);
      // A reset happened meanwhile: abandon the demo continuation.
      if (epoch !== this.epoch) return new Promise(() => {});
      if (arrived) this.glow([to]);
      return arrived;
    }
    restore() { this.stop(); this.render(stateAt(this.model, 0)); this.glow(null); }
  }

  function field(scene, text, type, value, attributes) {
    const label = element('label', 'demo-field');
    const input = element('input');
    input.type = type;
    Object.entries(attributes || {}).forEach(([name, setting]) => input.setAttribute(name, setting));
    if (type === 'checkbox') {
      input.checked = value;
      label.append(input, doc.createTextNode(` ${text}`));
    } else {
      input.value = value;
      label.append(doc.createTextNode(`${text} `), input);
    }
    scene.controls.append(label);
    return input;
  }
  function action(scene, text, handler) {
    const button = control(text, async () => {
      if (scene.busy) return;
      scene.busy = true;
      try { await handler(); } finally { scene.busy = false; }
    });
    scene.controls.append(button);
    return button;
  }
  function choice(scene, text, options) {
    const label = element('label', 'demo-field', text + ' ');
    const select = element('select');
    options.forEach(([value, name]) => { const option = element('option', '', name); option.value = value; select.append(option); });
    label.append(select);
    scene.controls.append(label);
    return select;
  }

  const DEMOS = {
    binding(scene) {
      const raw = field(scene, 'Raw tank level (0-10000 counts)', 'range', 5000, { min: 0, max: 10000, step: 100 });
      let busy = false;
      const update = animate => {
        const counts = Number(raw.value), scaled = counts / 100;
        scene.set('tx', `${counts} counts`);
        scene.set('disp', `${scaled} %`);
        scene.output.textContent = `Source ${counts} counts -> converter / 100 -> display ${scaled}%`;
        if (!animate || busy) return;
        busy = true;
        scene.send('tx', 'conv', String(counts)).then(() => scene.send('conv', 'disp', `${scaled} %`)).finally(() => { busy = false; });
      };
      raw.addEventListener('input', () => update(true));
      return () => { busy = false; raw.value = 5000; scene.restore(); update(false); };
    },
    'link-mode'(scene) {
      const mode = choice(scene, 'Link mode', [['read', 'Read'], ['write', 'Write'], ['readwrite', 'Read/write']]);
      let source, shown;
      const reads = () => mode.value !== 'write', writes = () => mode.value !== 'read';
      action(scene, 'Controller value changes', async () => {
        source = source === 40 ? 45 : 40;
        scene.set('plc', String(source));
        await scene.send('plc', 'var', String(source));
        scene.set('var', String(source));
        if (reads()) {
          await scene.send('var', 'ui', String(source));
          shown = source;
          scene.set('ui', String(shown));
          scene.output.textContent = `Source is ${source}: the ${mode.value === 'read' ? 'Read' : 'Read/write'} link updates the SpinBox.`;
        } else {
          scene.output.textContent = `Source is ${source}: a Write link does not update the SpinBox; it still shows ${shown}.`;
        }
      });
      action(scene, 'Operator enters 60', async () => {
        shown = 60;
        scene.set('ui', '60');
        scene.wire('var', 'ui', { cut: !writes() });
        const arrived = await scene.send('ui', 'var', '60');
        scene.wire('var', 'ui', { cut: false });
        if (!arrived) {
          scene.mark('ui', 'warn');
          scene.output.textContent = `Read link: 60 stays in the SpinBox only; the source still holds ${source}.`;
          return;
        }
        scene.mark('ui', '');
        source = 60;
        scene.set('var', '60');
        await scene.send('var', 'plc', '60');
        scene.set('plc', '60');
        scene.output.textContent = 'The edit is written to the variable and, through the driver, to the controller.';
      });
      mode.addEventListener('change', () => { scene.mark('ui', ''); scene.output.textContent = `Link mode: ${mode.options[mode.selectedIndex].text}.`; });
      return () => {
        source = 40; shown = 40; mode.value = 'read';
        scene.restore();
        scene.output.textContent = 'Choose a link mode, then change the source or edit the SpinBox.';
      };
    },
    alias(scene) {
      let selected;
      const values = { 1: 25, 2: 75 };
      const point = async (tank, animate) => {
        selected = tank;
        scene.wire('alias', 't1', { hidden: tank !== 1 });
        scene.wire('alias', 't2', { hidden: tank !== 2 });
        scene.set('alias', `Tank${tank}`);
        scene.output.textContent = `Alias -> Tank${selected} -> ${values[selected]}%. Tank1 stays 25%; Tank2 stays 75%. Switching the reference does not copy or reset the tanks.`;
        if (!animate) { scene.set('widget', `${values[tank]} %`); return; }
        await scene.send(`t${tank}`, 'alias', `${values[tank]} %`);
        await scene.send('alias', 'widget', `${values[tank]} %`);
        if (selected === tank) scene.set('widget', `${values[tank]} %`);
      };
      action(scene, 'Point to Tank1', () => point(1, true));
      action(scene, 'Point to Tank2', () => point(2, true));
      return () => { scene.restore(); point(1, false); };
    },
    certificate(scene) {
      const trusted = field(scene, 'Trusted issuer or certificate', 'checkbox', false);
      const identity = field(scene, 'Endpoint identity matches', 'checkbox', true);
      const valid = field(scene, 'Certificate within its validity period', 'checkbox', true);
      const update = () => {
        const failures = [];
        if (!trusted.checked) failures.push('not trusted');
        if (!identity.checked) failures.push('identity mismatch');
        if (!valid.checked) failures.push('outside validity period');
        scene.mark('trust', trusted.checked ? 'ok' : 'fail');
        scene.mark('cert', identity.checked && valid.checked ? 'ok' : 'fail');
        scene.set('cert', !identity.checked ? 'wrong host' : !valid.checked ? 'expired' : 'valid');
        scene.wire('client', 'server', { cut: failures.length > 0 });
        scene.mark('server', failures.length ? '' : 'ok');
        scene.output.textContent = failures.length ? `Certificate check blocked: ${failures.join('; ')}.` : 'These certificate checks pass. Other policy checks and user authorization still apply.';
      };
      [trusted, identity, valid].forEach(input => input.addEventListener('change', () => { update(); scene.send('server', 'client', 'cert'); }));
      return () => { trusted.checked = false; identity.checked = true; valid.checked = true; scene.restore(); update(); };
    },
    buffer(scene) {
      let connected, queued, delivered, dropped;
      const update = () => {
        connection.textContent = connected ? 'Disconnect broker' : 'Reconnect broker';
        scene.wire('buffer', 'broker', { cut: !connected });
        scene.set('buffer', `${queued}/3 queued`);
        scene.mark('buffer', queued === 3 ? 'warn' : '');
        scene.set('broker', connected ? 'connected' : 'offline');
        scene.mark('broker', connected ? '' : 'fail');
        scene.set('consumer', `${delivered} received`);
        scene.output.textContent = `${connected ? 'Connected' : 'Disconnected'} | Buffered ${queued}/3 | Delivered ${delivered} | Dropped oldest ${dropped}. Demo capacity: three records, not a product limit.`;
      };
      const connection = action(scene, 'Disconnect broker', () => {
        connected = !connected;
        const flushed = connected ? queued : 0;
        if (connected) { delivered += queued; queued = 0; }
        update();
        if (flushed) scene.send('buffer', 'broker', `${flushed} records`).then(() => scene.send('broker', 'consumer', `${flushed} records`));
      });
      action(scene, 'Produce one record', () => {
        if (connected) delivered++;
        else if (queued < 3) queued++;
        else dropped++;
        update();
        scene.send('logger', 'buffer', 'record').then(() => connected ? scene.send('buffer', 'broker', 'record').then(() => scene.send('broker', 'consumer', 'record')) : null);
      });
      return () => { connected = true; queued = 0; delivered = 0; dropped = 0; scene.restore(); update(); };
    },
    failover(scene) {
      let state, recorded, missed;
      const states = ['Node A active', 'Failover transition: Runtime interrupted', 'Node B active: clients reconnect'];
      const update = () => {
        scene.output.textContent = `${states[state]} | Recorded samples ${recorded} | Missed samples ${missed}. An external database cannot reconstruct samples never collected.`;
        scene.mark('a', state === 0 ? 'ok' : 'fail');
        scene.set('a', state === 0 ? 'active' : 'failed');
        scene.mark('b', state === 2 ? 'ok' : '');
        scene.set('b', state === 2 ? 'active' : 'standby');
        scene.wire('vip', 'a', { hidden: state !== 0 });
        scene.wire('vip', 'b', { hidden: state !== 2 });
        scene.mark('vip', state === 1 ? 'warn' : '');
        scene.set('db', `${recorded} stored`);
        fail.disabled = state !== 0; recover.disabled = state !== 1;
      };
      const fail = action(scene, 'Fail active node', () => { state = 1; update(); });
      const recover = action(scene, 'Complete transition', () => { state = 2; update(); scene.send('clients', 'vip', 'reconnect'); });
      action(scene, 'Advance one sample interval', () => {
        if (state === 1) { missed++; update(); scene.mark('db', 'warn'); return; }
        recorded++; update(); scene.mark('db', '');
        scene.send(state === 0 ? 'a' : 'b', 'db', 'sample');
      });
      return () => { state = 0; recorded = 0; missed = 0; scene.restore(); update(); };
    },
    entitlement(scene) {
      let holder;
      const names = { anna: 'Engineer A', ben: 'Engineer B' };
      const update = text => {
        scene.set('org', holder ? '0 of 1 free' : '1 of 1 free');
        ['anna', 'ben'].forEach(id => { scene.mark(id, holder === id ? 'ok' : ''); scene.set(id, holder === id ? 'Studio active' : 'no entitlement'); });
        scene.output.textContent = text;
      };
      const assign = async id => {
        if (holder === id) { update(`${names[id]} already holds the Studio entitlement.`); return; }
        if (holder) {
          scene.wire('org', id, { cut: true });
          await scene.send('org', id, 'seat');
          scene.wire('org', id, { cut: false });
          scene.mark(id, 'fail');
          scene.output.textContent = `No entitlement available: release it from ${names[holder]} first. Sharing a login is not a reassignment.`;
          return;
        }
        await scene.send('org', id, 'seat');
        holder = id;
        update(`${names[id]} holds the Studio entitlement. Available in the organization: 0 of 1.`);
      };
      action(scene, 'Assign to Engineer A', () => assign('anna'));
      action(scene, 'Assign to Engineer B', () => assign('ben'));
      action(scene, 'Release', async () => {
        if (!holder) { update('Nothing to release: the entitlement is already available.'); return; }
        const from = holder;
        holder = null;
        await scene.send(from, 'org', 'seat');
        update(`${names[from]} released the entitlement. Available in the organization: 1 of 1.`);
      });
      return () => { holder = null; scene.restore(); update('One Studio entitlement in the organization. Assign it, release it, reassign it.'); };
    },
    'runtime-timer'(scene) {
      let minutes, licensed, timer;
      const stop = () => { root.clearInterval(timer); timer = null; };
      const update = () => {
        scene.set('clock', `${minutes} / 120 min`);
        scene.mark('clock', licensed ? 'dim' : minutes >= 120 ? 'fail' : minutes >= 90 ? 'warn' : '');
        if (licensed) {
          scene.output.textContent = 'Entitlement activated: the runtime keeps running without the 120-minute limit.';
        } else if (minutes >= 120) {
          scene.output.textContent = 'Unlicensed runtime stopped after 120 minutes. Activate an entitlement on this target.';
        } else {
          scene.output.textContent = `Unlicensed runtime: ${minutes} of 120 minutes elapsed (accelerated: 1 s = 20 min).`;
        }
      };
      action(scene, 'Start without entitlement', () => {
        if (timer || licensed) return;
        minutes = 0;
        scene.set('target', 'running'); scene.mark('target', 'warn');
        update();
        timer = root.setInterval(() => {
          minutes += 10;
          if (minutes >= 120) { minutes = 120; stop(); scene.set('target', 'stopped'); scene.mark('target', 'fail'); }
          update();
        }, 500);
      });
      action(scene, 'Activate entitlement', async () => {
        stop();
        licensed = true;
        scene.mark('key', 'ok');
        scene.wire('key', 'target', { hidden: false });
        await scene.send('key', 'target', 'activate');
        scene.set('target', 'running'); scene.mark('target', 'ok');
        update();
      });
      return () => {
        stop(); minutes = 0; licensed = false;
        scene.restore();
        scene.output.textContent = 'Start the runtime on a target without an entitlement, then activate one.';
      };
    },
    mqtt(scene) {
      let subscribed;
      const routes = { level: ['dash', 'hist', 'analytics'], temp: ['hist'] };
      const names = { dash: 'Dashboard', hist: 'Historian', analytics: 'Analytics' };
      const publish = async (topic, payload) => {
        const receivers = routes[topic].filter(id => id !== 'analytics' || subscribed);
        scene.set('pub', `plant/skid/${topic}`);
        await scene.send('pub', 'broker', payload);
        scene.set('broker', `→ ${receivers.length} subscriber${receivers.length === 1 ? '' : 's'}`);
        await Promise.all(receivers.map(id => scene.send('broker', id, payload)));
        scene.output.textContent = `plant/skid/${topic} -> ${receivers.map(id => names[id]).join(', ')}. The publisher sent one message and knows none of them.`;
      };
      action(scene, 'Publish level', () => publish('level', '42 %'));
      action(scene, 'Publish temperature', () => publish('temp', '61 °C'));
      action(scene, 'Add Analytics subscriber', async () => {
        subscribed = true;
        scene.visible('analytics', true);
        await scene.send('analytics', 'broker', 'SUBSCRIBE');
        scene.output.textContent = 'Analytics subscribed to plant/skid/level. The publisher configuration did not change.';
      });
      return () => { subscribed = false; scene.restore(); scene.output.textContent = 'Publish a message: the broker routes it by topic to the clients that subscribed.'; };
    },
  };

  const scenes = Array.from(doc.querySelectorAll('figure[data-scene]'), figure => {
    const scene = new Scene(figure);
    if (scene.demo) {
      if (!DEMOS[scene.demo]) throw new Error(`Unknown teaching simulation: ${scene.demo}`);
      scene.demoReset = DEMOS[scene.demo](scene);
      scene.controls.append(control('Reset simulation', () => scene.reset()));
      scene.reset();
    }
    return scene;
  });
  doc.addEventListener('course:slide', () => scenes.forEach(scene => scene.reset()));
  root.CourseScenes = scenes;
})(typeof window === 'undefined' ? globalThis : window);
