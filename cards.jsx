// cards.jsx — TournamentCard with density + featured highlight variants

function TournamentCard({ t, density, featuredStyle, isActive, onHover, onLeave, onClick, accent }) {
  const isFeatured = t.featured;
  const isPromoted = t.promoted;

  if (density === 'compact') {
    return <CompactCard t={t} featuredStyle={featuredStyle} isActive={isActive}
      onHover={onHover} onLeave={onLeave} onClick={onClick} accent={accent} />;
  }
  if (density === 'image-led') {
    return <ImageLedCard t={t} featuredStyle={featuredStyle} isActive={isActive}
      onHover={onHover} onLeave={onLeave} onClick={onClick} accent={accent} />;
  }
  return <HybridCard t={t} featuredStyle={featuredStyle} isActive={isActive}
    onHover={onHover} onLeave={onLeave} onClick={onClick} accent={accent} />;
}

function PromotedBadge({ sponsor }) {
  return (
    <div style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      background: '#fef9c3', color: '#713f12',
      fontSize: 10, fontWeight: 700,
      letterSpacing: '.08em', textTransform: 'uppercase',
      padding: '3px 8px', borderRadius: 4,
      border: '1px solid #fde68a',
    }}>
      <svg width="8" height="8" viewBox="0 0 24 24" fill="currentColor">
        <path d="M3 12l5-7 4 4 4-8 5 11H3z"/>
      </svg>
      Promoted {sponsor ? `· ${sponsor}` : ''}
    </div>
  );
}

function FeaturedFrame({ children, t, featuredStyle, accent }) {
  if (!t.featured) return children;
  if (featuredStyle === 'subtle') {
    return (
      <div style={{
        background: '#fff',
        border: `1px solid ${accent}33`,
        borderRadius: 16,
        overflow: 'hidden',
        position: 'relative',
      }}>
        {children}
        <div style={{
          position: 'absolute', top: 12, left: 12, zIndex: 5,
          background: '#fff', color: '#0f172a',
          fontSize: 10, fontWeight: 700, letterSpacing: '.08em',
          textTransform: 'uppercase',
          padding: '4px 8px', borderRadius: 6,
          boxShadow: '0 1px 3px rgba(15,23,42,.1)',
          display: 'flex', alignItems: 'center', gap: 5,
        }}>
          <svg width="9" height="9" viewBox="0 0 24 24" fill={accent}>
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
          </svg>
          Featured
        </div>
      </div>
    );
  }
  // bold
  return (
    <div style={{
      background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
      padding: 2,
      borderRadius: 18,
      position: 'relative',
    }}>
      <div style={{
        position: 'absolute', top: -10, left: 16, zIndex: 5,
        background: accent, color: '#fff',
        fontSize: 10, fontWeight: 800, letterSpacing: '.1em',
        textTransform: 'uppercase',
        padding: '5px 10px', borderRadius: 6,
        display: 'flex', alignItems: 'center', gap: 5,
      }}>
        <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
        </svg>
        Featured Tournament
      </div>
      <div style={{
        background: '#fff',
        borderRadius: 16,
        overflow: 'hidden',
      }}>
        {children}
      </div>
    </div>
  );
}

