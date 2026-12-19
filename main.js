const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)]
const root = document.documentElement
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const home = $('#home'),
  studio = $('.illustration')
const cord = $('#cord'),
  themeBtn = $('#theme')
let theme = 'light'
try {
  if (localStorage.getItem('heet-theme') === 'dark') theme = 'dark'
} catch {}
function applyTheme() {
  root.dataset.theme = theme
  themeBtn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme')
}
applyTheme()
function switchTheme(source) {
  const update = () => {
    theme = theme === 'light' ? 'dark' : 'light'
    applyTheme()
    try {
      localStorage.setItem('heet-theme', theme)
    } catch {}
  }
  if (reduced.matches || !document.startViewTransition) {
    update()
    return
  }
  const rect = source.getBoundingClientRect()
  const x = rect.x + rect.width / 2,
    y = rect.bottom - 23
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
  const transition = document.startViewTransition(update)
  transition.ready
    .then(() =>
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 620, easing: 'cubic-bezier(.25,.65,.24,1)', pseudoElement: '::view-transition-new(root)' },
      ),
    )
    .catch(() => {})
}
themeBtn.onclick = () => switchTheme(themeBtn)
let startY = 0
function endPull() {
  cord.classList.remove('dragging')
  if (!reduced.matches) {
    cord.classList.remove('pulled')
    void cord.offsetWidth
    cord.classList.add('pulled')
  }
}
cord.onpointerdown = (e) => {
  if (!e.isPrimary || e.button !== 0) return
  startY = e.clientY
  cord.setPointerCapture(e.pointerId)
  cord.style.setProperty('--pull', '0px')
  cord.classList.add('dragging')
}
cord.onpointermove = (e) => {
  if (!cord.hasPointerCapture(e.pointerId)) return
  cord.style.setProperty('--pull', Math.max(0, Math.min(85, e.clientY - startY)) + 'px')
}
cord.onpointercancel = endPull
cord.onpointerup = endPull
cord.onclick = () => {
  if (!parseFloat(cord.style.getPropertyValue('--pull'))) cord.style.setProperty('--pull', '22px')
  endPull()
  switchTheme(cord)
}
cord.onanimationend = (e) => {
  if (e.animationName === 'pull') {
    cord.classList.remove('pulled')
    cord.style.removeProperty('--pull')
  }
}

const indiaTime = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata',
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
})
function clock() {
  $('#clock').textContent = 'Delhi · ' + indiaTime.format(new Date()).toUpperCase()
}
clock()
setInterval(clock, 30000)
$('#copyright').textContent = new Date().getFullYear()

// Flip a copy of the outgoing page without changing the size of the book.
const roles = ['Web Developer', 'Full-stack Builder', 'AI Explorer', 'Digital Creator']
const notebook = $('.notebook')
let ri = 0,
  heroInView = true,
  pageTimer
function changeRole(manual = false) {
  if (!manual && (document.hidden || !heroInView || reduced.matches || notebook.matches(':focus-visible')))
    return
  if ($('.flip-sheet')) return
  if (!reduced.matches) {
    const sheet = document.createElement('span')
    sheet.className = 'flip-sheet'
    sheet.setAttribute('aria-hidden', 'true')
    for (const item of [$('#role'), $('#roleCount')]) {
      const copy = item.cloneNode(true)
      copy.removeAttribute('id')
      sheet.append(copy)
    }
    $('#paper').append(sheet)
    sheet.addEventListener('animationend', () => sheet.remove(), { once: true })
    setTimeout(() => sheet.remove(), 900)
  }
  ri = (ri + 1) % roles.length
  $('#role').textContent = roles[ri]
  $('#roleCount').textContent = '0' + (ri + 1) + ' / 04'
  notebook.setAttribute('aria-label', roles[ri] + '. Show next role')
}
function scheduleFlip() {
  clearInterval(pageTimer)
  if (!reduced.matches && heroInView) pageTimer = setInterval(changeRole, 3400)
}
notebook.onclick = () => {
  changeRole(true)
  scheduleFlip()
}

