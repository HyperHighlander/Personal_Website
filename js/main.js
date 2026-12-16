(() => {
  const stage = document.querySelector('.stage');
  const svg = document.getElementById('wires');
  const chip = document.getElementById('chip');
  const led = document.querySelector('.led5');
  const components = [...stage.querySelectorAll('[data-n]')];
  const compact = window.matchMedia('(max-width: 1000px)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const pinPitch = 14;
  const pinLength = 10;
  let traces = [];
  let hoveredControl = null;
  let focusedControl = null;

  function highlightTraces() {
    const activeControl = hoveredControl ?? focusedControl;
    svg.querySelectorAll('.tr path').forEach((path, index) => {
      path.classList.toggle('trace-active', traces[index] === activeControl);
    });
  }

  stage.addEventListener('pointerover', (event) => {
    if (event.pointerType === 'touch') return;
    hoveredControl = event.target.closest(':is(a,button)[data-n]');
    highlightTraces();
  });
  stage.addEventListener('pointerleave', () => {
    hoveredControl = null;
    highlightTraces();
  });
  stage.addEventListener('focusin', (event) => {
    if (!event.target.matches(':is(a,button)[data-n]:focus-visible')) return;
    focusedControl = event.target;
    hoveredControl = null;
    highlightTraces();
  });
  stage.addEventListener('focusout', () => {
    focusedControl = null;
    highlightTraces();
  });

  function leg(x, y) {
    return `<rect x="${x - 3.5}" y="${y}" width="7" height="${pinLength}"/>`;
  }

  // Allocate neighbouring chip pins to each component, leaving a gap between groups.
  function allocatePins(boxes, pins) {
    let next = 0;
    const groups = boxes.map((box) => {
      const count = Number(box.element.dataset.n);
      const center = Math.max(pins[0], Math.min(box.x + box.width / 2, pins.at(-1)));
      const nearest = Math.round((center - pins[0]) / pinPitch);
      const start = Math.max(next, nearest - Math.floor((count - 1) / 2));
      next = start + count + 1;
      return { box, count, start };
    });

    let limit = pins.length;
    for (const group of groups.slice().reverse()) {
      group.start = Math.min(group.start, limit - group.count);
      limit = group.start - 1;
    }
    return groups;
  }

  function route() {
    traces = [];
    if (compact.matches) {
      svg.replaceChildren();
      return;
    }

    const bounds = stage.getBoundingClientRect();
    const measure = (element) => {
      const rect = element.getBoundingClientRect();
      return {
        element,
        x: rect.left - bounds.left,
        y: rect.top - bounds.top,
        width: rect.width,
        height: rect.height
      };
    };
    const packageBox = measure(chip);
    const boxes = components.map(measure).sort((a, b) => a.x - b.x);
    const pins = [];
    const legs = [];
    const paths = [];

    for (let x = packageBox.x + 24; x <= packageBox.x + packageBox.width - 24; x += pinPitch) {
      pins.push(x);
      legs.push(leg(x, packageBox.y - pinLength), leg(x, packageBox.y + packageBox.height));
    }

    function wire(groups, edge, side) {
      const connections = [];
      for (const { box, count, start } of groups) {
        const topEdge = box.element.dataset.edge === 't';
        const y = topEdge ? box.y - pinLength : box.y + box.height;
        const tip = topEdge ? y : y + pinLength;
        // When the trace doubles back, pair the innermost chip and component pins first.
        const doublesBack = side * (tip - edge) < 0;
        const firstPin = box.x + (box.width - (count - 1) * pinPitch) / 2;
        const firstLeg = firstPin - pinPitch * Math.floor((firstPin - box.x - pinLength) / pinPitch);

        for (let x = firstLeg; x <= box.x + box.width - pinLength; x += pinPitch) {
          legs.push(leg(x, y));
        }
        for (let index = 0; index < count; index++) {
          const target = doublesBack ? count - 1 - index : index;
          connections.push({
            start: pins[start + index],
            end: firstPin + pinPitch * target,
            tip,
            element: box.element
          });
        }
      }

      function addPath(path, element) {
        paths.push(`<path d="${path}"/>`);
        traces.push(element);
      }

      for (const connection of connections.filter(({ start, end }) => Math.abs(end - start) <= 0.5)) {
        addPath(`M${connection.start} ${edge}V${connection.tip}`, connection.element);
      }

      // Nest traces running in the same direction on separate horizontal levels.
      for (const direction of [1, -1]) {
        const turns = connections
          .filter(({ start, end }) => direction * (end - start) > 0.5)
          .sort((a, b) => direction * (b.start - a.start));
        const levels = [];
        for (const { start, end, tip, element } of turns) {
          const low = Math.min(start, end) - 30;
          const high = Math.max(start, end) + 30;
          let rank = 0;
          for (const other of levels) {
            if (other.low <= high && low <= other.high) rank = Math.max(rank, other.rank + 1);
          }
          levels.push({ low, high, rank });

          const level = edge + side * (34 + rank * pinPitch);
          const bend = Math.min(pinPitch, Math.abs(end - start) / 2);
          const exit = Math.sign(tip - level) || 1;
          addPath(
            `M${start} ${edge}V${level - side * bend}L${start + direction * bend} ${level}` +
            `H${end - direction * bend}L${end} ${level + exit * bend}V${tip}`,
            element
          );
        }
      }
    }

    wire(allocatePins(boxes.filter(({ element }) => element.classList.contains('top-ic')), pins), packageBox.y - pinLength, -1);
    wire(allocatePins(boxes.filter(({ element }) => !element.classList.contains('top-ic')), pins), packageBox.y + packageBox.height + pinLength, 1);
    svg.setAttribute('viewBox', `0 0 ${bounds.width} ${bounds.height}`);
    svg.innerHTML = `<g class="tr">${paths.join('')}</g><g class="lg">${legs.join('')}</g><g id="pls"></g>`;
    highlightTraces();
  }

  let routeFrame = 0;
  function scheduleRoute() {
    if (routeFrame) return;
    routeFrame = requestAnimationFrame(() => {
      routeFrame = 0;
      route();
    });
  }
  window.addEventListener('resize', scheduleRoute);
  document.fonts.ready.then(scheduleRoute);
  new ResizeObserver(scheduleRoute).observe(stage);
  scheduleRoute();

  if (!reducedMotion.matches && 'IntersectionObserver' in window) {
    const profile = document.querySelector('.profile-inner');
    const reveal = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      profile.classList.add('in-view');
      reveal.disconnect();
    }, { threshold: 0.18 });
    reveal.observe(profile);

    const watchSketches = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        entry.target.classList.toggle('in-view', entry.intersectionRatio >= 0.35);
      }
    }, { threshold: 0.35 });
    document.querySelectorAll('.project-sketch').forEach((sketch) => watchSketches.observe(sketch));
  }

  const flashDuration = 650;
  let busy = false;
  function flash(element) {
    element.classList.add('zap');
    setTimeout(() => element.classList.remove('zap'), flashDuration);
  }

  document.getElementById('pulse').addEventListener('click', () => {
    if (busy) return;
    busy = true;
    stage.classList.add('has-pulsed');
    flash(chip);
    const paths = svg.querySelectorAll('.tr path');
    const pulses = svg.querySelector('#pls');
    const arrivals = new Map();
    let longestPulse = 0;

    if (reducedMotion.matches || compact.matches || !paths.length) {
      for (const component of components) arrivals.set(component, 0);
    } else {
      paths.forEach((path, index) => {
        const length = path.getTotalLength();
        const duration = length / 1.4;
        longestPulse = Math.max(longestPulse, duration);
        const segment = 70;
        const highlight = path.cloneNode();
        highlight.style.strokeDasharray = `${segment} ${length + segment}`;
        pulses.appendChild(highlight);
        const animation = highlight.animate(
          [{ strokeDashoffset: segment }, { strokeDashoffset: -length }],
          { duration, fill: 'both' }
        );
        animation.onfinish = () => highlight.remove();
        const component = traces[index];
        arrivals.set(component, Math.min(duration, arrivals.get(component) ?? Infinity));
      });
    }

    for (const [component, duration] of arrivals) {
      setTimeout(() => {
        flash(component);
        if (component.classList.contains('res')) flash(led);
      }, duration);
    }
    setTimeout(() => { busy = false; }, longestPulse + flashDuration);
  });

  for (const button of document.querySelectorAll('[data-open]')) {
    const dialog = document.getElementById(`pg-${button.dataset.open}`);
    button.addEventListener('click', () => {
      dialog.showModal();
      dialog.scrollTop = 0;
    });
  }

  const sorterReplay = document.querySelector('.sorter-replay');
  const sorterScene = document.querySelector('.sorter-side');
  sorterReplay.hidden = false;
  sorterReplay.addEventListener('click', () => {
    for (const animation of sorterScene.getAnimations({ subtree: true })) {
      animation.currentTime = 0;
      animation.play();
    }
  });

  const clock = document.getElementById('npt');
  const nepalTime = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kathmandu',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23'
  });
  function tick() {
    clock.textContent = `NPT ${nepalTime.format(new Date())}`;
  }
  tick();
  setInterval(tick, 1000);

  const copyButton = document.getElementById('copy');
  const copyStatus = document.getElementById('copied');
  const emailLink = document.querySelector('#pg-contact a[href^="mailto:"]');
  let resetCopy;

  function copyWithSelection(email) {
    const field = document.createElement('textarea');
    field.value = email;
    field.readOnly = true;
    field.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
    copyButton.after(field);
    try {
      field.select();
      return document.execCommand('copy');
    } catch {
      return false;
    } finally {
      const restoreFocus = document.activeElement === field;
      field.remove();
      if (restoreFocus) copyButton.focus({ preventScroll: true });
    }
  }

  copyButton.addEventListener('click', async () => {
    const email = emailLink.textContent.trim();
    let copied;
    try {
      await navigator.clipboard.writeText(email);
      copied = true;
    } catch {
      copied = copyWithSelection(email);
    }
    clearTimeout(resetCopy);
    copyButton.textContent = copied ? 'Copied' : 'Copy failed';
    copyStatus.textContent = copied ? 'Email address copied.' : 'Copy failed. The email address is available in the link.';
    resetCopy = setTimeout(() => {
      copyButton.textContent = 'Copy email';
      copyStatus.textContent = '';
    }, 2200);
  });

})();