// ── Hybrid (default) ────────────────────────────────────────
function HybridCard({ t, featuredStyle, isActive, onHover, onLeave, onClick, accent }) {
  return (
    <FeaturedFrame t={t} featuredStyle={featuredStyle} accent={accent}>
    <div
      onMouseEnter={() => onHover(t.id)}
      onMouseLeave={onLeave}
      onClick={() => onClick(t.id)}
      style={{
        display: 'grid',
        gridTemplateColumns: '180px 1fr',
        gap: 0,
        background: t.featured ? 'transparent' : '#fff',
        border: t.featured ? 'none' : `1px solid ${isActive ? '#0f172a' : '#e2e8f0'}`,
        borderRadius: 16,
        overflow: 'hidden',
        cursor: 'pointer',
        boxShadow: isActive ? '0 8px 24px rgba(15,23,42,.14)' : '0 1px 2px rgba(15,23,42,.04)',
        transition: 'box-shadow .15s, border-color .15s',
      }}>
      <div style={{
        position: 'relative',
        minHeight: 180,
        display: 'flex', alignItems: 'flex-end', padding: 12,
      }}>
        <CardArt scene={t.scene} style={{ position: 'absolute', inset: 0 }} />
        {t.promoted && (
          <div style={{ position: 'absolute', top: 10, left: 10, zIndex: 3 }}>
            <PromotedBadge sponsor={t.sponsor} />
          </div>
        )}
        {t.status === 'Closed' && (
          <div style={{
            position: 'absolute', inset: 0, background: 'rgba(15,23,42,.55)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#fff', fontSize: 13, fontWeight: 700, letterSpacing: '.08em',
            textTransform: 'uppercase',
          }}>Registration closed</div>
        )}
      </div>
      <div style={{ padding: '14px 16px 16px', display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
          <div style={{ fontSize: 15.5, fontWeight: 700, color: '#0f172a',
            letterSpacing: '-0.01em', lineHeight: 1.2, minWidth: 0 }}>{t.name}</div>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 4,
            background: '#fff', border: '1px solid #e2e8f0',
            padding: '3px 8px', borderRadius: 999,
            fontSize: 11.5, fontWeight: 700, color: '#0f172a',
            flexShrink: 0,
          }}>
            <Star /> {t.rating}
            <span style={{ color: '#94a3b8', fontWeight: 500 }}>({t.reviews})</span>
          </div>
        </div>

        <div style={{
          display: 'flex', alignItems: 'center', gap: 14, marginTop: 10,
          fontSize: 12.5, color: '#334155', flexWrap: 'wrap',
        }}>
          <Meta icon={<IconCal2/>}>{fmtDateRange(t.dateStart, t.dateEnd)}</Meta>
          <Meta icon={<IconPin2/>}>{t.city}, {t.state}</Meta>
          <Meta icon={<IconBall3/>}><b style={{ color: '#0f172a' }}>{t.format}</b> · {t.surface}</Meta>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 10 }}>
          <Pill bold>{t.age[0]}–{t.age[t.age.length-1]}</Pill>
          <Pill>{t.gender}</Pill>
          <Pill>{t.level}</Pill>
          <Pill>{t.teams} teams</Pill>
        </div>

        <div style={{
          marginTop: 'auto', paddingTop: 12,
          display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
            <ClubLogo host={t.host}/>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: '#0f172a',
                whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {t.host}
              </div>
              <div style={{ fontSize: 10.5, color: '#94a3b8' }}>{t.sanctioned}</div>
            </div>
          </div>
          <div style={{ textAlign: 'right', flexShrink: 0 }}>
            <div style={{ fontSize: 17, fontWeight: 800, color: '#0f172a', letterSpacing: '-0.02em' }}>
              ${t.fee}
            </div>
            <div style={{ fontSize: 10.5, color: '#94a3b8', marginTop: -2 }}>per team</div>
          </div>
        </div>
      </div>
    </div>
    </FeaturedFrame>
  );
}