// Chase the pointer with eased head and eye motion, stopping between gestures.
const head = $('#head'),
  eyes = $('#eyes'),
  floating = $('.floating'),
  backdrop = $('#backdrop')
let px = 0,
  py = 0,
  goalX = 0,
  goalY = 0,
  frame = 0
function move(el, x, y) {
  el.style.setProperty('--x', x.toFixed(2) + 'px')
  el.style.setProperty('--y', y.toFixed(2) + 'px')
}
function track() {
  frame = 0
  if (!heroInView || studio.hidden || reduced.matches) return
  px += (goalX - px) * 0.14
  py += (goalY - py) * 0.14
  move(head, px * 6, py * 4)
  move(eyes, px * 9, py * 7)
  move(floating, px * 10, py * 9)
  move(backdrop, -px * 6, -py * 5)
  if (Math.abs(goalX - px) + Math.abs(goalY - py) > 0.002) frame = requestAnimationFrame(track)
}
function target(x, y) {
  goalX = x
  goalY = y
  if (!frame) frame = requestAnimationFrame(track)
}
function resetGaze() {
  cancelAnimationFrame(frame)
  frame = px = py = goalX = goalY = 0
  for (const el of [head, eyes, floating, backdrop]) move(el, 0, 0)
}
window.addEventListener(
  'pointermove',
  (e) => {
    if (!heroInView || reduced.matches || studio.hidden || e.pointerType === 'touch') return
    const rect = studio.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width - 0.49
    const y = (e.clientY - rect.top) / rect.height - 0.4
    target(Math.tanh(3 * x), Math.tanh(3 * y))
  },
  { passive: true },
)
document.addEventListener('pointerleave', () => target(0, 0))
let waveTimer
function wave() {
  clearTimeout(waveTimer)
  target(0, 0)
  studio.classList.remove('waving')
  void studio.offsetWidth
  studio.classList.add('waving')
  waveTimer = setTimeout(() => studio.classList.remove('waving'), 1580)
}
studio.onclick = wave
setTimeout(() => {
  if (heroInView && !studio.hidden && !reduced.matches && !document.hidden && !waveTimer && scrollY < 60) wave()
}, 1150)
new IntersectionObserver(([entry]) => {
  heroInView = entry.isIntersecting
  home.classList.toggle('offscreen', !heroInView)
  if (!heroInView) resetGaze()
  scheduleFlip()
}).observe(home)
reduced.addEventListener('change', () => {
  resetGaze()
  scheduleFlip()
})

// Keep the navigation and story in step with scrolling in either direction.
const sections = $$('#homeView>section'),
  links = $$('.nav-links a')
const events = $$('.event')
let currentChapter = -1,
  currentSection = '',
  scrollFrame
