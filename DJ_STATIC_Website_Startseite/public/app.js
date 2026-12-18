(() => {
'use strict';
const c=window.SITE_CONFIG||{}, q=s=>document.querySelector(s);
const validMail=value=>typeof value==='string'&&/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(value)&&!/[\r\n]/.test(value);
const safeUrl=value=>{try{const u=new URL(value);return ['https:','http:'].includes(u.protocol)?u.href:'';}catch{return '';}};
const addLink=(target,text,url)=>{const clean=safeUrl(url);if(!target||!clean)return;const a=document.createElement('a');a.href=clean;a.textContent=text;a.className='text-link';a.target='_blank';a.rel='noopener noreferrer';target.append(a);target.hidden=false;};
if(q('#year'))q('#year').textContent=new Date().getFullYear();
const toggle=q('.menu-button'),nav=q('#navigation');
if (toggle && nav) {
  const compact = matchMedia('(max-width: 760px)');
  document.documentElement.classList.add('has-menu');

  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Menü schließen' : 'Menü öffnen');
    nav.classList.toggle('open', open);
  }

  toggle.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));
  document.addEventListener('click', event => {
    if (nav.classList.contains('open') && !nav.contains(event.target) && !toggle.contains(event.target)) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !nav.classList.contains('open')) return;
    setMenu(false);
    toggle.focus();
  });
  window.addEventListener('resize', () => {
    if (!compact.matches && nav.classList.contains('open')) setMenu(false);
  });
}
addLink(q('#social-links'),'Instagram ↗',c.instagramUrl);addLink(q('#social-links'),'SoundCloud ↗',c.soundcloudUrl);addLink(q('#social-links'),'Spotify',c.spotifyUrl);addLink(q('#sound-links'),'Unsere Sets anhören ↗',c.mixUrl);
const bookingEmail = typeof c.bookingEmail === 'string' ? c.bookingEmail.trim() : '';
const hasBookingEmail = validMail(bookingEmail);
const useFormSubmit = hasBookingEmail && c.formSubmitEnabled === true && window.location?.protocol === 'https:';
const externalFormNotice = q('#formsubmit-privacy');
if (externalFormNotice && c.formSubmitEnabled === true) externalFormNotice.hidden = false;
if (hasBookingEmail && q('#booking-email')) {
  const email = q('#booking-email');
  email.textContent = bookingEmail;
  email.href = 'mailto:' + bookingEmail;
  email.hidden = false;
  if (useFormSubmit) q('#booking-note').textContent = 'Schreibt uns per E-Mail oder sendet eure Anfrage über das Formular.';
}
const eventList = q('#event-list');
if (eventList) {
  const asLocalDate = date => [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0')
  ].join('-');
  const today = asLocalDate(new Date());
  const events = (Array.isArray(c.events) ? c.events : []).filter(event => {
    if (!event || !/^\d{4}-\d{2}-\d{2}$/.test(event.date) || typeof event.title !== 'string' || !event.title.trim()) return false;
    const date = new Date(event.date + 'T12:00:00');
    return !Number.isNaN(date.getTime()) && asLocalDate(date) === event.date;
  }).sort((a, b) => a.date.localeCompare(b.date));
  const upcoming = events.filter(event => event.date >= today);
  const archive = events.filter(event => event.date < today).reverse();
  const controls = q('.event-controls');
  const buttons = controls.querySelectorAll('button');
  const yearSelect = q('#event-year');
  const empty = q('#dates-empty');
  let view = upcoming.length || !archive.length ? 'upcoming' : 'archive';
  controls.hidden = false;

  function makeCalendarLink(event) {
    const escapeText = text => String(text)
      .replace(/\\/g, '\\\\')
      .replace(/\r\n|\r|\n/g, '\\n')
      .replace(/[,;]/g, '\\$&');
    const stamp = new Date().toISOString().replace(/[-:]|\.\d{3}/g, '');
    const date = event.date.replace(/-/g, '');
    const calendar = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//DJ STATIC//Termine//DE',
      'BEGIN:VEVENT',
      'UID:' + date + '-' + events.indexOf(event) + '@dj-static',
      'DTSTAMP:' + stamp,
      'DTSTART;VALUE=DATE:' + date,
      'SUMMARY:' + escapeText(event.title),
      ...(event.location ? ['LOCATION:' + escapeText(event.location)] : []),
      'END:VEVENT',
      'END:VCALENDAR',
      ''
    ].join('\r\n');
    const link = document.createElement('a');
    link.className = 'text-link';
    link.textContent = 'Kalenderdatei';
    link.href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(calendar);
    link.download = 'dj-static-' + event.date + '.ics';
    return link;
  }

  function makeEventRow(event) {
    const row = document.createElement('article');
    row.className = 'event-row';
    const time = document.createElement('time');
    const date = new Date(event.date + 'T12:00:00');
    const monthOnly = event.precision === 'month';
    time.dateTime = monthOnly ? event.date.slice(0, 7) : event.date;
    time.textContent = date.toLocaleDateString('de-DE', monthOnly
      ? { month: 'short' }
      : { day: '2-digit', month: '2-digit' });
    const year = document.createElement('small');
    year.textContent = event.date.slice(0, 4);
    time.append(year);

    const content = document.createElement('div');
    const title = document.createElement('h3');
    title.textContent = event.title;
    content.append(title);
    const meta = [event.category, event.location].filter(Boolean).join(' · ');
    if (meta) {
      const description = document.createElement('p');
      description.className = 'location';
      description.textContent = meta;
      content.append(description);
    }
    row.append(time, content);

    const url = safeUrl(event.url);
    if (url || (!monthOnly && event.date >= today)) {
      const actions = document.createElement('div');
      actions.className = 'event-actions';
      if (url) addLink(actions, 'Eventdetails', url);
      if (!monthOnly && event.date >= today) actions.append(makeCalendarLink(event));
      row.append(actions);
    }
    return row;
  }

  function renderEvents() {
    const entries = view === 'upcoming' ? upcoming : archive;
    const selected = yearSelect.value;
    const shown = selected ? entries.filter(event => event.date.startsWith(selected + '-')) : entries;
    eventList.replaceChildren(...shown.map(makeEventRow));
    eventList.dispatchEvent(new Event('events-rendered'));
    empty.hidden = shown.length > 0;
    empty.querySelector('p').textContent = view === 'upcoming'
      ? 'Neue Termine geben wir hier bekannt.'
      : 'Für diese Auswahl gibt es keine vergangenen Termine.';
  }

  function setEventView(nextView) {
    view = nextView;
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.eventView === view)));
    const years = [...new Set(archive.map(event => event.date.slice(0, 4)))];
    yearSelect.replaceChildren(new Option('Alle Jahre', ''), ...years.map(year => new Option(year, year)));
    yearSelect.closest('label').hidden = view !== 'archive' || years.length < 2;
    renderEvents();
  }

  buttons.forEach(button => button.addEventListener('click', () => setEventView(button.dataset.eventView)));
  yearSelect.addEventListener('change', renderEvents);
  setEventView(view);
}
const date=q('#date');if(date){const d=new Date();date.min=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');}
const form = q('#booking-form');
if (form) {
  const submit = q('#send-request');
  if (useFormSubmit) {
    form.action = 'https://formsubmit.co/' + encodeURIComponent(bookingEmail).replace('%40', '@');
    const next = q('#booking-next');
    next.value = new URL('danke.html', window.location.href).href;
    next.disabled = false;
    const source = q('#booking-source');
    const pageUrl = new URL(window.location.href);
    pageUrl.hash = '';
    pageUrl.search = '';
    source.value = pageUrl.href;
    source.disabled = false;
    const consent = q('#booking-consent');
    const checkbox = consent.querySelector('input');
    checkbox.disabled = false;
    checkbox.required = true;
    consent.hidden = false;
    q('#local-privacy').hidden = true;
    submit.textContent = 'Anfrage senden';
    form.addEventListener('submit', () => {
      submit.disabled = true;
      submit.textContent = 'Anfrage wird gesendet …';
    });
    window.addEventListener('pageshow', () => {
      submit.disabled = false;
      submit.textContent = 'Anfrage senden';
    });
  } else {
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const data = new FormData(form);
      const chosen = data.get('date');
      const dateText = chosen ? new Date(chosen + 'T12:00:00').toLocaleDateString('de-DE') : 'Noch offen';
      const message = [
        'Booking-Anfrage für DJ STATIC', '',
        'Name: ' + data.get('name'),
        'E-Mail: ' + data.get('email'),
        'Event: ' + data.get('event'),
        'Datum: ' + dateText,
        'Ort / Venue: ' + (data.get('venue') || 'Noch offen'),
        'Gäste: ' + (data.get('guests') || 'Noch offen'), '',
        'Nachricht:', data.get('message')
      ].join('\n');
      q('#request-text').value = message;
      const emailDraft = q('#request-mail');
      if (emailDraft && hasBookingEmail) {
        emailDraft.href = 'mailto:' + bookingEmail + '?subject=' + encodeURIComponent('Booking-Anfrage für DJ STATIC')
          + '&body=' + encodeURIComponent(message);
        emailDraft.hidden = false;
      }
      q('#request-result').hidden = false;
      q('#copy-status').textContent = '';
      q('#request-result').scrollIntoView({
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
        block: 'nearest'
      });
    });
  }
  submit.disabled = false;
}

