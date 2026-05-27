// event.jsx — Event Details page composition
//
// Uses the shared TopBar, CardArt, tweaks panel, and overall color/type system
// from the main search page so the two pages feel like one product.

function EventApp() {
  const [t, setTweak] = useTweaks({
    "accent": "#dc2626",
    "sponsorBanner": true
  });

  const [tab, setTab] = React.useState('description');
  const [saved, setSaved] = React.useState(false);
  const [reviewPromptDismissed, setReviewPromptDismissed] = React.useState(false);

  const e = window.EVENT;

  function jumpToReview() {
    setTab('reviews');
    setTimeout(() => {
      document.getElementById('write-review-cta')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
  }

  return (
    <div style={{
      minHeight: '100vh', background: '#f8fafc',
      fontFamily: 'Inter, ui-sans-serif, system-ui, -apple-system, sans-serif',
      color: '#0f172a'
    }}>
      <TopBar accent={t.accent} active="For Attendees" />

      <Breadcrumb accent={t.accent} eventName={e.name} />

      {t.sponsorBanner && <EventSponsorStrip accent={t.accent} onClose={() => setTweak('sponsorBanner', false)} />}

      <main style={{ maxWidth: 1200, margin: '0 auto', padding: '14px 24px 40px' }}>
        <EventHero event={e} accent={t.accent} saved={saved} onSaveToggle={() => setSaved((s) => !s)} />

        {/* Post-event review prompt — emphasizes leaving feedback for the most recent edition */}
        {!reviewPromptDismissed &&
        <PostEventReviewBanner event={e} accent={t.accent}
        onReview={jumpToReview}
        onDismiss={() => setReviewPromptDismissed(true)} />
        }

        <EventTabs tab={tab} onChange={setTab} accent={t.accent} counts={{
          description: null,
          photos: e.photos.length,
          reviews: e.reviewsList.length,
          past: e.pastEditions.length
        }} />

        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 320px', gap: 20, marginTop: 16 }}
        className="event-grid">
          <div style={{ minWidth: 0 }}>
            {tab === 'description' && <DescriptionTab event={e} accent={t.accent} onReview={jumpToReview} />}
            {tab === 'photos' && <PhotosTab event={e} accent={t.accent} />}
            {tab === 'reviews' && <ReviewsTab event={e} accent={t.accent} />}
            {tab === 'past' && <PastEventsTab event={e} accent={t.accent} onReview={jumpToReview} />}
          </div>
          <aside>
            <RegisterCard event={e} accent={t.accent} onReview={jumpToReview} />
            <HostCard event={e} accent={t.accent} />
            <ShareCard event={e} accent={t.accent} />
          </aside>
        </div>
      </main>

      <TweaksPanel>
        <TweakSection label="Theme" />
        <TweakColor label="Accent" value={t.accent}
        options={['#dc2626', '#0f766e', '#1d4ed8', '#7c2d12']}
        onChange={(v) => setTweak('accent', v)} />
        <TweakToggle label="Show sponsor strip" value={t.sponsorBanner}
        onChange={(v) => setTweak('sponsorBanner', v)} />
      </TweaksPanel>

      <style>{`
        @media (max-width: 980px) {
          .event-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>);

}

// ─── TopBar (shared with search page, plus active state) ────────────────────

function TopBar({ accent, active }) {
  const items = ['Home', 'For Attendees', 'For Event Directors', 'For Advertisers', 'Premium Events', 'About', 'Contact'];
  return (
    <header style={{ borderBottom: '1px solid #e2e8f0', background: '#fff' }}>
      <div style={{
        maxWidth: 1240, margin: '0 auto', padding: '14px 24px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24
      }}>
        <a href="index.html" style={{ display: 'flex', textDecoration: 'none' }}>
          <img src="assets/tg-logo.svg" alt="Tournament Guru" style={{ height: 42, width: 'auto' }} />
        </a>
        <nav style={{ display: 'flex', gap: 24 }}>
          {items.map((n) =>
          <a key={n} href={n === 'For Attendees' ? 'index.html' : '#'} style={{
            fontSize: 13.5, color: n === active ? accent : '#475569',
            fontWeight: n === active ? 700 : 500,
            textDecoration: 'none', paddingBottom: 6,
            borderBottom: n === active ? `2px solid ${accent}` : '2px solid transparent'
          }}>{n}</a>
          )}
        </nav>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <button style={{
            background: 'transparent', border: 0, cursor: 'pointer',
            fontSize: 13, color: '#475569', fontWeight: 600
          }}>Sign in</button>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 9,
            padding: '6px 12px 6px 6px',
            border: '1px solid #e2e8f0', borderRadius: 999
          }}>
            <div style={{ width: 28, height: 28, borderRadius: '50%',
              background: 'linear-gradient(135deg, #fb923c, #dc2626)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: '#fff', fontSize: 11, fontWeight: 700 }}>FL</div>
            <div style={{ fontSize: 12 }}>
              <div style={{ color: '#0f172a', fontWeight: 600, lineHeight: 1.1 }}>Franco</div>
              <div style={{ color: '#94a3b8', fontSize: 10.5 }}>Coach</div>
            </div>
          </div>
        </div>
      </div>
    </header>);

}

function Breadcrumb({ accent, eventName }) {
  return (
    <div style={{ background: '#fff', borderBottom: '1px solid #f1f5f9' }}>
      <div style={{ maxWidth: 1240, margin: '0 auto', padding: '10px 24px',
        fontSize: 12.5, color: '#64748b', display: 'flex', gap: 8, alignItems: 'center' }}>
        <a href="index.html" style={{ color: '#64748b', textDecoration: 'none' }}>Find Events</a>
        <Chevron />
        <span style={{ color: '#64748b' }}>Mountain Region</span>
        <Chevron />
        <span style={{ color: '#64748b' }}>Denver, CO</span>
        <Chevron />
        <span style={{ color: '#0f172a', fontWeight: 600 }}>{eventName}</span>
      </div>
    </div>);

}

function Chevron() {
  return <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"
  style={{ color: '#cbd5e1' }}><path d="M9 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

// ─── Sponsor strip (Nike-style banner shown in the screenshot, restyled) ────

function EventSponsorStrip({ accent, onClose }) {
  return (
    <div style={{
      background: 'linear-gradient(95deg, #0f172a 0%, #0f172a 65%, #1e293b 100%)',
      color: '#fff', position: 'relative', overflow: 'hidden'
    }}>
      <div style={{
        maxWidth: 1240, margin: '0 auto', padding: '12px 24px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 18,
        position: 'relative', zIndex: 1
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 0 }}>
          <div style={{
            fontSize: 9.5, fontWeight: 700, letterSpacing: '.14em',
            color: 'rgba(255,255,255,.55)', textTransform: 'uppercase',
            border: '1px solid rgba(255,255,255,.18)', borderRadius: 3,
            padding: '3px 7px', flexShrink: 0
          }}>Sponsored</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
            {/* Nike swoosh */}
            <svg width="58" height="22" viewBox="0 0 100 38" fill="#fff" style={{ flexShrink: 0 }}>
              <path d="M2.4 28.4 C 11.3 16.9 24.1 8.5 36.3 5.3 C 42.2 3.7 49 3.9 49 8.4 C 49 11.5 46.5 16.3 41.7 22.1 C 30.5 36.6 18.5 38 13.7 36 C 7.1 33.2 5.9 31 2.4 28.4 Z M 22 28 C 27 27.5 33.6 23.6 39 18 C 42 14.7 44 11.3 43.5 9.7 C 43 8.3 41 8.5 38 9.5 C 32 11.5 25.5 16 20 22 C 17.5 24.7 16.5 26.5 17 27.5 C 17.4 28.2 19 28.2 22 28 Z" />
            </svg>
            <div style={{
              fontFamily: "'Space Grotesk', sans-serif",
              fontSize: 14, fontWeight: 700, letterSpacing: '.04em',
              textTransform: 'uppercase',
              whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'
            }}>
              You vs. You — Win Every Time
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <a href="#" style={{
            fontSize: 12.5, fontWeight: 600, color: '#fff',
            textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 5,
            opacity: .9
          }}>
            Shop the Phantom GX
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
              <path d="M5 12h14M13 5l7 7-7 7" strokeLinecap="round" />
            </svg>
          </a>
          <button onClick={onClose} title="Hide sponsor" style={{
            background: 'rgba(255,255,255,.08)', border: '1px solid rgba(255,255,255,.18)',
            width: 24, height: 24, borderRadius: 6, color: '#fff', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
              <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </div>
    </div>);

}

// ─── Post-event review banner — top-of-page nudge ───────────────────────────

function PostEventReviewBanner({ event, accent, onReview, onDismiss }) {
  const lastEdition = event.pastEditions[0];
  return (
    <div style={{
      position: 'relative',
      marginTop: 12,
      borderRadius: 14, overflow: 'hidden',
      background: `linear-gradient(95deg, ${accent} 0%, #b91c1c 60%, #7f1d1d 100%)`,
      color: '#fff',
      display: 'flex', alignItems: 'center', gap: 16,
      padding: '12px 16px'
    }}>
      {/* decorative star pattern */}
      <svg viewBox="0 0 600 80" preserveAspectRatio="xMidYMid slice"
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: .12 }}>
        <g fill="#fff">
          {[40, 120, 200, 280, 360, 440, 520].map((x, i) =>
          <path key={i} d={`M${x} ${15 + i % 2 * 30} l3 7 7 1 -5 5 1 7 -6 -3 -6 3 1 -7 -5 -5 7 -1z`} />
          )}
        </g>
      </svg>
      <div style={{
        width: 38, height: 38, borderRadius: '50%',
        background: 'rgba(255,255,255,.18)', flexShrink: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        position: 'relative', zIndex: 1
      }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
        </svg>
      </div>
      <div style={{ flex: 1, minWidth: 0, position: 'relative', zIndex: 1 }}>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 6,
          fontSize: 9.5, fontWeight: 700, letterSpacing: '.12em',
          textTransform: 'uppercase', opacity: .85
        }}>
          <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#fff' }} />
          Just attended · {lastEdition.year} Edition
        </div>
        <div style={{
          fontFamily: "'Space Grotesk', sans-serif",
          fontSize: 15, fontWeight: 700, letterSpacing: '-0.01em',
          marginTop: 2
        }}>
          Was your team at {event.name} {lastEdition.year}? Help others by sharing your experience.
        </div>
      </div>
      <button onClick={onReview} style={{
        background: '#fff', color: accent,
        border: 0, borderRadius: 10,
        padding: '9px 16px', fontSize: 13, fontWeight: 700,
        cursor: 'pointer', fontFamily: 'inherit',
        display: 'flex', alignItems: 'center', gap: 6,
        whiteSpace: 'nowrap', flexShrink: 0,
        position: 'relative', zIndex: 1,
        boxShadow: '0 2px 6px rgba(0,0,0,.18)'
      }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
          <path d="M12 20h9M16.5 3.5a2.121 2.121 0 113 3L7 19l-4 1 1-4L16.5 3.5z" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Write a review
      </button>
      <button onClick={onDismiss} title="Dismiss" style={{
        background: 'rgba(255,255,255,.12)', border: 0,
        width: 26, height: 26, borderRadius: 7,
        color: '#fff', cursor: 'pointer',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0, position: 'relative', zIndex: 1
      }}>
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
          <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
        </svg>
      </button>
    </div>);

}

