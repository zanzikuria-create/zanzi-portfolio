export function renderFooter() {
  const root = document.querySelector('#footer')
  const isHome = window.location.pathname === '/' || window.location.pathname.endsWith('/index.html')
  if (root) {
    root.innerHTML = `<footer class="site-footer"><a class="brand" href="/">MILDRED KURIA<span>.</span></a><div class="site-footer__access"><button class="site-footer__copyright" type="button" aria-label="Reveal administrator sign-in" aria-expanded="false" aria-controls="admin-login-link">© <span data-year></span> Mildred Kuria</button>${isHome ? '<a class="site-footer__admin" id="admin-login-link" href="/admin/login.html" hidden>Admin sign-in</a>' : ''}</div><a href="/contact.html">Get in touch <span aria-hidden="true">↗</span></a></footer>`
    const toggle = root.querySelector('.site-footer__copyright')
    const loginLink = root.querySelector('#admin-login-link')
    toggle?.addEventListener('click', () => {
      if (!loginLink) return
      loginLink.hidden = !loginLink.hidden
      toggle.setAttribute('aria-expanded', String(!loginLink.hidden))
    })
  }
  const year = document.querySelector('[data-year]')
  if (year) year.textContent = String(new Date().getFullYear())
}