(() => {
  'use strict';
  const page = document.querySelector('link[rel=canonical]').href;
  const share = document.querySelector('.share');
  const label = share.querySelector('span');
  const defaultLabel = label.textContent;
  const feedback = document.querySelector('#copy-note');
  const fallback = document.querySelector('.copy-fallback');
  const field = fallback.querySelector('input');
  let reset;
  share.hidden = false;
  share.addEventListener('click', async () => {
    clearTimeout(reset);
    try {
      await navigator.clipboard.writeText(page);
      fallback.hidden = true;
      label.textContent = feedback.textContent = 'Ссылка скопирована';
      reset = setTimeout(() => {
        feedback.textContent = '';
        label.textContent = defaultLabel;
      }, 3200);
    } catch {
      fallback.hidden = false;
      label.textContent = defaultLabel;
      field.focus();
      field.select();
      feedback.textContent = 'Скопируй выделенную ссылку';
    }
  });

  // One excerpt at a time. Nothing plays until the visitor asks for it.
  const ocean = new Audio();
  const video = document.querySelector('video');
  const notice = document.querySelector('#sound-status');
  const calls = [...document.querySelectorAll('.song')];
  // RMS envelopes of the six nine-second in-game stereo recordings.
  const levels = {"keeler":[51,69,53,54,57,57,82,85,96,77,67,86,88,100,99,97,93,87,84,76,79,78,81,73,77,67,73,73,68,80,82,91,100,89,75,67,71,61,67,72,69,64,65,68,69,69,50,25],"beacon":[56,72,76,80,69,68,87,87,85,98,91,92,88,90,89,90,94,94,100,97,96,93,96,86,89,91,94,86,94,87,87,88,87,96,99,88,93,86,91,95,96,96,92,86,93,84,60,23],"trapper":[39,52,51,55,53,51,51,60,66,59,63,56,71,100,88,82,80,78,77,68,73,64,72,73,65,66,62,65,67,64,63,58,61,68,67,63,61,58,71,67,65,61,71,65,71,65,43,17],"veil":[42,60,63,66,71,67,65,63,64,70,76,79,78,83,75,73,68,72,71,76,72,68,66,71,71,64,68,63,74,75,69,71,77,85,89,92,100,94,91,97,85,80,82,83,85,84,56,21],"bloop":[42,57,61,54,52,53,82,100,100,92,77,71,77,80,79,67,72,75,73,73,75,75,70,72,76,71,77,76,76,80,76,80,73,74,66,75,67,57,60,58,64,65,57,67,68,67,45,17],"reef":[44,67,60,65,66,67,81,95,98,100,99,97,93,87,75,67,67,72,67,72,70,91,98,85,91,83,89,79,80,68,83,73,76,73,68,64,67,61,61,62,60,61,57,56,64,61,45,17]};
  let current = null;
  let requestNo = 0;
  ocean.preload = 'none';
  function paintTime() {
    if (!current) return;
    const pos = Math.min(ocean.currentTime / 9, 1);
    current.querySelectorAll('.signal i').forEach((el, i) => el.classList.toggle('lit', i < pos * 48));
    current.querySelector('time').textContent = '0:0' + Math.max(0, Math.ceil(9 - ocean.currentTime));
  }
  function showState(button, playing) {
    button.classList.toggle('on', playing);
    button.querySelector('use').setAttribute('href', playing ? '#pause' : '#play');
    button.setAttribute('aria-label', (playing ? 'Пауза. ' : 'Послушать. ') + button.dataset.name);
  }
  function clearCall() {
    ++requestNo;
    if (notice.classList.contains('sr')) notice.textContent = '';
    ocean.pause();
    if (current) {
      showState(current, false);
      current.querySelectorAll('.lit').forEach(el => el.classList.remove('lit'));
      current.querySelector('time').textContent = '0:09';
      current = null;
    }
  }
  calls.forEach(button => {
    const signal = button.querySelector('.signal');
    for (const height of levels[signal.dataset.key]) {
      const bar = document.createElement('i');
      bar.style.height = height + '%';
      signal.append(bar);
    }
    showState(button, false);
    button.setAttribute('role','button');
    button.addEventListener('keydown', e => {
      if (e.key === ' ') { e.preventDefault(); button.click(); }
    });
    button.addEventListener('click', async e => {
      if (e.ctrlKey || e.shiftKey || e.metaKey || e.altKey) return;
      e.preventDefault();
      notice.className = 'sr';
      notice.textContent = '';
      if (current === button && !ocean.paused) {
        ++requestNo;
        ocean.pause();
        showState(button, false);
        return;
      }
      video.pause();
      if (current !== button) {
        clearCall();
        current = button;
        ocean.src = button.href;
      }
      const action = ++requestNo;
      try {
        await ocean.play();
        if (action !== requestNo) return;
        showState(button, true);
        notice.textContent = 'Звучит ' + button.dataset.name;
      } catch {
        if (action !== requestNo) return;
        clearCall();
        notice.className = 'playback-error';
        notice.textContent = 'Не удалось воспроизвести запись. ';
        const link = document.createElement('a');
        link.href = button.href;
        link.textContent = 'Открыть MP3';
        notice.append(link);
      }
    });
  });
  ocean.addEventListener('timeupdate', paintTime);
  ocean.addEventListener('ended', () => { if (ocean.ended) clearCall(); });
  ocean.addEventListener('pause', () => { if (current && ocean.paused) showState(current,false); });
  video.addEventListener('play', clearCall);
  document.querySelector('.watch').addEventListener('click', () => {
    clearCall();
    video.play().catch(() => video.focus({preventScroll:true}));
  });
  video.addEventListener('error', () => {
    const cap = document.querySelector('#film-caption');
    const link = document.createElement('a');
    link.href = video.querySelector('source').src;
    link.textContent = 'Открыть видео MP4';
    cap.replaceChildren(link);
  });
  window.addEventListener('pagehide', () => { clearCall(); video.pause(); });

  const stills = [...document.querySelectorAll('.still')];
  const viewer = document.querySelector('#viewer');
  if (typeof viewer.showModal !== 'function') return;
  const full = viewer.querySelector('img');
  const caption = viewer.querySelector('#caption');
  let index = 0;
  function show(i) {
    index = (i + stills.length) % stills.length;
    const item = stills[index];
    const thumb = item.querySelector('img');
    full.onerror = () => { full.onerror = null; full.src = thumb.src; };
    full.src = item.href;
    full.alt = thumb.alt;
    caption.textContent = item.querySelector('span').textContent;
  }
  stills.forEach((item, i) => {
    item.setAttribute('aria-haspopup','dialog');
    item.addEventListener('click', e => {
      if (e.ctrlKey || e.shiftKey || e.metaKey || e.altKey) return;
      e.preventDefault();
      show(i);
      viewer.showModal();
    });
  });
  viewer.querySelector('.close').addEventListener('click', () => viewer.close());
  viewer.querySelectorAll('[data-step]').forEach(key => {
    key.addEventListener('click', () => show(index + Number(key.dataset.step)));
  });
  viewer.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      show(index + (e.key === 'ArrowLeft' ? -1 : 1));
    }
  });
  viewer.addEventListener('click', e => {
    if (e.target !== viewer) return;
    const r = viewer.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) viewer.close();
  });
  let origin;
  full.addEventListener('touchstart', e => { origin = e.touches.length === 1 ? e.touches[0] : null; }, {passive:true});
  full.addEventListener('touchend', e => {
    if (!origin || !e.changedTouches.length) return;
    const dx = e.changedTouches[0].clientX - origin.clientX;
    const dy = e.changedTouches[0].clientY - origin.clientY;
    if (Math.abs(dx) > 48 && Math.abs(dx) > 1.4 * Math.abs(dy)) show(index + (dx > 0 ? -1 : 1));
    origin = null;
  }, {passive:true});
})();