function showChapter(i) {
  if (i === currentChapter) return
  currentChapter = i
  events.forEach((ev, n) => ev.classList.toggle('active', i === n))
  const year = $('#year')
  if (year.textContent !== events[i].dataset.year) {
    year.textContent = events[i].dataset.year
    year.classList.remove('change')
    void year.offsetWidth
    year.classList.add('change')
  }
  $('#yearMeta').textContent = 'Chapter 0' + (i + 1) + ' / 04'
  $('#progress').style.width = (i + 1) * 25 + '%'
}
function syncScroll() {
  scrollFrame = 0
  const maxScroll = root.scrollHeight - innerHeight
  const progress = Math.max(0, Math.min(1, scrollY / Math.max(1, maxScroll)))
  $('.reading-progress').style.setProperty('--read', progress)
  const collection = !$('#collectionView').hidden
  const active = collection
    ? 'work'
    : progress > 0.997
      ? 'contact'
      : sections.filter((s) => s.getBoundingClientRect().top <= innerHeight * 0.37).at(-1)?.id || 'home'
  if (active !== currentSection) {
    currentSection = active
    links.forEach((a) => {
      const selected = a.hash === '#' + active
      a.classList.toggle('active', selected)
      if (selected) a.setAttribute('aria-current', 'location')
      else a.removeAttribute('aria-current')
    })
  }
  if (!collection) {
    const chapter = events.filter((e) => e.getBoundingClientRect().top < innerHeight * 0.48).length - 1
    showChapter(Math.max(0, chapter))
  }
}
function queueSync() {
  if (!scrollFrame) scrollFrame = requestAnimationFrame(syncScroll)
}
window.addEventListener('scroll', queueSync, { passive: true })
window.addEventListener('resize', queueSync)
document.fonts.ready.then(queueSync)
window.addEventListener('load', () =>
  requestAnimationFrame(() => {
    root.style.scrollBehavior = reduced.matches ? 'auto' : 'smooth'
  }),
)
reduced.addEventListener('change', () => {
  root.style.scrollBehavior = reduced.matches ? 'auto' : 'smooth'
})
const reveal = new IntersectionObserver(
  (entries) =>
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('visible')
        reveal.unobserve(e.target)
      }
    }),
  { rootMargin: '0px 0px -5% 0px' },
)
$$('.reveal,.event,.skill-item,.door-item,.year-display').forEach((el) => reveal.observe(el))

const menu = $('#menu')
function setMenu(open) {
  $('#navLinks').classList.toggle('open', open)
  menu.setAttribute('aria-expanded', String(open))
  menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation')
  menu.textContent = open ? '×' : '☰'
}
menu.onclick = () => setMenu(!$('#navLinks').classList.contains('open'))
document.addEventListener('click', (e) => {
  if (!menu.contains(e.target) && menu.getAttribute('aria-expanded') === 'true') setMenu(false)
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && $('#navLinks').classList.contains('open')) {
    setMenu(false)
    menu.focus()
  }
})
// Keep the hero and contact sheet linked to the same profiles.
const email = 'heet.upadhyay2023@gmail.com'
const profiles = [
  { icon: 'github', name: 'GitHub', label: 'heet-upadhyay', url: 'https://github.com/heet-upadhyay' },
  {
    icon: 'linkedin',
    name: 'LinkedIn',
    label: 'Heet Upadhyay',
    url: 'https://www.linkedin.com/in/heet-upadhyay-458b21384/',
  },
  { icon: 'instagram', name: 'Instagram', label: '@heytheet', url: 'https://www.instagram.com/heytheet/' },
  { icon: 'email', name: 'Email', label: email, url: 'mailto:' + email },
]
const icon = (id) => `<svg class="icon" aria-hidden="true"><use href="#${id}"/></svg>`
for (const profile of profiles) {
  const link = document.createElement('a')
  link.href = profile.url
  link.className = 'social-' + profile.icon
  link.title = profile.name + ' · ' + profile.label
  link.setAttribute('aria-label', link.title)
  if (profile.icon !== 'email') {
    link.target = '_blank'
    link.rel = 'noopener noreferrer'
  }
  link.innerHTML = icon(profile.icon + '-icon')
  $('.socials').append(link)
  const row = link.cloneNode(true)
  row.innerHTML = `<span class="social-stamp">${link.innerHTML}</span><span><small>${profile.name}</small><b>${profile.label}</b></span>${icon('arrow')}`
  $('#contactLinks').append(row)
}