// ─── Hero ────────────────────────────────────────────────────────────────────

function EventHero({ event, accent, saved, onSaveToggle }) {
  return (
    <section style={{
      background: '#fff',
      borderRadius: 14,
      overflow: 'hidden',
      border: '1px solid #e2e8f0',
      marginTop: 16
    }}>
      <div style={{
        display: 'grid',
        gridTemplateColumns: '300px 1fr',
        gap: 0
      }} className="event-hero">
        {/* Hero image */}
        <div style={{ position: 'relative', minHeight: 220 }}>
          <CardArt scene={event.scene} style={{ position: 'absolute', inset: 0 }} />
          <div style={{
            position: 'absolute', left: 14, top: 14
          }}>
            <EventEmblem colors={event.emblem} size={68} />
          </div>
          <div style={{
            position: 'absolute', left: 14, bottom: 12,
            display: 'flex', gap: 6
          }}>
            <Pill dark>★ Featured</Pill>
          </div>
        </div>

        {/* Right-side metadata */}
        <div style={{ padding: '18px 22px', display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 14 }}>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 11, color: '#64748b', fontWeight: 600,
                letterSpacing: '.06em', textTransform: 'uppercase' }}>
                {event.edition}
              </div>
              <h1 style={{
                fontFamily: "'Space Grotesk', sans-serif",
                fontSize: 24, fontWeight: 800, letterSpacing: '-0.02em',
                color: '#0f172a', margin: '3px 0 0 0', lineHeight: 1.1
              }}>{event.name}</h1>
              <RatingLine event={event} accent={accent} />
            </div>
            <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
              <IconButton onClick={onSaveToggle} title={saved ? "Saved" : "Save event"}
              active={saved} accent={accent}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill={saved ? accent : 'none'}
                stroke={saved ? accent : 'currentColor'} strokeWidth="2">
                  <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
                </svg>
                {saved ? 'Saved' : 'Save'}
              </IconButton>
              <IconButton title="Share">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M4 12v8a2 2 0 002 2h12a2 2 0 002-2v-8M16 6l-4-4-4 4M12 2v14" strokeLinecap="round" />
                </svg>
                Share
              </IconButton>
              <IconButton title="Download QR">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" />
                  <rect x="3" y="14" width="7" height="7" /><rect x="14" y="14" width="3" height="3" />
                  <rect x="18" y="14" width="3" height="3" /><rect x="14" y="18" width="3" height="3" />
                </svg>
                QR
              </IconButton>
            </div>
          </div>

          <div style={{ marginTop: 12, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 22px' }}>
            <MetaLine icon="cal">
              <b>{fmtRange(event.dateStart, event.dateEnd)}</b>
              <span style={{ color: '#64748b' }}> · Reg by {fmtShort(event.registrationDeadline)}</span>
            </MetaLine>
            <MetaLine icon="pin">
              <b>{event.shortAddress}</b>
              <span style={{ color: '#64748b' }}> · {event.address.split(',').slice(0, 2).join(',')}</span>
            </MetaLine>
            <MetaLine icon="host">
              Hosted by <b>{event.host}</b>
            </MetaLine>
            <MetaLine icon="site">
              <a href="#" style={{ color: accent, fontWeight: 600, textDecoration: 'none' }}>
                {event.tournamentSite} →
              </a>
            </MetaLine>
          </div>

          <p style={{
            fontSize: 13.5, color: '#334155', lineHeight: 1.5,
            margin: '14px 0 0 0'
          }}>{event.shortDescription}</p>
        </div>
      </div>

      <style>{`
        @media (max-width: 820px) {
          .event-hero { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </section>);

}

function EventEmblem({ colors, size = 64 }) {
  // Diamond-shield style emblem (matches the screenshot crest)
  return (
    <svg width={size} height={size} viewBox="-50 -50 100 100" style={{
      filter: 'drop-shadow(0 6px 16px rgba(15,23,42,.35))'
    }}>
      <g transform="rotate(45)">
        <rect x="-32" y="-32" width="64" height="64" fill="#fff" stroke={colors.secondary} strokeWidth="3" rx="2" />
        <rect x="-26" y="-26" width="52" height="52" fill={colors.primary} rx="1" />
        <rect x="-21" y="-21" width="42" height="42" fill="#fff" rx="1" />
        <rect x="-15" y="-15" width="30" height="30" fill={colors.secondary} rx="1" />
      </g>
      {/* center ball */}
      <circle r="13" fill="#fff" stroke="#0f172a" strokeWidth="1.2" />
      <path d="M0 -7 L6 -2.5 L4 5 L-4 5 L-6 -2.5 Z" fill="#0f172a" />
      <g stroke="#0f172a" strokeWidth="1.4" fill="none" strokeLinecap="round">
        <path d="M0 -7 L0 -12" />
        <path d="M6 -2.5 L11 -3.5" />
        <path d="M-6 -2.5 L-11 -3.5" />
        <path d="M4 5 L7 10" />
        <path d="M-4 5 L-7 10" />
      </g>
    </svg>);

}

function StatusPill({ status, accent }) {
  const map = {
    Open: { bg: '#ecfdf5', fg: '#047857', dot: '#10b981', label: 'Open · 12 spots left' },
    Draft: { bg: '#fef3c7', fg: '#92400e', dot: '#f59e0b', label: 'Draft' },
    Closed: { bg: '#f1f5f9', fg: '#475569', dot: '#94a3b8', label: 'Closed' }
  };
  const s = map[status] || map.Open;
  return (
    <span style={{
      background: s.bg, color: s.fg,
      fontSize: 11, fontWeight: 700, letterSpacing: '.04em',
      padding: '4px 10px', borderRadius: 999,
      display: 'inline-flex', alignItems: 'center', gap: 5
    }}>
      <span style={{ width: 6, height: 6, borderRadius: '50%', background: s.dot,
        boxShadow: `0 0 0 3px ${s.dot}26` }} />
      {s.label}
    </span>);

}

function Pill({ children, dark }) {
  return (
    <span style={{
      background: dark ? 'rgba(15,23,42,.85)' : '#f1f5f9',
      color: dark ? '#fff' : '#0f172a',
      fontSize: 11, fontWeight: 700, letterSpacing: '.04em',
      padding: '4px 10px', borderRadius: 999,
      backdropFilter: 'blur(4px)'
    }}>{children}</span>);

}

function IconButton({ children, onClick, title, active, accent }) {
  return (
    <button onClick={onClick} title={title} style={{
      display: 'flex', alignItems: 'center', gap: 6,
      background: active ? `${accent}10` : '#fff',
      color: active ? accent : '#0f172a',
      border: `1px solid ${active ? `${accent}55` : '#e2e8f0'}`,
      borderRadius: 10, padding: '8px 12px',
      fontSize: 12.5, fontWeight: 600, cursor: 'pointer',
      fontFamily: 'inherit'
    }}>{children}</button>);

}

function RatingLine({ event, accent }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 10, flexWrap: 'wrap' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <Stars value={event.rating} />
        <span style={{ fontSize: 14, fontWeight: 700, color: '#0f172a' }}>{event.rating}</span>
        <span style={{ fontSize: 12.5, color: '#64748b' }}>({event.reviews} reviews)</span>
      </div>
      <span style={{ width: 4, height: 4, borderRadius: '50%', background: '#cbd5e1' }} />
      <span style={{ fontSize: 12.5, color: '#64748b' }}>
        <b style={{ color: '#0f172a' }}>{event.meta.teams}</b> teams · {event.meta.gender} · {event.meta.format}
      </span>
      <span style={{ width: 4, height: 4, borderRadius: '50%', background: '#cbd5e1' }} />
      <span style={{ fontSize: 12.5, color: '#64748b' }}>
        {event.meta.sanctioned}
      </span>
    </div>);

}

function Stars({ value, size = 14, color = '#f59e0b' }) {
  const full = Math.floor(value);
  const half = value - full >= 0.5;
  return (
    <span style={{ display: 'inline-flex', gap: 1 }}>
      {[0, 1, 2, 3, 4].map((i) =>
      <svg key={i} width={size} height={size} viewBox="0 0 24 24">
          <defs>
            <linearGradient id={`star${i}-${value}`}>
              <stop offset={i < full ? '100%' : half && i === full ? '50%' : '0%'} stopColor={color} />
              <stop offset={i < full ? '100%' : half && i === full ? '50%' : '0%'} stopColor="#e2e8f0" />
            </linearGradient>
          </defs>
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
        fill={`url(#star${i}-${value})`} />
        </svg>
      )}
    </span>);

}

