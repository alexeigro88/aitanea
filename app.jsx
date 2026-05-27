// app.jsx — main App composition + filtering logic

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "searchStyle": "bar",
  "pinStyle": "ball",
  "density": "hybrid",
  "featuredStyle": "subtle",
  "accent": "#dc2626"
} /*EDITMODE-END*/;

const ACCENT_OPTIONS = ['#dc2626', '#0f766e', '#1d4ed8', '#7c2d12'];

function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);
  const [filters, setFilters] = React.useState({
    query: '',
    dateStart: '', dateEnd: '',
    ages: [], genders: [], levels: [], formats: [], regions: [], surfaces: [],
    openOnly: false
  });
  const [panelOpen, setPanelOpen] = React.useState(false);
  const [panelFocus, setPanelFocus] = React.useState('all');
  const [activeId, setActiveId] = React.useState(null);
  const [mapFullscreen, setMapFullscreen] = React.useState(false);
  const [mapCollapsed, setMapCollapsed] = React.useState(false);
  const [bannerHidden, setBannerHidden] = React.useState(false);
  const [sort, setSort] = React.useState('recommended');

  const results = applyFilters(window.TOURNAMENTS, filters, sort);

  const activeFilterCount =
  (filters.dateStart || filters.dateEnd ? 1 : 0) +
  filters.ages.length + filters.genders.length + filters.levels.length +
  filters.formats.length + filters.regions.length + (filters.surfaces?.length || 0) + (
  filters.openOnly ? 1 : 0);

  function openPanel(focus) {setPanelFocus(focus);setPanelOpen(true);}
  function clearFilters() {
    setFilters({ query: '', dateStart: '', dateEnd: '',
      ages: [], genders: [], levels: [], formats: [], regions: [], surfaces: [], openOnly: false });
  }
  function updateFilter(patch) {
    setFilters((f) => ({ ...f, ...patch }));
  }

  // Sync to URL hash for fun
  React.useEffect(() => {
    if (activeId) {
      const el = document.querySelector(`[data-card-id="${activeId}"]`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [activeId]);

  return (
    <div style={{
      minHeight: '100vh',
      background: '#f8fafc',
      fontFamily: 'Inter, ui-sans-serif, system-ui, -apple-system, sans-serif',
      color: '#0f172a'
    }}>
      <TopBar accent={t.accent} />

      <div style={{
        position: 'sticky', top: 0, zIndex: 50,
        background: '#f8fafc',
        borderBottom: '1px solid #e2e8f0'
      }}>
        <div style={{ maxWidth: 1480, margin: '0 auto', padding: '0 24px' }}>
          <FilterBar
            values={filters}
            onOpen={openPanel}
            onClear={clearFilters}
            activeFilterCount={activeFilterCount}
            searchStyle={t.searchStyle}
            onChangeQuick={updateFilter} />
          
        </div>
      </div>

      <main style={{ maxWidth: 1480, margin: '0 auto', padding: '20px 24px 40px' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: mapFullscreen ?
          '1fr' :
          mapCollapsed ?
          '1fr' :
          'minmax(0, 1fr) 400px',
          gap: 24,
          alignItems: 'flex-start'
        }}>
          {!mapFullscreen &&
          <div>
              <ResultsHeader
              count={results.length}
              sort={sort}
              onSort={setSort}
              accent={t.accent}
              mapCollapsed={mapCollapsed}
              onToggleMap={() => setMapCollapsed((v) => !v)} />

              {/* Sponsor banner (between header and results) */}
              {!bannerHidden && window.PROMOTED && window.PROMOTED[0] &&
            <SponsorBanner data={window.PROMOTED[0]} accent={t.accent}
            onClose={() => setBannerHidden(true)} />
            }

              <div style={{
              display: 'flex', flexDirection: 'column',
              gap: t.density === 'compact' ? 8 : 14,
              marginTop: 18
            }}>
                {interleavePromoted(results, window.PROMOTED, t.density).map((item, i) => {
                  if (item.type === 'slider') {
                    return (
                      <div key={`slider-${i}`}>
                        <PromotedSlider items={item.items} accent={t.accent}/>
                      </div>
                    );
                  }
                  const tn = item.t;
                  return (
                    <div key={tn.id} data-card-id={tn.id}>
                      <TournamentCard t={tn}
                        density={t.density}
                        featuredStyle={t.featuredStyle}
                        isActive={activeId === tn.id}
                        onHover={setActiveId}
                        onLeave={() => {}}
                        onClick={(id) => setActiveId(id === activeId ? null : id)}
                        accent={t.accent} />
                    </div>
                  );
                })}
                {results.length === 0 &&
              <EmptyState onReset={clearFilters} />
              }
              </div>
            </div>
          }

          {!mapCollapsed &&
          <div style={{
            position: mapFullscreen ? 'fixed' : 'sticky',
            top: mapFullscreen ? 0 : 100,
            right: mapFullscreen ? 0 : 'auto',
            left: mapFullscreen ? 0 : 'auto',
            bottom: mapFullscreen ? 0 : 'auto',
            height: mapFullscreen ? '100vh' : 'calc(100vh - 120px)',
            width: mapFullscreen ? '100vw' : 'auto',
            zIndex: mapFullscreen ? 200 : 1,
            background: '#fff',
            borderRadius: mapFullscreen ? 0 : 16,
            overflow: 'hidden',
            border: mapFullscreen ? 'none' : '1px solid #e2e8f0'
          }}>
              <SearchMap
              tournaments={results}
              activeId={activeId}
              onActiveChange={setActiveId}
              pinStyle={t.pinStyle}
              accent={t.accent}
              fullscreen={mapFullscreen}
              onToggleFullscreen={() => setMapFullscreen((v) => !v)}
              onCollapse={() => setMapCollapsed(true)}
              viewportNonce={mapFullscreen ? 'fs' : 'split'} />
            
            </div>
          }

          {/* Floating Show-map pill when collapsed — anchored bottom-right, out of the way */}
          {mapCollapsed && !mapFullscreen &&
          <button onClick={() => setMapCollapsed(false)} style={{
            position: 'fixed', bottom: 22, right: 22,
            zIndex: 80,
            background: '#0f172a', color: '#fff', border: 0,
            borderRadius: 12, padding: '10px 14px',
            fontSize: 12.5, fontWeight: 600, cursor: 'pointer',
            boxShadow: '0 10px 30px rgba(15,23,42,.28)',
            display: 'flex', alignItems: 'center', gap: 7,
            fontFamily: 'inherit'
          }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 5L3 7v12l6-2 6 2 6-2V5l-6 2-6-2z" strokeLinejoin="round" />
                <path d="M9 5v12M15 7v12" />
              </svg>
              Show map
            </button>
          }
        </div>
      </main>

      <FilterPanel
        open={panelOpen}
        focus={panelFocus}
        values={filters}
        onChange={updateFilter}
        onClose={() => setPanelOpen(false)}
        onReset={clearFilters}
        resultCount={results.length} />
      

      <TweaksPanel>
        <TweakSection label="Search bar" />
        <TweakRadio label="Style" value={t.searchStyle}
        options={[{ value: 'bar', label: 'Chip bar' }, { value: 'command', label: 'Command' }]}
        onChange={(v) => setTweak('searchStyle', v)} />

        <TweakSection label="Map pins" />
        <TweakRadio label="Pin style" value={t.pinStyle}
        options={[{ value: 'ball', label: 'Ball + name' }, { value: 'tag', label: 'Price tag' }]}
        onChange={(v) => setTweak('pinStyle', v)} />

        <TweakSection label="Result cards" />
        <TweakRadio label="Density" value={t.density}
        options={[{ value: 'compact', label: 'Compact' }, { value: 'hybrid', label: 'Hybrid' }, { value: 'image-led', label: 'Image-led' }]}
        onChange={(v) => setTweak('density', v)} />
        <TweakRadio label="Featured" value={t.featuredStyle}
        options={[{ value: 'subtle', label: 'Subtle' }, { value: 'bold', label: 'Bold' }]}
        onChange={(v) => setTweak('featuredStyle', v)} />

        <TweakSection label="Theme" />
        <TweakColor label="Accent" value={t.accent}
        options={ACCENT_OPTIONS}
        onChange={(v) => setTweak('accent', v)} />
      </TweaksPanel>
    </div>);

}

function SponsorBanner({ data, accent, onClose }) {
  return (
    <div style={{
      position: 'relative',
      marginTop: 18,
      borderRadius: 16,
      overflow: 'hidden',
      background: 'linear-gradient(115deg, #0f172a 0%, #1e293b 55%, #0c4a6e 100%)',
      color: '#fff',
      display: 'grid',
      gridTemplateColumns: '1fr auto',
      alignItems: 'center',
      gap: 18,
      padding: '18px 22px',
      boxShadow: '0 1px 2px rgba(15,23,42,.06)'
    }}>
      {/* decorative swoosh / pattern */}
      <svg viewBox="0 0 600 200" preserveAspectRatio="xMidYMid slice"
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: .35 }}>
        <defs>
          <linearGradient id="swoosh" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor={accent} stopOpacity=".0" />
            <stop offset=".55" stopColor={accent} stopOpacity=".55" />
            <stop offset="1" stopColor={accent} stopOpacity=".0" />
          </linearGradient>
        </defs>
        <path d="M-20 160 Q200 40 620 110 L620 200 L-20 200 Z" fill="url(#swoosh)" />
        <g fill="rgba(255,255,255,.05)">
          {[40, 90, 140, 190, 240, 290, 340, 390, 440, 490, 540].map((x, i) =>
          <circle key={i} cx={x} cy={20 + i % 3 * 15} r="2" />
          )}
        </g>
      </svg>

      {/* Content */}
      <div style={{ position: 'relative', zIndex: 1, minWidth: 0 }}>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 6,
          background: 'rgba(255,255,255,.12)',
          color: '#fff', fontSize: 10, fontWeight: 700,
          letterSpacing: '.12em', textTransform: 'uppercase',
          padding: '4px 9px', borderRadius: 4,
          border: '1px solid rgba(255,255,255,.18)',
          marginBottom: 10
        }}>
          <svg width="9" height="9" viewBox="0 0 24 24" fill="currentColor">
            <path d="M3 12l5-7 4 4 4-8 5 11H3z" />
          </svg>
          Sponsored · {data.sponsor}
        </div>
        <div style={{
          fontFamily: "'Space Grotesk', sans-serif",
          fontSize: 22, fontWeight: 800, letterSpacing: '-0.02em',
          lineHeight: 1.15
        }}>{data.headline}</div>
        <div style={{
          fontSize: 13, color: 'rgba(255,255,255,.75)',
          marginTop: 6, maxWidth: 520
        }}>{data.subhead}</div>
      </div>

      <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10 }}>
        <button onClick={onClose} title="Hide promoted"
        style={{
          background: 'rgba(255,255,255,.08)',
          border: '1px solid rgba(255,255,255,.18)',
          width: 28, height: 28, borderRadius: 8,
          color: '#fff', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: 'inherit'
        }}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
          </svg>
        </button>
        <button style={{
          background: '#fff', color: '#0f172a',
          border: 0, borderRadius: 10,
          padding: '11px 18px', fontSize: 13, fontWeight: 700,
          cursor: 'pointer', fontFamily: 'inherit',
          display: 'flex', alignItems: 'center', gap: 6,
          whiteSpace: 'nowrap'
        }}>
          {data.cta}
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <path d="M5 12h14M13 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <a href="#" style={{
          fontSize: 10.5, color: 'rgba(255,255,255,.55)',
          textDecoration: 'underline', textDecorationStyle: 'dotted'
        }}>Why this ad?</a>
      </div>
    </div>);

}