// ── Compact rows ────────────────────────────────────────────
function CompactCard({ t, featuredStyle, isActive, onHover, onLeave, onClick, accent }) {
  return (
    <div
      onMouseEnter={() => onHover(t.id)}
      onMouseLeave={onLeave}
      onClick={() => onClick(t.id)}
      style={{
        display: 'grid',
        gridTemplateColumns: '64px 1fr auto',
        gap: 14, alignItems: 'center',
        background: t.featured && featuredStyle === 'bold' ? '#fffbeb' : t.promoted ? '#fefce8' : '#fff',
        border: `1px solid ${isActive ? '#0f172a' : t.promoted ? '#fde68a' : t.featured ? `${accent}44` : '#e2e8f0'}`,
        borderLeft: t.featured ? `3px solid ${accent}` : t.promoted ? '3px solid #eab308' : `1px solid ${isActive ? '#0f172a' : '#e2e8f0'}`,
        borderRadius: 12,
        padding: '12px 14px',
        cursor: 'pointer',
        boxShadow: isActive ? '0 6px 20px rgba(15,23,42,.12)' : '0 1px 2px rgba(15,23,42,.03)',
        transition: 'all .15s',
      }}>
      <div style={{
        width: 64, height: 64,
        borderRadius: 10,
        overflow: 'hidden',
        position: 'relative',
        flexShrink: 0,
      }}>
        <CardArt scene={t.scene} style={{ position: 'absolute', inset: 0 }} />
        <div style={{
          position: 'absolute', inset: 0,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: '#fff', fontWeight: 800, fontSize: 12,
          textShadow: '0 1px 3px rgba(0,0,0,.6)',
          letterSpacing: '-0.02em',
        }}>
          {t.format}
        </div>
      </div>
      <div style={{ minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          {t.promoted && <span style={{
            background: '#fef9c3', color: '#713f12',
            fontSize: 9, fontWeight: 800, letterSpacing: '.08em',
            padding: '2px 6px', borderRadius: 3,
            border: '1px solid #fde68a',
            textTransform: 'uppercase',
          }}>Ad</span>}
          {t.featured && <span style={{
            background: accent, color: '#fff', fontSize: 9, fontWeight: 800,
            padding: '2px 5px', borderRadius: 3, letterSpacing: '.08em',
          }}>★</span>}
          <div style={{ fontSize: 14, fontWeight: 700, color: '#0f172a',
            whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {t.name}
          </div>
        </div>
        <div style={{ fontSize: 11.5, color: '#64748b', marginTop: 2,
          display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <span>{fmtDateRange(t.dateStart, t.dateEnd)}</span>
          <span>·</span>
          <span>{t.city}, {t.state}</span>
          <span>·</span>
          <span>{t.age[0]}–{t.age[t.age.length-1]} {t.gender}</span>
          <span>·</span>
          <span>{t.level}</span>
        </div>
      </div>
      <div style={{ textAlign: 'right' }}>
        <div style={{ fontSize: 14, fontWeight: 800, color: '#0f172a' }}>${t.fee}</div>
        <div style={{ fontSize: 11, color: '#64748b', display: 'flex', alignItems: 'center', gap: 3, justifyContent: 'flex-end', marginTop: 2 }}>
          <Star /> {t.rating} <span style={{ color: '#cbd5e1' }}>({t.reviews})</span>
        </div>
      </div>
    </div>
  );
}

// ── Image-led big cards ─────────────────────────────────────
function ImageLedCard({ t, featuredStyle, isActive, onHover, onLeave, onClick, accent }) {
  return (
    <FeaturedFrame t={t} featuredStyle={featuredStyle} accent={accent}>
      <div
        onMouseEnter={() => onHover(t.id)}
        onMouseLeave={onLeave}
        onClick={() => onClick(t.id)}
        style={{
          background: t.featured ? 'transparent' : '#fff',
          border: t.featured ? 'none' : `1px solid ${isActive ? '#0f172a' : '#e2e8f0'}`,
          borderRadius: 16,
          overflow: 'hidden',
          cursor: 'pointer',
          boxShadow: isActive ? '0 10px 30px rgba(15,23,42,.16)' : '0 1px 2px rgba(15,23,42,.04)',
        }}>
        <div style={{
          height: 220, position: 'relative',
          display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
          padding: 14,
        }}>
          <CardArt scene={t.scene} style={{ position: 'absolute', inset: 0 }} />
          <div style={{ position: 'absolute', inset: 0, zIndex: 1,
            background: 'linear-gradient(180deg, rgba(0,0,0,0) 40%, rgba(0,0,0,.35) 100%)' }}/>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, position: 'relative', zIndex: 2 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              {t.promoted && <PromotedBadge sponsor={t.sponsor} />}
              <div style={{
                background: 'rgba(15,23,42,.6)',
                backdropFilter: 'blur(8px)',
                color: '#fff', fontSize: 11, fontWeight: 700,
                padding: '5px 10px', borderRadius: 999,
                letterSpacing: '.04em', textTransform: 'uppercase',
              }}>
                {t.format} · {t.surface}
              </div>
            </div>
            <button style={{
              width: 32, height: 32, borderRadius: '50%',
              background: 'rgba(255,255,255,.95)', border: 0,
              cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
              onClick={(e) => e.stopPropagation()}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#0f172a" strokeWidth="2">
                <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/>
              </svg>
            </button>
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 8, position: 'relative', zIndex: 2 }}>
            <div>
              <div style={{ color: '#fff', fontSize: 19, fontWeight: 800,
                letterSpacing: '-0.02em', textShadow: '0 1px 6px rgba(0,0,0,.45)' }}>
                {t.name}
              </div>
              <div style={{ color: 'rgba(255,255,255,.9)', fontSize: 12.5, marginTop: 2,
                textShadow: '0 1px 4px rgba(0,0,0,.3)' }}>
                {t.tagline}
              </div>
            </div>
            <div style={{
              background: 'rgba(255,255,255,.95)',
              padding: '6px 10px', borderRadius: 10,
              display: 'flex', alignItems: 'center', gap: 5,
              fontSize: 12, fontWeight: 700, color: '#0f172a',
            }}>
              <Star /> {t.rating}
            </div>
          </div>
        </div>
        <div style={{ padding: '14px 16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12,
              fontSize: 12.5, color: '#334155' }}>
              <Meta icon={<IconCal2/>}>{fmtDateRange(t.dateStart, t.dateEnd)}</Meta>
              <Meta icon={<IconPin2/>}>{t.city}, {t.state}</Meta>
              <Meta icon={<IconAge2/>}>{t.age[0]}–{t.age[t.age.length-1]} {t.gender}</Meta>
              <Meta icon={<IconLvl/>}>{t.level}</Meta>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 18, fontWeight: 800, color: '#0f172a' }}>${t.fee}</div>
              <div style={{ fontSize: 10.5, color: '#94a3b8' }}>per team</div>
            </div>
          </div>
        </div>
      </div>
    </FeaturedFrame>
  );
}

// Atoms
function Pill({ children, bold }) {
  return <span style={{
    fontSize: 11, padding: '3px 8px', borderRadius: 999,
    background: bold ? '#0f172a' : '#f1f5f9',
    color: bold ? '#fff' : '#475569',
    fontWeight: 600,
  }}>{children}</span>;
}

function Meta({ icon, children }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: '#475569' }}>
      <span style={{ color: '#94a3b8', display: 'flex' }}>{icon}</span>
      {children}
    </span>
  );
}

function IconCal2() { return <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4" strokeLinecap="round"/></svg>; }
function IconPin2() { return <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 22s7-7.58 7-13a7 7 0 10-14 0c0 5.42 7 13 7 13z"/><circle cx="12" cy="9" r="2.5"/></svg>; }
function IconAge2() { return <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-7 8-7s8 3 8 7" strokeLinecap="round"/></svg>; }
function IconLvl() { return <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>; }
function IconBall3() { return <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="9"/><path d="M12 3v6M12 21v-6M3 12h6M21 12h-6" strokeLinecap="round"/></svg>; }

// Club crest — colored shield with initials derived from the host name
function ClubLogo({ host, size = 32 }) {
  if (!host) return null;
  const words = host.split(/\s+/).filter(Boolean);
  const initials = (words[0]?.[0] || '') + (words[1]?.[0] || words[0]?.[1] || '');
  // Deterministic color from the host string
  const palette = [
    ['#0c4a6e','#0ea5e9'], ['#7c2d12','#f97316'], ['#14532d','#10b981'],
    ['#581c87','#a855f7'], ['#7f1d1d','#dc2626'], ['#1e3a8a','#3b82f6'],
    ['#713f12','#eab308'], ['#155e75','#06b6d4'], ['#3f3f46','#71717a'],
  ];
  let h = 0;
  for (let i = 0; i < host.length; i++) h = (h * 31 + host.charCodeAt(i)) >>> 0;
  const [dark, light] = palette[h % palette.length];
  return (
    <div style={{
      width: size, height: size, flexShrink: 0, position: 'relative',
    }}>
      <svg viewBox="-20 -20 40 40" width={size} height={size}
        style={{ display: 'block' }}>
        <defs>
          <linearGradient id={`cl-${h}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={light}/>
            <stop offset="1" stopColor={dark}/>
          </linearGradient>
        </defs>
        {/* shield */}
        <path d="M-16 -16 L16 -16 L16 6 Q16 14 0 18 Q-16 14 -16 6 Z"
              fill={`url(#cl-${h})`} stroke="#fff" strokeWidth="1.5"/>
        {/* horizontal stripe */}
        <path d="M-16 -4 L16 -4 L16 -1 L-16 -1 Z" fill="rgba(255,255,255,.25)"/>
      </svg>
      <div style={{
        position: 'absolute', inset: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        color: '#fff', fontWeight: 800, letterSpacing: '-0.02em',
        fontSize: size * 0.38, lineHeight: 1,
        textShadow: '0 1px 2px rgba(0,0,0,.3)',
        textTransform: 'uppercase',
      }}>{initials}</div>
    </div>
  );
}

// ── Promoted slider ─────────────────────────────────────────
function PromotedSlider({ items, accent }) {
  const scrollRef = React.useRef(null);
  function scroll(dir) {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: dir * 320, behavior: 'smooth' });
    }
  }
  if (!items || items.length === 0) return null;

  return (
    <div style={{
      background: 'linear-gradient(180deg, #fffbeb 0%, #fef3c7 100%)',
      border: '1px solid #fde68a',
      borderRadius: 16,
      padding: '14px 16px 16px',
      position: 'relative',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        marginBottom: 10, gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{
            display: 'inline-flex', alignItems: 'center', gap: 5,
            background: '#fef9c3', color: '#713f12',
            fontSize: 10, fontWeight: 700,
            letterSpacing: '.1em', textTransform: 'uppercase',
            padding: '3px 8px', borderRadius: 4,
            border: '1px solid #fde68a',
          }}>
            <svg width="8" height="8" viewBox="0 0 24 24" fill="currentColor">
              <path d="M3 12l5-7 4 4 4-8 5 11H3z"/>
            </svg>
            Promoted events
          </span>
          <span style={{ fontSize: 12, color: '#854d0e', fontWeight: 500 }}>
            Sponsored picks for your search
          </span>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <SliderBtn onClick={() => scroll(-1)} dir="left"/>
          <SliderBtn onClick={() => scroll(1)} dir="right"/>
        </div>
      </div>

      <div ref={scrollRef} style={{
        display: 'flex', gap: 10, overflowX: 'auto',
        scrollSnapType: 'x mandatory', scrollBehavior: 'smooth',
        paddingBottom: 4, scrollbarWidth: 'thin',
      }}>
        {items.map(p => (
          <PromotedSlide key={p.id} t={p} accent={accent}/>
        ))}
      </div>
    </div>
  );
}

function SliderBtn({ onClick, dir }) {
  return (
    <button onClick={onClick} style={{
      width: 30, height: 30, borderRadius: 8,
      background: '#fff', border: '1px solid #fde68a',
      cursor: 'pointer', display: 'flex',
      alignItems: 'center', justifyContent: 'center',
      color: '#713f12', fontFamily: 'inherit',
    }}>
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
        {dir === 'left'
          ? <path d="M15 6l-6 6 6 6" strokeLinecap="round" strokeLinejoin="round"/>
          : <path d="M9 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round"/>}
      </svg>
    </button>
  );
}

function PromotedSlide({ t, accent }) {
  return (
    <div style={{
      flex: '0 0 280px',
      scrollSnapAlign: 'start',
      background: '#fff', border: '1px solid #fde68a',
      borderRadius: 12, overflow: 'hidden',
      cursor: 'pointer',
      boxShadow: '0 1px 3px rgba(15,23,42,.06)',
      display: 'flex', flexDirection: 'column',
    }}>
      <div style={{ position: 'relative', height: 110 }}>
        <CardArt scene={t.scene} style={{ position: 'absolute', inset: 0 }}/>
        <div style={{ position: 'absolute', inset: 0,
          background: 'linear-gradient(180deg, rgba(0,0,0,0) 50%, rgba(0,0,0,.45) 100%)' }}/>
        <div style={{
          position: 'absolute', top: 8, left: 8,
          background: '#fef9c3', color: '#713f12',
          fontSize: 9, fontWeight: 800, letterSpacing: '.08em',
          padding: '2px 7px', borderRadius: 3,
          border: '1px solid #fde68a',
          textTransform: 'uppercase',
          display: 'flex', alignItems: 'center', gap: 4,
        }}>
          <svg width="7" height="7" viewBox="0 0 24 24" fill="currentColor">
            <path d="M3 12l5-7 4 4 4-8 5 11H3z"/>
          </svg>
          {t.sponsor}
        </div>
        <div style={{
          position: 'absolute', bottom: 8, left: 10, right: 10,
          color: '#fff', textShadow: '0 1px 4px rgba(0,0,0,.5)',
        }}>
          <div style={{ fontSize: 13.5, fontWeight: 800, letterSpacing: '-0.01em',
            lineHeight: 1.2,
            whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {t.name}
          </div>
        </div>
      </div>
      <div style={{ padding: '10px 12px 12px', display: 'flex', flexDirection: 'column', flex: 1 }}>
        <div style={{ fontSize: 11.5, color: '#64748b', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <span>{fmtDateRange(t.dateStart, t.dateEnd)}</span>
          <span>·</span>
          <span>{t.city}, {t.state}</span>
        </div>
        <div style={{ display: 'flex', gap: 5, marginTop: 7, flexWrap: 'wrap' }}>
          <Pill bold>{t.age[0]}–{t.age[t.age.length-1]}</Pill>
          <Pill>{t.gender}</Pill>
          <Pill>{t.format}</Pill>
        </div>
        <div style={{
          marginTop: 'auto', paddingTop: 10,
          display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between',
        }}>
          <div style={{ fontSize: 11, color: '#64748b', display: 'flex', alignItems: 'center', gap: 4 }}>
            <Star /> <b style={{ color: '#0f172a' }}>{t.rating}</b> ({t.reviews})
          </div>
          <div style={{ fontSize: 15, fontWeight: 800, color: '#0f172a' }}>
            ${t.fee}
          </div>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { TournamentCard, PromotedSlider });
