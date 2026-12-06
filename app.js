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

(() => {
 const root=document.documentElement;
 const chapters=[['about','プロフィール・実績'],['works','案件例'],['career','経歴'],['skills','スキルセット'],['ai','AI活用']];
 const chip=document.createElement('div');chip.className='chapter-indicator';chip.setAttribute('aria-hidden','true');document.body.append(chip);
 const ambient=document.createElement('div');ambient.className='scroll-ambient';ambient.setAttribute('aria-hidden','true');document.body.prepend(ambient);
 const works=[...document.querySelectorAll('.work')], years=[...document.querySelectorAll('.timeline-row')], skills=[...document.querySelectorAll('.skill-row')], headings=[...document.querySelectorAll('.section-heading')];
 const sections=chapters.map(([id,label])=>({el:document.getElementById(id),label,id}));
 const clamp=x=>Math.max(0,Math.min(1,x));let pending=false;
 function render(){
  pending=false;const vh=innerHeight,off=root.classList.contains('no-motion')||matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelector('.header').classList.toggle('scrolled',scrollY>40);
  let current=null;for(const section of sections){if(section.el.getBoundingClientRect().top<vh*.48)current=section}
  chip.classList.toggle('shown',!!current);if(current)chip.textContent=current.label;
  document.querySelectorAll('nav a').forEach(a=>{if(current&&a.hash==='#'+current.id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
  headings.forEach(el=>{const r=el.getBoundingClientRect();el.style.setProperty('--heading-line',off?1:clamp((vh-r.top)/(vh*.65)))});
  works.forEach(el=>{const r=el.getBoundingClientRect();if(r.bottom<0||r.top>vh)return;const p=clamp((vh-r.top)/(vh+r.height));el.style.setProperty('--image-scale',off?1:1.12-p*.12);el.style.setProperty('--image-saturation',off?1:.55+p*.65);el.classList.toggle('in-focus',r.top<vh*.6&&r.bottom>vh*.25)});
  years.forEach(el=>{const r=el.getBoundingClientRect();el.style.setProperty('--year-progress',off?1:clamp((vh*.6-r.top)/r.height));el.classList.toggle('in-focus',r.top<vh*.65&&r.bottom>vh*.35)});
  [...skills,...document.querySelectorAll('.ai-examples li')].forEach(el=>{const r=el.getBoundingClientRect();el.classList.toggle('in-focus',r.top<vh*.7&&r.bottom>vh*.35)});
  const ai=document.querySelector('.ai-art'),r=ai.getBoundingClientRect();if(r.bottom>0&&r.top<vh)ai.style.setProperty('--ai-turn',off?'0deg':((clamp((vh-r.top)/(vh+r.height))-.5)*65)+'deg');
 }
 function request(){if(!pending){pending=true;requestAnimationFrame(render)}}
 addEventListener('scroll',request,{passive:true});addEventListener('resize',request);
 document.getElementById('motion').addEventListener('click',request);
 matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',request);render();
})();