function MetaLine({ icon, children }) {
  const icons = {
    cal: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" strokeLinecap="round" /></svg>,
    pin: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 22s7-7.58 7-13a7 7 0 10-14 0c0 5.42 7 13 7 13z" /><circle cx="12" cy="9" r="2.5" /></svg>,
    host: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 4-7 8-7s8 3 8 7" strokeLinecap="round" /></svg>,
    site: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 010 18M12 3a14 14 0 000 18" strokeLinecap="round" /></svg>
  };
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#0f172a', minWidth: 0 }}>
      <span style={{ color: '#94a3b8', flexShrink: 0 }}>{icons[icon]}</span>
      <span style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {children}
      </span>
    </div>);

}

// ─── Tabs bar ───────────────────────────────────────────────────────────────

function EventTabs({ tab, onChange, accent, counts }) {
  const items = [
  { id: 'description', label: 'Event Description', count: counts.description },
  { id: 'photos', label: 'Event Photos', count: counts.photos },
  { id: 'reviews', label: 'Event Reviews', count: counts.reviews },
  { id: 'past', label: 'Past Events', count: counts.past }];

  return (
    <div style={{
      marginTop: 14,
      background: '#fff',
      border: '1px solid #e2e8f0',
      borderRadius: 12,
      padding: '4px',
      display: 'flex', gap: 2,
      overflowX: 'auto'
    }}>
      {items.map((it) => {
        const active = tab === it.id;
        return (
          <button key={it.id} onClick={() => onChange(it.id)} style={{
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '8px 14px',
            background: active ? '#0f172a' : 'transparent',
            color: active ? '#fff' : '#475569',
            border: 0, borderRadius: 8,
            fontSize: 13, fontWeight: 600, cursor: 'pointer',
            fontFamily: 'inherit',
            whiteSpace: 'nowrap',
            transition: 'all .15s'
          }}>
            {it.label}
            {it.count != null &&
            <span style={{
              background: active ? 'rgba(255,255,255,.15)' : '#f1f5f9',
              color: active ? '#fff' : '#64748b',
              fontSize: 10.5, fontWeight: 700,
              padding: '1px 6px', borderRadius: 999,
              fontVariantNumeric: 'tabular-nums'
            }}>{it.count}</span>
            }
          </button>);

      })}
    </div>);

}

// ─── Description Tab ────────────────────────────────────────────────────────