function TopBar({ accent }) {
  return (
    <header style={{
      borderBottom: '1px solid #e2e8f0',
      background: '#fff'
    }}>
      <div style={{
        maxWidth: 1480, margin: '0 auto',
        padding: '14px 24px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        gap: 24
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 36 }}>
          <Logo accent={accent} />
          <nav style={{ display: 'flex', gap: 22 }}>
            {['Find Events', 'Host an Event', 'Coaches', 'Reviews', 'Resources'].map((n, i) =>
            <a key={n} href="#" style={{
              fontSize: 13.5, color: i === 0 ? '#0f172a' : '#475569',
              fontWeight: i === 0 ? 700 : 500,
              textDecoration: 'none',
              position: 'relative',
              paddingBottom: 6,
              borderBottom: i === 0 ? `2px solid ${accent}` : '2px solid transparent'
            }}>{n}</a>
            )}
          </nav>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <button style={{
            background: 'transparent', border: 0, cursor: 'pointer',
            fontSize: 13, color: '#475569', fontWeight: 600, fontFamily: 'inherit'
          }}>Dashboard

          </button>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 9,
            padding: '6px 12px 6px 6px',
            border: '1px solid #e2e8f0', borderRadius: 999
          }}>
            <div style={{
              width: 28, height: 28, borderRadius: '50%',
              background: 'linear-gradient(135deg, #fb923c, #dc2626)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: '#fff', fontSize: 11, fontWeight: 700
            }}>FC</div>
            <div style={{ fontSize: 12 }}>
              <div style={{ color: '#0f172a', fontWeight: 600, lineHeight: 1.1 }}>Franco</div>
              <div style={{ color: '#94a3b8', fontSize: 10.5 }}></div>
            </div>
          </div>
        </div>
      </div>
    </header>);

}

