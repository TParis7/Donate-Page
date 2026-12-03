(function() {
  /* ══════════════════════════════════════════════════════════════
     donate-combined.js v1.0.2 — Donate page injection.
     ----
     v1.0.1 (2026-04-24): Mobile hero parity pass vs. FS.
       • Hero h1 at ≤440: 1.5rem → 1.75rem (match FS, which stays 1.75rem).
       • Hero trust stats at ≤768: switch from flex+wrap to
         grid repeat(3,1fr) so all 3 stats stay on ONE row.
         Long label "In monthly scholarships" was forcing a wrap.
     v1.0.2 (2026-04-24): Mobile font sizes bumped to MATCH FS parity.
         v1.0.1 had undershot to make room for the 3-col grid.
       • sub @ ≤768: 0.95rem → 1rem (matches FS fm-hero p).
       • sub @ ≤440: 0.9rem → 0.95rem.
       • trust-stat .dn-num @ ≤768: 1.4rem → 1.6rem (matches FS fm-hero-stat-num).
       • trust-stat .dn-num @ ≤440: 1.2rem → 1.4rem (matches FS @ ≤480).
       • trust-stat .dn-lbl @ ≤768: 0.68rem → 0.72rem (matches FS fm-hero-stat-label).
       • trust-stat .dn-lbl @ ≤440: 0.62rem → 0.7rem.
         Labels still 2-line-wrap inside each 1/3 column — that's expected
         and FS-consistent (FS labels are shorter so they don't wrap).
     ----
     Mirrors Pulse Summit / Mentorship Guide pattern: hide Webflow
     native chrome (this page ships its own dn-nav + footer), then
     inject the full Donate HTML/CSS into a scoped #dn-root. All
     CSS scoped with --dn- prefix vars.
     Source HTML: /Website Folder/Donate Page/index.html
     Mockup:      https://tparis7.github.io/Donate-Page/
     Payments:    Hero "Give Now" CTA → Kindest (no params)
                  Monthly  → Donorbox  (?default_interval=m&amount=X)
                  One-time → Donorbox  (?amount=X)
                  Workplace → Benevity (mailto:)
                  NOTE: Donorbox pre-fills the amount chip AND respects
                  default_interval=m to pre-select the monthly toggle. Same
                  fund slug (pulseofp3-monthly-scholarship-fund) serves both
                  monthly + one-time panels; the URL params drive the UI.
     ══════════════════════════════════════════════════════════════ */

  // Guard against double execution
  if (document.getElementById('dn-root')) return;

  // ═══ 0. CANCEL WEBFLOW IX2 BODY ANIMATION ═══
  function cancelBodyAnimations() {
    if (document.body && document.body.getAnimations) {
      document.body.getAnimations().forEach(function(a) { a.cancel(); });
    }
    if (document.body) document.body.style.setProperty('opacity', '1', 'important');
  }
  cancelBodyAnimations();
  document.addEventListener('DOMContentLoaded', cancelBodyAnimations);
  window.addEventListener('load', cancelBodyAnimations);
  setTimeout(cancelBodyAnimations, 100);
  setTimeout(cancelBodyAnimations, 500);
  setTimeout(cancelBodyAnimations, 1500);

  // ═══ 1. ASSET URLS ═══
  // P3 logo hosted on Webflow CDN (same asset homepage uses) so the dn-nav loads instantly.
  var LOGO = 'https://cdn.prod.website-files.com/69b02f65f0068e9fb16f09f7/69b02f65f0068e9fb16f0df1_P3%20Logo.svg';
  // Impact tile photos + dn-trust card logos live in the tparis7/Donate-Page GitHub repo.
  var IMG_BASE = 'https://tparis7.github.io/Donate-Page/';

  // Ensure Plus Jakarta Sans + Bricolage Grotesque are loaded
  (function ensureFonts() {
    if (document.querySelector('link[data-dn-fonts]')) return;
    var pc1 = document.createElement('link');
    pc1.rel = 'preconnect'; pc1.href = 'https://fonts.googleapis.com';
    pc1.setAttribute('data-dn-fonts', '1');
    document.head.appendChild(pc1);
    var pc2 = document.createElement('link');
    pc2.rel = 'preconnect'; pc2.href = 'https://fonts.gstatic.com';
    pc2.crossOrigin = 'anonymous';
    pc2.setAttribute('data-dn-fonts', '1');
    document.head.appendChild(pc2);
    var l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400..800&family=Plus+Jakarta+Sans:wght@400..800&display=swap';
    l.setAttribute('data-dn-fonts', '1');
    document.head.appendChild(l);
  })();

  // ═══ 2. INJECT CSS — scoped to #dn-root with --dn- prefix ═══
  var style = document.createElement('style');
  style.setAttribute('data-dn-css', '1');
  style.innerHTML = `
/* ─── Root vars (scoped) ─── */
#dn-root {
  --dn-crimson: #D93A3A;
  --dn-crimson-dark: #B82E2E;
  --dn-crimson-tint: #FCEEEE;
  --dn-maroon: #4A1020;
  --dn-maroon-deep: #2a0a14;
  --dn-warm-gray: #FAF7F4;
  --dn-warm-gray-2: #F0EBE5;
  --dn-dark: #1a1a1a;
  --dn-light-text: #6E6A66;
  --dn-border: #E6DED4;
  --dn-green: #16A34A;
  --dn-green-tint: #E8F7EE;
  --dn-radius: 14px;
  --dn-radius-lg: 20px;
  --dn-radius-xl: 28px;
  --dn-shadow-sm: 0 2px 8px rgba(0,0,0,0.04);
  --dn-shadow-card: 0 8px 32px rgba(0,0,0,0.06);
  --dn-shadow-hover: 0 16px 48px rgba(217,58,58,0.12);
  --dn-transition: 0.35s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

/* ─── Hide Webflow native chrome while Donate page is dn-active ─── */
/* Surgical: only hide the legacy V1 header-wrapper and page-wrapper. Leaves
   our injected .p3-nav / .p3-footer (inside #dn-root) visible AND leaves
   any other body-level nodes (scripts, Webflow's injected badge, etc.) alone. */
body.dn-active { background: #fff; margin: 0; padding: 0; opacity: 1 !important; overflow-x: hidden; }
body.dn-active > .header-wrapper,
body.dn-active > .page-wrapper { display: none !important; }
html.dn-active { scroll-behavior: smooth; }

/* ─── Universal reset inside #dn-root ─── */
#dn-root *, #dn-root *::before, #dn-root *::after { box-sizing: border-box; margin: 0; padding: 0; }
#dn-root {
  font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
  color: var(--dn-dark); background: #fff;
  line-height: 1.6; -webkit-font-smoothing: antialiased;
}
#dn-root h1, #dn-root h2, #dn-root h3, #dn-root h4 { font-family: 'Bricolage Grotesque', sans-serif; line-height: 1.2; }
#dn-root a { color: inherit; text-decoration: none; text-transform: none; }
#dn-root img { max-width: 100%; display: block; }
#dn-root button { font-family: inherit; cursor: pointer; border: none; background: none; text-transform: none; }
#dn-root ul { list-style: none; }

/* ═══════════ NAV BAR (matches hp-shared-sections.js / p3-nav — COPIED VERBATIM FROM FS) ═══════════ */
/* Rules are UNPREFIXED to exactly mirror FS. After document.body.appendChild(root), the JS
   below RE-PARENTS .p3-nav, .pp-mob-overlay, .p3-footer out of #dn-root to be siblings of it
   (direct children of body). This way they inherit body's Satoshi/30px line-height from
   Webflow's site-level CSS — EXACTLY like FS — giving pixel-perfect parity. */
.p3-nav { position: fixed; top: 0; left: 0; right: 0; height: auto; padding: 16px 40px; display: flex; align-items: center; justify-content: space-between; background: transparent; transition: background 0.3s, box-shadow 0.3s, backdrop-filter 0.3s; z-index: 1000; }
.p3-nav.scrolled { background: rgba(26, 26, 26, 0.95) !important; backdrop-filter: blur(20px) !important; box-shadow: 0 2px 20px rgba(0,0,0,0.15); }
.p3-nav-logo { text-decoration: none; z-index: 10; }
.p3-nav-logo-img { height: 36px; max-height: 36px; }
.p3-nav-links { display: flex; align-items: center; gap: 32px; margin-left: auto; }
.p3-nav-links a { font-family: 'Plus Jakarta Sans', sans-serif; font-size: 14px; font-weight: 500; color: rgba(255,255,255,0.85); text-decoration: none; transition: color 0.2s; }
/* Active page link: NOT bold, matches other links exactly */
.p3-nav-links a.w--current, .p3-nav-links a.p3-nav-link.w--current { color: rgba(255,255,255,0.85) !important; font-weight: 500 !important; }
.p3-nav.scrolled .p3-nav-links a.w--current { color: rgba(255,255,255,0.85) !important; font-weight: 500 !important; }
.pp-home-desktop-hide { display: none; }
.p3-nav-cta { background: #D93A3A; color: #fff !important; padding: 10px 24px; border-radius: 50px; font-family: 'Plus Jakarta Sans', sans-serif; font-size: 14px; font-weight: 600; text-decoration: none; transition: background 0.2s, transform 0.2s; margin-left: 0; }
.p3-nav-cta:hover { background: #b52f2f; transform: translateY(-1px); }

/* ═══════════ MOBILE MENU (COPIED VERBATIM FROM FS) ═══════════ */
.pp-mob-menu { display: none; flex-direction: column; gap: 5px; cursor: pointer; z-index: 1001; }
.pp-mob-menu span { width: 24px; height: 2.5px; background: #fff; border-radius: 2px; transition: all 0.3s; }
.pp-mob-menu.open span:nth-child(1) { transform: rotate(45deg) translate(8px, 8px); }
.pp-mob-menu.open span:nth-child(2) { opacity: 0; }
.pp-mob-menu.open span:nth-child(3) { transform: rotate(-45deg) translate(7px, -7px); }
.pp-mob-overlay { position: fixed; inset: 0; background-color: rgba(26, 10, 16, 0.97); z-index: 999; display: none; flex-direction: column; justify-content: center; align-items: center; gap: 28px; opacity: 0; transform: translateY(-100%); transition: opacity 0.3s, transform 0.3s; overflow-y: auto; }
.pp-mob-overlay.open { display: flex !important; opacity: 1; transform: translateY(0); }
.pp-mob-overlay-link, .pp-mob-overlay-cta { font-family: 'Plus Jakarta Sans', sans-serif; font-size: 1.25rem; font-weight: 500; color: #fff; opacity: 0.85; text-decoration: none; transition: color 0.2s; }
.pp-mob-overlay-link.w--current { opacity: 0.85 !important; font-weight: 500 !important; }
.pp-mob-overlay-cta { opacity: 1; background: #D93A3A; color: #fff; padding: 12px 32px; border-radius: 100px; display: inline-block; text-align: center; margin-top: 8px; font-size: 1rem; font-weight: 600; }

/* ═══════════ HERO ═══════════ */
#dn-root .dn-hero {
  position: relative;
  padding: 100px 0 40px;
  min-height: 587px;
  display: flex;
  align-items: flex-start;
  background:
    radial-gradient(ellipse 60% 50% at 20% 40%, rgba(217,58,58,0.18), transparent 60%),
    radial-gradient(ellipse 50% 60% at 85% 70%, rgba(74,16,32,0.4), transparent 65%),
    linear-gradient(135deg, #1a0510 0%, var(--dn-maroon) 45%, #2a0a14 100%);
  color: #fff;
  overflow: hidden;
}
#dn-root .dn-hero::before {
  content: '';
  position: absolute; inset: 0;
  background-image:
    radial-gradient(circle at 20% 30%, rgba(255,255,255,0.04) 1px, transparent 1px),
    radial-gradient(circle at 70% 80%, rgba(255,255,255,0.03) 1px, transparent 1px);
  background-size: 56px 56px, 72px 72px;
  pointer-events: none;
}
#dn-root .dn-hero-inner {
  width: 100%;
  max-width: 1180px; margin: 0 auto;
  padding: 0 24px;
  display: grid; grid-template-columns: 1.1fr 1fr;
  gap: 56px; align-items: start;
  position: relative; z-index: 2;
}
#dn-root .dn-hero-badge {
  /* Hidden to align the hero stats divider with the FS/FM pages.
     Un-hide by removing the display:none override if you want the badge back
     (it will shift the divider ~54px lower than FS again). */
  display: none;
  align-items: center; gap: 10px;
  background: rgba(255,255,255,0.08);
  border: 1px solid rgba(255,255,255,0.14);
  border-radius: 100px; padding: 7px 18px; margin-bottom: 22px;
  font-size: 12px; font-weight: 600;
  color: rgba(255,255,255,0.9);
  letter-spacing: 0.5px; text-transform: uppercase;
  backdrop-filter: blur(8px);
}
#dn-root .dn-hero h1 {
  font-family: 'Bricolage Grotesque', sans-serif;
  font-size: 50px; font-weight: 700;
  line-height: 1.15; letter-spacing: -0.02em;
  color: #fff; margin-bottom: 16px;
}
#dn-root .dn-hero h1 .dn-accent { color: var(--dn-crimson); }
#dn-root .dn-impact-card h3 .dn-accent { color: var(--dn-crimson); }
#dn-root .dn-hero-sub {
  font-size: 1rem;
  color: rgba(255,255,255,0.65);
  max-width: 540px; margin-bottom: 28px;
  line-height: 1.7;
}
#dn-root .dn-hero-actions { display: flex; gap: 14px; flex-wrap: wrap; }
#dn-root .dn-btn-primary {
  display: inline-flex; align-items: center; gap: 8px;
  background: var(--dn-crimson); color: #fff;
  padding: 14px 32px;
  border-radius: 100px;
  font-weight: 600; font-size: 0.9rem;
  transition: all var(--dn-transition);
}
#dn-root .dn-btn-primary:hover {
  background: #fff; color: var(--dn-crimson);
  transform: translateY(-2px);
  box-shadow: 0 8px 32px rgba(0,0,0,0.3);
}
#dn-root .dn-btn-ghost {
  display: inline-flex; align-items: center; gap: 8px;
  background: rgba(255,255,255,0.1);
  border: 1px solid rgba(255,255,255,0.3);
  color: #fff;
  padding: 14px 32px; border-radius: 100px;
  font-weight: 600; font-size: 0.9rem;
  transition: all var(--dn-transition);
}
#dn-root .dn-btn-ghost:hover {
  background: rgba(255,255,255,0.2);
  border-color: rgba(255,255,255,0.6);
}
#dn-root .dn-hero-trust {
  display: flex; gap: 32px;
  margin-top: 32px; padding-top: 24px;
  border-top: 1px solid rgba(255,255,255,0.12);
}
#dn-root .dn-hero-trust-stat { display: flex; flex-direction: column; }
#dn-root .dn-hero-trust-stat .dn-num {
  font-family: 'Bricolage Grotesque', sans-serif;
  font-size: 1.4rem; font-weight: 700;
  color: #fff; line-height: 1.2;
}
#dn-root .dn-hero-trust-stat .dn-lbl {
  font-size: 0.72rem;
  color: rgba(255,255,255,0.5);
  margin-top: 2px;
}
/* Candid Platinum Seal (2026). Links to the Candid profile, as Candid's toolkit asks; the artwork is shown unaltered. */
#dn-root .dn-hero-trust { align-items: center; }
#dn-root .dn-hero-seal { display: block; flex-shrink: 0; transition: transform 0.2s; }
#dn-root .dn-hero-seal:hover { transform: translateY(-2px); }
#dn-root .dn-hero-seal img { display: block; width: 76px; height: 76px; }

#dn-root .dn-hero-visual {
  position: relative;
  display: flex; justify-content: center; align-items: center;
}
#dn-root .dn-impact-card {
  width: 100%; max-width: 440px;
  background: rgba(255,255,255,0.04);
  border: 1px solid rgba(255,255,255,0.12);
  border-radius: 24px;
  padding: 28px;
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  box-shadow: 0 30px 70px -20px rgba(0,0,0,0.5);
  position: relative; overflow: hidden;
}
#dn-root .dn-impact-card::before {
  content: '';
  position: absolute; top: -20%; right: -10%;
  width: 280px; height: 280px;
  background: radial-gradient(circle, rgba(217,58,58,0.25), transparent 65%);
  pointer-events: none;
}
#dn-root .dn-impact-card h3 {
  font-family: 'Bricolage Grotesque', sans-serif;
  font-size: 20px; font-weight: 600;
  color: #fff; margin-bottom: 6px;
  letter-spacing: -0.01em;
  line-height: 1.2;
}
#dn-root .dn-impact-card p { font-size: 13.5px; color: rgba(255,255,255,0.65); margin-bottom: 20px; line-height: 1.5; }
#dn-root .dn-impact-stats {
  display: grid; grid-template-columns: 1fr 1fr;
  gap: 12px; position: relative; z-index: 1;
}
#dn-root .dn-impact-stat {
  background: rgba(0,0,0,0.2);
  border: 1px solid rgba(255,255,255,0.06);
  border-radius: 12px; padding: 16px 18px;
}
#dn-root .dn-impact-stat .dn-num {
  font-family: 'Bricolage Grotesque', sans-serif;
  font-size: 26px; font-weight: 700;
  color: #fff; line-height: 1; letter-spacing: -0.01em;
}
#dn-root .dn-impact-stat .dn-num .dn-unit { font-size: 16px; color: var(--dn-crimson); margin-left: 2px; }
#dn-root .dn-impact-stat .dn-num .dn-unit.dn-pre { margin-left: 0; margin-right: 2px; }
#dn-root .dn-impact-stat .dn-lbl {
  font-size: 11.5px; color: rgba(255,255,255,0.55);
  margin-top: 6px; line-height: 1.4;
}
#dn-root .dn-impact-progress {
  margin-top: 20px; padding-top: 20px;
  border-top: 1px solid rgba(255,255,255,0.08);
  position: relative; z-index: 1;
}
#dn-root .dn-impact-progress-row {
  display: flex; justify-content: space-between;
  font-size: 12px; color: rgba(255,255,255,0.7);
  margin-bottom: 8px;
}
#dn-root .dn-impact-progress-row strong { color: #fff; font-weight: 600; }
#dn-root .dn-impact-track {
  height: 8px; background: rgba(255,255,255,0.08);
  border-radius: 50px; overflow: hidden;
}
#dn-root .dn-impact-fill {
  width: 40%; height: 100%;
  background: linear-gradient(90deg, var(--dn-crimson), #ff6b6b);
  border-radius: 50px;
  box-shadow: 0 0 20px rgba(217,58,58,0.4);
}

/* ══════════════ SHARED SECTION ══════════════ */
#dn-root .dn-section-tag {
  display: inline-block; padding: 6px 16px; border-radius: 50px;
  font-size: 12px; font-weight: 600; letter-spacing: 1px;
  text-transform: uppercase; margin-bottom: 16px;
}
#dn-root .dn-tag-crimson { background: var(--dn-crimson-tint); color: var(--dn-crimson); }
#dn-root .dn-tag-light { background: rgba(255,255,255,0.1); color: rgba(255,255,255,0.9); }
#dn-root .dn-tag-dark { background: rgba(26,26,26,0.06); color: var(--dn-dark); }

#dn-root .dn-section-header { text-align: center; margin-bottom: 28px; }
#dn-root .dn-section-header h2 {
  font-family: 'Bricolage Grotesque', sans-serif;
  font-size: clamp(28px, 3.2vw, 40px); font-weight: 600;
  line-height: 1.2; letter-spacing: -0.01em;
  max-width: 720px; margin: 0 auto;
}
#dn-root .dn-section-header h2 .dn-accent { color: var(--dn-crimson); }
#dn-root .dn-section-header p {
  font-size: 16px; color: var(--dn-light-text);
  max-width: 620px; margin: 14px auto 0; line-height: 1.6;
}

/* ══════════════ GIVE NOW ══════════════ */
#dn-root .dn-give-now {
  padding: 36px 32px 36px;
  background: var(--dn-warm-gray);
  position: relative;
}
#dn-root .dn-give-inner { max-width: 1040px; margin: 0 auto; }
#dn-root .dn-give-tabs {
  display: grid; grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  background: #fff;
  border: 1px solid var(--dn-border);
  border-radius: 18px;
  padding: 8px;
  margin-bottom: 12px;
  box-shadow: var(--dn-shadow-card);
}
#dn-root .dn-give-tab {
  display: flex; align-items: center; justify-content: center; gap: 10px;
  padding: 14px 16px;
  border-radius: 12px;
  background: transparent;
  font-family: 'Bricolage Grotesque', sans-serif;
  font-size: 14px; font-weight: 600;
  color: var(--dn-light-text);
  transition: all 0.25s;
  text-align: left;
  position: relative;
}
#dn-root .dn-give-tab svg { width: 20px; height: 20px; stroke: currentColor; flex-shrink: 0; }
#dn-root .dn-give-tab:hover { background: var(--dn-warm-gray-2); color: var(--dn-dark); }
#dn-root .dn-give-tab.dn-active {
  background: var(--dn-dark);
  color: #fff;
  box-shadow: 0 10px 24px -10px rgba(26,26,26,0.5);
}
#dn-root .dn-give-tab .dn-tab-title { display: block; font-size: 14.5px; line-height: 1.2; }
#dn-root .dn-give-tab .dn-tab-sub { display: block; font-size: 11px; font-weight: 500; opacity: 0.7; letter-spacing: 0.3px; margin-top: 2px; }
#dn-root .dn-give-tab-body { display: flex; flex-direction: column; gap: 1px; text-align: left; flex: 1; min-width: 0; }
#dn-root .dn-tab-pill {
  position: absolute; top: -8px; right: 10px;
  background: var(--dn-crimson); color: #fff;
  font-size: 9.5px; font-weight: 700; letter-spacing: 0.8px;
  padding: 3px 8px; border-radius: 50px;
  text-transform: uppercase;
}

#dn-root .dn-give-panel {
  display: none;
  background: #fff;
  border: 1px solid var(--dn-border);
  border-radius: 22px;
  padding: 36px;
  box-shadow: var(--dn-shadow-card);
  animation: dnPanelIn 0.4s ease;
}
#dn-root .dn-give-panel.dn-active { display: grid; grid-template-columns: 1.1fr 1fr; gap: 36px; align-items: start; }
@keyframes dnPanelIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }

#dn-root .dn-panel-left h3 {
  font-family: 'Bricolage Grotesque', sans-serif;
  font-size: 26px; font-weight: 600;
  color: var(--dn-dark); letter-spacing: -0.005em;
  line-height: 1.2; margin-bottom: 10px;
}
#dn-root .dn-panel-left h3 .dn-accent { color: var(--dn-crimson); }
#dn-root .dn-panel-left p.dn-lede {
  font-size: 15px; color: var(--dn-light-text);
  line-height: 1.65; margin-bottom: 22px;
}
#dn-root .dn-panel-bullets { display: flex; flex-direction: column; gap: 7px; margin-bottom: 24px; }
#dn-root .dn-panel-bullet {
  display: flex; align-items: flex-start; gap: 10px;
  font-size: 14px; color: var(--dn-dark);
}
#dn-root .dn-panel-bullet svg {
  width: 18px; height: 18px; flex-shrink: 0; margin-top: 2px;
  color: var(--dn-green); stroke: currentColor; stroke-width: 2;
}
#dn-root .dn-panel-cta {
  display: inline-flex; align-items: center; gap: 8px;
  background: var(--dn-crimson); color: #fff;
  padding: 14px 26px;
  border-radius: 50px;
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 15px; font-weight: 600;
  line-height: 1;
  transition: all var(--dn-transition);
  box-shadow: 0 6px 20px -4px rgba(217,58,58,0.4);
}
#dn-root .dn-panel-cta .dn-cta-text { display: inline-flex; align-items: baseline; white-space: nowrap; }
#dn-root .dn-panel-cta .dn-cta-amount {
  font-family: 'Bricolage Grotesque', sans-serif;
  font-weight: 700; margin: 0 2px;
}
#dn-root .dn-panel-cta:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 30px -4px rgba(217,58,58,0.55);
}
#dn-root .dn-panel-meta {
  margin-top: 14px;
  font-size: 12px; color: var(--dn-light-text);
}

#dn-root .dn-panel-right {
  background: var(--dn-warm-gray);
  border: 1px solid var(--dn-border);
  border-radius: 16px;
  padding: 24px;
}
#dn-root .dn-panel-right h4 {
  font-family: 'Bricolage Grotesque', sans-serif;
  font-size: 14px; font-weight: 700; letter-spacing: 0.5px;
  text-transform: uppercase; color: var(--dn-light-text);
  margin-bottom: 14px;
}
#dn-root .dn-amount-grid {
  display: grid; grid-template-columns: 1fr 1fr; gap: 10px;
  margin-bottom: 16px;
}
#dn-root .dn-amount-chip {
  background: #fff;
  border: 1.5px solid var(--dn-border);
  border-radius: 12px;
  padding: 14px 10px;
  text-align: center;
  font-family: 'Bricolage Grotesque', sans-serif;
  font-weight: 700; font-size: 18px;
  color: var(--dn-dark);
  transition: all 0.2s;
  position: relative;
  cursor: pointer;
  user-select: none;
}
#dn-root .dn-amount-chip:hover { border-color: var(--dn-crimson); transform: translateY(-1px); }
#dn-root .dn-amount-chip.dn-selected {
  background: var(--dn-crimson); color: #fff; border-color: var(--dn-crimson);
  box-shadow: 0 8px 20px -6px rgba(217,58,58,0.4);
}
#dn-root .dn-amount-chip .dn-impact {
  display: block;
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 10.5px; font-weight: 500;
  color: var(--dn-light-text);
  margin-top: 3px; letter-spacing: 0.2px;
  text-transform: none;
}
#dn-root .dn-amount-chip.dn-selected .dn-impact { color: rgba(255,255,255,0.85); }
#dn-root .dn-amount-chip.dn-custom {
  font-size: 14px; font-weight: 600;
  color: var(--dn-light-text); grid-column: 1 / -1;
  display: flex; align-items: center; justify-content: center; gap: 10px;
}
#dn-root .dn-amount-chip.dn-custom input {
  font-family: 'Bricolage Grotesque', sans-serif;
  font-weight: 700; font-size: 16px;
  background: transparent; border: none; outline: none;
  color: var(--dn-dark); width: 80px; text-align: center;
  border-bottom: 1.5px dashed var(--dn-border);
}
#dn-root .dn-amount-chip.dn-custom input:focus { border-bottom-color: var(--dn-crimson); }
#dn-root .dn-benev-logo-row {
  display: flex; align-items: center; gap: 16px;
  padding-top: 16px;
  border-top: 1px solid var(--dn-border);
  font-size: 12px; color: var(--dn-light-text);
}
#dn-root .dn-benev-id {
  font-family: 'Bricolage Grotesque', sans-serif;
  font-weight: 700; color: var(--dn-dark); font-size: 13px;
  background: #fff; border: 1px solid var(--dn-border);
  padding: 6px 12px; border-radius: 8px;
  letter-spacing: 0.5px;
}

/* ══════════════ IMPACT TILES ══════════════ */
#dn-root .dn-impact-section { padding: 36px 32px; background: #fff; }
#dn-root .dn-impact-inner { max-width: 1160px; margin: 0 auto; }
#dn-root .dn-impact-grid {
  display: grid; grid-template-columns: repeat(3, 1fr);
  gap: 18px;
}
#dn-root .dn-impact-tile {
  background: #fff;
  border: 1px solid var(--dn-border);
  border-radius: 18px;
  overflow: hidden;
  transition: all var(--dn-transition);
  display: flex; flex-direction: column;
  text-align: left;
}
#dn-root .dn-impact-tile:hover {
  transform: translateY(-4px);
  border-color: rgba(217,58,58,0.3);
  box-shadow: 0 12px 40px rgba(0,0,0,0.08);
}
#dn-root .dn-impact-tile-photo {
  width: 100%; height: 180px;
  background-size: cover; background-position: center top;
  transition: transform 0.4s;
}
#dn-root .dn-impact-tile:hover .dn-impact-tile-photo { transform: scale(1.03); }
#dn-root .dn-impact-tile-body {
  padding: 22px 22px 26px;
  display: flex; flex-direction: column; align-items: flex-start;
  gap: 8px; flex: 1;
}
#dn-root .dn-impact-tile h3 {
  font-family: 'Bricolage Grotesque', sans-serif;
  font-size: 1.15rem; font-weight: 600;
  color: var(--dn-dark); margin: 0;
  letter-spacing: -0.005em; line-height: 1.25;
}
#dn-root .dn-impact-tile p { font-size: 0.92rem; color: var(--dn-light-text); line-height: 1.55; margin: 0; }
/* phones get the short text and the headline break (Thomas, Nov 29 2026) */
#dn-root .dn-impact-tile p .dn-t-short { display: none; }
@media (min-width: 769px) { #dn-root .dn-br-m { display: none; } }
#dn-root .dn-impact-tile-stat {
  display: inline-flex; align-items: baseline; gap: 5px;
  margin-top: 8px;
  font-family: 'Bricolage Grotesque', sans-serif;
  font-weight: 700;
}
#dn-root .dn-impact-tile-stat .dn-num { font-size: 1.35rem; color: var(--dn-crimson); letter-spacing: -0.01em; }
#dn-root .dn-impact-tile-stat .dn-num .dn-unit { font-size: 1rem; color: var(--dn-crimson); margin-left: 2px; }
#dn-root .dn-impact-tile-stat .dn-lbl { font-size: 0.72rem; color: var(--dn-light-text); font-weight: 500; text-transform: uppercase; letter-spacing: 0.5px; }

/* ══════════════ PATRONS WALL ══════════════ */
#dn-root .dn-patrons {
  padding: 44px 32px 48px;
  background: linear-gradient(180deg, #FCF9F7 0%, #FFFFFF 100%);
  border-top: 1px solid var(--dn-border);
  border-bottom: 1px solid var(--dn-border);
}
#dn-root .dn-patrons-inner { max-width: 1060px; margin: 0 auto; }
#dn-root .dn-patrons-stack { display: flex; flex-direction: column; gap: 14px; margin-top: 6px; }
#dn-root .dn-patron-tier {
  display: grid;
  grid-template-columns: 210px 1fr;
  gap: 28px;
  padding: 22px 26px;
  background: #fff;
  border: 1px solid var(--dn-border);
  border-radius: 16px;
  align-items: start;
  transition: border-color 0.2s, box-shadow 0.2s;
}
#dn-root .dn-patron-tier:hover { box-shadow: 0 4px 20px rgba(0,0,0,0.06); }
/* Tier backgrounds intentionally prominent: a colored tint across ~60% of the
   card that fades to warm cream on the right, plus a thicker colored side
   border, so the tier hierarchy reads at a glance without requiring hover. */
#dn-root .dn-patron-tier.dn-tier-founders {
  background: linear-gradient(105deg, rgba(217,58,58,0.22) 0%, rgba(217,58,58,0.10) 45%, rgba(217,58,58,0.02) 100%);
  border: 1px solid rgba(217,58,58,0.45);
  border-left: 6px solid var(--dn-crimson);
  padding-left: 22px;
}
#dn-root .dn-patron-tier.dn-tier-champions {
  background: linear-gradient(105deg, rgba(201,149,55,0.22) 0%, rgba(201,149,55,0.10) 45%, rgba(201,149,55,0.02) 100%);
  border: 1px solid rgba(201,149,55,0.45);
  border-left: 6px solid #C99537;
  padding-left: 22px;
}
#dn-root .dn-patron-tier.dn-tier-visionaries {
  background: linear-gradient(105deg, rgba(166,140,106,0.20) 0%, rgba(166,140,106,0.09) 45%, rgba(166,140,106,0.02) 100%);
  border: 1px solid rgba(166,140,106,0.42);
  border-left: 6px solid #A68C6A;
  padding-left: 22px;
}
#dn-root .dn-tier-head { display: flex; flex-direction: column; gap: 4px; align-items: flex-start; }
#dn-root .dn-patron-icon {
  width: 40px; height: 40px; border-radius: 10px;
  display: flex; align-items: center; justify-content: center;
  margin-bottom: 10px;
}
#dn-root .dn-patron-icon svg {
  width: 20px; height: 20px;
  stroke: currentColor; stroke-width: 2;
  fill: none; stroke-linecap: round; stroke-linejoin: round;
}
#dn-root .dn-patron-tier.dn-tier-founders   .dn-patron-icon { background: rgba(217,58,58,0.13); color: var(--dn-crimson); }
#dn-root .dn-patron-tier.dn-tier-champions  .dn-patron-icon { background: rgba(201,149,55,0.14); color: #B8862E; }
#dn-root .dn-patron-tier.dn-tier-visionaries .dn-patron-icon { background: rgba(166,140,106,0.15); color: #8F7857; }
#dn-root .dn-tier-name {
  font-family: 'Bricolage Grotesque', sans-serif;
  font-size: 1.05rem; font-weight: 700;
  color: var(--dn-dark); line-height: 1.2;
}
#dn-root .dn-patron-tier.dn-tier-founders .dn-tier-name { color: var(--dn-crimson); }
#dn-root .dn-patron-tier.dn-tier-champions .dn-tier-name { color: #B8862E; }
#dn-root .dn-patron-tier.dn-tier-visionaries .dn-tier-name { color: #8F7857; }
#dn-root .dn-tier-amt {
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 11px; font-weight: 600;
  color: var(--dn-light-text);
  letter-spacing: 0.6px; text-transform: uppercase;
}
#dn-root .dn-tier-names {
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 0.95rem; color: var(--dn-dark);
  line-height: 1.9; letter-spacing: 0;
}
#dn-root .dn-tier-names .dn-patron { white-space: nowrap; }
#dn-root .dn-tier-names .dn-sep {
  color: var(--dn-crimson); opacity: 0.45;
  margin: 0 9px; font-weight: 600;
}
#dn-root .dn-patrons-cta {
  margin-top: 22px; text-align: center;
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 14px; color: var(--dn-light-text);
}
#dn-root .dn-patrons-cta a {
  color: var(--dn-crimson); font-weight: 600;
  border-bottom: 1px solid rgba(217,58,58,0.3);
  transition: border-color 0.2s;
}
#dn-root .dn-patrons-cta a:hover { border-bottom-color: var(--dn-crimson); }

/* ══════════════ OTHER WAYS ══════════════ */
#dn-root .dn-other-ways {
  padding: 36px 32px; background: var(--dn-dark); color: #fff;
  position: relative; overflow: hidden;
}
#dn-root .dn-other-ways::before {
  content: '';
  position: absolute; top: -150px; right: -150px;
  width: 500px; height: 500px; border-radius: 50%;
  background: radial-gradient(circle, rgba(217,58,58,0.08), transparent 70%);
}
#dn-root .dn-other-ways-inner { max-width: 1160px; margin: 0 auto; position: relative; z-index: 1; }
#dn-root .dn-other-ways .dn-section-header h2 { color: #fff; }
#dn-root .dn-other-ways .dn-section-header p { color: rgba(255,255,255,0.6); }
#dn-root .dn-other-grid {
  display: grid; grid-template-columns: repeat(3, 1fr);
  gap: 18px;
}
#dn-root .dn-other-card {
  background: rgba(255,255,255,0.04);
  border: 1px solid rgba(255,255,255,0.08);
  border-radius: 18px;
  padding: 28px;
  transition: all var(--dn-transition);
  display: flex; flex-direction: column;
}
#dn-root .dn-other-card:hover {
  background: rgba(255,255,255,0.06);
  border-color: rgba(217,58,58,0.3);
  transform: translateY(-3px);
}
#dn-root .dn-other-icon {
  width: 44px; height: 44px; border-radius: 12px;
  background: rgba(217,58,58,0.15);
  color: var(--dn-crimson);
  display: flex; align-items: center; justify-content: center;
  margin-bottom: 16px;
}
#dn-root .dn-other-icon svg { width: 22px; height: 22px; stroke: currentColor; stroke-width: 2; fill: none; }
#dn-root .dn-other-card h3 {
  font-family: 'Bricolage Grotesque', sans-serif;
  font-size: 20px; font-weight: 600;
  color: #fff; margin-bottom: 8px;
  letter-spacing: -0.005em; line-height: 1.2;
}
#dn-root .dn-other-card p {
  font-size: 13.5px; color: rgba(255,255,255,0.6);
  line-height: 1.65; margin-bottom: 18px; flex: 1;
}
#dn-root .dn-other-link {
  display: inline-flex; align-items: center; gap: 6px;
  font-size: 13px; font-weight: 600; color: #fff;
  padding-top: 12px;
  border-top: 1px solid rgba(255,255,255,0.08);
  transition: color 0.2s;
}
#dn-root .dn-other-link:hover { color: var(--dn-crimson); }
#dn-root .dn-other-link svg { width: 14px; height: 14px; transition: transform 0.2s; }
#dn-root .dn-other-link:hover svg { transform: translateX(2px); }

/* ══════════════ TRUST ══════════════ */
#dn-root .dn-trust { padding: 36px 32px; background: var(--dn-warm-gray); }
#dn-root .dn-trust-inner { max-width: 1160px; margin: 0 auto; }
#dn-root .dn-trust-grid {
  display: grid; grid-template-columns: repeat(3, 1fr);
  gap: 16px; margin-bottom: 36px;
}
#dn-root .dn-trust-card {
  background: #fff;
  border: 1px solid var(--dn-border);
  border-radius: 16px;
  padding: 24px;
  transition: all var(--dn-transition);
  display: flex; flex-direction: column; gap: 10px;
}
#dn-root .dn-trust-card:hover {
  transform: translateY(-3px);
  box-shadow: var(--dn-shadow-card);
  border-color: rgba(217,58,58,0.3);
}
#dn-root .dn-trust-logo {
  height: 44px; display: flex; align-items: center;
  font-family: 'Bricolage Grotesque', sans-serif;
  font-weight: 800; letter-spacing: -0.01em;
  margin-bottom: 4px;
}
#dn-root .dn-trust-logo img {
  max-height: 40px; max-width: 180px;
  width: auto; height: auto;
  object-fit: contain; display: block;
}
#dn-root .dn-trust-logo .dn-irs { color: #0A3161; font-size: 18px; }
#dn-root .dn-trust-grid .dn-trust-logo { height: 76px; }
#dn-root .dn-trust-logo img.dn-trust-seal { width: 76px; height: 76px; max-height: none; max-width: none; }
#dn-root .dn-trust-card h4 {
  font-size: 13px; font-weight: 700;
  color: var(--dn-dark); letter-spacing: 0.3px;
  text-transform: uppercase;
}
#dn-root .dn-trust-card p { font-size: 13px; color: var(--dn-light-text); line-height: 1.5; flex: 1; }
#dn-root .dn-trust-card .dn-trust-meta {
  font-family: 'Bricolage Grotesque', sans-serif;
  font-size: 12px; color: var(--dn-dark); font-weight: 600;
  padding: 6px 10px; background: var(--dn-warm-gray);
  border-radius: 8px; align-self: flex-start;
  letter-spacing: 0.3px;
}
#dn-root .dn-trust-link {
  display: inline-flex; align-items: center; gap: 6px;
  font-size: 12.5px; font-weight: 600;
  color: var(--dn-crimson);
  transition: gap 0.2s;
}
#dn-root .dn-trust-link:hover { gap: 9px; }
#dn-root .dn-trust-link svg { width: 13px; height: 13px; }

/* ══════════════ FOOTER (ported from FS — #dn-root prefixed to beat reset) ══════════════ */
/* ═══════════ FOOTER (COPIED VERBATIM FROM FS — UNPREFIXED, re-parented out of #dn-root) ═══════════ */
.p3-footer { background: #0a0a0a; padding: 64px 40px 32px; color: #fff; }
.p3-footer-grid { display: grid; grid-template-columns: 2fr 1fr 1fr 1fr; gap: 40px; max-width: 1180px; margin: 0 auto; }
.p3-footer-brand p { color: rgba(255,255,255,0.5); font-size: 0.85rem; line-height: 1.6; margin-top: 12px; }
.p3-footer-logo { height: 36px; margin-bottom: 8px; }
.p3-footer-tagline { color: rgba(255,255,255,0.5); font-size: 13px; line-height: 1.6; margin-top: 12px; }
.p3-footer-location { color: rgba(255,255,255,0.5); font-size: 13px; margin-top: 4px; }
.p3-footer-col-title { font-family: 'Plus Jakarta Sans', sans-serif; font-size: 11px; font-weight: 700; letter-spacing: 1.5px; text-transform: uppercase; color: rgba(255,255,255,0.8); margin-bottom: 16px; }
.p3-footer-col { display: flex; flex-direction: column; gap: 10px; }
.p3-footer-link { color: rgba(255,255,255,0.6); font-size: 13px; text-decoration: none; transition: color 0.2s; }
.p3-footer-link:hover { color: #fff; }
.p3-footer-bottom { margin-top: 40px; border-top: 1px solid rgba(255,255,255,0.08); }

/* ══════════════ RESPONSIVE ══════════════ */
@media (max-width: 991px) {
  /* Nav responsive (copied verbatim from FS — unprefixed) */
  .pp-mob-menu { display: flex; }
  .p3-nav-links, .p3-nav-cta { display: none !important; }
  .p3-nav { padding: 16px !important; height: 64px !important; }
  .p3-nav .p3-nav-logo-img { max-height: 36px !important; height: 36px !important; }

  #dn-root .dn-hero { padding: 96px 24px 40px; }
  #dn-root .dn-hero-inner { grid-template-columns: 1fr; gap: 32px; }
  #dn-root .dn-hero-visual { max-width: 440px; margin: 0 auto; }

  #dn-root .dn-give-now, #dn-root .dn-impact-section, #dn-root .dn-other-ways, #dn-root .dn-trust {
    padding-left: 20px; padding-right: 20px;
  }
  #dn-root .dn-give-panel.dn-active { grid-template-columns: 1fr; gap: 24px; padding: 28px; }
  #dn-root .dn-impact-grid, #dn-root .dn-other-grid { grid-template-columns: repeat(2, 1fr); }
  #dn-root .dn-trust-grid { grid-template-columns: repeat(2, 1fr); }
  #dn-root .dn-trust-card:last-child:nth-child(odd) { grid-column: 1 / -1; }
  #dn-root .dn-trust-grid .dn-trust-card:last-child:nth-child(odd) .dn-trust-logo { height: 44px; }
  #dn-root .dn-hero-trust { gap: 20px; flex-wrap: wrap; }
  /* Webflow's global CSS handles .p3-footer mobile layout (grid collapse, brand grid-column span). No overrides needed. */
}
/* Wide, short touch screens: an open iPhone Duo is 951 x 543 in Safari, and small tablets in
   landscape land here too (Thomas, Nov 12 2026). The hero keeps its two columns so the
   impact card sits beside the copy. */
@media (min-width: 860px) and (max-width: 991px) {
  #dn-root .dn-hero-inner { grid-template-columns: 1.05fr 1fr; gap: 32px; }
  #dn-root .dn-hero-visual { max-width: none; margin: 0; }
}
@media (max-width: 768px) {
  /* Mobile hero: fixed nav is 64px on mobile; 120px top-padding = 64 + 56px
     breathing room so the h1 doesn't sit directly beneath the nav bar. */
  /* Mobile hero matches FS: auto-height so it only grows to fit content
     (no empty maroon gap below stats), 48px bottom padding to match FS. */
  #dn-root .dn-hero { padding: 120px 20px 48px; min-height: auto; }
  #dn-root .dn-hero-text { text-align: center; }
  #dn-root .dn-hero h1 { font-size: 1.75rem; line-height: 1.15; letter-spacing: -0.01em; }
  #dn-root .dn-hero-sub { font-size: 1rem; max-width: 100%; margin-left: auto; margin-right: auto; line-height: 1.6; }
  #dn-root .dn-hero-actions { flex-direction: column; align-items: stretch; }
  #dn-root .dn-hero-actions .dn-btn-primary, #dn-root .dn-hero-actions .dn-btn-ghost { justify-content: center; padding: 14px 24px; font-size: 14px; }
  /* Force 3-up grid on mobile so the trust stats stay on ONE row.
     Flex+wrap was letting the wide "In monthly scholarships" label push
     the third stat to a second row. Grid guarantees equal thirds;
     labels wrap inside their column instead. */
  #dn-root .dn-hero-trust {
    display: grid; grid-template-columns: repeat(3, 1fr);
    gap: 12px; margin-top: 26px; padding-top: 22px;
    justify-items: center; text-align: center;
  }
  #dn-root .dn-hero-trust-stat { align-items: center; }
  #dn-root .dn-hero-seal img { width: 68px; height: 68px; }
  #dn-root .dn-hero-trust-stat .dn-num { font-size: 1.6rem; letter-spacing: -0.01em; }
  #dn-root .dn-hero-trust-stat .dn-lbl { font-size: 0.72rem; letter-spacing: 0.3px; line-height: 1.3; }

  #dn-root .dn-impact-card { display: none !important; }
  #dn-root .dn-give-now, #dn-root .dn-impact-section, #dn-root .dn-other-ways, #dn-root .dn-trust, #dn-root .dn-patrons {
    padding-top: 32px; padding-bottom: 32px;
  }
  #dn-root .dn-patrons { padding-left: 20px; padding-right: 20px; }
  #dn-root .dn-patron-tier {
    grid-template-columns: 1fr; gap: 10px;
    padding: 18px 18px 20px; text-align: center;
  }
  #dn-root .dn-tier-head { align-items: center; }
  #dn-root .dn-tier-names { font-size: 0.9rem; line-height: 1.85; text-align: center; }
  #dn-root .dn-tier-names .dn-sep { margin: 0 7px; }
  #dn-root .dn-patron-icon { margin-left: auto; margin-right: auto; }
  #dn-root .dn-section-header { margin-bottom: 20px; }
  #dn-root .dn-section-header h2 { font-size: 26px; }
  #dn-root .dn-section-header p { font-size: 14.5px; }

  #dn-root .dn-give-tabs { grid-template-columns: repeat(3, 1fr); padding: 4px; gap: 4px; margin-bottom: 10px; }
  #dn-root .dn-give-tab { padding: 10px 6px; flex-direction: column; text-align: center; gap: 4px; }
  #dn-root .dn-give-tab svg { margin: 0 auto; }
  #dn-root .dn-give-tab-body { align-items: center; }
  #dn-root .dn-tab-title { font-size: 13px; }
  #dn-root .dn-tab-sub { display: none; }
  #dn-root .dn-tab-pill { top: 4px; right: 4px; font-size: 9px; padding: 2px 6px; }

  #dn-root .dn-give-panel.dn-active { padding: 20px; }
  #dn-root .dn-panel-left h3 { font-size: 22px; }
  #dn-root .dn-amount-grid { gap: 8px; }
  #dn-root .dn-amount-chip { padding: 12px 8px; font-size: 16px; }

  #dn-root .dn-impact-grid { grid-template-columns: 1fr; }
  #dn-root .dn-impact-tile { text-align: center; }
  #dn-root .dn-impact-tile-body { align-items: center; }
  #dn-root .dn-impact-tile-stat { justify-content: center; }

  #dn-root .dn-other-grid { grid-template-columns: 1fr; }
  #dn-root .dn-other-card { text-align: center; align-items: center; }
  #dn-root .dn-other-icon { margin-left: auto; margin-right: auto; }
  #dn-root .dn-other-link { align-self: center; }

  #dn-root .dn-trust-grid { grid-template-columns: repeat(2, 1fr); gap: 12px; }
  #dn-root .dn-trust-card { padding: 20px; }
  #dn-root .dn-trust-card h4 { font-size: 12px; }
  #dn-root .dn-trust-card p { font-size: 12.5px; }

  /* Footer responsive (copied verbatim from FS — unprefixed) */
  .p3-footer-grid { display: grid !important; grid-template-columns: 1fr 1fr !important; gap: 24px 16px !important; }
  .p3-footer-brand { grid-column: 1 / -1; }
  .p3-footer-bottom { flex-wrap: wrap; justify-content: center; text-align: center; }
}
@media (max-width: 440px) {
  /* Keep h1 at 1.75rem to match FS at this width (FS drops to 1.75rem at
     ≤768 and STAYS 1.75rem at ≤480 — don't shrink further). */
  #dn-root .dn-hero h1 { font-size: 1.75rem; line-height: 1.15; }
  #dn-root .dn-hero-sub { font-size: 0.95rem; }
  #dn-root .dn-hero-trust-stat .dn-num { font-size: 1.4rem; }
  #dn-root .dn-hero-trust-stat .dn-lbl { font-size: 0.7rem; line-height: 1.3; }
  #dn-root .dn-impact-stats { grid-template-columns: 1fr; }
  #dn-root .dn-hero-trust { gap: 8px; }
  #dn-root .dn-tab-title { font-size: 12px; }
  #dn-root .dn-trust-grid { gap: 10px; }
  #dn-root .dn-hero-seal img { width: 64px; height: 64px; }
  #dn-root .dn-trust-grid .dn-trust-logo { height: 64px; }
  #dn-root .dn-trust-logo img.dn-trust-seal { width: 64px; height: 64px; }
}

/* ══════════════ Nov 29 2026 pass (Thomas): trust above the patrons, the Impact Report, a calmer patrons wall, a compact Other ways ══════════════ */
/* Impact Report */
#dn-root .dn-report { padding: 44px 32px; background: linear-gradient(135deg, #2a0a14 0%, var(--dn-maroon) 55%, #3a0c18 100%); color: #fff; }
#dn-root .dn-report-inner { max-width: 880px; margin: 0 auto; display: grid; grid-template-columns: 190px 1fr; gap: 48px; align-items: center; }
#dn-root .dn-report-cover { display: block; border-radius: 6px; overflow: hidden; box-shadow: 0 22px 44px -16px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.08); transition: transform var(--dn-transition); }
#dn-root .dn-report-cover:hover { transform: translateY(-3px); }
#dn-root .dn-report-cover img { display: block; width: 100%; height: auto; aspect-ratio: 600 / 777; }
#dn-root .dn-report .dn-section-header { text-align: left; margin-bottom: 0; }
#dn-root .dn-report .dn-section-header h2 { color: #fff; max-width: none; margin: 0; }
#dn-root .dn-report .dn-section-header p { color: rgba(255,255,255,0.7); max-width: 620px; margin: 12px 0 0; }
#dn-root .dn-report .dn-btn-primary { margin-top: 24px; }

/* Outcomes: four framed photos in a staggered strip (P3-owned photos from Drive) */
#dn-root .dn-outcomes { padding: 44px 32px 60px; background: #fff; overflow: hidden; }
#dn-root .dn-outcomes-inner { max-width: 1040px; margin: 0 auto; }
#dn-root .dn-outcomes .dn-section-header { margin-bottom: 30px; }
#dn-root .dn-outcomes-strip { display: grid; grid-template-columns: repeat(4, 1fr); gap: 22px; align-items: start; padding: 0 8px; }
#dn-root .dn-outcome { margin: 0; background: #fff; padding: 8px 8px 0; border-radius: 12px; box-shadow: 0 18px 36px -20px rgba(74,16,32,0.38), 0 0 0 1px rgba(0,0,0,0.04); transition: transform var(--dn-transition); }
#dn-root .dn-outcome:nth-child(odd) { transform: translateY(14px) rotate(-1.2deg); }
#dn-root .dn-outcome:nth-child(even) { transform: translateY(-6px) rotate(1deg); }
#dn-root .dn-outcome:hover { transform: translateY(-8px); }
#dn-root .dn-outcome img { display: block; width: 100%; height: auto; aspect-ratio: 4 / 5; object-fit: cover; border-radius: 6px; }
#dn-root .dn-outcome figcaption { font-size: 12px; font-weight: 600; color: var(--dn-light-text); text-align: center; padding: 9px 4px 10px; line-height: 1.3; }

/* Outcomes: small framed photos floating in the gutters and beside the headline (Thomas, Nov 30 2026: "keep the photo collage motif").
   Same idea as the .fm-gs-bubble circles on /for-students, as polaroids. Decorative; desktop only; still under reduced motion. */
#dn-root .dn-outcomes { position: relative; scroll-margin-top: 24px; }
#dn-root .dn-outcomes-inner { position: relative; z-index: 1; }
#dn-root .dn-floats { position: absolute; inset: 0; pointer-events: none; z-index: 0; }
#dn-root .dn-float {
  --dn-w: clamp(84px, calc(50vw - 560px), 128px);
  --dn-dx: clamp(0px, calc((50vw - 640px) * 0.3), 26px);
  position: absolute; display: block; width: var(--dn-w); height: auto; max-width: none;
  padding: 6px 6px 18px; background: #fff; border-radius: 4px;
  box-shadow: 0 14px 26px -14px rgba(74,16,32,0.42), 0 0 0 1px rgba(0,0,0,0.05);
  transform: rotate(var(--dn-r, 0deg)); will-change: transform;
  animation: dnFloatPhoto var(--dn-t, 7s) ease-in-out var(--dn-d, 0s) infinite;
}
#dn-root .dn-float:nth-child(1) { --dn-r: -6deg; --dn-t: 7s;   --dn-d: 0s;    top: 30px;  right: calc(50% + 538px + var(--dn-dx)); }
#dn-root .dn-float:nth-child(2) { --dn-r: 4deg;  --dn-t: 8s;   --dn-d: -2.4s; top: 236px; right: calc(50% + 538px); }
#dn-root .dn-float:nth-child(3) { --dn-r: -3deg; --dn-t: 7.5s; --dn-d: -4.8s; top: 380px; right: calc(50% + 538px + var(--dn-dx) * 0.6); }
#dn-root .dn-float:nth-child(4) { --dn-r: 5deg;  --dn-t: 7.8s; --dn-d: -1.2s; top: 44px;  left: calc(50% + 538px + var(--dn-dx) * 0.5); }
#dn-root .dn-float:nth-child(5) { --dn-r: -4deg; --dn-t: 7.2s; --dn-d: -3.6s; top: 192px; left: calc(50% + 538px + var(--dn-dx)); }
#dn-root .dn-float:nth-child(6) { --dn-r: 3deg;  --dn-t: 8.4s; --dn-d: -6s;   top: 412px; left: calc(50% + 538px); }
#dn-root .dn-float:nth-child(7) { --dn-r: -5deg; --dn-t: 8s;   --dn-d: -1.8s; --dn-w: 104px; top: 54px; left: calc(50% - 512px); }
#dn-root .dn-float:nth-child(8) { --dn-r: 6deg;  --dn-t: 7.4s; --dn-d: -4.2s; --dn-w: 92px;  top: 34px; right: calc(50% - 512px); }
@keyframes dnFloatPhoto { 0%, 100% { transform: translateY(0) rotate(var(--dn-r, 0deg)); } 50% { transform: translateY(-10px) rotate(var(--dn-r, 0deg)); } }
@media (max-width: 1199px) { #dn-root .dn-float:nth-child(-n+6) { display: none; } }
@media (max-width: 991px) { #dn-root .dn-floats { display: none; } }
@media (prefers-reduced-motion: reduce) { #dn-root .dn-float { animation: none; } }

/* Patrons wall: one card, three tier rows, names as an even list */
#dn-root .dn-patrons { padding: 40px 32px; border-top: 0; }
#dn-root .dn-patrons-inner { max-width: 1040px; }
#dn-root .dn-patrons-stack {
  gap: 0; margin-top: 0; background: #fff;
  border: 1px solid var(--dn-border); border-radius: 20px; overflow: hidden;
  box-shadow: 0 14px 36px -22px rgba(74,16,32,0.28);
}
#dn-root .dn-patron-tier,
#dn-root .dn-patron-tier.dn-tier-founders,
#dn-root .dn-patron-tier.dn-tier-champions,
#dn-root .dn-patron-tier.dn-tier-visionaries {
  grid-template-columns: 190px 1fr; gap: 24px;
  padding: 22px 28px; background: none;
  border: 0; border-radius: 0; text-align: left;
}
#dn-root .dn-patron-tier.dn-tier-founders { background: linear-gradient(90deg, rgba(217,58,58,0.06) 0%, rgba(217,58,58,0) 70%); }
#dn-root .dn-patron-tier + .dn-patron-tier { border-top: 1px solid var(--dn-border); }
#dn-root .dn-patron-tier:hover { box-shadow: none; }
#dn-root .dn-tier-head { display: grid; grid-template-columns: 34px 1fr; column-gap: 12px; row-gap: 2px; align-items: center; }
#dn-root .dn-patron-icon { grid-row: 1 / span 2; width: 34px; height: 34px; border-radius: 10px; margin: 0; }
#dn-root .dn-patron-icon svg { width: 17px; height: 17px; }
#dn-root .dn-tier-name { font-size: 1rem; }
#dn-root .dn-tier-names {
  display: flex; flex-wrap: wrap; gap: 4px 22px;
  font-size: 0.95rem; line-height: 1.6; padding-top: 5px; text-align: left;
}
#dn-root .dn-tier-names .dn-sep { display: none; }
#dn-root .dn-patron-tier.dn-tier-founders .dn-tier-names { font-weight: 600; }
#dn-root .dn-patrons-cta { margin-top: 18px; }
#dn-root .dn-patrons-cta a { white-space: nowrap; }

@media (max-width: 991px) {
  #dn-root .dn-report, #dn-root .dn-patrons, #dn-root .dn-outcomes { padding-left: 20px; padding-right: 20px; }
  #dn-root .dn-outcomes-strip { grid-template-columns: repeat(4, 200px); overflow-x: auto; scroll-snap-type: x mandatory; padding: 16px 20px 24px; margin: 0 -20px; scrollbar-width: none; }
  #dn-root .dn-outcomes-strip::-webkit-scrollbar { display: none; }
  #dn-root .dn-outcome { scroll-snap-align: center; }
}
@media (max-width: 768px) {
  #dn-root .dn-report, #dn-root .dn-patrons, #dn-root .dn-outcomes { padding-top: 32px; padding-bottom: 32px; }
  #dn-root .dn-outcomes-strip { grid-template-columns: repeat(4, 170px); gap: 14px; }
  #dn-root .dn-outcome:nth-child(n) { transform: none; }
  #dn-root .dn-outcomes .dn-section-header { margin-bottom: 8px; }
  #dn-root .dn-report-inner { grid-template-columns: 1fr; gap: 24px; justify-items: center; }
  #dn-root .dn-report-cover { width: 150px; }
  #dn-root .dn-report .dn-section-header { text-align: center; }
  #dn-root .dn-report .dn-section-header p { margin-left: auto; margin-right: auto; }
  #dn-root .dn-report-text { text-align: center; }
  #dn-root .dn-report .dn-btn-primary { margin-top: 20px; padding: 14px 24px; font-size: 14px; }

  #dn-root .dn-patron-tier,
  #dn-root .dn-patron-tier.dn-tier-founders,
  #dn-root .dn-patron-tier.dn-tier-champions,
  #dn-root .dn-patron-tier.dn-tier-visionaries { grid-template-columns: 1fr; gap: 10px; padding: 18px 18px; text-align: left; }
  #dn-root .dn-patron-tier.dn-tier-founders { background: linear-gradient(180deg, rgba(217,58,58,0.06) 0%, rgba(217,58,58,0) 100%); }
  #dn-root .dn-tier-head { align-items: center; }
  #dn-root .dn-patron-icon { margin: 0; }
  #dn-root .dn-tier-names { font-size: 0.9rem; line-height: 1.55; gap: 2px 16px; padding-top: 0; text-align: left; }
  /* centred on phones: icon, tier and amount as one group, names under it (Thomas, Nov 29 2026) */
  #dn-root .dn-patron-tier,
  #dn-root .dn-patron-tier.dn-tier-founders,
  #dn-root .dn-patron-tier.dn-tier-champions,
  #dn-root .dn-patron-tier.dn-tier-visionaries { text-align: center; }
  #dn-root .dn-tier-head { grid-template-columns: 34px auto; justify-content: center; text-align: left; }
  #dn-root .dn-tier-names { justify-content: center; text-align: center; }

}

/* Hero rethink (Nov 29 2026, Thomas): legitimacy and impact instead of raw counts. The old stat row and impact card stay in the markup, hidden. */
#dn-root .dn-hero-legit { display: flex; align-items: center; gap: 16px; margin-top: 32px; padding-top: 24px; border-top: 1px solid rgba(255,255,255,0.12); }
#dn-root .dn-hero-legit .dn-hero-seal img { width: 64px; height: 64px; }
#dn-root .dn-hero-legit-text { display: flex; flex-direction: column; gap: 2px; }
#dn-root .dn-hero-legit-text strong { font-family: 'Bricolage Grotesque', sans-serif; font-size: 1.05rem; font-weight: 600; color: #fff; line-height: 1.3; }
#dn-root .dn-hero-legit-text span { font-size: 0.8rem; color: rgba(255,255,255,0.6); }
#dn-root .dn-hero-proof {
  width: 100%; max-width: 460px; padding: 14px 14px 20px;
  background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.12); border-radius: 24px;
  -webkit-backdrop-filter: blur(12px); backdrop-filter: blur(12px);
  box-shadow: 0 30px 70px -20px rgba(0,0,0,0.5);
}
#dn-root .dn-hero-photo { margin: 0; }
#dn-root .dn-hero-photo img { display: block; width: 100%; height: 228px; object-fit: cover; object-position: center top; border-radius: 14px; }
#dn-root .dn-hero-photo figcaption { display: flex; align-items: baseline; gap: 10px; padding: 14px 6px 0; }
#dn-root .dn-hero-photo .dn-num { font-family: 'Bricolage Grotesque', sans-serif; font-size: 1.6rem; font-weight: 700; color: #fff; line-height: 1.1; flex: none; }
#dn-root .dn-hero-photo .dn-lbl { font-size: 0.82rem; color: rgba(255,255,255,0.65); line-height: 1.35; }
#dn-root .dn-hero-press { margin: 16px 6px 0; padding-top: 14px; border-top: 1px solid rgba(255,255,255,0.12); }
#dn-root .dn-hero-press-lbl { display: block; font-size: 11px; font-weight: 600; letter-spacing: 1px; text-transform: uppercase; color: rgba(255,255,255,0.5); margin-bottom: 10px; }
#dn-root .dn-hero-press-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
#dn-root .dn-hero-press-row img { display: block; height: 34px; width: auto; max-width: 64px; object-fit: contain; filter: brightness(0) invert(1); opacity: 0.85; }
#dn-root .dn-hero-press-row img.dn-press-color { filter: none; opacity: 1; height: 40px; }
@media (max-width: 991px) {
  #dn-root .dn-hero-visual { max-width: 460px; }
}
@media (max-width: 768px) {
  #dn-root .dn-hero-legit { justify-content: center; text-align: left; margin-top: 26px; padding-top: 22px; }
  #dn-root .dn-hero-proof { padding: 0; background: none; border: 0; box-shadow: none; -webkit-backdrop-filter: none; backdrop-filter: none; }
  #dn-root .dn-hero-photo { display: none; }
  #dn-root .dn-hero-press { margin: 0; padding-top: 0; border-top: 0; text-align: center; }
  #dn-root .dn-hero-press-row { gap: 8px; }
  #dn-root .dn-hero-press-row img { height: 28px; max-width: 48px; }
  #dn-root .dn-hero-press-row img.dn-press-color { height: 34px; }
}

/* ══════════════ Phone pass (Nov 29 2026, Thomas: "optimize the Donate page for mobile as we will run some campaigns on social media").
   Visitors arrive cold from Instagram, Facebook, LinkedIn and TikTok in-app browsers. Everything here is inside max-width: 768px,
   so desktop and tablet are untouched. Nothing is deleted: anything left out on phones is hidden with CSS. ══════════════ */
#dn-root .dn-pic { display: contents; }
#dn-root .dn-pic source { display: none; }
#dn-root .dn-nowrap { white-space: nowrap; }
#dn-root .dn-mgive { display: none; }
@media (max-width: 768px) {
  /* Hero: a little tighter so Give Now sits higher on small phones */
  #dn-root .dn-hero { padding: 100px 20px 36px; }
  #dn-root .dn-hero h1 { margin-bottom: 12px; }
  #dn-root .dn-hero-sub { margin-bottom: 22px; }
  #dn-root .dn-hero-actions { gap: 10px; }
  #dn-root .dn-hero-actions .dn-btn-primary, #dn-root .dn-hero-actions .dn-btn-ghost { min-height: 52px; font-size: 15px; }
  #dn-root .dn-hero-legit { margin-top: 22px; padding-top: 20px; }
  #dn-root .dn-hero-legit-text span { font-size: 13px; }

  /* Give section: the amount comes before the button, the button is full width, the long explainer stays out of the way */
  #dn-root .dn-give-now { scroll-margin-top: 36px; }
  #dn-root .dn-give-now .dn-section-header { margin-bottom: 16px; }
  #dn-root .dn-give-now .dn-section-header p { display: none; }
  #dn-root .dn-give-tabs { margin-bottom: 12px; }
  #dn-root .dn-give-tab { min-height: 58px; padding: 13px 4px 8px; gap: 3px; justify-content: center; }
  #dn-root .dn-give-tab svg { width: 18px; height: 18px; }
  #dn-root .dn-give-tab .dn-tab-title { font-size: 14px; }
  #dn-root .dn-give-tab .dn-tab-sub { display: none; }
  #dn-root .dn-tab-pill { top: -11px; left: 50%; right: auto; transform: translateX(-50%); white-space: nowrap; font-size: 10px; padding: 2px 8px; }
  #dn-root .dn-give-panel.dn-active { display: flex; flex-direction: column; gap: 0; padding: 18px 16px 20px; }
  #dn-root .dn-give-panel .dn-panel-left { display: contents; }
  #dn-root .dn-give-panel .dn-panel-left h3 { order: 1; font-size: 21px; margin: 0 0 14px; text-align: center; }
  #dn-root .dn-give-panel .dn-panel-right { order: 2; padding: 14px; border-radius: 14px; }
  #dn-root .dn-give-panel .dn-panel-cta { order: 3; display: flex; justify-content: center; width: 100%; min-height: 54px; margin-top: 16px; font-size: 16px; }
  #dn-root .dn-give-panel .dn-panel-meta { order: 4; margin-top: 10px; text-align: center; font-size: 13px; }
  #dn-root .dn-give-panel .dn-panel-bullets { order: 5; width: 100%; margin: 18px 0 0; padding-top: 16px; border-top: 1px solid var(--dn-border); gap: 8px; }
  #dn-root .dn-give-panel .dn-lede { order: 6; display: none; }
  #dn-root .dn-panel-right h4 { font-size: 13px; margin-bottom: 10px; text-align: center; }
  #dn-root .dn-amount-grid { gap: 8px; margin-bottom: 12px; }
  #dn-root .dn-amount-chip { min-height: 64px; padding: 10px 6px; font-size: 19px; display: flex; flex-direction: column; align-items: center; justify-content: center; }
  #dn-root .dn-amount-chip .dn-impact { font-size: 12px; line-height: 1.3; margin-top: 2px; }
  #dn-root .dn-amount-chip:hover { transform: none; }
  #dn-root .dn-amount-chip.dn-custom { flex-direction: row; min-height: 52px; font-size: 15px; }
  #dn-root .dn-amount-chip.dn-custom input { font-size: 18px; width: 96px; min-height: 32px; }
  #dn-root .dn-give-panel .dn-benev-logo-row { font-size: 13px; padding-top: 12px; line-height: 1.45; }

  /* Your Impact: photo and text side by side instead of three tall cards */
  #dn-root .dn-impact-grid { gap: 12px; }
  #dn-root .dn-impact-tile { display: grid; grid-template-columns: 88px 1fr; gap: 14px; align-items: start; padding: 14px; text-align: left; border-radius: 16px; }
  #dn-root .dn-impact-tile:hover { transform: none; }
  #dn-root .dn-impact-tile-photo { width: 88px; height: 88px; border-radius: 12px; }
  #dn-root .dn-impact-tile:nth-child(1) .dn-impact-tile-photo { background-image: url('${IMG_BASE}m/scholarships.webp') !important; }
  #dn-root .dn-impact-tile:nth-child(2) .dn-impact-tile-photo { background-image: url('${IMG_BASE}m/matching.webp') !important; }
  #dn-root .dn-impact-tile:nth-child(3) .dn-impact-tile-photo { background-image: url('${IMG_BASE}m/mobile-app.webp') !important; }
  #dn-root .dn-impact-tile-body { padding: 0; gap: 6px; align-items: flex-start; }
  #dn-root .dn-impact-tile h3 { font-size: 1.05rem; }
  #dn-root .dn-impact-tile p { font-size: 14px; line-height: 1.5; }
  #dn-root .dn-impact-tile-stat { justify-content: flex-start; }
  #dn-root .dn-impact-tile-stat .dn-lbl { font-size: 12px; }
  /* shorter text, and the photo as tall as the text beside it, so the card balances at every phone width (Thomas, Nov 29 2026) */
  #dn-root .dn-impact-tile { align-items: stretch; }
  #dn-root .dn-impact-tile-photo { height: auto; min-height: 88px; }
  #dn-root .dn-impact-tile p .dn-t-long { display: none; }
  #dn-root .dn-impact-tile p .dn-t-short { display: inline; }

  /* Trust: one row per mark, readable text */
  #dn-root .dn-trust .dn-section-header p { display: none; }
  #dn-root .dn-trust-grid { grid-template-columns: 1fr; gap: 10px; }
  #dn-root .dn-trust-grid .dn-trust-card, #dn-root .dn-trust-grid .dn-trust-card:last-child:nth-child(odd) {
    display: grid; grid-template-columns: 72px 1fr; column-gap: 14px; row-gap: 4px; align-items: start; padding: 16px; grid-column: auto;
  }
  #dn-root .dn-trust-grid .dn-trust-card > * { grid-column: 2; }
  #dn-root .dn-trust-grid .dn-trust-card .dn-trust-logo,
  #dn-root .dn-trust-grid .dn-trust-card:last-child:nth-child(odd) .dn-trust-logo { grid-column: 1; grid-row: 1 / span 3; height: 64px; margin: 0; justify-content: center; }
  #dn-root .dn-trust-grid .dn-trust-logo img { max-width: 72px; }
  #dn-root .dn-trust-grid .dn-trust-logo img.dn-trust-seal { width: 60px; height: 60px; }
  #dn-root .dn-trust-logo .dn-irs { font-size: 14px; line-height: 1.15; text-align: center; }
  #dn-root .dn-trust-card h4 { font-size: 13px; }
  #dn-root .dn-trust-card p { font-size: 14px; line-height: 1.5; }
  #dn-root .dn-trust-card .dn-trust-link, #dn-root .dn-trust-card .dn-trust-meta { justify-self: start; font-size: 13px; margin-top: 4px; }

  /* Smaller labels up to a readable size */
  #dn-root .dn-outcome figcaption { font-size: 13px; }
  #dn-root .dn-tier-amt { font-size: 12px; }
  #dn-root .dn-patrons-cta a { display: inline-block; padding: 12px 4px; border-bottom: 0; text-decoration: underline; text-underline-offset: 4px; text-decoration-color: rgba(217,58,58,0.35); }

  /* Sticky Give Now bar */
  #dn-root .dn-mgive {
    display: block; position: fixed; left: 0; right: 0; bottom: 0; z-index: 900;
    padding: 0 16px max(12px, env(safe-area-inset-bottom)); pointer-events: none;
    transform: translateY(calc(100% + 24px)); opacity: 0; visibility: hidden;
    transition: transform 0.3s cubic-bezier(0.2, 0.8, 0.2, 1), opacity 0.2s, visibility 0s linear 0.3s;
  }
  #dn-root .dn-mgive.dn-show { transform: none; opacity: 1; visibility: visible; transition: transform 0.3s cubic-bezier(0.2, 0.8, 0.2, 1), opacity 0.2s, visibility 0s; }
  #dn-root .dn-mgive-btn {
    pointer-events: auto; display: flex; align-items: center; justify-content: center; gap: 8px;
    width: 100%; max-width: 440px; min-height: 52px; margin: 0 auto; border-radius: 100px;
    background: var(--dn-crimson); color: #fff; font-size: 16px; font-weight: 700;
    box-shadow: 0 10px 28px -6px rgba(74,16,32,0.55), 0 0 0 1px rgba(255,255,255,0.18);
    -webkit-tap-highlight-color: transparent;
  }
  #dn-root .dn-mgive-btn:active { background: var(--dn-crimson-dark); }
}
@media (max-width: 768px) and (prefers-reduced-motion: reduce) {
  #dn-root .dn-mgive, #dn-root .dn-mgive.dn-show { transition: none; }
}

/* Chrome family (Sep 2026 parity pass). Family only: the nav, overlay and footer are body-level siblings that inherit Webflow's body line-height (30.006px), the value every nav measurement depends on, so line-height is never set here. Element selectors as well as the containers, because Webflow's compiled stylesheet sets Inter directly on .p3-nav-cta, .p3-footer-col-title, .p3-footer-tagline and .pp-mob-overlay-link, and a direct rule beats inheritance. */
.p3-nav, .pp-mob-overlay, .p3-footer, .p3-nav .p3-nav-links a, .p3-nav .p3-nav-link, .p3-nav .p3-nav-cta, .pp-mob-overlay a, .pp-mob-overlay .pp-mob-overlay-link, .pp-mob-overlay .pp-mob-overlay-cta, .p3-footer h4, .p3-footer p, .p3-footer a, .p3-footer .p3-footer-col-title, .p3-footer .p3-footer-tagline, .p3-footer .p3-footer-location, .p3-footer .p3-footer-link { font-family: 'Plus Jakarta Sans', sans-serif; }

/* ═══ Public-site nav v2 (Sep 2026). Shared by the nine public pages; source of truth is Website Folder/site-chrome/apply-nav.py, re-run it rather than editing this block by hand. Selectors carry three classes on purpose: pages own rules like .pp-mob-overlay a:last-child (0,2,1) and .dl-page a (0,1,1) that would otherwise win. ═══ */
.p3-nav { position: fixed; top: 0; left: 0; right: 0; z-index: 1000; display: flex; align-items: center; justify-content: space-between; gap: 0; height: auto; padding: 16px 40px; background: transparent; transition: background 0.3s, box-shadow 0.3s, backdrop-filter 0.3s; }
.p3-nav.scrolled { background: rgba(26, 26, 26, 0.95) !important; -webkit-backdrop-filter: blur(20px); backdrop-filter: blur(20px) !important; box-shadow: 0 2px 20px rgba(0,0,0,0.15); }
/* height on the anchor: the compiled Webflow stylesheet sets .p3-nav-logo { height: 30px } below 768px at (0,1,0). The 36px logo then overflows a 30px box and flex-centering lands it 3px low, which was the phone-width difference against the Enterprise bar. This selector is (0,2,0) and wins. */
.p3-nav .p3-nav-logo { display: block; height: 36px; flex: none; margin: 0; padding: 0; text-decoration: none; z-index: 10; }
.p3-nav .p3-nav-logo-img, .p3-nav .p3-nav-logo img { height: 36px; max-height: 36px; width: auto; display: block; }
.p3-nav .p3-nav-links { display: flex; align-items: center; gap: 32px; margin-left: auto; }
.p3-nav .p3-nav-links a, .p3-nav .p3-nav-links .p3-nav-link { margin: 0; padding: 0; background: none; font-family: 'Plus Jakarta Sans', sans-serif; font-size: 14px; font-weight: 500; color: rgba(255,255,255,0.85); text-decoration: none; white-space: nowrap; opacity: 1; transition: color 0.2s; }
.p3-nav .p3-nav-links a:hover, .p3-nav .p3-nav-links a[aria-current='page'] { color: #fff; }
.p3-nav .p3-nav-links .pp-home-desktop-hide { display: none !important; } /* the legacy homepage script (p3hpshared) still injects a Home link; keep it hidden until that script is unregistered */
.p3-nav .p3-nav-actions { display: flex; align-items: center; gap: 10px; margin-left: 32px; flex: none; }
.p3-nav .p3-nav-actions .p3-nav-btn, .pp-mob-overlay .p3-menu .p3-menu-actions .p3-nav-btn { display: inline-flex; align-items: center; justify-content: center; height: 36px; margin: 0; padding: 0 18px; border-radius: 999px; border: 1px solid transparent; font-family: 'Plus Jakarta Sans', sans-serif; font-size: 13.5px; font-weight: 600; line-height: 1; letter-spacing: 0.01em; text-decoration: none; white-space: nowrap; opacity: 1; cursor: pointer; transition: background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease; }
.p3-nav .p3-nav-actions .p3-nav-btn:focus-visible, .pp-mob-overlay .p3-menu .p3-nav-btn:focus-visible { outline: 2px solid #fff; outline-offset: 3px; }
.p3-nav .p3-nav-actions .p3-nav-btn-enterprise, .pp-mob-overlay .p3-menu .p3-menu-actions .p3-nav-btn-enterprise { background: #FAF8F6; border-color: #FAF8F6; color: #4A1020; }
.p3-nav .p3-nav-actions .p3-nav-btn-enterprise:hover, .pp-mob-overlay .p3-menu .p3-menu-actions .p3-nav-btn-enterprise:hover { background: #fff; border-color: #fff; color: #2E0614; transform: translateY(-1px); box-shadow: 0 8px 20px -6px rgba(0,0,0,0.5); }
.p3-nav .p3-nav-actions .p3-nav-btn-login, .pp-mob-overlay .p3-menu .p3-menu-actions .p3-nav-btn-login { background: #D93A3A; border-color: #D93A3A; color: #fff; }
.p3-nav .p3-nav-actions .p3-nav-btn-login:hover, .pp-mob-overlay .p3-menu .p3-menu-actions .p3-nav-btn-login:hover { background: #C33232; border-color: #C33232; color: #fff; transform: translateY(-1px); box-shadow: 0 8px 20px -6px rgba(217,58,58,0.7); }
.p3-nav .p3-nav-actions .p3-nav-btn:active, .pp-mob-overlay .p3-menu .p3-menu-actions .p3-nav-btn:active { transform: translateY(0); box-shadow: none; }
.p3-nav .pp-mob-menu { display: none; flex-direction: column; align-items: center; justify-content: center; gap: 4px; width: 44px; height: 44px; margin: -4px -12px -4px 0; padding: 0; background: none; border: 0; color: #fff; cursor: pointer; z-index: 1001; }
.p3-nav .pp-mob-menu span { display: block; width: 18px; height: 2px; margin: 0; border-radius: 2px; background: currentColor; transition: transform 0.25s ease, opacity 0.2s ease; }
.p3-nav .pp-mob-menu.open span:nth-child(1) { transform: translateY(6px) rotate(45deg); }
.p3-nav .pp-mob-menu.open span:nth-child(2) { opacity: 0; }
.p3-nav .pp-mob-menu.open span:nth-child(3) { transform: translateY(-6px) rotate(-45deg); }
/* !important on the drawer layout: the still-registered legacy homepage script (p3hpshared) injects its own .pp-mob-overlay rules AFTER this file, centered and at z-index 99, which is how the drawer came out centered and under the bar there. */
.pp-mob-overlay { position: fixed !important; inset: 0 !important; z-index: 1002 !important; display: none; flex-direction: row !important; justify-content: flex-end !important; align-items: stretch !important; gap: 0 !important; padding: 0 !important; background: rgba(12, 4, 8, 0.62) !important; opacity: 1 !important; transform: none !important; transition: none !important; }
.pp-mob-overlay.open { display: flex !important; }
.pp-mob-overlay .p3-menu-scrim, .pp-mob-overlay a.p3-menu-scrim:last-child { position: absolute; inset: 0; display: block; margin: 0; padding: 0; background: none; }
.pp-mob-overlay .p3-menu { position: relative; width: min(88vw, 340px); height: 100%; display: flex; flex-direction: column; gap: 22px; padding: 20px 20px 28px; overflow-y: auto; color: #fff; background: linear-gradient(178deg, #3a0c18 0%, #4a1020 42%, #220810 100%); box-shadow: -12px 0 40px rgba(0,0,0,0.35); animation: p3-menu-in 0.3s cubic-bezier(0.2, 0.8, 0.2, 1) both; }
@keyframes p3-menu-in { from { transform: translateX(24px); opacity: 0; } to { transform: none; opacity: 1; } }
.pp-mob-overlay .p3-menu .p3-menu-top { display: flex; align-items: center; justify-content: space-between; gap: 16px; }
.pp-mob-overlay .p3-menu .p3-menu-logo { height: 36px; width: auto; display: block; }
.pp-mob-overlay .p3-menu .p3-menu-top .p3-menu-close { display: inline-flex; align-items: center; min-height: 40px; margin: 0; padding: 0 16px; border: 1px solid rgba(255,255,255,0.24); border-radius: 999px; background: none; color: #fff; font-family: 'Plus Jakarta Sans', sans-serif; font-size: 13px; font-weight: 600; text-decoration: none; opacity: 1; }
.pp-mob-overlay .p3-menu .p3-menu-nav { display: flex; flex-direction: column; }
.pp-mob-overlay .p3-menu .p3-menu-nav a { display: flex; align-items: center; min-height: 52px; margin: 0; padding: 0; border: 0; border-bottom: 1px solid rgba(255,255,255,0.12); border-radius: 0; background: none; font-family: 'Plus Jakarta Sans', sans-serif; font-size: 17px; font-weight: 500; color: rgba(255,255,255,0.9); text-decoration: none; opacity: 1; }
.pp-mob-overlay .p3-menu .p3-menu-nav a:hover, .pp-mob-overlay .p3-menu .p3-menu-nav a[aria-current='page'] { color: #fff; }
.pp-mob-overlay .p3-menu .p3-menu-actions { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.pp-mob-overlay .p3-menu .p3-menu-actions .p3-nav-btn { height: 44px; font-size: 14px; }
.pp-mob-overlay .p3-menu .p3-menu-download { margin: auto 0 0; display: grid; grid-template-columns: 56px 1fr; column-gap: 14px; align-items: center; padding: 16px 18px; border: 1px solid rgba(255,255,255,0.16); border-radius: 14px; background: rgba(255,255,255,0.07); color: #fff; font-family: 'Plus Jakarta Sans', sans-serif; font-size: 14px; font-weight: 500; line-height: 1.4; text-decoration: none; opacity: 1; }
/* the app icon, App Store style, so people know what to look for in the store (Pulse Launch, Oct 2026). A grid rather than a float: the title can wrap, and the text column has to stay beside the icon when it does. */
.pp-mob-overlay .p3-menu .p3-menu-download-icon { grid-row: 1 / span 3; display: block; width: 56px; height: 56px; max-width: none; margin: 0; border-radius: 13px; box-shadow: 0 6px 16px -4px rgba(0,0,0,0.5); }
.pp-mob-overlay .p3-menu .p3-menu-download-eyebrow, .pp-mob-overlay .p3-menu .p3-menu-download-title, .pp-mob-overlay .p3-menu .p3-menu-download-cta { grid-column: 2; min-width: 0; }
.pp-mob-overlay .p3-menu .p3-menu-download-eyebrow { display: block; margin-bottom: 6px; font-family: 'Plus Jakarta Sans', sans-serif; font-size: 11px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: rgba(255,255,255,0.6); }
.pp-mob-overlay .p3-menu .p3-menu-download-title { display: block; margin-bottom: 4px; font-family: 'Bricolage Grotesque', sans-serif; font-size: 18px; font-weight: 600; letter-spacing: -0.005em; color: #fff; }
.pp-mob-overlay .p3-menu .p3-menu-download-cta { display: inline-block; justify-self: start; font-family: 'Plus Jakarta Sans', sans-serif; font-size: 13px; font-weight: 600; color: #ff8a8a; }
@media (max-width: 991px) {
  .p3-nav .pp-mob-menu { display: flex; }
  .p3-nav .p3-nav-links, .p3-nav .p3-nav-actions { display: none !important; }
  .p3-nav { padding: 16px !important; height: 64px !important; }
  .p3-nav .p3-nav-logo-img, .p3-nav .p3-nav-logo img { max-height: 36px !important; height: 36px !important; }
}
`;
  document.head.appendChild(style);

  // ═══ 3. ACTIVATE BODY + HTML ═══
  document.documentElement.classList.add('dn-active');
  document.body.classList.add('dn-active');

  // ═══ 4. BUILD #dn-root CONTENT ═══
  var root = document.createElement('div');
  root.id = 'dn-root';
  root.innerHTML = `

<!-- ═══ NAV (mirrors FS page .p3-nav structure exactly — Webflow global CSS styles it) ═══ -->
<div class="p3-nav" id="p3nav">
  <a href="https://www.pulseofp3.org/" class="p3-nav-logo" aria-label="Pulse of Perseverance Project"><img src="https://cdn.prod.website-files.com/69b02f65f0068e9fb16f09f7/69b02f65f0068e9fb16f0df1_P3%20Logo.svg" alt="P3 - Pulse of Perseverance" class="p3-nav-logo-img"></a>
  <div class="p3-nav-links">
    <a href="https://www.pulseofp3.org/for-students" class="p3-nav-link">For Students</a>
    <a href="https://www.pulseofp3.org/for-mentors" class="p3-nav-link">For Mentors</a>
    <a href="https://www.pulseofp3.org/platform" class="p3-nav-link">Platform</a>
    <a href="https://www.pulseofp3.org/about/about" class="p3-nav-link">About</a>
  </div>
  <div class="p3-nav-actions">
    <a href="https://enterprise.pulseofp3.org/overview" class="p3-nav-btn p3-nav-btn-enterprise">Enterprise</a>
    <a href="https://platform.pulseofp3.org/" class="p3-nav-btn p3-nav-btn-login">Login</a>
  </div>
  <button type="button" class="pp-mob-menu" id="hamburger" aria-label="Menu" aria-expanded="false"><span></span><span></span><span></span></button>
</div>
<div class="pp-mob-overlay" id="pp-mob-overlay">
  <a class="p3-menu-scrim" href="javascript:void(0)" aria-hidden="true" tabindex="-1"></a>
  <div class="p3-menu" role="dialog" aria-modal="true" aria-label="Menu">
    <div class="p3-menu-top">
      <img src="https://cdn.prod.website-files.com/69b02f65f0068e9fb16f09f7/69b02f65f0068e9fb16f0df1_P3%20Logo.svg" alt="P3" class="p3-menu-logo">
      <a class="p3-menu-close" href="javascript:void(0)" role="button">Close</a>
    </div>
    <nav class="p3-menu-nav" aria-label="Site">
      <a href="https://www.pulseofp3.org/for-students">For Students</a>
      <a href="https://www.pulseofp3.org/for-mentors">For Mentors</a>
      <a href="https://www.pulseofp3.org/platform">Platform</a>
      <a href="https://www.pulseofp3.org/about/about">About</a>
    </nav>
    <div class="p3-menu-actions">
      <a href="https://enterprise.pulseofp3.org/overview" class="p3-nav-btn p3-nav-btn-enterprise">Enterprise</a>
      <a href="https://platform.pulseofp3.org/" class="p3-nav-btn p3-nav-btn-login">Login</a>
    </div>
    <a class="p3-menu-download" href="https://www.pulseofp3.org/download">
      <img src="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAASABIAAD/4QBMRXhpZgAATU0AKgAAAAgAAYdpAAQAAAABAAAAGgAAAAAAA6ABAAMAAAABAAEAAKACAAQAAAABAAAAcKADAAQAAAABAAAAcAAAAAD/wAARCABwAHADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9sAQwABAQEBAQECAQECAwICAgMEAwMDAwQGBAQEBAQGBwYGBgYGBgcHBwcHBwcHCAgICAgICQkJCQkLCwsLCwsLCwsL/9sAQwECAgIDAwMFAwMFCwgGCAsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsL/90ABAAH/9oADAMBAAIRAxEAPwD4KNxnvTWnrHN2Kia64zXnn7tE0JZ+ciqzXPvWZJc5qi10M1LRpFmvJc1Skufesx7oetZ8t370mjVM1nvMd6b9sH+f/wBdc3Jdc9ai+18damxomdT9sH+f/wBdH2wf5/8A11y32v3o+1+9Fh3R1P2wf5//AF0fbB/n/wDXXLfa/ej7X70WC6Op+2D/AD/+uj7YP8//AK65b7X70fa/eiwro//Q/Mr7Z71E95jpXL/bveo2vcjmvPP3ZHQyXdUXvMd6wpL0dzVCS9HrQUdDJecZzWfLdisJ73Hes+a9zzmg0N1733pv2z3rlzdkmk+1Gp5SuY6n7ZR9s965X7WaPtdHKHMdV9so+2Vyv2s0v2s0cocx1P2yj7ZXK/a6PtdHKHMf/9H8bTfkd6ia/HUGuNOoY5zX6NfsAf8ABNX45/8ABReDxjc/CDU9L0qLwbBA0zam7r9ouLoSGGFPLVsbhE252+VeOueOLlvsfuFevTo03Vqu0Vuz4NfUB69aoy39f0H+Bv8Ag2l/bZ8TeEY9d8X+KvC3hvU5U3DTJZJ7p4z/AHZJYYzGD67DIPc1+Of7Zf7Ff7R/7CPjqPwN+0Nov2D7Yjy6fqNs/n2F9HHjcYJgBkrkbkYK65GVAIJJQa1MMPmmErz9nRqpy7f5d/kfN0moe9U3vST1r9Bv2wf+CYPx8/Yw/Z78AftGfEvUtKvdK8eeSi21i8jT2M1xAbmOOXeqq+Yw2WQkBlI5GCfhT4R/DvxP8a/ip4b+DvgkRnWPFOp2ulWXnN5cXn3cixoXbnCgtljg4FLkex10cVSqU3VhJOOuvpuYP2r3pBdhuh6cV9s/tzf8E8/jL+wj8fdC/Z88f6lp2tah4ntLa602800v5MguZmtwrLIFZWWVSCDkEYIPOB+rX/BfH9gL4XfsifDT4I+MPhNYR2MVtpp8Jao8SBftc9nGJobmTH3pZCZ97Hk/L2AqvZvU5nmlD2lGEXf2l7Pporn85v2rvmj7Vzmv0u/YI/4JEftYf8FA9An+IHw9Fh4c8I28z2w1rWXkWK4mj++lvHEryS7DwzYVAeN2QQPXP20P+CFH7Zf7HXw2vPjE1xpfjnw1pUZm1GbRTKLmzhX70slvKgYxr1Zo2faOWAUEhezdrjlmuDjW+ruqufa3n27X8j8dRdUfae2a+mf2Of2If2kv27fH03gL9nnRRffYVR9Q1G6fyNPsY3ztM0xBwWwdqKGdsEhSASP2D8ef8Gy/7bPhnwfJr3g7xZ4W8SanCm86ZFJcWryEfwxSzRiMn03+WPcU1Tb2DEZrhKE1TrVUpdv8+3zP54/tPbNH2ntmrXj/AMFeNvhV411P4c/EnS7nRNe0adrW+sbtDHNBKnVWU/gQRkMCCCQQa5D7V7/5/Op5TvUk1dM//9L+fY6p6Gv7F/8Ag1OuftPhz43j0u9B/wDQLyv4zSba3H74+a/91T8o+p7/AIfnX9kf/BqHctceGvjj8qqFu9AwFGMfJefjXNTfvH6zxOv+E2r/ANu/+lI/FP8Aaw/4K1ft9fFT9pPxB470z4h674Ms9O1W5h0vR9MvXsraxgt5WREaFCBK+FHmNKrFmznjAH9CH7Rvj+f/AIKLf8G699+0X8frWEeK9B06bVIr+OIRB7/R7trZp4lwAv2mJXVlXC5cgcAVpfFf9h7/AIIFftofEnUf2o5fihpuhyajcyXWtWWn+IrbSoLi5DEytPbXKieCR2B8zy/LLHJ+8ST8E/8ABX//AIKg/s963+zbp3/BO7/gnqtqngKyW2t9U1e3XydN+yWTB47O0aQbp8yKrzTAENtwC5ZiK2u2zx+enip4anhaDhKEk23G3Klur9b/AIn1p/wX3ikvf+CVXwJ1GyhkuoF1HRSXi5AD6RNtJIB4Pav5qf8Agm3p+o3P/BQP4KR29hJn/hNNGbknIVblGY446AEn2Ff0Af8ABPH/AIKZfsQ/tWfsa2f/AATe/wCCk+pWltJp1pFplhql88lvZ3ttbEfZSLv5TbXduAqh2KqwUEMSWWvt79nn9kv/AIIj/wDBMb4iW37Qdj8SLHVPEDt5GlXes63b6k9kLn92XgitkULlWIaZ1JVCfmUZp8t2mmFHGSwOHq4KrSk53ly2V1K+zv8An/mfA/8AwcEh/wDh6D8AnEcbKLHSMl3C/wDMZftuGfyr0L/g4T+Bes/Bf9lewu9S8Y6z4y/4S74oXOuQx67ciRdLjuLGcCztPu7YI8fKvb0659p/ar+MH7AXxV/4LEeBPjN8VfH/AIQv/B3wr8ByajPdyajFPb/2x9tb7HCAjskrr54nCKGYFVOOK+xv+CsPxd/YA/aN/Y78UfBTxd8RvB19r2oaZfap4XVtVt5GGraXF58PlyRufLZ/9XgspdXZRnJFNrc4qOJqUpYKPI7RWund/puz5x/4JdfGz4G/tb/8EuNB/Yr8C/E6X4V/EDQ7H+y70aTeQ22rwslw0v2i2DnMkdyp+doyGBZlyrc1Z+NHwc/4Kq/8E8/2SfiGvw38d2n7QPhabTrmSb/hJo7j+3tItXiZZ5rbMsyXUaIS7RSPwRlVI3Kfkv8AY8k/4I7/ALfv7Bvgn9lr9oL/AIR/4ceNPB0MUbzW17babfvdRDa13bX0gImFyDuljkLEOSCvyo1fWHxQ/aZ/4J8/8EfP2JvFHwS+EXxHv/iJrniCC7Gl6dc6sNduBc3cPkqWaPEFtbR4Dso2bucBmNHTUirCUcTKnTg25Tu4Sgmnrup7pf1qfSX/AARz+Att4K/4JHeELH4I6tF4X8R+OdMuNXm15rZLx4r+8dlWVomZFkaCNUjRWbb8gyCMg6X7PP8AwTZ/a0+AvxqtPi/qX7WnirxhbfaBJqeja3Zrc2N/CT88ZR7tlhJGdjxKpQ4xkfKfw0/4I0f8FS/2bNB/Z2vf+Cdn7dupWz+Drpbi30nU9QDrbG1vCWls7o9YwJGZ4ZlOF3YJXapP3xo37G//AAQM/Y88TH9o7xh8TLDX7SzDXNlpOq+I4tYtVJGV8uxg3S3JH8CyCX1wTzTTTSIxdCvSxGIhUbvNtq1NT5k9tXqvTofCn/B0p8Ovhvonxn+GXxZ8OyWyeJdf02+stWihZTLJBYtEbWaRRz/y1kjDt1CgD7vH8rH2v/P+TX1F+298Vfg38cf2rvGvxY/Zi0VvDfg3VbwSaZpZHlSRRJGqs4iBKxrLIGlESEiPft4xXyL/AGpHLxdRgn+8nyt/gfyrGTu7n3GVUJYfCU6UndpddH3t12236H//0/5xot0siwr1chfzr+vj/g2B+M/wm+GmmfHPRfH3iLTdA8n+yL5Fv7iO3L2tqt2s82XI3KhZd5H3cj1FfyCSRywSbHBVl/OtC6tYtaP2q3C/aDy8Rx8zd2TPXPcdfSvPhUs7n7hmeXLF4eWHlKydtfRp/odHq8+ltq+reLURLvztQnFruGU+Z2feQevykYB7nnpWFpUF74w8RQWV/cNmYnfK3zFUQFmIHsoOAPpVSx1CG0SXStVjZ7eUguo4eN16Mue45BB4Iq1babqtleR6v4VnF00DCRGi/wBapH96M8/Xgj3oUjplGyLtz47l09TaeDIhplv0Ei4NzIPV5TyM+i4ArrdcXwd8PtQfSddsn8Ra5EFNy1zK8dpE7ANtVVIeUjPLFlUnoMVw95L4Q1yVmvg+hXzffAjMlqzHqQo+eP6AMPTFd7b3l/q9nDpviSy07xVDboIobiC7EF8ka8Bd5KswA6CRGx0FaJnNPT+v1PWoZ9I8H+HNL8Q+P9Q0/wAOprFuLyystJ0SO7mMDkhWaWbEak4+7vZh3xWhqnxj+EHiEW1pFrl7p5ijEW+40S0u4pGH8br5hZSe6oMelc54Y8V654P03+xtBfxTp2nklvsU1pb6paAnqVWQBRn1CjNdAvxQ8SQEtps+qW0n9+y8MWVvL+DjkH3FTKlCU4za1je3zCljK9OlVoQfuztdd+V3XR7PzPPviW9r4L1i20nxtoekazaajax3treWEUmnyyW8uQrbQF2NlTlXjP4iuG1e5n8J6VY+JfAWo3P9j6o0qLb3OC0csON8brgxuMMMMByOoBFdVrMdtqOqS+ItX0LVtbv5jue68QXywoxHQsq7WIHp5mO1ee+KLwa3dRXXjTWrO3itU8uCz01PNWFM52RqmI156kuSTyc1oZxlok/6+RBeS6X4m0S71m2tksr6wCSTpCMQzRuwTcF/gYMRkD5SDwBiue0zXlOzS9VHnWjnbzy8Wf4kPUY9OhqS41G41XTm0HwZp8kNgWDzSud0kzL0Mj8IqjqFGAD6nmsaOTTPDzi5lkS9vU5SOM7oY2Hdm6MR6Lx6ntQkKVXoMvml03UZrNmzJbyMm5TjlTjIq1eXv26xXUnAEyv5ch/vZGQ316g/nXOQR3mpO9y5+XJMkrnCgnqSfX2HNLe38HlJY2ZJijJYseC7ngnHYdgKqxm6x//U/nJS7YIIpQJEHQN2+h6ikaOzlH7tzGfRxkfmP6immE9qrSAjqK8XmP6JcDSkuNRMYW4jW8jHA3fOQPZl+YfnWU8ukF8ss1q47qQ4H57T+pqvIxQ7l4NV5L+8Ax5hYejfMP1zVxkc84G6dc1Ep5Y1KO4QdEukLf8Aoatj8DWfNOs/M2n6fP7xyeWf0cfyrn5r8nIeKNv+A4/lisma7tSDugX8GYf1NbJnNOB2Ec0cR/daXIn/AFxuyB/Wp2vZGGG0+7P+9eNj+VeYPdWO7/UH8H/+tTPtdgP+WLf99/8A1q0uczR6M0luDu/siHPrPclv/Z1qP+2LqA/6P/Z1njuirIw/EhzXngvbLqIPzc0v9oxfwQRj67j/ADNNGM2ddf6ot8QdW1Ka6C9FVTtH03EAflVOK8gz/wAS2yMh/vS5k/QAL+YNc7/alx/yz2J/uqB+uM1DLfXMw/fSMw9zWqRxznY6O7murpg2p3CqF6KTnb7BV4H6VVF3awj/AEdDIf70nT8F/wASa5/zcjI4ppk96tROZ1D/1f52TFmqNxFhcV0NxCEGayrlcCvAiz+kJqxz0qYWsqVcVuXA4xWNcHqK2icdRmHOMkmsafGMCtucgcCsO4OPlFbxRxVJmLP1wPzqod3erU3pVEuBWqicU6pPuAGaNxNQb+nrUgIHNaRicdSqTUZ7VFuxyetOUcZraMTgqVCT3NOHsKZR9a1SOOdQ/9k=" alt="" class="p3-menu-download-icon">
      <span class="p3-menu-download-eyebrow">Free on iOS and Android</span>
      <span class="p3-menu-download-title">Pulse Launch</span>
      <span class="p3-menu-download-cta">Download the app</span>
    </a>
  </div>
</div>

<!-- ═══ HERO ═══ -->
<section class='dn-hero'>
  <div class='dn-hero-inner'>
    <div class='dn-hero-text'>
      <h1>Fuel the next<br><span class="dn-accent">young visionary.</span></h1>
      <p class='dn-hero-sub'>Your gift fuels P3 &mdash; the mobile-first career accelerator connecting underserved students with mentors, scholarships, and workforce opportunities through AI-powered smart matching.</p>
      <div class='dn-hero-actions'>
        <a href="https://kindest.com/the-pulse-of-perseverance" target="_blank" rel="noopener" class='dn-btn-primary'>
          Give Now
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
        </a>
        <a href="#dn-outcomes" class='dn-btn-ghost'>See the Outcomes</a>
      </div>
      <div class='dn-hero-trust' hidden style="display:none">
        <div class='dn-hero-trust-stat'><div class='dn-num'>100%</div><div class='dn-lbl'>Tax-deductible</div></div>
        <div class='dn-hero-trust-stat'><div class='dn-num'>$100K+</div><div class='dn-lbl'>In monthly scholarships</div></div>
        <a class='dn-hero-seal' href="https://app.candid.org/profile/9676735/pulse-of-perseverance-82-3649154" target="_blank" rel="noopener" title="View our Candid profile"><img src="${IMG_BASE}candid-seal-platinum-2026.png" alt="Candid Platinum Seal of Transparency 2026" width="76" height="76"></a>
      </div>
      <div class='dn-hero-legit'>
        <a class='dn-hero-seal' href="https://app.candid.org/profile/9676735/pulse-of-perseverance-82-3649154" target="_blank" rel="noopener" title="View our Candid profile"><img src="${IMG_BASE}candid-seal-platinum-2026.png" alt="Candid Platinum Seal of Transparency 2026" width="64" height="64"></a>
        <div class='dn-hero-legit-text'><strong>Registered 501(c)(3) nonprofit</strong><span><span class='dn-nowrap'>EIN 82-3649154</span> &middot; <span class='dn-nowrap'>Platinum Transparency 2026</span></span></div>
      </div>
    </div>
    <div class='dn-hero-visual'>
      <div class='dn-impact-card' hidden style="display:none">
        <h3>Rapidly <span class="dn-accent">Growing</span> Community.</h3>
        <p>Help us reach 3,000 students by December.</p>
        <div class='dn-impact-stats'>
          <div class='dn-impact-stat'><div class='dn-num'>1,200<span class='dn-unit'>+</span></div><div class='dn-lbl'>Students &amp; mentors</div></div>
          <div class='dn-impact-stat'><div class='dn-num'>150<span class='dn-unit'>+</span></div><div class='dn-lbl'>Professional mentors</div></div>
          <div class='dn-impact-stat'><div class='dn-num'>12<span class='dn-unit'>+</span></div><div class='dn-lbl'>Annual Scholarships</div></div>
          <div class='dn-impact-stat'><div class='dn-num'><span class='dn-unit dn-pre'>+</span>90<span class='dn-unit'>%</span></div><div class='dn-lbl'>Program retention rate</div></div>
        </div>
        <div class='dn-impact-progress'>
          <div class='dn-impact-progress-row'><span>Path to 3,000 students</span><strong>1,200 / 3,000</strong></div>
          <div class='dn-impact-track'><div class='dn-impact-fill'></div></div>
        </div>
      </div>
      <div class='dn-hero-proof'>
        <figure class='dn-hero-photo'>
          <picture class='dn-pic'><source media="(max-width: 768px)" srcset="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"><img src="${IMG_BASE}hero-scholarship.webp" alt="A P3 scholarship winner holding his award check with P3's founders" width="880" height="597"></picture>
          <figcaption><span class='dn-num'>$100K+</span><span class='dn-lbl'>in scholarships awarded to students since 2018</span></figcaption>
        </figure>
        <div class='dn-hero-press'>
          <span class='dn-hero-press-lbl'>Featured &amp; recognized</span>
          <div class='dn-hero-press-row'>
            <picture class='dn-pic'><source media="(max-width: 768px)" srcset="${IMG_BASE}m/abc-news.webp"><img src="${IMG_BASE}press-logos/abc-news.png" alt="ABC News" loading="lazy"></picture>
            <picture class='dn-pic'><source media="(max-width: 768px)" srcset="${IMG_BASE}m/new-york-times.webp"><img src="${IMG_BASE}press-logos/new-york-times.png" alt="The New York Times" loading="lazy"></picture>
            <picture class='dn-pic'><source media="(max-width: 768px)" srcset="${IMG_BASE}m/today-show.webp"><img src="${IMG_BASE}press-logos/today-show.png" alt="TODAY Show" loading="lazy"></picture>
            <picture class='dn-pic'><source media="(max-width: 768px)" srcset="${IMG_BASE}m/telly.webp"><img src="${IMG_BASE}press-logos/telly.png" alt="The Telly Awards" loading="lazy"></picture>
            <picture class='dn-pic'><source media="(max-width: 768px)" srcset="${IMG_BASE}m/webby.webp"><img src="${IMG_BASE}press-logos/webby.png" alt="The Webby Awards" loading="lazy"></picture>
            <picture class='dn-pic'><source media="(max-width: 768px)" srcset="${IMG_BASE}m/anthem-gold-2026.webp"><img class='dn-press-color' src="${IMG_BASE}press-logos/anthem-gold-2026.png" alt="2026 Anthem Awards Gold Winner" loading="lazy"></picture>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>

<!-- ═══ MOBILE GIVE BAR (Nov 29 2026): phones only, shows between the hero and the give section and below it, hides over the footer ═══ -->
<div class='dn-mgive' aria-hidden="true">
  <a href="#dn-give-now" class='dn-mgive-btn' tabindex="-1">
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
    Give Now
  </a>
</div>

<!-- ═══ GIVE NOW ═══ -->
<section class='dn-give-now' id='dn-give-now'>
  <div class='dn-give-inner'>
    <div class='dn-section-header'>
      <span class="dn-section-tag dn-tag-crimson">Donations</span>
      <h2>Choose how you'd like to <span class="dn-accent">give</span>.</h2>
      <p>Sleek, secure, and tax-deductible. Pick the platform that works best for you &mdash; every path goes to the same mission.</p>
    </div>

    <div class='dn-give-tabs' role="tablist">
      <button class="dn-give-tab dn-active" data-tab="monthly" role="tab" aria-selected="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-9-9c2.4 0 4.6.9 6.2 2.5"/><polyline points="21 3 21 9 15 9"/></svg>
        <span class='dn-give-tab-body'>
          <span class='dn-tab-title'>Monthly</span>
          <span class='dn-tab-sub'>Donorbox</span>
        </span>
        <span class='dn-tab-pill'>Most popular</span>
      </button>
      <button class='dn-give-tab' data-tab="onetime" role="tab" aria-selected="false">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
        <span class='dn-give-tab-body'>
          <span class='dn-tab-title'>One-time</span>
          <span class='dn-tab-sub'>Donorbox</span>
        </span>
      </button>
      <button class='dn-give-tab' data-tab="workplace" role="tab" aria-selected="false">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 7h-3V5a2 2 0 0 0-2-2H9a2 2 0 0 0-2 2v2H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z"/><path d="M12 11v6M9 14h6"/></svg>
        <span class='dn-give-tab-body'>
          <span class='dn-tab-title'>Workplace</span>
          <span class='dn-tab-sub'>Benevity &middot; matched</span>
        </span>
      </button>
    </div>

    <!-- Panel: Monthly (Donorbox, default_interval=m) -->
    <div class="dn-give-panel dn-active" id="panel-monthly">
      <div class='dn-panel-left'>
        <h3>Join the <span class="dn-accent">P3 Power Circle</span>.</h3>
        <p class='dn-lede'>Sustained monthly giving is the most powerful kind of support. Power Circle members fund the monthly scholarships, mentor vetting, and platform infrastructure that turn potential into workforce-ready outcomes.</p>
        <div class='dn-panel-bullets'>
          <div class='dn-panel-bullet'><svg viewBox="0 0 24 24" fill="none"><polyline points="20 6 9 17 4 12"/></svg><span>Tax-deductible receipt every month</span></div>
          <div class='dn-panel-bullet'><svg viewBox="0 0 24 24" fill="none"><polyline points="20 6 9 17 4 12"/></svg><span>Pause, change, or cancel anytime</span></div>
          <div class='dn-panel-bullet'><svg viewBox="0 0 24 24" fill="none"><polyline points="20 6 9 17 4 12"/></svg><span>Quarterly impact reports from the field</span></div>
        </div>
        <a href="https://donorbox.org/pulseofp3-monthly-scholarship-fund?default_interval=m&amount=25" target="_blank" rel="noopener" class='dn-panel-cta'
           data-cta-base="https://donorbox.org/pulseofp3-monthly-scholarship-fund?default_interval=m" data-cta="monthly">
          <span class='dn-cta-text'>Give <span class='dn-cta-amount'>$25</span>/mo on Donorbox</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
        </a>
        <div class='dn-panel-meta'>Powered by Donorbox &middot; Apple Pay &amp; Google Pay supported</div>
      </div>
      <div class='dn-panel-right'>
        <h4>Suggested monthly gift</h4>
        <div class='dn-amount-grid' data-panel="monthly">
          <button type="button" class='dn-amount-chip' data-amount="10">$10<span class='dn-impact'>Sustains one mentorship all year</span></button>
          <button type="button" class="dn-amount-chip dn-selected" data-amount="25">$25<span class='dn-impact'>A student's full milestone year</span></button>
          <button type="button" class='dn-amount-chip' data-amount="50">$50<span class='dn-impact'>Co-sponsor an annual scholarship</span></button>
          <button type="button" class='dn-amount-chip' data-amount="100">$100<span class='dn-impact'>Sponsor scholarship in your name</span></button>
          <label class="dn-amount-chip dn-custom">Custom: $<input type="number" min="1" step="1" placeholder="Other" data-custom="monthly"></label>
        </div>
        <div class='dn-benev-logo-row'>
          <span>Sustain $100/mo for a year and an annual P3 scholarship is awarded in your name.</span>
        </div>
      </div>
    </div>

    <!-- Panel: One-time (Donorbox) -->
    <div class='dn-give-panel' id="panel-onetime">
      <div class='dn-panel-left'>
        <h3>Make a <span class="dn-accent">one-time gift</span>.</h3>
        <p class='dn-lede'>Fast, secure, and flexible. A one-time donation powers monthly scholarships for visionary students, expands our mentor bench, and keeps the P3 app free for the 1,200+ students and mentors who rely on it.</p>
        <div class='dn-panel-bullets'>
          <div class='dn-panel-bullet'><svg viewBox="0 0 24 24" fill="none"><polyline points="20 6 9 17 4 12"/></svg><span>Card, Apple Pay, Google Pay, bank transfer, crypto</span></div>
          <div class='dn-panel-bullet'><svg viewBox="0 0 24 24" fill="none"><polyline points="20 6 9 17 4 12"/></svg><span>Instant tax-deductible receipt by email</span></div>
          <div class='dn-panel-bullet'><svg viewBox="0 0 24 24" fill="none"><polyline points="20 6 9 17 4 12"/></svg><span>Option to dedicate your gift in honor of someone</span></div>
        </div>
        <a href="https://donorbox.org/pulseofp3-monthly-scholarship-fund?amount=250" target="_blank" rel="noopener" class='dn-panel-cta'
           data-cta-base="https://donorbox.org/pulseofp3-monthly-scholarship-fund" data-cta="onetime">
          <span class='dn-cta-text'>Donate <span class='dn-cta-amount'>$250</span> on Donorbox</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
        </a>
        <div class='dn-panel-meta'>Powered by Donorbox &middot; Apple Pay &amp; Google Pay supported</div>
      </div>
      <div class='dn-panel-right'>
        <h4>Suggested one-time gift</h4>
        <div class='dn-amount-grid' data-panel="onetime">
          <button type="button" class='dn-amount-chip' data-amount="50">$50<span class='dn-impact'>A named shoutout on our socials</span></button>
          <button type="button" class='dn-amount-chip' data-amount="100">$100<span class='dn-impact'>A personal note from our Founder</span></button>
          <button type="button" class="dn-amount-chip dn-selected" data-amount="250">$250<span class='dn-impact'>Named in our Impact Report</span></button>
          <button type="button" class='dn-amount-chip' data-amount="1000">$1,000<span class='dn-impact'>Spotlight on P3 Patrons Wall</span></button>
          <label class="dn-amount-chip dn-custom">Custom: $<input type="number" min="1" step="1" placeholder="Other" data-custom="onetime"></label>
        </div>
        <div class='dn-benev-logo-row'>
          <span>Gifts of $1,000+ earn your spot on our public Patrons wall.</span>
        </div>
      </div>
    </div>

    <!-- Panel: Workplace (Benevity) -->
    <div class='dn-give-panel' id="panel-workplace">
      <div class='dn-panel-left'>
        <h3>Give through your <span class="dn-accent">workplace</span>.</h3>
        <p class='dn-lede'>Many employers &mdash; Google, Microsoft, Salesforce, and thousands more &mdash; match employee donations 1:1 or even 2:1 through Benevity. Find Pulse of Perseverance in your company's giving portal and double (or triple) your impact.</p>
        <div class='dn-panel-bullets'>
          <div class='dn-panel-bullet'><svg viewBox="0 0 24 24" fill="none"><polyline points="20 6 9 17 4 12"/></svg><span>Corporate matching &mdash; often 1:1 or higher</span></div>
          <div class='dn-panel-bullet'><svg viewBox="0 0 24 24" fill="none"><polyline points="20 6 9 17 4 12"/></svg><span>Payroll deduction &mdash; set it and forget it</span></div>
          <div class='dn-panel-bullet'><svg viewBox="0 0 24 24" fill="none"><polyline points="20 6 9 17 4 12"/></svg><span>Volunteer Time Off (VTO) rewards convertible to grants</span></div>
        </div>
        <a href="mailto:thomas@pulseofp3.org?subject=Workplace%20Giving%20%E2%80%94%20P3%20Match" class='dn-panel-cta'>
          Get help setting this up
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
        </a>
        <div class='dn-panel-meta'>Powered by Benevity &middot; Available in 20,000+ company giving portals</div>
      </div>
      <div class='dn-panel-right'>
        <h4>Search us in your portal</h4>
        <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:16px">
          <div style="font-size:13px;color:var(--dn-light-text);line-height:1.55">Search for <strong style="color:var(--dn-dark)">Pulse of Perseverance Project</strong> or paste our unique identifier below:</div>
          <div class='dn-benev-id' style="text-align:center;padding:14px;font-size:15px">EIN &middot; 82-3649154</div>
          <div style="font-size:12px;color:var(--dn-light-text);text-align:center;margin-top:4px">Chicago, IL &middot; 501(c)(3) nonprofit</div>
        </div>
        <div class='dn-benev-logo-row' style="justify-content:space-between">
          <span style="flex:1">Company not listed?</span>
          <a href="mailto:thomas@pulseofp3.org" style="color:var(--dn-crimson);font-weight:600;font-size:12.5px">We'll help &rarr;</a>
        </div>
        <div class='dn-benev-logo-row dn-thrivent-row' style="margin-top:12px">
          <span><strong style="color:var(--dn-dark)">Thrivent member?</strong> Direct your Choice Dollars to Pulse of Perseverance Project through Thrivent Choice.</span>
        </div>
      </div>
    </div>

  </div>
</section>

<!-- ═══ IMPACT ═══ -->
<section class='dn-impact-section'>
  <div class='dn-impact-inner'>
    <div class='dn-section-header'>
      <span class="dn-section-tag dn-tag-crimson">Your Impact</span>
      <h2>Where every dollar <br class="dn-br-m"><span class="dn-accent">goes to work</span>.</h2>
      <p>89&cent; of every dollar funds programs. Here's the breakdown, in plain English.</p>
    </div>
    <div class='dn-impact-grid'>
      <div class='dn-impact-tile'>
        <div class='dn-impact-tile-photo' style="background-image:url('${IMG_BASE}Scholarships.jpg')"></div>
        <div class='dn-impact-tile-body'>
          <h3>Monthly Scholarships</h3>
          <p><span class="dn-t-long">Every month, we award scholarships directly to students through the P3 app &mdash; no essay gatekeeping, just opportunity.</span><span class="dn-t-short">Awarded every month, straight to students in the P3 app.</span></p>
          <div class='dn-impact-tile-stat'><span class='dn-num'>12+</span> <span class='dn-lbl'>awarded annually</span></div>
        </div>
      </div>
      <div class='dn-impact-tile'>
        <div class='dn-impact-tile-photo' style="background-image:url('${IMG_BASE}Matching.jpg')"></div>
        <div class='dn-impact-tile-body'>
          <h3>Mentor Matching</h3>
          <p><span class="dn-t-long">Your gift covers the vetting, onboarding, and AI-powered smart matching of professional mentors to mentees who need them.</span><span class="dn-t-short">Vetting, onboarding and smart matching for every mentor.</span></p>
          <div class='dn-impact-tile-stat'><span class='dn-num'>1,200<span class='dn-unit'>+</span></span> <span class='dn-lbl'>users matched</span></div>
        </div>
      </div>
      <div class='dn-impact-tile'>
        <div class='dn-impact-tile-photo' style="background-image:url('${IMG_BASE}Mobile-app.jpg'); background-position: center center;"></div>
        <div class='dn-impact-tile-body'>
          <h3>App Infrastructure</h3>
          <p><span class="dn-t-long">The P3 app stays free and forever will. Servers, security, and engineering make the mission run &mdash; and your gift keeps it up.</span><span class="dn-t-short">Servers, security and engineering that keep it free.</span></p>
          <div class='dn-impact-tile-stat'><span class='dn-num'>100%</span> <span class='dn-lbl'>free for students</span></div>
        </div>
      </div>
    </div>
  </div>
</section>

<!-- ═══ OUTCOMES (Nov 28 2026, Thomas; above Trust and floating photos since Nov 30) ═══ -->
<section class='dn-outcomes' id='dn-outcomes'>
  <div class='dn-floats' aria-hidden="true">
    <img class='dn-float' src="${IMG_BASE}float/selfie-2026.webp" alt="" width="240" height="300" loading="lazy" decoding="async">
    <img class='dn-float' src="${IMG_BASE}float/cpr-2025.webp" alt="" width="240" height="180" loading="lazy" decoding="async">
    <img class='dn-float' src="${IMG_BASE}float/scrubs-duo.webp" alt="" width="240" height="300" loading="lazy" decoding="async">
    <img class='dn-float' src="${IMG_BASE}float/two-students.webp" alt="" width="240" height="180" loading="lazy" decoding="async">
    <img class='dn-float' src="${IMG_BASE}float/lecture-2025.webp" alt="" width="240" height="300" loading="lazy" decoding="async">
    <img class='dn-float' src="${IMG_BASE}float/panel.webp" alt="" width="240" height="180" loading="lazy" decoding="async">
    <img class='dn-float' src="${IMG_BASE}float/mentoring-2025.webp" alt="" width="240" height="180" loading="lazy" decoding="async">
    <img class='dn-float' src="${IMG_BASE}float/event-2026.webp" alt="" width="240" height="300" loading="lazy" decoding="async">
  </div>
  <div class='dn-outcomes-inner'>
    <div class='dn-section-header'>
      <span class="dn-section-tag dn-tag-crimson">Outcomes</span>
      <h2>Outcomes you can <span class="dn-accent">see</span>.</h2>
      <p>Students graduating, winning scholarships and stepping into white coats.</p>
    </div>
    <div class='dn-outcomes-strip'>
      <figure class='dn-outcome'><img src="${IMG_BASE}outcome-graduation.webp" alt="A P3 student in cap and gown on graduation day with his mentor" width="480" height="600" loading="lazy"><figcaption>Graduation day</figcaption></figure>
      <figure class='dn-outcome'><img src="${IMG_BASE}outcome-white-coat.webp" alt="A mentor in his white coat beside his mentee in scrubs" width="480" height="600" loading="lazy"><figcaption>Mentor and mentee</figcaption></figure>
      <figure class='dn-outcome'><img src="${IMG_BASE}outcome-gala.webp" alt="A scholarship winner holding her certificate at the P3 scholarship gala" width="480" height="600" loading="lazy"><figcaption>Scholarship gala</figcaption></figure>
      <figure class='dn-outcome'><img src="${IMG_BASE}outcome-coats.webp" alt="A student and a physician in white coats at a white coat ceremony" width="480" height="600" loading="lazy"><figcaption>White coat ceremony</figcaption></figure>
    </div>
  </div>
</section>

<!-- ═══ TRUST ═══ -->
<section class='dn-trust'>
  <div class='dn-trust-inner'>
    <div class='dn-section-header'>
      <span class="dn-section-tag dn-tag-dark">Verified &amp; Transparent</span>
      <h2>Your trust, <span class="dn-accent">independently verified</span>.</h2>
      <p>P3 is a registered 501(c)(3) nonprofit with full transparency across the sector's major accountability platforms.</p>
    </div>
    <div class='dn-trust-grid'>
      <a class='dn-trust-card' href="https://app.candid.org/profile/9676735/pulse-of-perseverance-82-3649154" target="_blank" rel="noopener">
        <div class='dn-trust-logo'><img class='dn-trust-seal' src="${IMG_BASE}candid-seal-platinum-2026.png" alt="Candid Platinum Seal of Transparency 2026" width="76" height="76" loading="lazy"></div>
        <h4>Candid Platinum Seal</h4>
        <p>Candid's highest Seal of Transparency. See our 990, governance, and program results in full detail.</p>
        <span class='dn-trust-link'>View profile <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg></span>
      </a>
      <a class='dn-trust-card' href="mailto:thomas@pulseofp3.org?subject=Benevity%20Workplace%20Giving" rel="noopener">
        <div class='dn-trust-logo'><img src="${IMG_BASE}Benevity.png" alt="Benevity" loading="lazy"></div>
        <h4>Benevity Workplace</h4>
        <p>Accessible through 20,000+ corporate giving portals. Unique identifier: 82-3649154. We'll help you find us.</p>
        <span class='dn-trust-meta'>ID &middot; 82-3649154</span>
      </a>
      <div class='dn-trust-card'>
        <div class='dn-trust-logo'><span class='dn-irs'>IRS <span class='dn-nowrap'>501(c)(3)</span></span></div>
        <h4>Federal Tax-Exempt</h4>
        <p>Your donations are fully tax-deductible to the extent allowed by law. Receipts issued on every gift.</p>
        <span class='dn-trust-meta'>EIN &middot; 82-3649154</span>
      </div>
    </div>
  </div>
</section>

<!-- ═══ IMPACT REPORT (Nov 29 2026) ═══ -->
<section class='dn-report' id='dn-report'>
  <div class='dn-report-inner'>
    <a class='dn-report-cover' href="https://drive.google.com/file/d/1Z4Ut00CNDaDnOla9-gCBinfzL8AKMzG2/view?usp=drive_link" target="_blank" rel="noopener" aria-label="Open the 2026 Impact Report">
      <img src="${IMG_BASE}impact-report-2026-cover.webp" alt="Cover of the P3 Annual Report 2026, Built to launch" width="600" height="777" loading="lazy">
    </a>
    <div class='dn-report-text'>
      <div class='dn-section-header'>
        <span class="dn-section-tag dn-tag-light">Impact Report 2026</span>
        <h2>See what your gifts <span class="dn-accent">made possible</span>.</h2>
        <p>Mentorship, scholarships, student milestones and our financials, all in one report.</p>
      </div>
      <a class='dn-btn-primary' href="https://drive.google.com/file/d/1Z4Ut00CNDaDnOla9-gCBinfzL8AKMzG2/view?usp=drive_link" target="_blank" rel="noopener">
        Download
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v12"/><polyline points="6 11 12 17 18 11"/><line x1="5" y1="20" x2="19" y2="20"/></svg>
      </a>
    </div>
  </div>
</section>

<!-- ═══ PATRONS WALL ═══ -->
<!-- Hidden Dec 2 2026: hidden for now, kept for later. Remove hidden and the display:none style to bring it back. -->
<section class='dn-patrons' id='dn-patrons' hidden style="display:none">
  <div class='dn-patrons-inner'>
    <div class='dn-section-header'>
      <span class="dn-section-tag dn-tag-crimson">Patrons Wall</span>
      <h2>Built with <span class="dn-accent">changemakers like these</span>.</h2>
      <p>Every mentor match, milestone, and scholarship happens because of them.</p>
    </div>

    <div class='dn-patrons-stack'>

      <div class="dn-patron-tier dn-tier-founders">
        <div class='dn-tier-head'>
          <div class='dn-patron-icon' aria-hidden="true">
            <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path d="M3 7l4 4 5-7 5 7 4-4v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7z"/>
              <line x1="3" y1="19" x2="21" y2="19"/>
            </svg>
          </div>
          <span class='dn-tier-name'>Founders Circle</span>
          <span class='dn-tier-amt'>$5,000+</span>
        </div>
        <div class='dn-tier-names'>
          <span class='dn-patron'>Michelle Browder</span> <span class='dn-sep'>&middot;</span> <span class='dn-patron'>Lauren Cox</span> <span class='dn-sep'>&middot;</span> <span class='dn-patron'>Tondra Taylor</span> <span class='dn-sep'>&middot;</span> <span class='dn-patron'>Aubrey Thompson</span>
        </div>
      </div>

      <div class="dn-patron-tier dn-tier-champions">
        <div class='dn-tier-head'>
          <div class='dn-patron-icon' aria-hidden="true">
            <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/>
              <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/>
              <path d="M4 22h16"/>
              <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/>
              <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/>
              <path d="M18 2H6v7a6 6 0 0 0 12 0V2z"/>
            </svg>
          </div>
          <span class='dn-tier-name'>P3 Champions</span>
          <span class='dn-tier-amt'>$1,000+</span>
        </div>
        <div class='dn-tier-names'>
          <span class='dn-patron'>Ronald Andrews</span> <span class='dn-sep'>&middot;</span> <span class='dn-patron'>Paulette Barrett</span> <span class='dn-sep'>&middot;</span> <span class='dn-patron'>Darius Bonton</span> <span class='dn-sep'>&middot;</span> <span class='dn-patron'>Walter Bringaze</span> <span class='dn-sep'>&middot;</span> <span class='dn-patron'>Grant Chavin</span> <span class='dn-sep'>&middot;</span> <span class='dn-patron'>Quanita Crable</span> <span class='dn-sep'>&middot;</span> <span class='dn-patron'>Stephanie Easton</span> <span class='dn-sep'>&middot;</span> <span class='dn-patron'>Ajaji Jackson</span> <span class='dn-sep'>&middot;</span> <span class='dn-patron'>Steffen Lewis</span> <span class='dn-sep'>&middot;</span> <span class='dn-patron'>Kiyan Mehdizadeh</span> <span class='dn-sep'>&middot;</span> <span class='dn-patron'>Geoffrey Mount Varner</span> <span class='dn-sep'>&middot;</span> <span class='dn-patron'>Teshona Nathaniel</span> <span class='dn-sep'>&middot;</span> <span class='dn-patron'>Muddassir Sana</span> <span class='dn-sep'>&middot;</span> <span class='dn-patron'>Matthew Valliere</span> <span class='dn-sep'>&middot;</span> <span class='dn-patron'>Wendell Wilkins</span> <span class='dn-sep'>&middot;</span> <span class='dn-patron'>Chris Williams</span>
        </div>
      </div>

      <div class="dn-patron-tier dn-tier-visionaries">
        <div class='dn-tier-head'>
          <div class='dn-patron-icon' aria-hidden="true">
            <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
            </svg>
          </div>
          <span class='dn-tier-name'>Visionaries</span>
          <span class='dn-tier-amt'>$500+</span>
        </div>
        <div class='dn-tier-names'>
          <span class='dn-patron'>Donald Carson</span> <span class='dn-sep'>&middot;</span> <span class='dn-patron'>Miangel Cody</span> <span class='dn-sep'>&middot;</span> <span class='dn-patron'>Michael Conners</span> <span class='dn-sep'>&middot;</span> <span class='dn-patron'>Edward Gleason</span> <span class='dn-sep'>&middot;</span> <span class='dn-patron'>Kristal J.</span> <span class='dn-sep'>&middot;</span> <span class='dn-patron'>June Jesunathadas</span> <span class='dn-sep'>&middot;</span> <span class='dn-patron'>Cre Johnson</span> <span class='dn-sep'>&middot;</span> <span class='dn-patron'>Greg Madhere</span> <span class='dn-sep'>&middot;</span> <span class='dn-patron'>Anthony Owusu</span> <span class='dn-sep'>&middot;</span> <span class='dn-patron'>Aldric Pace</span> <span class='dn-sep'>&middot;</span> <span class='dn-patron'>Carol Pate</span> <span class='dn-sep'>&middot;</span> <span class='dn-patron'>Renita Rhodes</span> <span class='dn-sep'>&middot;</span> <span class='dn-patron'>Ernst Robinson</span> <span class='dn-sep'>&middot;</span> <span class='dn-patron'>Kaneda Sercye</span> <span class='dn-sep'>&middot;</span> <span class='dn-patron'>Leah Simmons</span> <span class='dn-sep'>&middot;</span> <span class='dn-patron'>Sharis Steib</span> <span class='dn-sep'>&middot;</span> <span class='dn-patron'>Christopher Tyson</span> <span class='dn-sep'>&middot;</span> <span class='dn-patron'>James A. Washington III</span> <span class='dn-sep'>&middot;</span> <span class='dn-patron'>Parker (Matt) Word</span>
        </div>
      </div>

    </div>

    <div class='dn-patrons-cta'>
      Want your name here? <a href="#dn-give-now">Become a patron with $500+ &rarr;</a>
    </div>
  </div>
</section>


<!-- ═══ OTHER WAYS ═══ -->
<!-- Hidden Nov 28 2026 (Thomas): no interest in these routes all year; kept for later. -->
<section class='dn-other-ways' hidden style="display:none">
  <div class='dn-other-ways-inner'>
    <div class='dn-section-header'>
      <span class="dn-section-tag dn-tag-light">Beyond the usual</span>
      <h2>Other <span class="dn-accent" style="color:var(--dn-crimson)">ways to give</span>.</h2>
      <p>For donors who want to build something lasting &mdash; or multiply their impact through partnership.</p>
    </div>
    <div class='dn-other-grid'>
      <div class='dn-other-card'>
        <div class='dn-other-icon'><svg viewBox="0 0 24 24"><path d="M12 2L15 8.5 22 9.5 17 14.5 18 21.5 12 18 6 21.5 7 14.5 2 9.5 9 8.5 12 2z"/></svg></div>
        <h3>Named Scholarships</h3>
        <p>Fund a named award in perpetuity. Your legacy, a mentee's launchpad. Starting at $5,000 per scholarship year.</p>
        <a href="mailto:thomas@pulseofp3.org?subject=Named%20Scholarship%20Inquiry" class='dn-other-link'>
          Start the conversation
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
        </a>
      </div>
      <div class='dn-other-card'>
        <div class='dn-other-icon'><svg viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg></div>
        <h3>Legacy &amp; Planned Giving</h3>
        <p>Include P3 in your will, trust, or donor-advised fund. We'll work with your financial advisor to structure impact that outlasts you.</p>
        <a href="mailto:thomas@pulseofp3.org?subject=Legacy%20Giving%20Inquiry" class='dn-other-link'>
          Request planning guide
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
        </a>
      </div>
      <div class='dn-other-card'>
        <div class='dn-other-icon'><svg viewBox="0 0 24 24"><path d="M3 3h18v18H3z"/><path d="M3 9h18M9 21V9"/></svg></div>
        <h3>Corporate Partnerships</h3>
        <p>Stock gifts, multi-year sponsorships, cause-marketing campaigns, and CSR co-branding. Let's build something big together.</p>
        <a href="mailto:thomas@pulseofp3.org?subject=Corporate%20Partnership%20Inquiry" class='dn-other-link'>
          Talk to our COO
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
        </a>
      </div>
    </div>
  </div>
</section>

<!-- ═══ FOOTER (mirrors FS page .p3-footer structure exactly — Webflow global CSS styles it) ═══ -->
<section class='p3-footer'>
  <div class='p3-footer-grid'>
    <div class='p3-footer-brand'>
      <img class='p3-footer-logo' src="https://cdn.prod.website-files.com/69b02f65f0068e9fb16f09f7/69b02f65f0068e9fb16f0df1_P3%20Logo.svg" loading="lazy" alt="P3 - Pulse of Perseverance">
      <p class='p3-footer-tagline'>Unlocking life-changing opportunities for young visionaries. Free on iOS &amp; Android.</p>
      <p class='p3-footer-location'>Chicago, IL &middot; Founded 2018</p><a href="https://www.pulseofp3.org/about/contact" class="p3-footer-link p3-footer-contact" style="align-self:flex-start">Contact Us</a>
    </div>
    <div class="p3-footer-col">
      <h4 class="p3-footer-col-title">Platform</h4>
      <a class="p3-footer-link" href="https://www.pulseofp3.org/for-students">For Students</a>
      <a class="p3-footer-link" href="https://enterprise.pulseofp3.org/overview">For Institutions</a>
      <a class="p3-footer-link" href="https://www.pulseofp3.org/for-mentors">For Mentors</a>
      <a class="p3-footer-link" href="https://www.pulseofp3.org/scholarships">Scholarships</a>
    </div>
    <div class="p3-footer-col">
      <h4 class="p3-footer-col-title">About</h4>
      <a class="p3-footer-link" href="https://www.pulseofp3.org/about/about">Our Story</a>
      <a class="p3-footer-link" href="https://www.pulseofp3.org/about/about#team">Team</a>
      <a class="p3-footer-link" href="https://drive.google.com/file/d/1Z4Ut00CNDaDnOla9-gCBinfzL8AKMzG2/view?usp=drive_link" target="_blank" rel="noopener">Annual Report</a>
      <a class="p3-footer-link" href="/about/about#press">Press</a>
    </div>
    <div class="p3-footer-col">
      <h4 class="p3-footer-col-title">Connect</h4>
      <a class="p3-footer-link" href="https://www.instagram.com/pulseofp3/" target="_blank" rel="noopener">Instagram</a>
      <a class="p3-footer-link" href="https://www.linkedin.com/company/pulseofperseverance/" target="_blank" rel="noopener">LinkedIn</a>
      <a class="p3-footer-link" href="https://www.youtube.com/@PulseofPerseverance" target="_blank" rel="noopener">YouTube</a>
      <a class="p3-footer-link" href="https://www.pulseofp3.org/donate">Donate</a>
    </div>
  </div>
  <div class='p3-footer-bottom' style="display:flex;justify-content:center;align-items:center;gap:4px;padding-top:24px;flex-wrap:wrap;">
    <p style="margin:0;color:rgba(255,255,255,0.4);font-size:12px;">&copy; 2026 Pulse of Perseverance Project. All rights reserved.</p>
    <a href="https://www.pulseofp3.org/app-terms-conditions" class="p3-footer-link" style="font-size:12px;text-decoration:underline;color:rgba(255,255,255,0.4);">Terms &amp; Policies</a>
  </div>
</section>
`;
  document.body.appendChild(root);

  // ═══ 4b. RE-PARENT NAV + OVERLAY + FOOTER OUT OF #dn-root ═══
  // CRITICAL: FS/FM inject .p3-nav / .pp-mob-overlay / .p3-footer as SIBLINGS of #fm-root
  // (direct children of body). Donate originally nested them INSIDE #dn-root, which made
  // them inherit #dn-root's `font-family: 'Plus Jakarta Sans'; line-height: 1.6` instead of body's
  // Webflow-site-level `font-family: Satoshi; line-height: 30.006px`. Result: visibly
  // thinner fonts, shorter nav, footer misalignment vs FS. Moving them to body-level
  // siblings gives them the correct Webflow inheritance chain and makes nav/footer
  // pixel-identical to FS.
  (function reparent() {
    var _nav = root.querySelector('#p3nav');
    var _ovr = root.querySelector('#pp-mob-overlay');
    var _ftr = root.querySelector('.p3-footer');
    if (_nav) document.body.insertBefore(_nav, root);
    if (_ovr) document.body.insertBefore(_ovr, root);
    if (_ftr) document.body.appendChild(_ftr);
  })();

  // ═══ 5b. PHONES (Nov 29 2026) ═══
  // Sticky Give Now bar: shown once the hero's buttons are off screen, hidden while the give section or the footer is on screen.
  (function mobileGiveBar() {
    var bar = root.querySelector('.dn-mgive');
    var btn = bar && bar.querySelector('a');
    var heroCta = root.querySelector('.dn-hero-actions');
    var give = root.querySelector('#dn-give-now');
    var foot = document.querySelector('.p3-footer');
    if (!bar || !btn || !heroCta || !give || !('IntersectionObserver' in window)) return;
    var seen = { hero: true, give: false, foot: false };
    function apply() {
      var show = !seen.hero && !seen.give && !seen.foot;
      bar.classList.toggle('dn-show', show);
      bar.setAttribute('aria-hidden', show ? 'false' : 'true');
      btn.tabIndex = show ? 0 : -1;
    }
    var io = new IntersectionObserver(function(entries) {
      entries.forEach(function(e) {
        seen[e.target === heroCta ? 'hero' : e.target === give ? 'give' : 'foot'] = e.isIntersecting;
      });
      apply();
    });
    io.observe(heroCta); io.observe(give); if (foot) io.observe(foot);
  })();

  // Links to the give section: on phones, land with the payment tabs just under the fixed bar; and honour
  // /donate#dn-give-now on arrival (campaign links), which the browser cannot do itself because this page is injected after load.
  (function giveAnchors() {
    var give = root.querySelector('#dn-give-now');
    if (!give) return;
    var phone = window.matchMedia ? window.matchMedia('(max-width: 768px)') : null;
    var still = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    var tabs = root.querySelector('.dn-give-tabs');
    function goGive(smooth) {
      var nav = document.querySelector('.p3-nav'), navH = nav ? nav.offsetHeight : 64;
      // Phones land on the tabs, so the amounts and the Give button fit the first screen; wider screens on the section.
      var onPhone = phone && phone.matches && tabs;
      var y = (onPhone ? tabs : give).getBoundingClientRect().top + window.pageYOffset - navH + (onPhone ? -14 : 28);
      window.scrollTo({ top: Math.max(0, y), behavior: smooth && !(still && still.matches) ? 'smooth' : 'auto' });
    }
    root.querySelectorAll('a[href="#dn-give-now"]').forEach(function(a) {
      a.addEventListener('click', function(e) {
        if (!phone || !phone.matches) return;
        e.preventDefault(); e.stopPropagation();
        goGive(true);
        if (history.replaceState) history.replaceState(null, '', '#dn-give-now');
      });
    });
    if (location.hash === '#dn-give-now') setTimeout(function() { goGive(false); }, 60);
  })();

  // Links to the Outcomes section (hero "See the Outcomes", Nov 30 2026): land with the section tag just under the fixed bar.
  (function outcomesAnchors() {
    var sec = root.querySelector('#dn-outcomes');
    if (!sec) return;
    var still = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    function goOutcomes(smooth) {
      var nav = document.querySelector('.p3-nav'), navH = nav ? nav.offsetHeight : 64;
      var y = sec.getBoundingClientRect().top + window.pageYOffset - navH + 8;
      window.scrollTo({ top: Math.max(0, y), behavior: smooth && !(still && still.matches) ? 'smooth' : 'auto' });
    }
    root.querySelectorAll('a[href="#dn-outcomes"]').forEach(function(a) {
      a.addEventListener('click', function(e) {
        e.preventDefault(); e.stopPropagation();
        goOutcomes(true);
        if (history.replaceState) history.replaceState(null, '', '#dn-outcomes');
      });
    });
    if (location.hash === '#dn-outcomes') setTimeout(function() { goOutcomes(false); }, 60);
  })();

  // In-app browsers (Instagram, Facebook, Messenger, LinkedIn, TikTok, Snapchat, X): they have no tabs, and some drop or
  // misroute target=_blank. Open the giving pages and other links in the same view so Back returns here.
  (function inAppLinks() {
    var ua = navigator.userAgent || '';
    if (!/Instagram|FBAN|FBAV|FB_IAB|FBIOS|Messenger|LinkedInApp|musical_ly|TikTok|BytedanceWebview|Bytedance|Snapchat|Twitter/i.test(ua)) return;
    root.querySelectorAll('a[target="_blank"]').forEach(function(a) { a.removeAttribute('target'); });
  })();

  // ═══ 5. BEHAVIOR ═══
  // Nav scroll darken (matches FS: toggle .scrolled on .p3-nav at scrollY>50)
  var navEl = document.querySelector('.p3-nav');
  window.addEventListener('scroll', function() {
    if (navEl) navEl.classList.toggle('scrolled', window.scrollY > 50);
  });

  // Hamburger toggle (matches FS exactly: id="hamburger", id="pp-mob-overlay", .open class)
  var hamburger = document.getElementById('hamburger');
  var mobOverlay = document.getElementById('pp-mob-overlay');
  if (hamburger && mobOverlay) {
    hamburger.addEventListener('click', function() {
      hamburger.classList.toggle('open');
      mobOverlay.classList.toggle('open');
      document.body.style.overflow = mobOverlay.classList.contains('open') ? 'hidden' : '';
    });
    mobOverlay.querySelectorAll('a').forEach(function(a) {
      a.addEventListener('click', function() {
        hamburger.classList.remove('open');
        mobOverlay.classList.remove('open');
        document.body.style.overflow = '';
      });
    });
  }

  // Give tabs
  var tabs = root.querySelectorAll('.dn-give-tab');
  var panels = root.querySelectorAll('.dn-give-panel');
  tabs.forEach(function(tab) {
    tab.addEventListener('click', function() {
      var key = tab.dataset.tab;
      tabs.forEach(function(t) {
        var active = t.dataset.tab === key;
        t.classList.toggle('dn-active', active);
        t.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      panels.forEach(function(p) {
        p.classList.toggle('dn-active', p.id === 'panel-' + key);
      });
    });
  });

  // Amount chip selection → drive CTA URL + label
  // Handles both Donorbox bases:
  //   Monthly  → https://donorbox.org/pulseofp3-monthly-scholarship-fund?default_interval=m  (+ &amount=X)
  //   One-time → https://donorbox.org/pulseofp3-monthly-scholarship-fund                     (+ ?amount=X)
  // The joiner (? vs &) is auto-detected below based on whether the base already has a query.
  function updateCta(panelKey, amount) {
    amount = parseInt(amount, 10);
    if (!amount || amount < 1) return;
    var cta = root.querySelector('.dn-panel-cta[data-cta="' + panelKey + '"]');
    if (!cta) return;
    var base = cta.getAttribute('data-cta-base');
    var joiner = base.indexOf('?') !== -1 ? '&' : '?';
    cta.href = base + joiner + 'amount=' + amount;
    var label = cta.querySelector('.dn-cta-amount');
    if (label) label.textContent = '$' + amount;
  }

  root.querySelectorAll('.dn-amount-grid').forEach(function(grid) {
    var panelKey = grid.dataset.panel;
    var chips = grid.querySelectorAll('.dn-amount-chip');
    var customInput = grid.querySelector('.dn-amount-chip.dn-custom input');

    chips.forEach(function(chip) {
      if (chip.tagName === 'BUTTON' && chip.dataset.amount) {
        chip.addEventListener('click', function() {
          chips.forEach(function(c) { c.classList.remove('dn-selected'); });
          chip.classList.add('dn-selected');
          if (customInput) customInput.value = '';
          updateCta(panelKey, chip.dataset.amount);
        });
      }
    });

    if (customInput) {
      var customLabel = customInput.closest('.dn-amount-chip.dn-custom');
      customInput.addEventListener('focus', function() {
        chips.forEach(function(c) { c.classList.remove('dn-selected'); });
        customLabel.classList.add('dn-selected');
      });
      customInput.addEventListener('input', function() {
        var v = parseInt(customInput.value, 10);
        if (v && v > 0) {
          chips.forEach(function(c) { c.classList.remove('dn-selected'); });
          customLabel.classList.add('dn-selected');
          updateCta(panelKey, v);
        }
      });
    }
  });

})();

/* p3-rail:start */
/* p3-rail v1.3 (Nov 12 2026). Source: Website Folder/site-chrome/rail.js, applied by apply-rail.py.
   Safari paints its own chrome in the page's body background colour: the side rail on a folded
   iPhone Duo, the bars on other iPhones, the overscroll area. The body was white, so a maroon
   hero looked cut off beside a white rail. This keeps the body colour in step with the sections
   at the right edge of the view, so the rail continues the page. Touch devices only. Nothing the
   visitor sees inside the page changes: body children that relied on the white body get it
   as their own background first.
   v1.1: the colour BLENDS between two sections as their boundary crosses the middle half of the
   view (it used to flip at the midpoint), and the first colour fades in as soon as the hero
   lands. Measured on the Duo: Safari's rail follows per-frame changes and CSS transitions in
   step with the page.
   v1.2: understands a preset first-paint colour (see sync).
   v1.3: forces a 1px repaint with each colour change so Safari applies it at once (see sync). */
(function () {
  if (window.__p3Rail) return;
  window.__p3Rail = 1;
  if (!window.matchMedia || !window.matchMedia('(pointer: coarse)').matches) return;
  if (!document.elementsFromPoint) return;
  var MEDIA = [50, 18, 28, 1]; // behind a full-bleed photo or video: the heroes' dark maroon
  var FADE = 'background-color .35s ease';
  var orig = null, last = '', queued = false, scrolled = false, canFade = null, ping = null;
  var cache = typeof WeakMap === 'function' ? new WeakMap() : null;

  function parse(c) {
    var m = /rgba?\(([^)]+)\)/.exec(c || '');
    if (!m) return null;
    var p = m[1].split(/[\s,\/]+/).filter(Boolean).map(parseFloat);
    if (p.length < 3 || isNaN(p[0])) return null;
    return [p[0], p[1], p[2], p.length > 3 && !isNaN(p[3]) ? p[3] : 1];
  }
  function gradient(layer) {
    var stops = layer.match(/rgba?\([^)]+\)/g);
    if (!stops) return null;
    var r = 0, g = 0, b = 0, a = 0, n = 0;
    for (var i = 0; i < stops.length; i++) {
      var c = parse(stops[i]);
      if (!c) continue;
      r += c[0] * c[3]; g += c[1] * c[3]; b += c[2] * c[3]; a += c[3]; n++;
    }
    if (!n || a === 0) return null;
    return [r / a, g / a, b / a, a / n];
  }
  // background-image is a comma list of layers, top first; split it outside parentheses.
  function split(img) {
    var out = [], depth = 0, start = 0;
    for (var i = 0; i < img.length; i++) {
      var ch = img.charAt(i);
      if (ch === '(') depth++;
      else if (ch === ')') depth--;
      else if (ch === ',' && depth === 0) { out.push(img.slice(start, i)); start = i + 1; }
    }
    out.push(img.slice(start));
    return out;
  }
  // One element's paint, top first. MEDIA marks a full-bleed photo or video.
  function layersOf(el, vw) {
    if (cache) { var hit = cache.get(el); if (hit) return hit; }
    var cs = getComputedStyle(el), out = [];
    if (cs.visibility !== 'hidden' && parseFloat(cs.opacity) >= 0.05) {
      var wide = el.getBoundingClientRect().width >= vw * 0.9;
      var tag = el.tagName;
      if (tag === 'IMG' || tag === 'VIDEO' || tag === 'CANVAS' || tag === 'PICTURE') {
        if (wide) out.push(MEDIA);
      } else {
        var img = cs.backgroundImage || 'none';
        if (img !== 'none') {
          var parts = split(img);
          for (var i = 0; i < parts.length; i++) {
            if (parts[i].indexOf('gradient') !== -1) { var gr = gradient(parts[i]); if (gr) out.push(gr); }
            else if (parts[i].indexOf('url(') !== -1 && wide) out.push(MEDIA);
          }
        }
        var bg = parse(cs.backgroundColor);
        if (bg && bg[3] > 0.02) out.push(bg);
      }
    }
    if (cache) cache.set(el, out);
    return out;
  }
  // The colour at the right edge of the view, y px down.
  function colourAt(y, vw) {
    var stack = document.elementsFromPoint(vw - 3, Math.round(y));
    var layers = [], base = [orig[0], orig[1], orig[2]], done = false;
    for (var i = 0; i < stack.length && !done; i++) {
      var el = stack[i];
      if (el === document.body || el === document.documentElement) break;
      var ls = layersOf(el, vw);
      for (var j = 0; j < ls.length; j++) {
        if (ls[j] === MEDIA) {
          // A photo under a mostly opaque wash reads as the wash; otherwise as the heroes' maroon.
          var cov = 0, acc = [0, 0, 0];
          for (var m = layers.length - 1; m >= 0; m--) {
            var t = layers[m], ta = Math.min(1, t[3]);
            acc = [t[0] * ta + acc[0] * (1 - ta), t[1] * ta + acc[1] * (1 - ta), t[2] * ta + acc[2] * (1 - ta)];
            cov = ta + cov * (1 - ta);
          }
          base = cov >= 0.6 ? [acc[0] / cov, acc[1] / cov, acc[2] / cov] : [MEDIA[0], MEDIA[1], MEDIA[2]];
          done = true; break;
        }
        layers.push(ls[j]);
        if (ls[j][3] >= 0.98) { done = true; break; }
      }
    }
    var c = base;
    for (var k = layers.length - 1; k >= 0; k--) {
      var l = layers[k], a = Math.min(1, l[3]);
      c = [l[0] * a + c[0] * (1 - a), l[1] * a + c[1] * (1 - a), l[2] * a + c[2] * (1 - a)];
    }
    return c;
  }
  function near(a, b) { return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) < 9; }
  // Blend the section above with the section below while their boundary crosses the middle half.
  function sample() {
    var vw = window.innerWidth, vh = window.innerHeight;
    var y1 = vh * 0.25, y2 = vh * 0.75;
    var c1 = colourAt(y1, vw), c2 = colourAt(y2, vw), c = c1;
    if (!near(c1, c2)) {
      var lo = y1, hi = y2;
      for (var i = 0; i < 6; i++) {
        var mid = (lo + hi) / 2;
        if (near(colourAt(mid, vw), c1)) lo = mid; else hi = mid;
      }
      var t = (y2 - (lo + hi) / 2) / (y2 - y1);
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      t = t * t * (3 - 2 * t);
      c = [c1[0] + (c2[0] - c1[0]) * t, c1[1] + (c2[1] - c1[1]) * t, c1[2] + (c2[2] - c1[2]) * t];
    }
    return 'rgb(' + Math.round(c[0]) + ', ' + Math.round(c[1]) + ', ' + Math.round(c[2]) + ')';
  }
  // Body children that showed the body's own colour keep it once the body starts changing.
  function guard() {
    var kids = document.body.children, fill = 'rgb(' + orig[0] + ', ' + orig[1] + ', ' + orig[2] + ')';
    for (var i = 0; i < kids.length; i++) {
      var el = kids[i];
      if (el.__p3RailSeen) continue;
      var tag = el.tagName;
      if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'LINK' || tag === 'NOSCRIPT') continue;
      var cs = getComputedStyle(el);
      if (cs.display === 'none') continue;
      el.__p3RailSeen = 1;
      if (cs.position === 'fixed' || cs.position === 'absolute' || cs.position === 'sticky') continue;
      var bg = parse(cs.backgroundColor);
      if ((!bg || bg[3] < 0.02) && (cs.backgroundImage || 'none') === 'none') el.style.backgroundColor = fill;
    }
  }
  function sync() {
    var byScroll = scrolled;
    queued = false; scrolled = false;
    var body = document.body;
    if (!body) return;
    if (!orig) {
      var bcs = getComputedStyle(body), o = parse(bcs.backgroundColor);
      // v1.2: a page may preset the body colour for its first paint, before this file arrives
      // (<style id="p3-rail-initial"> in the page's Webflow head code). The body's computed colour
      // is then the hero's, not the page's base, so the base stays the white every page had.
      var preset = document.getElementById('p3-rail-initial');
      orig = !preset && o && o[3] > 0.5 ? [Math.round(o[0]), Math.round(o[1]), Math.round(o[2])] : [255, 255, 255];
      // Fade only if the page has no transition of its own on the body.
      canFade = !/[1-9]/.test(bcs.transitionDuration || '0s');
    }
    guard();
    var c = sample();
    if (c === last) return;
    last = c;
    // Scrolling drives the colour frame by frame; anything else (load, late content, rotation) fades.
    if (canFade) body.style.transition = byScroll ? 'none' : FADE;
    body.style.backgroundColor = c;
    // v1.3: Safari only picks the new body colour up with the page's next paint. With nothing else
    // repainting, the rail trailed the scroll by 0.1-0.3s in uneven steps (measured on the Duo from
    // a screen recording). Recolouring a 1px, near-transparent fixed element forces that paint, and
    // the rail then follows within a frame or two.
    if (!ping) {
      ping = document.createElement('div');
      ping.setAttribute('aria-hidden', 'true');
      ping.style.cssText = 'position:fixed;left:0;bottom:0;width:1px;height:1px;opacity:.02;pointer-events:none;z-index:2147483000';
      // On <html>, not <body>: the bundles hide every body child that is not their own root.
      document.documentElement.appendChild(ping);
    }
    ping.style.backgroundColor = c;
  }
  function queue(e) {
    if (e && e.type === 'scroll') scrolled = true;
    if (!queued) { queued = true; (window.requestAnimationFrame || setTimeout)(sync); }
  }
  function reset() { if (cache) cache = new WeakMap(); queue(); }
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', reset);
  window.addEventListener('load', reset);
  document.addEventListener('DOMContentLoaded', queue);
  [0, 300, 900, 2000, 4000].forEach(function (t) { setTimeout(reset, t); });
  // The hero is injected a moment after this runs: pick its colour up the frame it lands.
  if (window.MutationObserver) {
    var start = function () {
      if (!document.body) return;
      var mo = new MutationObserver(reset);
      mo.observe(document.body, { childList: true, subtree: true });
      mo.observe(document.body, { attributes: true, attributeFilter: ['class'] }); // the bundles reveal the page by a body class
      setTimeout(function () { mo.disconnect(); }, 8000);
    };
    if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
  }
  queue();
})();
/* p3-navwide v1 (Nov 12 2026). Source: Website Folder/site-chrome/navwide.js, applied with rail.js
   by apply-rail.py. The full navigation (logo, four links, Enterprise and Login) needs 780px, but
   every page switched to the menu button at 991px. An open iPhone Duo is 951px wide in Safari, so
   it got the phone menu on a tablet-wide screen. From 860 to 991px the full bar now shows. The
   selectors out-rank the nav spec's and the pages' own 991px rules, whatever order the styles load in. */