function DescriptionTab({ event, accent, onReview }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <Section title="About this event">
        <div style={{ fontSize: 13.5, color: '#334155', lineHeight: 1.6, whiteSpace: 'pre-line' }}>
          {event.description}
        </div>
      </Section>

      <Section title="Event details">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px 24px' }}
        className="meta-grid">
          <MetaRow label="Competitive Level" value={event.meta.level.join(' · ')} accent={accent} />
          <MetaRow label="Region" value={event.meta.region} />
          <MetaRow label="Fields" value={event.meta.fields} />
          <MetaRow label="Season" value={event.meta.season} />
          <MetaRow label="Age groups" value={`${event.meta.ages[0]}–${event.meta.ages[event.meta.ages.length - 1]}`} />
          <MetaRow label="Format" value={event.meta.format} />
          <MetaRow label="Gender" value={event.meta.gender} />
          <MetaRow label="Sanctioning" value={event.meta.sanctioned} />
        </div>
        <style>{`
          @media (max-width: 720px) { .meta-grid { grid-template-columns: 1fr !important; } }
          @media (max-width: 980px) { .meta-grid { grid-template-columns: repeat(2,1fr) !important; } }
        `}</style>
      </Section>

      <Section title="Weekend schedule">
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {event.schedule.map((s, i) =>
          <div key={i} style={{
            display: 'grid', gridTemplateColumns: '90px 1fr',
            gap: 14, padding: '10px 0',
            borderTop: i === 0 ? 0 : '1px solid #f1f5f9',
            alignItems: 'flex-start'
          }}>
              <div style={{ fontSize: 11.5, fontWeight: 700, color: accent,
              letterSpacing: '.04em', textTransform: 'uppercase' }}>{s.day}</div>
              <div>
                <div style={{ fontSize: 13.5, fontWeight: 700, color: '#0f172a' }}>{s.title}</div>
                <div style={{ fontSize: 12, color: '#64748b', marginTop: 2,
                display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <span>🕐 {s.time}</span>
                  <span style={{ color: '#94a3b8' }}>·</span>
                  <span>{s.note}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </Section>

      <Section title="What's included">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}
        className="hl-grid">
          {event.highlights.map((h) =>
          <Highlight key={h.title} icon={h.icon} title={h.title} note={h.note} accent={accent} />
          )}
        </div>
        <style>{`
          @media (max-width: 720px) { .hl-grid { grid-template-columns: 1fr !important; } }
        `}</style>
      </Section>

      <Section title="Sponsors" subtitle={`${event.sponsors.length} partners power this event`}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}
        className="hl-grid">
          {event.sponsors.map((s) =>
          <SponsorCard key={s.name} sponsor={s} accent={accent} />
          )}
        </div>
      </Section>
    </div>);

}

function Section({ title, subtitle, children, action }) {
  return (
    <section style={{
      background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12,
      padding: '16px 18px'
    }}>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 10, gap: 12 }}>
        <h2 style={{
          fontFamily: "'Space Grotesk', sans-serif",
          fontSize: 15.5, fontWeight: 700, color: '#0f172a',
          margin: 0, letterSpacing: '-0.01em'
        }}>{title}</h2>
        {subtitle && <span style={{ fontSize: 12, color: '#64748b' }}>{subtitle}</span>}
        {action}
      </div>
      {children}
    </section>);

}

function Highlight({ icon, title, note, accent }) {
  const icons = {
    scout: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" strokeLinecap="round" /></svg>,
    field: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="6" width="18" height="12" rx="1" /><circle cx="12" cy="12" r="2.5" /><path d="M3 12h3M18 12h3" /></svg>,
    guarantee: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6l8-4z" /><path d="M9 12l2 2 4-4" strokeLinecap="round" strokeLinejoin="round" /></svg>,
    medic: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="6" width="18" height="14" rx="2" /><path d="M12 10v6M9 13h6M9 6V4h6v2" strokeLinecap="round" /></svg>,
    hotel: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 22V8a4 4 0 014-4h10a4 4 0 014 4v14" /><path d="M3 22h18M8 11h2M14 11h2M8 15h2M14 15h2M11 22v-4h2v4" strokeLinecap="round" /></svg>,
    live: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3" /><path d="M5 12a7 7 0 0114 0M2 12a10 10 0 0120 0" /></svg>
  };
  return (
    <div style={{
      display: 'flex', alignItems: 'flex-start', gap: 10,
      padding: '10px 12px',
      background: '#f8fafc', borderRadius: 10,
      border: '1px solid #f1f5f9'
    }}>
      <div style={{
        width: 30, height: 30, borderRadius: 7,
        background: `${accent}12`, color: accent,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0
      }}>{icons[icon]}</div>
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: 12.5, fontWeight: 700, color: '#0f172a', lineHeight: 1.2 }}>{title}</div>
        <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>{note}</div>
      </div>
    </div>);

}

function MetaRow({ label, value, accent }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <div style={{ fontSize: 11, color: '#94a3b8', fontWeight: 600,
        letterSpacing: '.06em', textTransform: 'uppercase' }}>{label}</div>
      <div style={{ fontSize: 14, fontWeight: 600, color: accent || '#0f172a' }}>{value}</div>
    </div>);

}

function SponsorCard({ sponsor, accent }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 12,
      padding: 14, borderRadius: 12,
      background: '#fff', border: '1px solid #e2e8f0'
    }}>
      <div style={{
        width: 44, height: 44, borderRadius: 10,
        background: sponsor.logo.color, color: '#fff',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 14, fontWeight: 800, letterSpacing: '-0.02em',
        flexShrink: 0
      }}>{sponsor.logo.glyph}</div>
      <div style={{ minWidth: 0, flex: 1 }}>
        <div style={{ fontSize: 13.5, fontWeight: 700, color: '#0f172a',
          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {sponsor.name}
        </div>
        <div style={{ fontSize: 11.5, color: '#64748b' }}>{sponsor.role}</div>
        <a href="#" style={{
          fontSize: 11.5, color: accent, fontWeight: 600,
          textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 4, marginTop: 2
        }}>
          {sponsor.url}
          <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
            <path d="M5 12h14M13 5l7 7-7 7" strokeLinecap="round" />
          </svg>
        </a>
      </div>
    </div>);

}

// ─── Photos Tab ─────────────────────────────────────────────────────────────

function PhotosTab({ event, accent }) {
  const [playing, setPlaying] = React.useState(false);
  return (
    <Section title="Event media" subtitle={`${event.photos.length} photos · 1 video · 2025 edition`}>
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)',
        gridAutoRows: '130px',
        gap: 8
      }} className="photo-grid">
        {event.photos.map((ph, i) =>
        <div key={i} style={{
          gridColumn: `span ${ph.w}`, gridRow: `span ${ph.h}`,
          position: 'relative', borderRadius: 10, overflow: 'hidden',
          cursor: 'pointer',
          background: '#e2e8f0'
        }}>
            <CardArt scene={ph.scene} style={{ position: 'absolute', inset: 0 }} />
            <div style={{
            position: 'absolute', inset: 0,
            background: 'linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(0,0,0,.65) 100%)'
          }} />
            {/* Date pill */}
            {ph.date && (
              <div style={{
                position: 'absolute', top: 8, left: 8,
                background: 'rgba(15,23,42,.75)',
                backdropFilter: 'blur(4px)',
                color: '#fff', fontSize: 9.5, fontWeight: 700,
                letterSpacing: '.06em', textTransform: 'uppercase',
                padding: '3px 7px', borderRadius: 5,
                display: 'flex', alignItems: 'center', gap: 4,
              }}>
                <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                  <rect x="3" y="5" width="18" height="16" rx="2"/>
                  <path d="M3 10h18M8 3v4M16 3v4" strokeLinecap="round"/>
                </svg>
                {fmtShort(ph.date)}
              </div>
            )}
            <div style={{
            position: 'absolute', left: 10, bottom: 8, right: 10,
            color: '#fff', fontSize: 11.5, fontWeight: 600,
            textShadow: '0 1px 4px rgba(0,0,0,.4)'
          }}>{ph.caption}</div>
          </div>
        )}

        {/* Video tile — replaces upload placeholder */}
        <div style={{
          gridColumn: 'span 2', gridRow: 'span 1',
          position: 'relative', borderRadius: 10, overflow: 'hidden',
          cursor: 'pointer',
          background: '#0f172a',
        }} onClick={() => setPlaying(p => !p)}>
          <CardArt scene={event.video.poster} style={{ position: 'absolute', inset: 0 }} />
          <div style={{
            position: 'absolute', inset: 0,
            background: playing
              ? 'rgba(15,23,42,.6)'
              : 'linear-gradient(180deg, rgba(15,23,42,.2) 0%, rgba(15,23,42,.85) 100%)',
          }}/>

          {/* Video chip top-left */}
          <div style={{
            position: 'absolute', top: 8, left: 8,
            background: accent, color: '#fff',
            fontSize: 9.5, fontWeight: 800, letterSpacing: '.1em',
            padding: '3px 7px', borderRadius: 5,
            textTransform: 'uppercase',
            display: 'flex', alignItems: 'center', gap: 4,
          }}>
            <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#fff',
              animation: 'pulse 1.5s infinite' }}/>
            Video
          </div>

          {/* Duration top-right */}
          <div style={{
            position: 'absolute', top: 8, right: 8,
            background: 'rgba(15,23,42,.85)',
            color: '#fff', fontSize: 10.5, fontWeight: 700,
            padding: '2px 7px', borderRadius: 4,
            fontVariantNumeric: 'tabular-nums',
          }}>{event.video.duration}</div>

          {/* Play button center */}
          <div style={{
            position: 'absolute', left: '50%', top: '50%',
            transform: 'translate(-50%, -50%)',
            width: 54, height: 54, borderRadius: '50%',
            background: 'rgba(255,255,255,.95)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 8px 24px rgba(0,0,0,.4)',
            transition: 'transform .15s',
          }}>
            {playing ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="#0f172a">
                <rect x="6" y="5" width="4" height="14" rx="1"/>
                <rect x="14" y="5" width="4" height="14" rx="1"/>
              </svg>
            ) : (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="#0f172a"
                style={{ marginLeft: 3 }}>
                <path d="M8 5v14l11-7z"/>
              </svg>
            )}
          </div>

          {/* Bottom info */}
          <div style={{
            position: 'absolute', left: 12, bottom: 10, right: 12,
            color: '#fff',
          }}>
            <div style={{
              fontFamily: "'Space Grotesk', sans-serif",
              fontSize: 14, fontWeight: 700, letterSpacing: '-0.01em',
              textShadow: '0 1px 4px rgba(0,0,0,.5)',
            }}>{event.video.title}</div>
            <div style={{
              fontSize: 10.5, color: 'rgba(255,255,255,.85)',
              marginTop: 2, display: 'flex', alignItems: 'center', gap: 8,
              textShadow: '0 1px 3px rgba(0,0,0,.5)',
            }}>
              <span>{fmtShort(event.video.date)}</span>
              <span style={{ opacity: .5 }}>·</span>
              <span>{event.video.views.toLocaleString()} views</span>
            </div>
          </div>
        </div>
      </div>
      <style>{`
        @media (max-width: 720px) { .photo-grid { grid-template-columns: repeat(2,1fr) !important; } }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: .3; }
        }
      `}</style>
    </Section>);
}

