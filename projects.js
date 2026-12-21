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
    const angle = Math.max(-9, Math.min(9, x / deck.clientWidth * 12));
    return 'translateX(' + x + 'px) rotate(' + angle + 'deg)';
  }

  function stopMotion() {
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

    // Keep the outgoing sheet above the next one until it clears the slot.
    old.animate([
      { transform: pose(offset), visibility: 'visible', zIndex: 2 },
      { transform: pose(-step * deck.clientWidth * 1.15), visibility: 'visible', zIndex: 2 }
    ], { duration: 285, easing: 'cubic-bezier(.3,.05,.26,1)' });
    if (offset) return;
    pages[index].animate([
      { transform: 'translateX(' + step * 12 + '%) scale(.96)', opacity: .45 },
      { transform: 'none', opacity: 1 }
    ], { duration: 320, easing: 'ease-out' });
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