(function () {
  if (window.__p3NavWide) return;
  window.__p3NavWide = 1;
  var css = '@media (min-width: 860px) and (max-width: 991px) {' +
    'html body .p3-nav .p3-nav-links, html body .p3-nav .p3-nav-actions { display: flex !important; }' +
    'html body .p3-nav .pp-mob-menu { display: none !important; }' +
    'html body .p3-nav { padding: 16px 32px !important; height: auto !important; }' +
    '}';
  var st = document.createElement('style');
  st.id = 'p3-nav-wide';
  st.textContent = css;
  (document.head || document.documentElement).appendChild(st);
})();
/* p3-phone v1 (Nov 29 2026). Source: Website Folder/site-chrome/phone.js, applied with rail.js, navwide.js and
   seasonal-strip/strip.js by apply-rail.py (inside the p3-rail block of the nine public-page bundles).
   Phones and small tablets: a page's pair of call-to-action buttons sits side by side instead of stacked
   (Thomas, Nov 29 2026: "most pages ... except for the home page"). Each pair is named by its page's own row
   class, so the homepage (not listed) keeps its stacked buttons. The rules carry !important because the pages
   stack these rows with their own, sometimes id-scoped, rules; nothing outside these rows is touched.
   Labels never wrap: the buttons share the row equally while their labels fit, and a longer label takes the
   room it needs. */