// ─── Reviews Tab ────────────────────────────────────────────────────────────

function ReviewsTab({ event, accent }) {
  const [filter, setFilter] = React.useState('all');
  const [sort, setSort] = React.useState('helpful');
  const [showForm, setShowForm] = React.useState(false);

  const filtered = event.reviewsList.filter((r) =>
  filter === 'all' || r.ratingType === filter
  ).slice().sort((a, b) => {
    if (sort === 'helpful') return b.helpful - a.helpful;
    if (sort === 'recent') return new Date(b.date) - new Date(a.date);
    if (sort === 'rating-high') return b.rating - a.rating;
    if (sort === 'rating-low') return a.rating - b.rating;
    return 0;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* Big accent "Write a review" hero block — attention-grabber */}
      <WriteReviewHero id="write-review-cta" event={event} accent={accent}
      showForm={showForm} onOpenForm={() => setShowForm((s) => !s)} />

      <Section title="Ratings overview" subtitle={`${event.reviews} verified reviews`}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}
        className="hl-grid">
          <RatingCard kind="Coach Rating" value={event.coachRating} reviews={event.coachReviews}
          distribution={[2, 4, 12, 38, 86]} accent={accent} />
          <RatingCard kind="Attendee Rating" value={event.attendeeRating} reviews={event.attendeeReviews}
          distribution={[1, 5, 18, 52, 100]} accent={accent} />
        </div>
      </Section>

      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        gap: 10, flexWrap: 'wrap',
        padding: '6px 2px'
      }}>
        <div style={{ fontSize: 12.5, fontWeight: 600, color: '#475569' }}>
          Showing <b style={{ color: '#0f172a' }}>{filtered.length}</b> of {event.reviewsList.length} reviews
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <div style={{
            display: 'flex', background: '#fff', border: '1px solid #e2e8f0',
            padding: 2, borderRadius: 9, gap: 1
          }}>
            {[
            { v: 'all', l: `All (${event.reviewsList.length})` },
            { v: 'coach', l: 'Coaches' },
            { v: 'attendee', l: 'Attendees' }].
            map((f) =>
            <button key={f.v} onClick={() => setFilter(f.v)} style={{
              padding: '5px 10px',
              background: filter === f.v ? '#0f172a' : 'transparent',
              color: filter === f.v ? '#fff' : '#475569',
              border: 0, borderRadius: 7,
              fontSize: 12, fontWeight: 600, cursor: 'pointer',
              fontFamily: 'inherit'
            }}>{f.l}</button>
            )}
          </div>
          <select value={sort} onChange={(e) => setSort(e.target.value)} style={{
            background: '#fff', border: '1px solid #e2e8f0',
            borderRadius: 9, padding: '5px 9px', fontSize: 12,
            fontFamily: 'inherit', color: '#0f172a', fontWeight: 600, cursor: 'pointer'
          }}>
            <option value="helpful">Most helpful</option>
            <option value="recent">Most recent</option>
            <option value="rating-high">Highest rating</option>
            <option value="rating-low">Lowest rating</option>
          </select>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {filtered.map((r) =>
        <ReviewCard key={r.id} review={r} accent={accent} />
        )}
      </div>
    </div>);

}

function WriteReviewHero({ id, event, accent, showForm, onOpenForm }) {
  const lastEdition = event.pastEditions[0];
  return (
    <div id={id} style={{
      background: '#fff',
      border: `1.5px solid ${accent}`,
      borderRadius: 14, overflow: 'hidden',
      position: 'relative',
      boxShadow: `0 0 0 4px ${accent}10`
    }}>
      <div style={{
        background: `linear-gradient(95deg, ${accent} 0%, #b91c1c 60%, #7f1d1d 100%)`,
        color: '#fff',
        padding: '14px 18px',
        display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap',
        position: 'relative', overflow: 'hidden'
      }}>
        <svg viewBox="0 0 600 80" preserveAspectRatio="xMidYMid slice"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: .12 }}>
          <g fill="#fff">
            {[40, 120, 200, 280, 360, 440, 520].map((x, i) =>
            <path key={i} d={`M${x} ${15 + i % 2 * 30} l3 7 7 1 -5 5 1 7 -6 -3 -6 3 1 -7 -5 -5 7 -1z`} />
            )}
          </g>
        </svg>
        <div style={{ flex: 1, minWidth: 0, position: 'relative', zIndex: 1 }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            fontSize: 9.5, fontWeight: 700, letterSpacing: '.12em',
            textTransform: 'uppercase', opacity: .85
          }}>
            <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#fff' }} />
            Just attended · {lastEdition.year}
          </div>
          <div style={{
            fontFamily: "'Space Grotesk', sans-serif",
            fontSize: 17, fontWeight: 800, letterSpacing: '-0.01em',
            lineHeight: 1.15, marginTop: 2
          }}>
            How was your experience at the {lastEdition.year} {event.name}?
          </div>
          <div style={{ fontSize: 12, opacity: .85, marginTop: 4 }}>
            It only takes 90 seconds — your honest review helps {event.meta.teams}+ teams choose where to play next.
          </div>
        </div>

        {/* Star rating capture */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10,
          position: 'relative', zIndex: 1 }}>
          <div style={{
            background: 'rgba(255,255,255,.12)', padding: '6px 8px', borderRadius: 9,
            display: 'flex', gap: 3, border: '1px solid rgba(255,255,255,.22)'
          }}>
            {[1, 2, 3, 4, 5].map((i) =>
            <button key={i} onClick={onOpenForm} title={`${i} stars`} style={{
              background: 'transparent', border: 0, padding: 0, cursor: 'pointer',
              color: '#fff', lineHeight: 0
            }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="rgba(255,255,255,.3)"
              stroke="#fff" strokeWidth="1.5"
              style={{ cursor: 'pointer' }}>
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                </svg>
              </button>
            )}
          </div>
          <button onClick={onOpenForm} style={{
            background: '#fff', color: accent,
            border: 0, borderRadius: 10,
            padding: '10px 16px', fontSize: 13, fontWeight: 700,
            cursor: 'pointer', fontFamily: 'inherit',
            display: 'flex', alignItems: 'center', gap: 6,
            whiteSpace: 'nowrap',
            boxShadow: '0 2px 6px rgba(0,0,0,.18)'
          }}>
            {showForm ? 'Close form' : 'Write a review'}
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
              <path d="M5 12h14M13 5l7 7-7 7" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </div>

      {/* Expandable form preview */}
      {showForm && <ReviewForm event={event} accent={accent} onClose={onOpenForm} />}

      {/* Trust strip */}
      {!showForm &&
      <div style={{
        display: 'flex', alignItems: 'center', gap: 16,
        padding: '10px 18px', background: '#f8fafc',
        borderTop: '1px solid #f1f5f9',
        fontSize: 11.5, color: '#64748b',
        flexWrap: 'wrap'
      }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="#10b981">
              <path d="M9 12l2 2 4-4M22 12c0 5.523-4.477 10-10 10S2 17.523 2 12 6.477 2 12 2s10 4.477 10 10z" />
            </svg>
            Verified attendees only
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" strokeLinecap="round" />
            </svg>
            90 sec average
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="7" r="4" /><path d="M5 21c0-3.5 3-6 7-6s7 2.5 7 6" />
            </svg>
            
          </span>
        </div>
      }
    </div>);

}