const filters = q('.genre-filters');
if (filters) {
  const buttons = filters.querySelectorAll('button');
  const mixes = document.querySelectorAll('.mix');
  const grid = q('.sound-grid');
  const hint = q('#swipe-hint');
  filters.hidden = false;
  buttons.forEach(button => button.addEventListener('click', () => {
    const showAll = button.dataset.filter === 'all';
    if (grid) {
      grid.classList.toggle('is-filtered', !showAll);
      grid.scrollLeft = 0;
    }
    if (hint) hint.hidden = !showAll;
    buttons.forEach(other => other.setAttribute('aria-pressed', String(other === button)));
    mixes.forEach(mix => {
      mix.hidden = button.dataset.filter !== 'all' && button.dataset.filter !== mix.dataset.genre;
    });
  }));
}

const motion = matchMedia('(prefers-reduced-motion: reduce)');
const record = q('.hero .orb');
const band = q('.genre-band-track');
const group = q('.genre-band-group');
const soundGrid = q('.sound-grid');
const collectHighlights = () => [...document.querySelectorAll('.event-row, .sound-grid .mix, .duo-art')];
let highlights = collectHighlights();
const scenes = [...document.querySelectorAll('.section-head, .duo-heading, .duo-art, .duo-copy, .booking > div:last-of-type')]
  .map(element => ({ element, offset: 0 }));

