;(() => {
  if (window.nzGoalsBound) return
  window.nzGoalsBound = true
  const id = 110289324
  const codes = new Set('arenda-yahty bronirovanie faq video kontakty o-nas fotogalereya vyborg-landing tur vesta krytyy-kater condor sealine-f43 royalcrown dominator catamaran svidanie-na-yahte den-rozhdeniya-na-yahte korporativ-na-yahte'.split(' '))
  const code = path => codes.has(path.split('/')[1]) ? path.split('/')[1] : 'home'
  document.addEventListener('click', e => {
    const a = e.target.closest('a,button')
    if (!a || typeof window.ym !== 'function') return
    let goal
    if (a.matches('[data-max],.home-max-trigger') || a.hostname === 'web.max.ru' || a.hostname === 'max.ru') goal = 'nz_max_open'
    else if (a.id === 'nz-copy') goal = 'nz_phone_copy'
    else if (a.protocol === 'tel:') goal = 'nz_phone'
    else if (a.hostname === 'wa.me') goal = 'nz_whatsapp'
    else if (a.hostname === 't.me') goal = 'nz_telegram'
    else if (a.pathname === '/bronirovanie/' && a.origin === location.origin) goal = 'nz_booking_start'
    if (!goal) return
    const card = a.closest('article')
    const page = code(location.pathname)
    const boat = code(card?.querySelector('a[href^="/"]')?.pathname || location.pathname)
    window.ym(id,'reachGoal',goal,{page,boat,place:card?'card':a.closest('header,nav')?'nav':a.closest('footer')?'footer':'body'})
  },true)
})()