(function () {
  if (window.__p3Phone) return;
  window.__p3Phone = 1;
  var ROWS = [
    '.fm-hero-buttons',          // /for-students, /for-mentors: hero
    '#ab-root .ab-hero-buttons', // /about: hero
    '#ab-root .cta-buttons',     // /about: closing call to action
    '.sch-hero-buttons',         // /scholarships: hero
    '.wa-hero-cta-row',          // /platform: hero
    '#dn-root .dn-hero-actions'  // /donate: hero
  ];
  var row = ROWS.map(function (r) { return 'html body ' + r; }).join(', ');
  var btn = ROWS.map(function (r) { return 'html body ' + r + ' > a, html body ' + r + ' > button'; }).join(', ');
  var css = '@media (max-width: 768px) {' +
    row + ' { display: flex !important; flex-direction: row !important; flex-wrap: nowrap !important; align-items: stretch !important; justify-content: center !important; gap: 10px !important; width: 100% !important; max-width: 440px !important; margin-left: auto !important; margin-right: auto !important; }' +
    btn + ' { flex: 1 1 0 !important; min-width: max-content !important; width: auto !important; margin: 0 !important; padding-left: 14px !important; padding-right: 14px !important; font-size: clamp(12.5px, 3.6vw, 14px) !important; white-space: nowrap !important; justify-content: center !important; text-align: center !important; }' +
    '}';
  var st = document.createElement('style');
  st.id = 'p3-phone';
  st.textContent = css;
  (document.head || document.documentElement).appendChild(st);
})();
/* p3-season v3 (Nov 29 2026). Source: Website Folder/site-chrome/seasonal-strip/strip.js, applied with rail.js
   and navwide.js by ../apply-rail.py (inside the p3-rail block of the nine public-page bundles).
   A seasonal band above the page: at both ends, small ridges and Christmas trees that shrink toward the middle,
   and holiday lights that climb off the top edge before the message, so the middle holds only the words, one line of copy with a link. It bleeds into the page: snow and icicles hang off its
   left and right ends, and flakes fall from it over the top of the page and fade out. Snow and lights are
   still for visitors who turn motion off. The fixed .p3-nav rides just below it and returns to the top once
   the strip has scrolled away. The X hides it for the rest of the browser tab (reloads included); a new tab
   shows it again (Thomas, Nov 29: keep it that way).
   Shows by Chicago date (PLAN at the bottom): Giving Tuesday through Dec 1, holidays Dec 2 to Dec 31, then
   nothing. ?p3season=gt|holiday|mentor|off forces a phase for checking.
   P3Season.mount({ look, phase, force }) draws it on demand (the mock-up scripts use this). */
