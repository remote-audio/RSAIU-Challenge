const header = document.querySelector('.site-header');
const progress = document.querySelector('.scroll-progress');
const menu = document.querySelector('.menu-toggle');
const links = document.querySelector('.nav-links');
const revealItems = document.querySelectorAll('.reveal');

function onScroll() {
  const y = window.scrollY;
  header.classList.toggle('scrolled', y > 40);
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.width = `${max > 0 ? (y / max) * 100 : 0}%`;
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

menu?.addEventListener('click', () => {
  const open = links.classList.toggle('open');
  menu.setAttribute('aria-expanded', String(open));
});
links?.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => links.classList.remove('open')));

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
  });
}, { threshold: 0.12 });
revealItems.forEach((item) => observer.observe(item));

// Keep organizer cards polished until official portraits are added to assets/people.
document.querySelectorAll('.person img').forEach((image) => {
  image.addEventListener('error', () => {
    const placeholder = document.createElement('div');
    placeholder.className = 'portrait';
    placeholder.dataset.path = image.getAttribute('src');
    placeholder.textContent = image.alt.split(' ').map((word) => word[0]).join('').slice(0, 2);
    image.replaceWith(placeholder);
  });
});

// Date-based schedule progress; compare dates in Anywhere on Earth (UTC-12).
function updateScheduleProgress(now = new Date()) {
  const today = new Date(now.getTime() - 12 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const rows = [...document.querySelectorAll('#schedule .timeline-row')];
  let nextFound = false;
  rows.forEach(row => {
    const date = row.querySelector('time').dateTime;
    let state;
    if (date < today) state = 'passed';
    else if (date === today) { state = 'today'; nextFound = true; }
    else if (!nextFound) { state = 'next'; nextFound = true; }
    else state = 'upcoming';
    row.dataset.progress = state;
    const badge = row.querySelector('.date-badge');
    badge.className = 'date-badge ' + state;
    badge.textContent = { passed: 'Passed', today: 'Today', next: 'Next', upcoming: 'Upcoming' }[state];
    badge.title = row.dataset.source === 'tentative' ? 'Provisional competition date' : 'ICME conference date';
  });
  let phase = 'Preparation';
  if (today >= '2027-01-18') phase = 'Challenge open';
  if (today >= '2027-02-01') phase = 'Evaluation open';
  if (today > '2027-04-01') phase = 'Paper preparation';
  if (today > '2027-04-15') phase = 'Paper review';
  if (today >= '2027-05-12') phase = 'Camera-ready preparation';
  if (today > '2027-05-20') phase = 'Author registration';
  if (today > '2027-05-31') phase = 'Submission period ended';
  const label = document.querySelector('#schedule-phase');
  if (label) label.textContent = phase;
}
updateScheduleProgress();
setInterval(updateScheduleProgress, 60 * 1000);
