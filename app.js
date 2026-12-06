(() => {
  const root = document.documentElement;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const motionButton = document.getElementById('motion');
  let motionOff = reduced.matches;
  let observer;
  const setMotion = (off) => {
    motionOff = off;
    root.classList.toggle('no-motion', off);
    root.classList.toggle('js-motion', !off);
    motionButton.setAttribute('aria-pressed', String(off));
    motionButton.setAttribute('aria-label', off ? 'アニメーションを有効にする' : 'アニメーションを停止');
    motionButton.querySelector('span').textContent = off ? 'OFF' : 'ON';
    if (off) document.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
  };
  if ('IntersectionObserver' in window) {
    observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('visible');
        const counter = entry.target.querySelector('[data-count]');
        if (counter && !motionOff) {
          const to = Number(counter.dataset.count), started = performance.now();
          const tick = now => {
            const progress = motionOff ? 1 : Math.min((now - started) / 1200, 1);
            counter.textContent = Math.round(to * (1 - Math.pow(1 - progress, 3)));
            if (progress < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12 });
    setMotion(motionOff);
    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
  }
  motionButton.addEventListener('click', () => setMotion(!motionOff));
  reduced.addEventListener('change', event => setMotion(event.matches));
  let queued = false;
  const updateProgress = () => {
    const total = root.scrollHeight - window.innerHeight;
    document.querySelector('.reading-progress').style.width = `${total > 0 ? window.scrollY / total * 100 : 0}%`;
    queued = false;
  };
  window.addEventListener('scroll', () => {
    if (!queued) { queued = true; requestAnimationFrame(updateProgress); }
  }, { passive: true });
  window.addEventListener('resize', updateProgress);
  updateProgress();
  document.querySelectorAll('[data-video]').forEach(button => {
    button.addEventListener('click', () => {
      const container = button.closest('.video-container');
      const frame = document.createElement('iframe');
      frame.src = `https://www.youtube-nocookie.com/embed/${button.dataset.video}?autoplay=1&rel=0`;
      frame.title = button.dataset.title;
      frame.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      frame.allowFullscreen = true;
      const close = document.createElement('button');
      close.className = 'close-video'; close.textContent = '動画を閉じる';
      container.classList.add('is-playing');
      button.hidden = true;
      container.append(frame, close);
      close.focus({preventScroll:true});
      const dismiss = () => { frame.remove(); close.remove(); container.classList.remove('is-playing'); button.hidden = false; button.focus({preventScroll:true}); };
      close.addEventListener('click', dismiss);
      close.addEventListener('keydown', event => { if (event.key === 'Escape') dismiss(); });
    });
  });
  document.getElementById('replay').addEventListener('click', () => {
    window.scrollTo({top:0,behavior:'instant'});
    if (motionOff || reduced.matches) return;
    const old = document.querySelector('.intro');
    const fresh = old.cloneNode(true); old.replaceWith(fresh);
    document.querySelectorAll('.hero-in,.hero-photo img,.photo-scan').forEach(el => {
      el.style.animation = 'none';
      requestAnimationFrame(() => requestAnimationFrame(() => el.style.animation = ''));
    });
  });
})();