function ReviewForm({ event, accent, onClose }) {
  const [rating, setRating] = React.useState(0);
  const [hover, setHover] = React.useState(0);
  const [role, setRole] = React.useState('coach');
  return (
    <div style={{ padding: '16px 18px 18px', background: '#fff' }}>
      <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginBottom: 12 }}>
        <div>
          <div style={{ fontSize: 10.5, fontWeight: 700, color: '#94a3b8',
            letterSpacing: '.08em', textTransform: 'uppercase', marginBottom: 6 }}>I attended as</div>
          <div style={{ display: 'flex', background: '#f1f5f9', padding: 3, borderRadius: 9, gap: 1 }}>
            {[
            { v: 'coach', l: 'Coach / Director' },
            { v: 'attendee', l: 'Parent / Player' }].
            map((r) =>
            <button key={r.v} onClick={() => setRole(r.v)} style={{
              padding: '6px 12px',
              background: role === r.v ? '#fff' : 'transparent',
              color: role === r.v ? '#0f172a' : '#475569',
              border: 0, borderRadius: 7, fontSize: 12, fontWeight: 600,
              cursor: 'pointer', fontFamily: 'inherit',
              boxShadow: role === r.v ? '0 1px 3px rgba(15,23,42,.1)' : 'none'
            }}>{r.l}</button>
            )}
          </div>
        </div>
        <div>
          <div style={{ fontSize: 10.5, fontWeight: 700, color: '#94a3b8',
            letterSpacing: '.08em', textTransform: 'uppercase', marginBottom: 6 }}>Your overall rating</div>
          <div style={{ display: 'flex', gap: 3 }}>
            {[1, 2, 3, 4, 5].map((i) => {
              const filled = (hover || rating) >= i;
              return (
                <button key={i} onClick={() => setRating(i)}
                onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(0)}
                style={{ background: 'transparent', border: 0, padding: 0, cursor: 'pointer', lineHeight: 0 }}>
                  <svg width="26" height="26" viewBox="0 0 24 24"
                  fill={filled ? '#f59e0b' : '#fff'}
                  stroke={filled ? '#f59e0b' : '#cbd5e1'} strokeWidth="1.6">
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                  </svg>
                </button>);

            })}
            <span style={{
              alignSelf: 'center', fontSize: 12, fontWeight: 600,
              color: rating ? '#0f172a' : '#94a3b8', marginLeft: 8
            }}>
              {rating ? ['', 'Disappointing', 'Could be better', 'Decent', 'Great', 'Outstanding'][rating] : 'Pick a rating'}
            </span>
          </div>
        </div>
      </div>

      <div style={{ marginBottom: 10 }}>
        <div style={{ fontSize: 10.5, fontWeight: 700, color: '#94a3b8',
          letterSpacing: '.08em', textTransform: 'uppercase', marginBottom: 6 }}>Headline</div>
        <input placeholder="e.g. Best showcase in the West" style={{
          width: '100%', padding: '9px 12px', fontSize: 13.5,
          border: '1px solid #e2e8f0', borderRadius: 9,
          fontFamily: 'inherit', outline: 'none'
        }} />
      </div>

      <div style={{ marginBottom: 12 }}>
        <div style={{ fontSize: 10.5, fontWeight: 700, color: '#94a3b8',
          letterSpacing: '.08em', textTransform: 'uppercase', marginBottom: 6 }}>What stood out?</div>
        <textarea placeholder="Competition, officiating, facilities, organization, communication… share what mattered most."
        rows={4} style={{
          width: '100%', padding: '10px 12px', fontSize: 13,
          border: '1px solid #e2e8f0', borderRadius: 9,
          fontFamily: 'inherit', outline: 'none', resize: 'vertical',
          lineHeight: 1.5
        }} />
      </div>

      <div style={{ marginBottom: 14 }}>
        <div style={{ fontSize: 10.5, fontWeight: 700, color: '#94a3b8',
          letterSpacing: '.08em', textTransform: 'uppercase', marginBottom: 6 }}>Tags (pick all that apply)</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {['Well-run', 'Officiating', 'Competition', 'Recruiting', 'Facilities', 'Communication', 'Travel', 'Family-friendly', 'Value', 'Heat protocol'].map((tag) =>
          <button key={tag} style={{
            fontSize: 11.5, fontWeight: 600, color: '#475569',
            background: '#f1f5f9', padding: '4px 10px', borderRadius: 999,
            border: 0, cursor: 'pointer', fontFamily: 'inherit'
          }}>{tag}</button>
          )}
        </div>
      </div>

      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap',
        paddingTop: 10, borderTop: '1px solid #f1f5f9'
      }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 12, color: '#475569' }}>
          <input type="checkbox" style={{ accentColor: accent }} />
          Post anonymously
        </label>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={onClose} style={{
            background: 'transparent', border: '1px solid #e2e8f0', borderRadius: 10,
            padding: '8px 14px', fontSize: 12.5, fontWeight: 600, cursor: 'pointer',
            fontFamily: 'inherit', color: '#475569'
          }}>Cancel</button>
          <button style={{
            background: accent, color: '#fff', border: 0, borderRadius: 10,
            padding: '8px 18px', fontSize: 12.5, fontWeight: 700, cursor: 'pointer',
            fontFamily: 'inherit'
          }}>Submit review</button>
        </div>
      </div>
    </div>);

}

function RatingCard({ kind, value, reviews, distribution, accent }) {
  const max = Math.max(...distribution);
  return (
    <div style={{
      background: '#f8fafc', border: '1px solid #f1f5f9', borderRadius: 12,
      padding: '14px 16px',
      display: 'grid', gridTemplateColumns: '110px 1fr', gap: 14, alignItems: 'center'
    }}>
      <div>
        <div style={{ fontSize: 11.5, fontWeight: 700, color: '#475569' }}>{kind}</div>
        <div style={{
          fontFamily: "'Space Grotesk', sans-serif",
          fontSize: 30, fontWeight: 800, letterSpacing: '-0.03em',
          color: '#0f172a', lineHeight: 1, marginTop: 2,
          display: 'flex', alignItems: 'baseline', gap: 2
        }}>
          {value.toFixed(1)}
          <span style={{ fontSize: 13, color: '#94a3b8', fontWeight: 600 }}>/5</span>
        </div>
        <Stars value={value} size={12} />
        <div style={{ fontSize: 10.5, color: '#64748b', marginTop: 3 }}>{reviews} reviews</div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {[5, 4, 3, 2, 1].map((s) => {
          const count = distribution[s - 1];
          const pct = count / max * 100;
          return (
            <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ fontSize: 10.5, color: '#64748b', width: 10, fontWeight: 600 }}>{s}</span>
              <svg width="9" height="9" viewBox="0 0 24 24" fill="#f59e0b">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
              <div style={{ flex: 1, height: 5, background: '#e2e8f0', borderRadius: 3, overflow: 'hidden' }}>
                <div style={{ width: `${pct}%`, height: '100%', background: accent, borderRadius: 3 }} />
              </div>
              <span style={{ fontSize: 10, color: '#94a3b8', width: 20, textAlign: 'right',
                fontVariantNumeric: 'tabular-nums' }}>{count}</span>
            </div>);

        })}
      </div>
    </div>);

}