(function () {
  if (window.P3Season) return;
  var MSG = {
    gt: { k: "This Giving Tuesday,", t: "unlock opportunity for a young visionary.", cta: "Give today", href: "https://www.pulseofp3.org/donate", m: ["Giving Tuesday:", "unlock opportunity"] },
    holiday: { k: "Happy holidays from P3.", t: "Unlock opportunity for a young visionary.", cta: "Give by Dec 31", href: "https://www.pulseofp3.org/donate", m: ["Happy holidays from P3.", "Give by Dec 31"] },
    mentor: { k: "January is National Mentoring Month.", t: "Share what you know with a student.", cta: "Become a mentor", href: "https://www.pulseofp3.org/for-mentors", m: ["National Mentoring Month:", "become a mentor"] }
  };
  var LOOK = {
    night: { bg: "linear-gradient(90deg,#0f1029 0%,#221636 50%,#0f1029 100%)", ink: "rgba(255,255,255,.88)", k: "#F5C56B", cta: "#fff", far: "#4c5486", near: "#7c2238", nearS: "#4a1424", snow: "#f6f5fd", pine: "#1f5a48", pine2: "#143c30", flake: "#fff", x: "rgba(255,255,255,.7)", line: "rgba(255,255,255,.08)" },
    snow: { bg: "linear-gradient(90deg,#fbf3ee 0%,#fdf8f5 50%,#f4eef3 100%)", ink: "#5E4A4F", k: "#B82E2E", cta: "#2B0A14", far: "#e6d3dc", near: "#93374b", nearS: "#5f1b2c", snow: "#ffffff", pine: "#1f5a48", pine2: "#143c30", flake: "#e0c9d3", x: "rgba(43,10,20,.55)", line: "rgba(43,10,20,.08)" }
  };
  function rng(s) { return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

  // Ridges at BOTH ends, like the icicles: tallest at the edge, shrinking to nothing `reach` px in, so the middle
  // stays clear for the message (Thomas, Nov 29: "natural ridges on both ends, and keep the Christmas trees").
  // Two ranges (far, near), the near one with its shaded side and snow on the taller peaks; a decorated tree
  // and a few pines on each side. Drawn for the strip's width; `reach` comes from the room beside the message.
  function ridges(W, reach, L) {
    if (reach < 60) return "";
    var r = rng(31), out = "", defs = "";
    function hAt(d, k) { return k * Math.pow(Math.max(0, 1 - d / reach), 1.15); }
    function sky(k, s0, s1, off) {
      var pts = [[-12, hAt(0, k) * 0.9, false]], d = off, peak = true;
      while (d < reach) { pts.push([d, hAt(d, k) * (peak ? 0.86 + r() * 0.22 : 0.42 + r() * 0.18), peak]); d += s0 + r() * (s1 - s0); peak = !peak; }
      pts.push([reach + 12, 0, false]);
      return pts;
    }
    function pine(x, h, col) {
      var w = h * 0.56, f = function (n) { return n.toFixed(1); };
      return '<path d="M' + f(x - w / 2) + ',44 L' + f(x) + ',' + f(44 - h * 0.66) + ' L' + f(x + w / 2) + ',44 Z M' + f(x - w * 0.36) + ',' + f(44 - h * 0.4) + ' L' + f(x) + ',' + f(44 - h) + ' L' + f(x + w * 0.36) + ',' + f(44 - h * 0.4) + ' Z" fill="' + col + '"/>' +
        '<path d="M' + f(x) + ',' + f(44 - h) + ' L' + f(x + w * 0.17) + ',' + f(44 - h * 0.76) + ' L' + f(x + w * 0.05) + ',' + f(44 - h * 0.8) + ' L' + f(x - w * 0.04) + ',' + f(44 - h * 0.72) + ' L' + f(x - w * 0.17) + ',' + f(44 - h * 0.78) + ' Z" fill="' + L.snow + '"/>';
    }
    function dressed(x) {
      return '<g transform="translate(' + (x - 45).toFixed(1) + ',4.400) scale(.9)"><path d="M48,44 L48,40 L39,40 L45.500,32 L41,32 L46.500,24.500 L43.500,24.500 L50,14 L56.500,24.500 L53.500,24.500 L59,32 L54.500,32 L61,40 L52,40 L52,44 Z" fill="' + L.pine + '"/>' +
        '<path d="M50,14 L53,19 L51,18.300 L50,20 L48.600,18.600 L47,19.200 Z" fill="' + L.snow + '"/>' +
        '<path d="M44.500,27 Q50,31 56,26.500 M42.500,35 Q50,39.500 58.500,34" fill="none" stroke="#F5C56B" stroke-width=".7" opacity=".8"/>' +
        '<circle cx="46" cy="28.300" r="1.300" fill="#FF4F45"/><circle cx="50.500" cy="29.200" r="1.300" fill="#fff"/><circle cx="54.500" cy="27.600" r="1.300" fill="#FFE08A"/><circle cx="44.500" cy="36.300" r="1.300" fill="#FFE08A"/><circle cx="49" cy="37.600" r="1.300" fill="#4FD08A"/><circle cx="53.500" cy="37.200" r="1.300" fill="#FF4F45"/><circle cx="57" cy="35.400" r="1.300" fill="#fff"/>' +
        '<circle cx="50" cy="12.500" r="6" fill="#FFE08A" opacity=".22"/><path d="M50,8.500 L51.100,11.200 L54,11.400 L51.800,13.300 L52.500,16.100 L50,14.600 L47.500,16.100 L48.200,13.300 L46,11.400 L48.900,11.200 Z" fill="#F5C56B"/></g>';
    }
    // trees per side, as [distance from the edge, height] ("x" = the decorated tree, placed between two bulbs where
    // the lights have climbed above its star). The right side keeps 10-40px from the edge clear: the close button.
    var TREES = { "1": [[8, 20], [24, 14], [52, 12], [110, "x"], [140, 9], [164, 7]], "-1": [[5, 13], [48, 14], [64, 11], [110, "x"], [140, 9], [166, 7]] };
    [1, -1].forEach(function (sg) {
      var X = function (d) { return sg > 0 ? d : W - d; }, f = function (n) { return n.toFixed(1); };
      var shape = function (pts) { return "M" + f(X(-12)) + ",44 " + pts.map(function (p) { return "L" + f(X(p[0])) + "," + f(44 - p[1]); }).join(" ") + " Z"; };
      var far = sky(30, 26, 40, 14), near = sky(24, 20, 32, 4), id = "p3s-n" + (sg > 0 ? "l" : "r"), idf = id + "f";
      defs += '<clipPath id="' + id + '"><path d="' + shape(near) + '"/></clipPath><clipPath id="' + idf + '"><path d="' + shape(far) + '"/></clipPath>';
      var cap = function (P, h, k) { var c = 3 + h * 0.2 * k, w = 2.5 + h * 0.22 * k; return "M" + f(P[0]) + "," + f(P[1] - 0.5) + " L" + f(P[0] + w) + "," + f(P[1] + c * 0.85) + " L" + f(P[0] + w * 0.45) + "," + f(P[1] + c * 0.6) + " L" + f(P[0] + w * 0.1) + "," + f(P[1] + c) + " L" + f(P[0] - w * 0.35) + "," + f(P[1] + c * 0.55) + " L" + f(P[0] - w * 0.8) + "," + f(P[1] + c * 0.85) + " Z "; };
      var fc = "";
      far.forEach(function (p) { if (p[2] && p[1] >= 18) fc += cap([X(p[0]), 44 - p[1]], p[1], 0.9); });
      out += '<path d="' + shape(far) + '" fill="' + L.far + '"/><path d="' + fc + '" fill="' + L.snow + '" opacity=".8" clip-path="url(#' + idf + ')"/>';
      var sh = "", sn = "";
      near.forEach(function (p, i) {
        if (!p[2]) return;
        var q = near[i + (sg > 0 ? 1 : -1)]; if (!q) return;          // the neighbour on the right: the side away from the sun
        var P = [X(p[0]), 44 - p[1]], Q = [X(q[0]), 44 - q[1]];
        sh += "M" + f(P[0]) + "," + f(P[1]) + " L" + f(Q[0]) + "," + f(Q[1]) + " L" + f(Q[0]) + ",44 L" + f(P[0] + (Q[0] - P[0]) * 0.3) + ",44 Z ";
        if (p[1] >= 13) sn += cap(P, p[1], 1);
      });
      out += '<path d="' + shape(near) + '" fill="' + L.near + '"/><g clip-path="url(#' + id + ')"><path d="' + sh + '" fill="' + L.nearS + '"/><path d="' + sn + '" fill="' + L.snow + '"/></g>';
      TREES[String(sg)].forEach(function (t, i) {
        if (t[0] > reach - 14) return;
        out += t[1] === "x" ? dressed(X(t[0])) : pine(X(t[0]), t[1] * (0.75 + 0.25 * (1 - t[0] / reach)), i % 2 ? L.pine2 : L.pine);
      });
    });
    return "<defs>" + defs + "</defs>" + out;
  }

  // The lights start low at both ends and climb off the top edge before they reach the message, so the middle stays
  // clear (Thomas, Nov 29: "keep the focus of the middle CTA on Giving Tuesday and the link"). One wire per side,
  // a bulb hanging from it every `gap` px; each bulb glows on its own (classes p3s-b0..3).
  function lights(W, reach, gap, k) {
    if (reach < 40) return "";
    var C = ["#FF4F45", "#FFE08A", "#4FD08A", "#ffffff"], out = "", wire = "", n = 0, f = function (v) { return v.toFixed(1); };
    // low at the ends, climbing faster as they near the middle; gone ~85% of the way in on desktop (k 1.8), sooner
    // on phones (k 1). Thomas, Nov 29: "go a bit further toward the middle before tapering off on desktop".
    var yAt = function (d) { return 12 - 21 * Math.pow(Math.max(0, d) / reach, k); };
    [1, -1].forEach(function (sg) {
      var X = function (d) { return sg > 0 ? d : W - d; }, ds = [], d = 16;
      while (yAt(d) > -5) { ds.push(d); d += gap; }
      var prev = -8, path = "M" + f(X(prev)) + "," + f(yAt(prev) - 3.6);
      ds.concat([d]).forEach(function (pd) {
        path += " Q" + f(X((prev + pd) / 2)) + "," + f((yAt(prev) + yAt(pd)) / 2 + 2) + " " + f(X(pd)) + "," + f(yAt(pd) - 3.6); prev = pd;
      });
      wire += '<path d="' + path + '" fill="none" stroke="#c9b27a" stroke-opacity=".6" stroke-width="1"/>';
      ds.forEach(function (pd) {
        var x = X(pd), y = yAt(pd), c = C[n % 4];
        out += '<g class="p3s-b' + (n % 4) + '"><circle class="p3s-halo" cx="' + f(x) + '" cy="' + f(y + 3.6) + '" r="6" fill="' + c + '"/><rect x="' + f(x - 1) + '" y="' + f(y) + '" width="2" height="1.800" fill="#c9b27a"/><circle class="p3s-core" cx="' + f(x) + '" cy="' + f(y + 3.6) + '" r="2.500" fill="' + c + '"/></g>';
        n++;
      });
    });
    return wire + out;
  }

  // the snow that hangs off the strip's bottom edge: on the left and right only, thinning to nothing toward
  // the middle (Thomas, Nov 29: a full-width lip took away from the strip). y=3 is the strip's bottom edge.
  function lip(W) {
    var reach = Math.max(120, W * 0.34), r = rng(19), out = "", ice = "", phone = W < 760;
    // icicles at the far left and right: the long ones stay within 30px of the edge, clear of the logo and
    // the Login button (both start 40px in and 16px down); further in they are short. Drawn under the snow.
    var D = phone ? [5, 13, 24, 38, 54] : [7, 17, 27, 40, 55, 72, 92, 114], LEN = phone ? [9, 12, 8, 6, 4] : [15, 22, 17, 12, 9, 11, 7, 5];
    [1, -1].forEach(function (sign) {
      for (var k = 0; k < D.length; k++) {
        var x = sign > 0 ? D[k] + (r() - 0.5) * 3 : W - D[k] + (r() - 0.5) * 3, len = LEN[k] * (0.88 + r() * 0.24), w = 1.300 + len * 0.100, y0 = 4;
        ice += '<path d="M' + (x - w).toFixed(1) + "," + y0 + " Q" + (x - w * 0.55).toFixed(1) + "," + (y0 + len * 0.55).toFixed(1) + " " + x.toFixed(1) + "," + (y0 + len).toFixed(1) + " Q" + (x + w * 0.55).toFixed(1) + "," + (y0 + len * 0.55).toFixed(1) + " " + (x + w).toFixed(1) + "," + y0 + ' Z" fill="#cfd6ee"/>' +
          '<path d="M' + (x - w).toFixed(1) + "," + y0 + " Q" + (x - w * 0.55).toFixed(1) + "," + (y0 + len * 0.55).toFixed(1) + " " + x.toFixed(1) + "," + (y0 + len).toFixed(1) + " L" + (x - w * 0.15).toFixed(1) + "," + y0 + ' Z" fill="#f6f5fd"/>';
      }
    });
    [1, -1].forEach(function (sign) {
      var n = Math.ceil(reach / 20), top = "", pts = [];
      for (var i = 0; i <= n; i++) {
        var dist = Math.min(reach, i * 20), t = Math.pow(1 - dist / reach, 1.5), x = sign > 0 ? dist : W - dist;
        top += (i ? " L" : "M") + x.toFixed(1) + "," + (3 - 2 * t).toFixed(2);
        pts.push([x, 3 + 7 * t * (i % 2 ? 0.5 + r() * 0.15 : 0.85 + r() * 0.3)]);
      }
      var d = top;
      for (var j = n - 1; j >= 1; j--) d += " Q" + pts[j][0].toFixed(1) + "," + pts[j][1].toFixed(2) + " " + ((pts[j][0] + pts[j - 1][0]) / 2).toFixed(1) + "," + ((pts[j][1] + pts[j - 1][1]) / 2).toFixed(2);
      d += " L" + pts[0][0].toFixed(1) + "," + pts[0][1].toFixed(2) + " Z";
      out += '<path d="' + d + '" transform="translate(0,1.100)" fill="#aab2d8" opacity=".7"/><path d="' + d + '" fill="#f6f5fd"/>';
    });
    return ice + out;
  }
  // flakes that fall from the strip over the top of the page and fade out
  function fall() {
    var r = rng(41), h = "";
    for (var i = 0; i < 40; i++) {
      var sz = r() < 0.2 ? 4 + r() * 2 : 1.800 + r() * 2.200, dur = 7 + r() * 8;
      h += '<i style="left:' + (r() * 100).toFixed(2) + "%;width:" + sz.toFixed(1) + "px;height:" + sz.toFixed(1) + "px;--o:" + (0.45 + r() * 0.45).toFixed(2) + ";--dx:" + ((r() - 0.5) * 46).toFixed(0) + "px;--y:" + r().toFixed(2) + ";animation-duration:" + dur.toFixed(1) + "s;animation-delay:-" + (r() * dur).toFixed(1) + 's"></i>';
    }
    return '<div class="p3s-fall" aria-hidden="true">' + h + "</div>";
  }

  function mount(cfg) {
    cfg = cfg || {};
    var old = document.getElementById("p3-season"); if (old) old.parentNode.removeChild(old);
    var os = document.getElementById("p3-season-css"); if (os) os.parentNode.removeChild(os);
    try { if (!cfg.force && sessionStorage.getItem("p3-season-off") === (cfg.phase || "gt")) return; } catch (e) {}
    var L = LOOK[cfg.look] || LOOK.night, M = MSG[cfg.phase] || MSG.gt, r = rng(77), dots = "", href = M.href;
    if (/^\/donate\/?$/.test(location.pathname) && /\/donate$/.test(href) && document.getElementById("dn-give-now")) href = "#dn-give-now";
    for (var i = 0; i < 24; i++) { var big = r() < 0.15; var fx = r() * 60; if (fx > 30) fx += 40; dots += '<circle cx="' + fx.toFixed(2) + '%" cy="' + (14 + r() * 28).toFixed(1) + '" r="' + (big ? 1.6 + r() * 0.8 : 0.7 + r() * 0.7).toFixed(1) + '" opacity="' + (0.35 + r() * 0.55).toFixed(2) + '"/>'; }
    var css = document.createElement("style"); css.id = "p3-season-css";
    css.textContent = [
      /* z 999: over the page, under the nav (1000), so the falling snow never covers a nav link */
      '#p3-season{position:relative;z-index:999;min-height:48px;display:flex;align-items:center;justify-content:center;background:' + L.bg + ';font-family:"Plus Jakarta Sans",Inter,system-ui,sans-serif;-webkit-font-smoothing:antialiased;box-sizing:border-box;padding:16px 56px 8px;--h:230px}',
      /* every page hides stray body children with display:none!important (body.<x>-active > :not(#root)...); the
         strongest, on Terms, carries three ids (#tp-root, #p3nav, #pp-mob-overlay), so this carries five */
      'html body > #p3-season#p3-season#p3-season#p3-season#p3-season{display:flex!important}',
      '@media print{html body > #p3-season#p3-season#p3-season#p3-season#p3-season{display:none!important}}',
      '#p3-season .p3s-in{position:absolute;inset:0;overflow:hidden;pointer-events:none}',
      '#p3-season .p3s-garland{position:absolute;top:0;left:0;display:block}',
      '#p3-season .p3s-flakes{position:absolute;inset:0;width:100%;height:100%;fill:' + L.flake + '}',
      '#p3-season .p3s-ridges{position:absolute;left:0;bottom:0;display:block}',
      '#p3-season .p3s-lip{position:absolute;left:0;bottom:-33px;display:block;pointer-events:none}',
      /* the lights glow softly in turn, one colour after the next */
      '#p3-season .p3s-halo{opacity:.16;animation:p3s-glow 4s ease-in-out infinite}',
      '#p3-season .p3s-core{animation:p3s-core 4s ease-in-out infinite}',
      '#p3-season .p3s-b1 *{animation-delay:-1s}', '#p3-season .p3s-b2 *{animation-delay:-2s}', '#p3-season .p3s-b3 *{animation-delay:-3s}',
      '@keyframes p3s-glow{0%,100%{opacity:.1}50%{opacity:.55}}',
      '@keyframes p3s-core{0%,100%{opacity:.72}50%{opacity:1}}',
      '@media (prefers-reduced-motion:reduce){#p3-season .p3s-halo,#p3-season .p3s-core{animation:none}#p3-season .p3s-halo{opacity:.25}}',
      '#p3-season .p3s-fall{position:absolute;left:0;right:0;top:100%;height:var(--h);overflow:hidden;pointer-events:none}',
      '#p3-season .p3s-fall i{position:absolute;top:0;border-radius:50%;background:#fff;opacity:0;animation:p3s-fall linear infinite;will-change:transform,opacity}',
      '@keyframes p3s-fall{0%{transform:translate(0,-6px);opacity:0}8%{opacity:var(--o)}55%{opacity:calc(var(--o)*.6)}100%{transform:translate(var(--dx),var(--h));opacity:0}}',
      '@media (prefers-reduced-motion:reduce){#p3-season .p3s-fall i{animation:none;transform:translateY(calc(var(--y)*var(--h)));opacity:calc(var(--o)*(1 - var(--y)))}}',
      '#p3-season .p3s-msg{position:relative;margin:0;font-size:14px;line-height:1.45;font-weight:500;color:' + L.ink + ';text-align:center;letter-spacing:0}',
      '#p3-season .p3s-k{font-weight:700;color:' + L.k + '}',
      '#p3-season a.p3s-cta{display:inline-block;margin-left:10px;font-weight:700;color:' + L.cta + ';text-decoration:none;border-bottom:1.5px solid ' + L.k + ';padding-bottom:1px;white-space:nowrap;transition:opacity .15s}',
      '#p3-season a.p3s-cta:hover{opacity:.8}',
      '#p3-season a.p3s-m{display:none;text-decoration:none;white-space:nowrap}',
      '#p3-season a.p3s-m b{font-weight:700;color:' + L.cta + ';margin-left:5px}',
      '#p3-season .p3s-x{position:absolute;right:10px;top:50%;margin-top:-10px;width:28px;height:28px;border:0;border-radius:50%;background:transparent;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0}',
      '#p3-season .p3s-x svg{display:block;stroke:' + L.x + '}',
      /* phone: one short centred line, the whole line is the link */
      '@media (max-width:760px){#p3-season{padding:17px 36px 9px;min-height:46px;--h:170px}#p3-season p.p3s-d{display:none}#p3-season a.p3s-m{display:block;font-size:clamp(11.5px,3.35vw,13.5px)}#p3-season .p3s-flakes{opacity:.4}#p3-season .p3s-x{right:4px}#p3-season .p3s-fall i:nth-child(2n){display:none}}',
      '@media (max-width:340px){#p3-season{padding-left:8px;padding-right:32px}}'
    ].join("\n");
    document.head.appendChild(css);
    var el = document.createElement("div"); el.id = "p3-season"; el.setAttribute("role", "region"); el.setAttribute("aria-label", "Seasonal message");
    el.innerHTML = '<div class="p3s-in"><svg class="p3s-flakes" aria-hidden="true">' + dots + "</svg>" + '<svg class="p3s-ridges" width="100%" height="44" aria-hidden="true"></svg><svg class="p3s-garland" width="100%" height="24" aria-hidden="true"></svg></div><svg class="p3s-lip" width="100%" height="36" aria-hidden="true"></svg>' + fall() +
      '<p class="p3s-msg p3s-d"><span class="p3s-k">' + M.k + "</span> " + M.t + ' <a class="p3s-cta" href="' + href + '">' + M.cta + " →</a></p>" +
      '<a class="p3s-msg p3s-m" href="' + href + '"><span class="p3s-k">' + M.m[0] + "</span> " + M.m[1] + "<b>→</b></a>" +
      '<button class="p3s-x" type="button" aria-label="Dismiss"><svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke-width="1.6" stroke-linecap="round"><path d="M2,2 L10,10 M10,2 L2,10"/></svg></button>';
    document.body.insertBefore(el, document.body.firstChild);
    function place() {
      var top = (document.getElementById("p3-season") ? Math.max(0, el.offsetHeight - window.scrollY) : 0) + "px";
      [].forEach.call(document.querySelectorAll(".p3-nav"), function (n) { if (n.style.top !== top && getComputedStyle(n).position === "fixed") n.style.top = top; });
    }
    // ridges and lights are sized from the room beside the message, so they never reach it; redrawn when either changes
    var drawn = "";
    function art() {
      var W = el.offsetWidth, m = [].filter.call(el.querySelectorAll(".p3s-msg"), function (x) { return x.offsetWidth; })[0];
      if (!W || !m) return;
      var key = W + "x" + m.offsetWidth; if (key === drawn) return; drawn = key;
      var free = (W - m.offsetWidth) / 2, phone = W < 760;
      el.querySelector(".p3s-ridges").innerHTML = ridges(W, Math.min(360, free - 40), L);
      el.querySelector(".p3s-garland").innerHTML = phone ? lights(W, W * 0.27, 30, 1) : lights(W, Math.min(480, free - 12), 38, 1.8);
      el.querySelector(".p3s-lip").innerHTML = lip(W);
    }
    art(); place(); window.addEventListener("scroll", place, { passive: true }); window.addEventListener("resize", function () { art(); place(); });
    window.addEventListener("load", function () { art(); place(); }); [300, 1200, 3000].forEach(function (t) { setTimeout(place, t); });
    el.querySelector(".p3s-x").addEventListener("click", function () { el.parentNode.removeChild(el); place(); try { sessionStorage.setItem("p3-season-off", cfg.phase || "gt"); } catch (e) {} });
    return el;
  }
  window.P3Season = { mount: mount, MSG: MSG };

  // Schedule, by Chicago date: [last day, phase]. After the last row, nothing shows.
  // January's National Mentoring Month message (MSG.mentor) is written but not scheduled: add
  // ["2027-01-31", "mentor"] to turn it on.
  var PLAN = [["2026-12-01", "gt"], ["2026-12-31", "holiday"]];
  function today() {
    try { return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Chicago", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date()); }
    catch (e) { var d = new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  }
  var q = /[?&]p3season=([a-z]+)/.exec(location.search), phase = null;
  if (q) phase = MSG[q[1]] ? q[1] : null;
  else for (var i = 0; i < PLAN.length; i++) if (today() <= PLAN[i][0]) { phase = PLAN[i][1]; break; }
  if (phase) {
    var go = function () { try { mount({ look: "night", phase: phase, force: !!q }); } catch (e) {} };
    if (document.body) go(); else document.addEventListener("DOMContentLoaded", go);
  }
})();
/* p3-rail:end */