const projectData = {
  civic: {
    name: 'CivicGrid',
    type: 'Civic technology',
    desc: 'Residents can report a local issue by voice, photo or text and track it on a map. Officers can spot duplicate reports and see which issues need attention first.',
    tags: ['React', 'TypeScript', 'FastAPI', 'SQLite', 'Google Maps'],
    art: 'civic',
    link: 'https://github.com/heet-upadhyay/civic-grid',
  },
  scheme: {
    name: 'Scheme Assistant',
    type: 'Government benefits',
    desc: 'Checks a person’s profile against eligibility rules for government schemes. An AI assistant explains each match and the requirements in plain language.',
    tags: ['React', 'Python', 'FastAPI', 'Rule engine', 'LLM'],
    art: 'ai',
    link: 'https://github.com/heet-upadhyay/scheme-',
  },
  cafe: {
    name: 'Roaste Cafe',
    type: 'Café website',
    desc: 'A mobile-friendly site for a neighbourhood café in Rohini. Guests can explore the menu, browse the photo gallery, get directions and request a table.',
    tags: ['HTML', 'CSS', 'JavaScript'],
    art: 'cafe',
    live: 'https://roaste-cafe.vercel.app/',
    link: 'https://github.com/heet-upadhyay/cafe-website-',
  },
  skill: {
    name: 'SkillSync',
    type: 'Academia–industry portal',
    desc: 'A platform connecting students, institutions, academicians and industry teams through skills, internships, application tracking and analytics.',
    tags: ['PHP', 'MySQL', 'Railway', 'Web app'],
    art: 'skill',
  },
  entitle: {
    name: 'ENTITLE AI',
    type: 'AI concept · hackathon project',
    desc: 'A government scheme discovery and eligibility concept using verified rules for matching and language models for accessible explanations.',
    tags: ['Rule-based matching', 'LLM', 'FastAPI', 'Prototype concept'],
    art: 'ai',
  },
  salon: {
    name: 'Happy Beauty Salon',
    type: 'Beauty portfolio website',
    desc: 'A premium website concept developed for a makeup artist and salon, featuring a service lookbook, bridal gallery, before-and-after comparison and enquiries.',
    tags: ['React', 'Vite', 'TypeScript', 'Responsive design'],
    art: 'salon',
  },
  creative: {
    name: 'Visual storytelling',
    type: 'Photography & video',
    desc: 'An ongoing creative practice in cinematic short-form content, travel photography, event coverage and photo stories.',
    tags: ['Photography', 'Videography', 'Content editing'],
    art: 'creative',
    instagram: profiles.find((profile) => profile.icon === 'instagram').url,
  },
}
const collections = {
  web: {
    title: 'Web Development',
    desc: 'Websites and user-facing experiences, from polished interfaces to functional platforms.',
    ids: ['cafe', 'salon', 'civic', 'skill'],
  },
  fullstack: {
    title: 'Full-stack Projects',
    desc: 'Building the pieces behind useful applications — frontend, backend, APIs and data.',
    ids: ['civic', 'scheme', 'skill'],
  },
  ai: {
    title: 'AI & Automation',
    desc: 'Exploring how intelligent tools can make information and everyday workflows more accessible.',
    ids: ['scheme', 'entitle', 'civic'],
  },
  creative: {
    title: 'Creative Work',
    desc: 'An eye for visual experiences — storytelling, design and the details that bring work to life.',
    ids: ['creative'],
  },
}
function mockup(p) {
  let body = ''
  let cls = 'art-' + p.art
  if (p.art === 'civic')
    body =
      '<div class="screen-bar"><b>CivicGrid</b><span>Officer portal</span></div><div class="screen-body"><div class="screen-sidebar">Dashboard<span>Complaints</span><span>Map view</span><span>Reports</span></div><div class="screen-main"><b>City overview</b><div class="mini-facts"><span>Open</span><span>In review</span><span>Resolved</span></div><div class="mockmap"><i></i><i></i><i></i></div></div></div>'
  else if (p.art === 'skill')
    body =
      '<div class="screen-bar"><b>SkillSync</b><span>Institution dashboard</span></div><div class="screen-body"><div class="screen-sidebar">Overview<span>Students</span><span>Skills</span><span>Opportunities</span></div><div class="screen-main"><b>Skill Analytics</b><div class="mini-facts"><span>Students</span><span>Skills</span><span>Internships</span></div><div class="mini-chart"><i style="height:50%"></i><i style="height:80%"></i><i style="height:60%"></i><i style="height:95%"></i><i style="height:70%"></i></div></div></div>'
  else if (p.art === 'ai')
    body =
      '<div class="screen-bar"><b>' +
      p.name +
      '</b><span>Scheme discovery</span></div><div class="screen-body"><div class="screen-sidebar">Your profile<span>State</span><span>Income</span><span>Category</span></div><div class="screen-main"><b>Find your schemes</b><div class="scheme-line">Education support <span>Match</span></div><div class="scheme-line">Financial assistance <span>Explore</span></div><div class="scheme-line">Documents & eligibility</div></div></div>'
  else if (p.art === 'cafe')
    body = `<div class="screen-bar"><b>✳ roaste.</b><span>Menu · Photos · Reserve</span></div>
      <div class="cafe-mini"><b>Coffee worth<br><em>slowing down</em> for.</b>
        <svg viewBox="0 0 120 132" aria-hidden="true">
          <ellipse cx="55" cy="117" rx="51" ry="9" fill="#ca7e43"/>
          <path d="M85 61Q114 53 109 74T79 94" fill="none" stroke="#a14027" stroke-width="10"/>
          <path fill="#ae4629" d="M12 49H95Q93 114 56 115T12 49Z"/>
          <ellipse cx="53" cy="49" rx="42" ry="13" fill="#fff6db"/>
          <ellipse cx="53" cy="51" rx="36" ry="9" fill="#52291c"/>
          <g fill="none" stroke="#71371e" stroke-width="4" stroke-linecap="round">
            <path class="steam" d="M36 29C23 22 43 17 35 6"/>
            <path class="steam" d="M55 29C42 22 62 17 54 6" style="animation-delay:-1.3s"/>
            <path class="steam" d="M74 29C61 22 81 17 73 6" style="animation-delay:-.7s"/>
          </g>
        </svg></div>`
  else if (p.art === 'salon')
    body =
      '<div class="screen-bar"><b>HAPPY BEAUTY</b><span>Looks · Services</span></div><div class="salon-mini"><div><b>Beauty, beautifully done.</b><small>Bridal makeup · Luxury artistry</small></div><div class="shape"></div></div>'
  else {
    cls = 'art-tool'
    body =
      '<div class="screen-bar"><b>Heet / Visual Diary</b><span>Creative practice</span></div><div class="terminal"><div style="font-size:30px;color:#eef0df;letter-spacing:-2px;font-weight:bold;line-height:1.1">A different<br>point of view.</div><p style="font-size:11px;margin-top:15px;color:#abc7af">PHOTOGRAPHY / FILM / STORIES</p><div style="height:4px;width:65%;background:#8ea995;margin-top:20px"></div></div>'
  }
  return (
    '<div class="project-art ' +
    cls +
    '" aria-label="Illustrative concept preview of ' +
    p.name +
    '"><div class="monitor"><div class="screen">' +
    body +
    '</div><div class="stand"></div></div></div>'
  )
}
function projectLinks(p) {
  const links = []
  if (p.live) {
    links.push(`<a href="${p.live}" target="_blank" rel="noopener noreferrer" class="source-link live-link" aria-label="Visit ${p.name} website">
      Visit website ${icon('arrow')}
    </a>`)
  }
  if (p.link || p.instagram) {
    const site = p.link ? 'GitHub' : 'Instagram'
    links.push(`<a href="${p.link || p.instagram}" target="_blank" rel="noopener noreferrer" class="source-link" aria-label="${p.name} on ${site}">
      ${icon(site.toLowerCase() + '-icon')}<span>${site}</span>${icon('arrow')}
    </a>`)
  }
  return links.length ? `<div class="actions">${links.join('')}</div>` : ''
}
function projectDetails(p) {
  return `<p>${p.desc}</p><div class="tags">${p.tags.map((tag) => `<span class="tag">${tag}</span>`).join('')}</div>`
}

