const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function setupProject(article) {
  const deck = article.querySelector('.deck');
  const pages = [...deck.children];
  const controls = article.querySelector('.controls');
  const [previous, next] = controls.querySelectorAll('button');
  const counter = controls.querySelector('.count');
  let index = 0;
  let drag = null;

  function render() {
    pages.forEach((page, i) => {
      page.classList.toggle('active', i === index);
      page.inert = i !== index;
    });
    counter.textContent = (index + 1) + ' / ' + pages.length;
  }

  function pose(x) {
    const fraction = Math.max(-1, Math.min(1, x / deck.clientWidth));
    const lift = Math.min(1, Math.abs(fraction) * 5);
    return `translate3d(${x}px, ${-9 * lift}px, ${48 * lift}px) rotateY(${-14 * fraction}deg) rotateZ(${9 * fraction}deg)`;
  }

  let flight;
  function stopMotion() {
    deck.classList.remove('throwing');
    for (const animation of deck.getAnimations({ subtree: true })) animation.cancel();
  }

  function turn(step, offset = 0) {
    if (drag) return;
    stopMotion();
    const old = pages[index];
    const restoreFocus = old.contains(document.activeElement);
    index = (index + step + pages.length) % pages.length;
    render();
    if (restoreFocus) pages[index].querySelector('a').focus({ preventScroll: true });
    if (reducedMotion.matches) return;

    // Project the outgoing sheet toward the viewer before it clears the card.
    const width = deck.clientWidth;
    const distance = Math.max(width * 1.35, Math.abs(offset) + width * .8);
    const shadow = '0 18px 36px #0008';
    deck.classList.add('throwing');
    flight = old.animate([
      { transform: pose(offset), opacity: 1, boxShadow: offset ? shadow : 'none' },
      { transform: pose(offset - step * width * .25), opacity: 1, boxShadow: shadow, offset: .36 },
      { transform: pose(-step * distance), opacity: 0, boxShadow: shadow }
    ].map(frame => ({ ...frame, zIndex: 3, visibility: 'visible' })),
    { duration: offset ? 320 : 420, easing: 'cubic-bezier(.25,.55,.45,1)' });
    flight.onfinish = event => {
      if (event.target === flight) deck.classList.remove('throwing');
    };
    if (!offset) {
      pages[index].animate([
        { transform: 'translateZ(-25px)', opacity: .65 },
        { transform: 'none', opacity: 1 }
      ], { duration: 300, easing: 'ease-out' });
    }
  }

  previous.onclick = () => turn(-1);
  next.onclick = () => turn(1);
  article.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      turn(event.key === 'ArrowRight' ? 1 : -1);
    }
  });

  deck.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || drag || event.target.closest('a')) return;
    stopMotion();
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
    deck.setPointerCapture(event.pointerId);
    deck.classList.add('dragging');
  });

  deck.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId || reducedMotion.matches) return;
    const x = event.clientX - drag.x;
    const preview = (index + (x < 0 ? 1 : -1) + pages.length) % pages.length;
    pages.forEach((page, i) => page.classList.toggle('under', i === preview));
    pages[index].style.transform = pose(x);
  });

  function release(event) {
    if (drag?.id !== event.pointerId) return;
    const x = event.clientX - drag.x;
    const y = event.clientY - drag.y;
    const page = pages[index];
    const start = page.style.transform;
    drag = null;
    deck.classList.remove('dragging');
    page.style.transform = '';
    pages.forEach(sheet => sheet.classList.remove('under'));
    if (event.type === 'pointerup') {
      if (Math.abs(x) > Math.abs(y) && Math.abs(x) >= Math.min(42, deck.clientWidth * .13)) {
        turn(x < 0 ? 1 : -1, x);
        return;
      }
      if (Math.hypot(x, y) < 7) {
        turn(1);
        return;
      }
    }
    if (start && !reducedMotion.matches) {
      page.animate([{ transform: start }, { transform: 'none' }], { duration: 160 });
    }
  }

  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    deck.addEventListener(type, release);
  }
  render();
  article.classList.add('ready');
  controls.hidden = false;
}

document.querySelectorAll('article').forEach(setupProject);

// Keep the repository links usable if GitHub is offline or rate limited.
async function loadStats(sheet) {
  const repo = '0xBokare/' + sheet.dataset.repo;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const response = await fetch('https://api.github.com/repos/' + repo, {
      credentials: 'omit', referrerPolicy: 'no-referrer', signal: controller.signal
    });
    if (!response.ok) return;
    const data = await response.json();
    if (data.full_name !== repo) return;
    for (const [key, count] of [['star', data.stargazers_count], ['fork', data.forks_count]]) {
      if (Number.isSafeInteger(count) && count >= 0) {
        const label = count === 1 ? key : key + 's';
        sheet.querySelector('[data-' + key + 's]').textContent = count.toLocaleString('en-US') + ' ' + label;
      }
    }
  } catch {
    // Keep the original labels if the request fails.
  } finally {
    clearTimeout(timer);
  }
}

document.querySelectorAll('[data-repo]').forEach(loadStats);