function ReviewCard({ review, accent }) {
  const initials = review.author.split(' ').map((w) => w[0]).slice(0, 2).join('');
  return (
    <article style={{
      background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12,
      padding: '14px 16px'
    }}>
      <header style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
        <div style={{
          width: 36, height: 36, borderRadius: '50%',
          background: review.ratingType === 'coach' ?
          'linear-gradient(135deg, #0f172a, #1e293b)' :
          `linear-gradient(135deg, ${accent}, #f97316)`,
          color: '#fff', fontSize: 12, fontWeight: 700,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0
        }}>{initials}</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: '#0f172a' }}>{review.author}</span>
            {review.verified &&
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: 3,
              fontSize: 10, fontWeight: 700, color: '#047857',
              background: '#ecfdf5', padding: '1px 6px', borderRadius: 999
            }}>
                <svg width="8" height="8" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M9 12l2 2 4-4M22 12c0 5.523-4.477 10-10 10S2 17.523 2 12 6.477 2 12 2s10 4.477 10 10z" />
                </svg>
                Verified
              </span>
            }
            <span style={{
              fontSize: 10, fontWeight: 700, color: '#0f172a',
              background: review.ratingType === 'coach' ? '#dbeafe' : '#fef3c7',
              padding: '1px 6px', borderRadius: 999, textTransform: 'capitalize'
            }}>{review.ratingType}</span>
          </div>
          <div style={{ fontSize: 11.5, color: '#64748b', marginTop: 1 }}>
            {review.role} · <span>{review.date}</span>
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <Stars value={review.rating} size={12} />
        </div>
      </header>
      <h3 style={{
        fontSize: 14, fontWeight: 700, color: '#0f172a',
        margin: '9px 0 3px 0', letterSpacing: '-0.01em'
      }}>{review.title}</h3>
      <p style={{ fontSize: 13, color: '#334155', lineHeight: 1.55, margin: 0 }}>
        {review.body}
      </p>
      <footer style={{
        display: 'flex', alignItems: 'center', gap: 10, marginTop: 10,
        flexWrap: 'wrap'
      }}>
        <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
          {review.tags.map((tag) =>
          <span key={tag} style={{
            fontSize: 10.5, fontWeight: 600, color: '#475569',
            background: '#f1f5f9', padding: '2px 8px', borderRadius: 999
          }}>{tag}</span>
          )}
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 4 }}>
          <button style={{
            display: 'flex', alignItems: 'center', gap: 5,
            background: 'transparent', border: '1px solid #e2e8f0',
            borderRadius: 7, padding: '4px 9px',
            fontSize: 11, color: '#475569', fontWeight: 600, cursor: 'pointer',
            fontFamily: 'inherit'
          }}>
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M7 22V11M2 13v7a2 2 0 002 2h3M22 11h-7l-1-8h-2a2 2 0 00-2 2v6h-2v11h10l3-6v-5z" strokeLinejoin="round" />
            </svg>
            Helpful ({review.helpful})
          </button>
        </div>
      </footer>
    </article>);

}

// ─── Past Events Tab ────────────────────────────────────────────────────────

function PastEventsTab({ event, accent, onReview }) {
  return (
    <Section title="Past editions" subtitle={`${event.pastEditions.length} previous years`}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {event.pastEditions.map((p, i) =>
        <PastEditionRow key={p.year} edition={p} accent={accent} isLatest={i === 0} onReview={onReview} />
        )}
      </div>
    </Section>);

}