function Logo({ accent }) {
  return (
    <a href="#" style={{
      display: 'flex', alignItems: 'center', gap: 0,
      textDecoration: 'none'
    }}>
      <img src="assets/tg-logo.svg" alt="Tournament Guru"
      style={{ height: 42, width: 'auto', display: 'block' }} />
    </a>);

}

function ResultsHeader({ count, sort, onSort, accent, mapCollapsed, onToggleMap }) {
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 14 }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: '-0.02em',
            color: '#0f172a', margin: 0, lineHeight: 1.1 }}>
            Find your next tournament
          </h1>
          <div style={{ fontSize: 13.5, color: '#64748b', marginTop: 6 }}>
            <b style={{ color: '#0f172a' }}>{count}</b> tournaments match · prices shown per team
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button onClick={onToggleMap} style={{
            display: 'flex', alignItems: 'center', gap: 6,
            background: mapCollapsed ? '#0f172a' : '#fff',
            color: mapCollapsed ? '#fff' : '#0f172a',
            border: `1px solid ${mapCollapsed ? '#0f172a' : '#e2e8f0'}`,
            borderRadius: 10, padding: '7px 12px',
            fontSize: 12.5, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit'
          }} title={mapCollapsed ? 'Show map' : 'Hide map'}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 5L3 7v12l6-2 6 2 6-2V5l-6 2-6-2z" strokeLinejoin="round" />
              <path d="M9 5v12M15 7v12" />
            </svg>
            {mapCollapsed ? 'Show map' : 'Hide map'}
          </button>
          <span style={{ width: 1, height: 22, background: '#e2e8f0' }} />
          <span style={{ fontSize: 12, color: '#94a3b8', fontWeight: 600 }}>Sort</span>
          <select value={sort} onChange={(e) => onSort(e.target.value)}
          style={{
            background: '#fff', border: '1px solid #e2e8f0',
            borderRadius: 10, padding: '7px 12px', fontSize: 13,
            fontFamily: 'inherit', color: '#0f172a', fontWeight: 600,
            cursor: 'pointer'
          }}>
            <option value="recommended">Recommended</option>
            <option value="date">Date (soonest)</option>
            <option value="rating">Highest rated</option>
            <option value="price-low">Price (low → high)</option>
            <option value="price-high">Price (high → low)</option>
            <option value="teams">Most teams</option>
          </select>
        </div>
      </div>
    </div>);

}

