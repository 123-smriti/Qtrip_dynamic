function initSiteShell() {
  const root = document.body.dataset.root || "./";
  const active = document.body.dataset.active;
  const header = document.getElementById("site-header");
  const footer = document.getElementById("site-footer");
  const home = `${root}`;
  const destinations = `${root}#destinations`;
  const adventures = `${root}pages/adventures/`;
  const reservations = `${root}pages/adventures/reservations/`;

  if (header) {
    header.innerHTML = `
      <div class="nav-inner">
        <a class="brand" href="${home}" aria-label="QTrip home">
          <img class="brand-logo" src="${root}assets/images/qtrip-logo.webp" alt="QTrip">
        </a>
        <button class="menu-toggle" type="button" aria-label="Open navigation menu" aria-expanded="false" aria-controls="primary-navigation">
          <span class="menu-lines" aria-hidden="true"></span>
        </button>
        <nav aria-label="Main navigation">
          <ul class="nav-links" id="primary-navigation">
            <li><a href="${home}" ${active === "home" ? 'aria-current="page"' : ""}>Home</a></li>
            <li><a href="${destinations}" ${active === "destinations" ? 'aria-current="page"' : ""}>Explore destinations</a></li>
            <li><a href="${adventures}" ${active === "adventures" ? 'aria-current="page"' : ""}>Adventures</a></li>
            <li><a href="${root}pages/about/" ${active === "about" ? 'aria-current="page"' : ""}>About Us</a></li>
            <li><a href="${root}pages/contact/" ${active === "contact" ? 'aria-current="page"' : ""}>Contact</a></li>
            <li class="mobile-reservations"><a href="${reservations}" ${active === "reservations" ? 'aria-current="page"' : ""}>My reservations</a></li>
          </ul>
        </nav>
        <div class="nav-actions">
          <a class="nav-reservations" href="${reservations}" ${active === "reservations" ? 'aria-current="page"' : ""}>My reservations</a>
          <a class="button button-orange" href="${destinations}">Start exploring</a>
        </div>
      </div>
    `;

    const toggle = header.querySelector(".menu-toggle");
    const links = header.querySelector(".nav-links");
    toggle.addEventListener("click", () => {
      const isOpen = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!isOpen));
      toggle.setAttribute("aria-label", isOpen ? "Open navigation menu" : "Close navigation menu");
      links.classList.toggle("is-open", !isOpen);
    });

    links.addEventListener("click", (event) => {
      if (event.target.closest("a")) {
        links.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Open navigation menu");
      }
    });
  }

  if (footer) {
    footer.innerHTML = `
      <div class="container">
        <div class="footer-grid">
          <div class="footer-column footer-about-column">
            <h3>About QTrip</h3>
            <a href="${root}pages/about/">About Us</a>
            <a href="${destinations}">Destinations</a>
            <a href="${root}#testimonials">QTrip Reviews</a>
            <a href="${adventures}">Experiences</a>
          </div>
          <div class="footer-column">
            <h3>Policies</h3>
            <span>Terms &amp; Conditions</span>
            <span>Privacy Policies</span>
            <span>Cancellation Policy</span>
            <span class="footer-icon-row"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#e5332a" d="M12 2 1 21h22L12 2Z"/><path fill="#fff" d="M11 9h2v6h-2zm0 7.500h2v2h-2z"/></svg>Beware Of Frauds</span>
          </div>
          <div class="footer-column">
            <h3>Contact Us</h3>
            <a href="${root}pages/contact/">Support Centre</a>
            <a href="${reservations}">My reservations</a>
            <a href="${adventures}">Plan an adventure</a>
            <span>Partner With QTrip</span>
            <span class="footer-icon-row footer-line-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h4l2 5-2.500 1.500a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2Z"/></svg>+91 00000 00000</span>
            <span class="footer-icon-row footer-line-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="1.500"/><path d="m4 7 8 6 8-6"/></svg>support@qtrip.example</span>
          </div>
          <div class="footer-column">
            <h3>Social</h3>
            <div class="footer-social" aria-label="Social platforms">
              <span class="social-item" aria-label="Facebook">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 21v-8h2.7l.4-3.1h-3.1v-2c0-.9.3-1.5 1.6-1.5h1.7V3.6c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.1H7.3V13h2.8v8h3.4Z"/></svg>
                <span>Facebook</span>
              </span>
              <span class="social-item" aria-label="Instagram">
                <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle class="social-dot" cx="17.8" cy="6.5" r="1"/></svg>
                <span>Instagram</span>
              </span>
              <span class="social-item" aria-label="X">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18.9 3h2.8l-6.1 7 7.2 11h-5.6l-4.4-6.8L6.9 21H4.1l6.5-7.5L3.7 3h5.8l4 6.3L18.9 3Zm-1 16h1.5L8.6 4.9H7L17.9 19Z"/></svg>
                <span>X.com</span>
              </span>
              <span class="social-item" aria-label="LinkedIn">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3.8a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM3.3 9h3.4v11H3.3zM9 9h3.3v1.5h.1A3.6 3.6 0 0 1 15.7 8c3.5 0 4.2 2.2 4.2 5.1V20h-3.4v-6.1c0-1.5 0-3.4-2.1-3.4s-2.4 1.6-2.4 3.3V20H9V9Z"/></svg>
                <span>LinkedIn</span>
              </span>
              <span class="social-item" aria-label="YouTube">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 7.2a2.8 2.8 0 0 0-2-2C17.3 4.7 12 4.7 12 4.7s-5.3 0-7 .5a2.8 2.8 0 0 0-2 2A29 29 0 0 0 2.5 12 29 29 0 0 0 3 16.8a2.8 2.8 0 0 0 2 2c1.7.5 7 .5 7 .5s5.3 0 7-.5a2.8 2.8 0 0 0 2-2 29 29 0 0 0 .5-4.8 29 29 0 0 0-.5-4.8Z"/><path class="social-play" d="m10 15.5 5-3.5-5-3.5v7Z"/></svg>
                <span>YouTube</span>
              </span>
            </div>
          </div>
        </div>
        <div class="footer-bottom">
          <a class="brand footer-brand" href="${home}" aria-label="QTrip home">
            <img class="brand-logo" src="${root}assets/images/qtrip-logo.webp" alt="QTrip">
          </a>
          <span>&copy; ${new Date().getFullYear()} QTrip. All rights reserved.</span>
        </div>
      </div>
    `;
  }
}

export { initSiteShell };