function renderCollection(key) {
  const c = collections[key]
  $('#collectionTitle').textContent = c.title
  $('#collectionDescription').textContent = c.desc
  $('#projectList').innerHTML = c.ids
    .map((id) => {
      const p = projectData[id]
      return `<article class="project-card"><div>
        <div class="eyebrow">${p.type}</div>
        <h3>${p.name}</h3>
        ${projectDetails(p)}
        ${projectLinks(p)}
      </div>${mockup(p)}</article>`
    })
    .join('')
  $('#homeView').hidden = true
  $('#collectionView').hidden = false
  window.scrollTo({ top: 0, behavior: 'instant' })
  $('#collectionTitle').focus({ preventScroll: true })
  document.title = c.title + ' — Heet Upadhyay'
}
function route() {
  currentSection = ''
  queueSync()
  const h = location.hash.slice(1) || 'home'
  if (h.startsWith('collection-') && Object.hasOwn(collections, h.slice(11))) {
    renderCollection(h.slice(11))
    return
  }
  const wasHidden = $('#homeView').hidden
  $('#homeView').hidden = false
  $('#collectionView').hidden = true
  $$('.door-frame').forEach((b) => b.classList.remove('open'))
  document.title = 'Heet Upadhyay — Developer & Creative Technologist'
  if (wasHidden)
    requestAnimationFrame(() => {
      const target = document.getElementById(h)
      if (target) {
        target.scrollIntoView({ behavior: 'instant' })
        target.setAttribute('tabindex', '-1')
        target.focus({ preventScroll: true })
      }
    })
}
const portal = $('#portalScreen'),
  doorStage = $('.doors-stage')