function EmptyState({ onReset }) {
  return (
    <div style={{
      background: '#fff', border: '1px dashed #cbd5e1', borderRadius: 16,
      padding: 40, textAlign: 'center'
    }}>
      <div style={{ fontSize: 32, marginBottom: 8 }}>🥅</div>
      <div style={{ fontSize: 16, fontWeight: 700, color: '#0f172a' }}>
        No tournaments match those filters
      </div>
      <div style={{ fontSize: 13, color: '#64748b', marginTop: 4 }}>
        Try widening your age range, level, or region.
      </div>
      <button onClick={onReset} style={{
        marginTop: 14, background: '#0f172a', color: '#fff',
        border: 0, borderRadius: 10, padding: '9px 18px',
        fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit'
      }}>Clear filters</button>
    </div>);

}

// ── filter logic ──────────────────────────────────────────────

function applyFilters(all, f, sort) {
  let r = all.filter((t) => {
    if (f.query) {
      const q = f.query.toLowerCase();
      const haystack = `${t.name} ${t.city} ${t.state} ${t.host} ${t.region}`.toLowerCase();
      // strip parsed tokens from raw text-match so "U12 boys" doesn't exclude all
      const stripped = q.replace(/u\d{1,2}/gi, '').replace(/boys|girls/gi, '').
      replace(/\d{1,2}v\d{1,2}/gi, '').replace(/turf|grass/gi, '').trim();
      if (stripped && !haystack.includes(stripped)) {






        // still allow if the tokens-only query (e.g. "U12 boys") matches by token criteria below
        // we'll check tokens separately
      } // token-driven filters
      const tokAge = q.match(/u\d{1,2}/gi);if (tokAge && !tokAge.some((a) => t.age.includes(a.toUpperCase()))) return false;if (/boys/i.test(q) && t.gender !== 'Boys' && t.gender !== 'Both') return false;if (/girls/i.test(q) && t.gender !== 'Girls' && t.gender !== 'Both') return false;const fmt = q.match(/\d{1,2}v\d{1,2}/i);if (fmt && t.format.toLowerCase() !== fmt[0].toLowerCase()) return false;
      if (/turf/i.test(q) && t.surface !== 'Turf') return false;
      if (/grass/i.test(q) && t.surface !== 'Grass') return false;
      // free text — match if stripped text is empty (tokens-only) OR haystack matches
      if (stripped && !haystack.includes(stripped)) return false;
    }
    if (f.ages.length && !f.ages.some((a) => t.age.includes(a))) return false;
    if (f.genders.length && !f.genders.includes(t.gender)) return false;
    if (f.levels.length && !f.levels.includes(t.level)) return false;
    if (f.formats.length && !f.formats.includes(t.format)) return false;
    if (f.regions.length && !f.regions.includes(t.region)) return false;
    if (f.surfaces?.length && !f.surfaces.includes(t.surface)) return false;
    if (f.openOnly && t.status !== 'Open') return false;
    if (f.dateStart && t.dateEnd < f.dateStart) return false;
    if (f.dateEnd && t.dateStart > f.dateEnd) return false;
    return true;
  });

  r.sort((a, b) => {
    if (sort === 'date') return a.dateStart.localeCompare(b.dateStart);
    if (sort === 'rating') return b.rating - a.rating;
    if (sort === 'price-low') return a.fee - b.fee;
    if (sort === 'price-high') return b.fee - a.fee;
    if (sort === 'teams') return b.teams - a.teams;
    // recommended: featured first, then rating
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    return b.rating - a.rating;
  });
  return r;
}

// Build a mixed list of regular tournament cards + promoted sliders.
// Inserts a slider after every 3 regular cards.
function interleavePromoted(results, promoted, density) {
  const promos = (promoted || []).filter(p => p.kind === 'tournament');
  const items = [];
  let sliderIdx = 0;
  results.forEach((t, i) => {
    items.push({ type: 'card', t });
    // After every 3 cards (i = 2, 5, 8, …) push a slider if promos left
    if ((i + 1) % 3 === 0 && sliderIdx < promos.length) {
      // Take up to 4 promos at a time, looping if needed
      const slice = [];
      for (let k = 0; k < 4 && k < promos.length; k++) {
        slice.push(promos[(sliderIdx + k) % promos.length]);
      }
      items.push({ type: 'slider', items: slice });
      sliderIdx = (sliderIdx + 2) % promos.length;
    }
  });
  return items;
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);