if (band || scenes.length) {
  let frame = 0;
  let period = 0;
  let measure = true;
  let current = null;
  const clamp = value => Math.min(1, Math.max(0, value));

  function updateMotion() {
    frame = 0;
    if (motion.matches) {
      current = null;
      return;
    }
    if (measure) {
      period = group?.getBoundingClientRect().width || 0;
      measure = false;
    }
    const target = window.scrollY;
    current = current === null ? target : current + (target - current) * .32;
    if (Math.abs(target - current) < .25) current = target;
    const height = window.innerHeight;
    const positions = scenes.map(scene => scene.element.getBoundingClientRect().top - scene.offset);
    const highlightBounds = highlights.map(element => element.getBoundingClientRect());
    const gridBounds = soundGrid?.getBoundingClientRect();
    const wideCards = gridBounds && soundGrid.scrollWidth > soundGrid.clientWidth + 2;

    if (band && period) {
      band.style.setProperty('--band-travel', (-(current * .26 % period)).toFixed(2) + 'px');
    }
    if (record) {
      record.style.setProperty('--record-turn', (Math.min(current, height) * .041).toFixed(2) + 'deg');
    }
    scenes.forEach((scene, index) => {
      const progress = clamp((height * .99 - positions[index] + target - current) / (height * .32));
      const eased = progress * progress * (3 - 2 * progress);
      scene.offset = 15 * (1 - eased);
      scene.element.style.setProperty('--scene-opacity', (.76 + .24 * eased).toFixed(3));
      scene.element.style.setProperty('--scene-offset', scene.offset.toFixed(2) + 'px');
    });
    highlights.forEach((element, index) => {
      const bounds = highlightBounds[index];
      const onGrid = wideCards && element.parentElement === soundGrid;
      const vertical = clamp(1 - Math.abs(bounds.top + bounds.height / 2 - height * .53) / (height * .43));
      const horizontal = onGrid
        ? clamp(1 - Math.abs(bounds.left + bounds.width / 2 - gridBounds.left - gridBounds.width / 2) / gridBounds.width)
        : 1;
      const progress = bounds.width ? vertical * horizontal : 0;
      element.style.setProperty('--scroll-glow', (progress * progress * (3 - 2 * progress) * .68).toFixed(3));
    });
    if (current !== target) frame = requestAnimationFrame(updateMotion);
  }

  function scheduleMotion() {
    if (!frame) frame = requestAnimationFrame(updateMotion);
  }

  function measureMotion() {
    measure = true;
    scheduleMotion();
  }

  window.addEventListener('scroll', scheduleMotion, { passive: true });
  if (soundGrid) soundGrid.addEventListener('scroll', scheduleMotion, { passive: true });
  if (eventList) eventList.addEventListener('events-rendered', () => {
    highlights = collectHighlights();
    scheduleMotion();
  });
  window.addEventListener('resize', measureMotion);
  window.addEventListener('load', measureMotion, { once: true });
  if (document.fonts) document.fonts.ready.then(measureMotion);
  if (motion.addEventListener) motion.addEventListener('change', measureMotion);
  scheduleMotion();
}
const legal=c.legal||{};document.querySelectorAll('[data-legal]').forEach(el=>{const key=el.dataset.legal,value=legal[key]||(key==='email'?c.bookingEmail:'');el.textContent=value||'Noch zu ergänzen';if(el.tagName==='A'){if(validMail(value))el.href='mailto:'+value;else el.removeAttribute('href');}});const complete=legal.operator&&legal.street&&legal.city&&validMail(legal.email||c.bookingEmail);document.querySelectorAll('[data-legal-warning]').forEach(el=>el.hidden=Boolean(complete));
})();