let portalJob = null
const portalColors = { web: '#536f95', fullstack: '#8a72b2', ai: '#8faf78', creative: '#bd8458' }
function clearPortal() {
  if (portalJob) {
    portalJob.timers.forEach(clearTimeout)
    portalJob = null
  }
  portal.hidden = true
  portal.classList.remove('active', 'leaving')
  doorStage.classList.remove('entering')
  $$('.door-item').forEach((x) => x.classList.remove('selected'))
  $$('.door-frame').forEach((x) => {
    x.classList.remove('open')
    x.removeAttribute('aria-busy')
  })
}
function later(fn, ms) {
  const job = portalJob
  job.timers.push(
    setTimeout(() => {
      if (portalJob === job) fn()
    }, ms),
  )
}
function finishPortal() {
  if (!portalJob) return
  later(() => {
    portal.classList.add('leaving')
    later(clearPortal, 500)
  }, 140)
}
function enterPortal(destination, title, button) {
  if (portalJob) return
  if (reduced.matches) {
    location.hash = destination
    return
  }
  portalJob = { destination, timers: [] }
  const fromDoor = !!button
  const rect = button?.getBoundingClientRect()
  const x = rect ? Math.max(0, Math.min(innerWidth, rect.left + rect.width * 0.5)) : innerWidth * 0.5
  const y = rect ? Math.max(0, Math.min(innerHeight, rect.top + rect.height * 0.52)) : innerHeight * 0.5
  portal.style.setProperty('--portal-x', x + 'px')
  portal.style.setProperty('--portal-y', y + 'px')
  portal.style.setProperty('--portal-color', fromDoor ? portalColors[button.dataset.collection] : '#90a28b')
  $('#portalKicker').textContent = fromDoor ? 'Entering' : 'Returning to'
  $('#portalTitle').textContent = title
  if (fromDoor) {
    button.setAttribute('aria-busy', 'true')
    button.classList.add('open')
    button.closest('.door-item').classList.add('selected')
    doorStage.classList.add('entering')
  }
  later(
    () => {
      portal.hidden = false
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          if (portalJob?.destination === destination) portal.classList.add('active')
        }),
      )
    },
    fromDoor ? 600 : 0,
  )
  later(
    () => {
      location.hash = destination
    },
    fromDoor ? 1370 : 760,
  )
}
$$('.door-frame').forEach(
  (b) =>
    (b.onclick = () => {
      const key = b.dataset.collection
      enterPortal('collection-' + key, collections[key].title, b)
    }),
)
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href="#work"]')
  if (a && !$('#collectionView').hidden && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
    e.preventDefault()
    enterPortal('work', 'Selected work', null)
  }
})
function navigate() {
  const destination = location.hash.slice(1) || 'home'
  const transition = portalJob?.destination === destination
  if (portalJob && !transition) clearPortal()
  route()
  if (transition) finishPortal()
}
window.addEventListener('hashchange', navigate)
route()
const photo = $('#profileImage'),
  picker = $('#photoInput'),
  photoButton = $('#photoButton')