function PastEditionRow({ edition, accent, isLatest, onReview }) {
  return (
    <div style={{
      display: 'grid', gridTemplateColumns: '140px 1fr auto', gap: 14,
      padding: 12, borderRadius: 12,
      background: '#fff', border: '1px solid #e2e8f0'
    }} className="past-row">
      <div style={{ position: 'relative', height: 90, borderRadius: 9, overflow: 'hidden' }}>
        <CardArt scene={edition.scene} style={{ position: 'absolute', inset: 0 }} />
        <div style={{
          position: 'absolute', top: 6, left: 6,
          background: 'rgba(255,255,255,.95)',
          color: '#0f172a', fontSize: 10.5, fontWeight: 800,
          padding: '2px 7px', borderRadius: 5
        }}>{edition.year}</div>
        {isLatest &&
        <div style={{
          position: 'absolute', bottom: 6, left: 6,
          background: accent, color: '#fff',
          fontSize: 8.5, fontWeight: 800, letterSpacing: '.08em',
          padding: '2px 6px', borderRadius: 3, textTransform: 'uppercase'
        }}>Most recent</div>
        }
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', minWidth: 0 }}>
        <div style={{
          fontFamily: "'Space Grotesk', sans-serif",
          fontSize: 14.5, fontWeight: 700, color: '#0f172a', letterSpacing: '-0.01em'
        }}>
          {edition.year} edition
        </div>
        <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>{edition.note}</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 6, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 11.5, color: '#334155', display: 'flex', alignItems: 'center', gap: 4 }}>
            <svg width="11" height="11" viewBox="0 0 24 24" fill="#f59e0b">
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
            </svg>
            <b style={{ color: '#0f172a' }}>{edition.rating}</b> ({edition.reviews})
          </span>
          <span style={{ fontSize: 11.5, color: '#334155' }}>
            <b style={{ color: '#0f172a' }}>{edition.teams}</b> teams
          </span>
          <span style={{ fontSize: 11.5, color: '#334155', display: 'flex', alignItems: 'center', gap: 4 }}>
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke={accent} strokeWidth="2">
              <path d="M6 9a6 6 0 0012 0V3H6v6zM12 15v6M9 21h6" />
            </svg>
            <b style={{ color: '#0f172a' }}>{edition.champion}</b>
          </span>
        </div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'stretch', gap: 6, justifyContent: 'center' }}>
        {isLatest &&
        <button onClick={onReview} style={{
          background: accent, color: '#fff', border: 0, borderRadius: 8,
          padding: '7px 12px', fontSize: 11.5, fontWeight: 700,
          cursor: 'pointer', fontFamily: 'inherit',
          whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 5
        }}>
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
              <path d="M12 20h9M16.5 3.5a2.121 2.121 0 113 3L7 19l-4 1 1-4L16.5 3.5z" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Rate this edition
          </button>
        }
        <button style={{
          background: '#fff', border: '1px solid #e2e8f0', borderRadius: 8,
          padding: '7px 12px', fontSize: 11.5, fontWeight: 600,
          color: '#0f172a', cursor: 'pointer', fontFamily: 'inherit',
          whiteSpace: 'nowrap'
        }}>View recap →</button>
      </div>
      <style>{`
        @media (max-width: 720px) {
          .past-row { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>);

}

// ─── Right sidebar cards ────────────────────────────────────────────────────

function RegisterCard({ event, accent, onReview }) {
  const daysToDeadline = Math.max(0, Math.ceil(
    (new Date(event.registrationDeadline) - new Date('2026-05-21')) / 86400000));
  return (
    <div style={{
      background: '#fff', border: '1px solid #e2e8f0', borderRadius: 14,
      padding: '16px 18px', position: 'sticky', top: 16
    }}>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 8 }}>
        <div>
          <div style={{
            fontFamily: "'Space Grotesk', sans-serif",
            fontSize: 24, fontWeight: 800, color: '#0f172a',
            letterSpacing: '-0.02em', lineHeight: 1
          }}>
            ${event.meta.fee.toLocaleString()}
            <span style={{ fontSize: 12, color: '#64748b', fontWeight: 500, marginLeft: 3 }}>
              / team
            </span>
          </div>
          <div style={{ fontSize: 11.5, color: '#64748b', marginTop: 3 }}>
            Includes refs, medic, kit
          </div>
        </div>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4,
          fontSize: 10.5, fontWeight: 700, color: '#b91c1c',
          background: '#fee2e2', padding: '3px 7px', borderRadius: 999 }}>
          12 spots
        </span>
      </div>

      <div style={{
        marginTop: 10, padding: '8px 10px',
        background: '#f8fafc', borderRadius: 9,
        display: 'flex', alignItems: 'center', gap: 8
      }}>
        <div style={{
          width: 24, height: 24, borderRadius: 6,
          background: `${accent}15`, color: accent,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0
        }}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" strokeLinecap="round" />
          </svg>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 12, color: '#0f172a', fontWeight: 700 }}>
            {daysToDeadline} days to register
          </div>
          <div style={{ fontSize: 10.5, color: '#64748b' }}>Deadline {fmtShort(event.registrationDeadline)}</div>
        </div>
      </div>

      <button style={{
        marginTop: 12, width: '100%',
        background: accent, color: '#fff', border: 0, borderRadius: 11,
        padding: '11px 16px', fontSize: 13.5, fontWeight: 700,
        cursor: 'pointer', fontFamily: 'inherit',
        letterSpacing: '-0.01em'
      }}>
        Register your team
      </button>
      <button style={{
        marginTop: 6, width: '100%',
        background: 'transparent', color: '#0f172a',
        border: '1px solid #e2e8f0', borderRadius: 11,
        padding: '9px 16px', fontSize: 12.5, fontWeight: 600,
        cursor: 'pointer', fontFamily: 'inherit'
      }}>
        Contact event director
      </button>

      <div style={{
        marginTop: 10, padding: '8px 0 0 0',
        borderTop: '1px solid #f1f5f9',
        display: 'flex', alignItems: 'center', gap: 6,
        fontSize: 10.5, color: '#64748b'
      }}>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6l8-4z" />
          <path d="M9 12l2 2 4-4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Pay nothing until roster is approved
      </div>

      {/* Attended-before nudge */}
      <div style={{
        marginTop: 12, paddingTop: 12,
        borderTop: '1px solid #f1f5f9'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: '#64748b' }}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="#f59e0b">
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
          </svg>
          Attended a past edition?
        </div>
        <button onClick={onReview} style={{
          marginTop: 6, width: '100%',
          background: '#fff', color: accent,
          border: `1.5px solid ${accent}`, borderRadius: 10,
          padding: '8px 12px', fontSize: 12, fontWeight: 700,
          cursor: 'pointer', fontFamily: 'inherit',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6
        }}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <path d="M12 20h9M16.5 3.5a2.121 2.121 0 113 3L7 19l-4 1 1-4L16.5 3.5z" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Write a review
        </button>
      </div>
    </div>);

}

function HostCard({ event, accent }) {
  return (
    <div style={{
      background: '#fff', border: '1px solid #e2e8f0', borderRadius: 14,
      padding: '14px 18px', marginTop: 10
    }}>
      <div style={{ fontSize: 10.5, fontWeight: 700, color: '#94a3b8',
        letterSpacing: '.06em', textTransform: 'uppercase' }}>Hosted by</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 7 }}>
        <div style={{
          width: 40, height: 40, borderRadius: 10,
          background: event.hostLogo.color, color: '#fff',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 13, fontWeight: 800, letterSpacing: '-0.02em',
          flexShrink: 0
        }}>{event.hostLogo.glyph}</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#0f172a' }}>{event.host}</div>
          <div style={{ fontSize: 11, color: '#64748b' }}>
            Since 2014 · 11 events · 4.8 avg
          </div>
        </div>
      </div>
      <div style={{
        marginTop: 8, paddingTop: 8,
        borderTop: '1px solid #f1f5f9',
        display: 'flex', justifyContent: 'space-between'
      }}>
        <button style={{
          background: 'transparent', border: 0, padding: 0, cursor: 'pointer',
          fontSize: 12, color: accent, fontWeight: 600, fontFamily: 'inherit'
        }}>Message host</button>
        <button style={{
          background: 'transparent', border: 0, padding: 0, cursor: 'pointer',
          fontSize: 12, color: '#64748b', fontWeight: 500, fontFamily: 'inherit'
        }}>See all events</button>
      </div>
    </div>);

}

function ShareCard({ event, accent }) {
  return (
    <div style={{
      background: '#fff', border: '1px solid #e2e8f0', borderRadius: 14,
      padding: '14px 18px', marginTop: 10
    }}>
      <div style={{ fontSize: 10.5, fontWeight: 700, color: '#94a3b8',
        letterSpacing: '.06em', textTransform: 'uppercase' }}>Share with your team</div>
      <div style={{ display: 'flex', gap: 6, marginTop: 9 }}>
        {[
        { name: 'Copy link', icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10 13a5 5 0 007 0l3-3a5 5 0 00-7-7l-1 1M14 11a5 5 0 00-7 0l-3 3a5 5 0 007 7l1-1" /></svg> },
        { name: 'Email', icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="4" width="20" height="16" rx="2" /><path d="M22 6l-10 7L2 6" /></svg> },
        { name: 'X', icon: <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2H21.5l-7.5 8.6L23 22h-7.06l-5.52-7.22L4 22H.74l8.04-9.2L1 2h7.24l5 6.6L18.244 2z" /></svg> },
        { name: 'WhatsApp', icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M17.5 14.4c-.3-.1-1.7-.8-2-.9-.3-.1-.5-.1-.7.2-.2.3-.8.9-1 1.1-.2.2-.4.2-.7.1-.3-.1-1.2-.4-2.3-1.4-.9-.8-1.5-1.7-1.6-2-.2-.3 0-.4.1-.6.1-.1.3-.4.5-.6.1-.2.2-.3.3-.5.1-.2.1-.4 0-.5-.1-.1-.7-1.6-.9-2.2-.2-.5-.5-.5-.7-.5-.2 0-.4 0-.6 0-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1 2.9 1.2 3.1c.2.2 2.2 3.3 5.3 4.6.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.7-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.2-.3-.3-.6-.4zM12 0C5.4 0 0 5.4 0 12c0 2.1.5 4.1 1.5 5.9L0 24l6.2-1.6c1.7.9 3.7 1.5 5.8 1.5 6.6 0 12-5.4 12-12S18.6 0 12 0zm0 22c-1.9 0-3.7-.5-5.2-1.4l-.4-.2-3.7 1 1-3.6-.2-.4C2.5 15.8 2 13.9 2 12 2 6.5 6.5 2 12 2s10 4.5 10 10-4.5 10-10 10z" /></svg> }].
        map((s) =>
        <button key={s.name} style={{
          flex: 1, padding: '8px 4px',
          background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8,
          color: '#475569', cursor: 'pointer', fontFamily: 'inherit',
          fontSize: 10, fontWeight: 600,
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3
        }}>
            <span style={{ color: '#0f172a' }}>{s.icon}</span>
            {s.name}
          </button>
        )}
      </div>
    </div>);

}

// ─── Utils ──────────────────────────────────────────────────────────────────

function fmtRange(start, end) {
  const s = new Date(start),e = new Date(end);
  const m = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  if (s.getMonth() === e.getMonth()) {
    return `${m[s.getMonth()]} ${s.getDate()}–${e.getDate()}, ${e.getFullYear()}`;
  }
  return `${m[s.getMonth()]} ${s.getDate()} – ${m[e.getMonth()]} ${e.getDate()}, ${e.getFullYear()}`;
}
function fmtShort(d) {
  const m = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const dt = new Date(d);
  return `${m[dt.getMonth()]} ${dt.getDate()}, ${dt.getFullYear()}`;
}

ReactDOM.createRoot(document.getElementById('root')).render(<EventApp />);