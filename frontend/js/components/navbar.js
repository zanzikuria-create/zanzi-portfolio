const links = [
  ['Home', '/'],
  ['About', '/about.html'],
  ['Skills', '/skills.html'],
  ['Projects', '/projects.html'],
  ['Certificates', '/certificates.html'],
  ['Contact', '/contact.html'],
]

export function renderNavbar() {
  const root = document.querySelector('#navbar')
  if (!root) return
  const currentPath = window.location.pathname
  root.innerHTML = `<nav class="site-nav" aria-label="Main navigation"><a class="brand" href="/" aria-label="Mildred Kuria home">MILDRED KURIA<span>.</span></a><button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-links" aria-label="Toggle navigation"><span></span><span></span></button><div class="site-nav__links" id="site-links">${links.map(([label, href]) => `<a href="${href}"${currentPath === href || (href === '/' && currentPath.endsWith('/index.html')) ? ' aria-current="page"' : ''}>${label}</a>`).join('')}</div></nav>`

  root.querySelector('.nav-toggle')?.addEventListener('click', (event) => {
    const button = event.currentTarget
    const expanded = button.getAttribute('aria-expanded') === 'true'
    button.setAttribute('aria-expanded', String(!expanded))
    root.querySelector('.site-nav__links')?.classList.toggle('is-open', !expanded)
  })
}