function showPhoto(url) {
  const showing = !!url
  if (showing) photo.src = url
  else photo.removeAttribute('src')
  studio.hidden = showing
  $('.photo-frame').hidden = photo.hidden = !showing
  photoButton.title = (showing ? 'Change' : 'Add') + ' your photo on this device'
  photoButton.setAttribute('aria-label', photoButton.title)
}
try {
  const saved = localStorage.getItem('heet-profile-photo')
  if (saved) showPhoto(saved)
} catch {}
$('#resetPhoto').onclick = () => {
  showPhoto(null)
  try {
    localStorage.removeItem('heet-profile-photo')
  } catch {}
  studio.focus({ preventScroll: true })
}
photoButton.onclick = () => picker.click()
picker.onchange = async () => {
  const file = picker.files[0]
  if (!file) return
  picker.value = ''
  if (!file.type.startsWith('image/')) {
    toast('Please select an image.')
    return
  }
  const url = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.src = url
    await img.decode()
    const canvas = document.createElement('canvas')
    const scale = Math.min(1, 1000 / Math.max(img.width, img.height))
    canvas.width = img.width * scale
    canvas.height = img.height * scale
    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
    const result = canvas.toDataURL('image/jpeg', 0.83)
    showPhoto(result)
    try {
      localStorage.setItem('heet-profile-photo', result)
      toast('Photo saved on this device.')
    } catch {
      toast('Photo added for this session.')
    }
  } catch {
    toast('Could not load this image. Please choose another.')
  } finally {
    URL.revokeObjectURL(url)
  }
}
const modal = $('#contactModal')
function setDialog(open) {
  modal.hidden = !open
  document.body.style.overflow = open ? 'hidden' : ''
  $('.nav').inert = $('#homeView').inert = open
  $(open ? '#sender' : '#startProject').focus()
}
$('#startProject').onclick = () => setDialog(true)
$('#closeModal').onclick = () => setDialog(false)
modal.onclick = (e) => {
  if (e.target === modal) setDialog(false)
}
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !modal.hidden) setDialog(false)
})

let timer
function toast(s) {
  const t = $('#toast')
  t.textContent = s
  t.hidden = false
  clearTimeout(timer)
  timer = setTimeout(() => (t.hidden = true), 3600)
}

async function copyText(value) {
  try {
    await navigator.clipboard.writeText(value)
    return true
  } catch {
    const text = document.createElement('textarea')
    text.value = value
    text.style.cssText = 'position:fixed;top:0;left:0;opacity:0'
    const focused = document.activeElement
    document.body.appendChild(text)
    text.select()
    try {
      return document.execCommand('copy')
    } catch {
      return false
    } finally {
      text.remove()
      focused?.focus({ preventScroll: true })
    }
  }
}
$('#copyEmail').onclick = async () => {
  toast((await copyText(email)) ? 'Email address copied.' : email)
}
$('#projectForm').onsubmit = async (event) => {
  event.preventDefault()
  const type = $('#projectType').value
  const brief = `Hi Heet, I’m ${$('#sender').value.trim()}.\nProject type: ${type}\n\n${$('#projectIdea').value.trim()}`
  if (event.submitter?.value === 'copy') {
    const copied = await copyText(brief)
    if (copied) setDialog(false)
    toast(copied ? 'Project brief copied.' : 'Copy failed. Select your text and copy it manually.')
    return
  }
  const subject = encodeURIComponent('Project enquiry — ' + type)
  window.location.href = 'mailto:' + email + '?subject=' + subject + '&body=' + encodeURIComponent(brief)
}
