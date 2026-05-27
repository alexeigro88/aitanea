// SearchMap.jsx — interactive US map with pin tags
// Uses a stylized continental US outline (not geographically precise)

const US_OUTLINE = "M 90,180 C 100,160 130,150 165,145 C 180,135 200,125 230,130 L 270,125 L 300,110 L 340,108 L 380,118 L 420,108 L 470,105 L 510,115 L 560,108 L 615,115 L 670,108 L 720,118 L 770,115 L 820,128 L 855,140 L 880,160 L 905,180 L 920,210 L 935,245 L 945,275 L 940,310 L 925,335 L 910,355 L 900,390 L 895,420 L 880,445 L 850,470 L 820,490 L 795,510 L 770,520 L 740,510 L 720,495 L 705,478 L 685,470 L 660,478 L 640,490 L 615,495 L 595,485 L 575,468 L 555,465 L 535,478 L 510,485 L 485,475 L 460,455 L 445,432 L 425,420 L 405,425 L 380,438 L 360,442 L 340,432 L 320,415 L 305,395 L 290,385 L 275,378 L 255,375 L 235,385 L 215,395 L 195,398 L 175,392 L 160,378 L 145,362 L 130,342 L 118,318 L 108,290 L 100,260 L 95,230 L 90,205 Z";

function MapPin({ tournament, style, isActive, isHovered, onHover, onLeave, onClick, accent }) {
  // Shortened name for the label — fit ~14 chars
  const shortName = abbreviateName(tournament.name);
  const isTag = style === 'tag';

  const baseStyle = {
    position: 'absolute',
    left: `${(tournament.mapX / 1000) * 100}%`,
    top: `${(tournament.mapY / 600) * 100}%`,
    transform: 'translate(-50%, -100%)',
    cursor: 'pointer',
    zIndex: isActive || isHovered ? 30 : (tournament.featured ? 20 : 10),
    transition: 'transform .18s cubic-bezier(.2,.7,.2,1.2)',
  };

  if (isActive || isHovered) {
    baseStyle.transform = 'translate(-50%, -100%) scale(1.06)';
  }

  if (isTag) {
    // Compact alt: price/age tag (kept as fallback option)
    const minAge = tournament.age[0];
    const maxAge = tournament.age[tournament.age.length - 1];
    const ageLabel = tournament.age.length > 1 ? `${minAge}–${maxAge}` : minAge;
    const bg = isActive ? '#0f172a' : (tournament.featured ? accent : '#fff');
    const fg = isActive ? '#fff' : (tournament.featured ? '#fff' : '#0f172a');
    return (
      <div style={baseStyle}
           onMouseEnter={() => onHover(tournament.id)}
           onMouseLeave={onLeave}
           onClick={() => onClick(tournament.id)}>
        <div style={{
          background: bg, color: fg,
          border: `1px solid ${isActive ? '#0f172a' : (tournament.featured ? accent : 'rgba(15,23,42,.12)')}`,
          borderRadius: 999,
          padding: '6px 11px',
          fontSize: 12.5, fontWeight: 700,
          letterSpacing: '-0.01em',
          boxShadow: isActive
            ? '0 6px 18px rgba(15,23,42,.25)'
            : '0 2px 8px rgba(15,23,42,.18), 0 1px 2px rgba(15,23,42,.1)',
          whiteSpace: 'nowrap',
          fontVariantNumeric: 'tabular-nums',
        }}>
          ${tournament.fee} · {ageLabel}
        </div>
      </div>
    );
  }

  // ── Default: soccer-ball pin + name label ──
  const ballSize = isActive || isHovered ? 30 : (tournament.featured ? 28 : 24);
  const ballFill = tournament.featured ? accent : '#fff';
  const ballStroke = tournament.featured ? '#fff' : '#0f172a';
  const facetFill = tournament.featured ? '#fff' : '#0f172a';

  return (
    <div style={baseStyle}
         onMouseEnter={() => onHover(tournament.id)}
         onMouseLeave={onLeave}
         onClick={() => onClick(tournament.id)}>
      <div style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        gap: 0,
        filter: isActive ? 'drop-shadow(0 6px 14px rgba(15,23,42,.32))'
                         : 'drop-shadow(0 2px 6px rgba(15,23,42,.25))',
      }}>
        {/* Soccer ball */}
        <svg width={ballSize} height={ballSize} viewBox="-12 -12 24 24" style={{ overflow: 'visible' }}>
          {/* outer ring for featured/active */}
          {(tournament.featured || isActive) && (
            <circle r="11.5" fill="none" stroke={isActive ? '#0f172a' : accent} strokeWidth="2" opacity={isActive ? 1 : .5}/>
          )}
          <circle r="10" fill={ballFill} stroke={ballStroke} strokeWidth="1.3"/>
          {/* central pentagon */}
          <path d="M0 -5.5 L5 -2 L3.2 4 L-3.2 4 L-5 -2 Z" fill={facetFill}/>
          {/* leading lines to edges */}
          <g stroke={facetFill} strokeWidth="1.2" fill="none" strokeLinecap="round">
            <path d="M0 -5.5 L0 -9.5"/>
            <path d="M5 -2 L9.4 -3"/>
            <path d="M-5 -2 L-9.4 -3"/>
            <path d="M3.2 4 L5.6 8.6"/>
            <path d="M-3.2 4 L-5.6 8.6"/>
          </g>
        </svg>

        {/* Name label */}
        <div style={{
          marginTop: 1,
          background: isActive ? '#0f172a' : '#fff',
          color: isActive ? '#fff' : '#0f172a',
          border: `1px solid ${isActive ? '#0f172a' : 'rgba(15,23,42,.1)'}`,
          borderRadius: 6,
          padding: '3px 7px',
          fontSize: 10.5, fontWeight: 700,
          letterSpacing: '-0.01em',
          lineHeight: 1.1,
          whiteSpace: 'nowrap',
          maxWidth: 130,
          overflow: 'hidden', textOverflow: 'ellipsis',
          display: 'flex', alignItems: 'center', gap: 4,
        }}>
          {tournament.featured && !isActive && (
            <span style={{
              width: 4, height: 4, borderRadius: '50%',
              background: accent,
            }}/>
          )}
          {shortName}
        </div>
      </div>
    </div>
  );
}

function abbreviateName(name) {
  // "Coastal Classic Cup" → keep first 2 words, max 16 chars
  const cleaned = name
    .replace(/ Tournament| Showcase| Invitational| Classic| Showdown| Memorial| Open| Cup| Faceoff| Frenzy/g, m => m.trim())
    .trim();
  if (cleaned.length <= 16) return cleaned;
  const parts = cleaned.split(' ');
  if (parts.length <= 2) return cleaned.slice(0, 16);
  return parts.slice(0, 2).join(' ');
}

function MapHoverCard({ tournament, accent }) {
  if (!tournament) return null;
  return (
    <div style={{
      position: 'absolute',
      left: `${(tournament.mapX / 1000) * 100}%`,
      top: `${(tournament.mapY / 600) * 100}%`,
      transform: 'translate(-50%, calc(-100% - 48px))',
      width: 240, zIndex: 40, pointerEvents: 'none',
      background: '#fff', borderRadius: 14,
      boxShadow: '0 12px 36px rgba(15,23,42,.22), 0 2px 8px rgba(15,23,42,.12)',
      overflow: 'hidden',
      animation: 'tgFadeUp .14s ease-out',
    }}>
      <div style={{
        height: 96, position: 'relative',
        overflow: 'hidden',
      }}>
        <CardArt scene={tournament.scene} style={{ position: 'absolute', inset: 0 }} />
        {tournament.featured && (
          <div style={{
            position: 'absolute', top: 8, left: 8,
            background: '#fff', color: '#0f172a',
            fontSize: 10, fontWeight: 700, letterSpacing: '.04em',
            textTransform: 'uppercase',
            padding: '3px 7px', borderRadius: 4,
          }}>Featured</div>
        )}
      </div>
      <div style={{ padding: '10px 12px 12px' }}>
        <div style={{ fontSize: 13.5, fontWeight: 650, color: '#0f172a', lineHeight: 1.25 }}>
          {tournament.name}
        </div>
        <div style={{ fontSize: 11.5, color: '#64748b', marginTop: 2 }}>
          {tournament.city}, {tournament.state} · {fmtDateRange(tournament.dateStart, tournament.dateEnd)}
        </div>
        <div style={{
          display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap',
        }}>
          <Chip>{tournament.format}</Chip>
          <Chip>{tournament.age[0]}–{tournament.age[tournament.age.length-1]}</Chip>
          <Chip>{tournament.gender}</Chip>
        </div>
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          marginTop: 10, paddingTop: 10, borderTop: '1px solid #f1f5f9',
        }}>
          <div style={{ fontSize: 11.5, color: '#475569', display: 'flex', alignItems: 'center', gap: 4 }}>
            <Star /> <b style={{ color: '#0f172a' }}>{tournament.rating}</b> · {tournament.teams} teams
          </div>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#0f172a' }}>
            ${tournament.fee}
          </div>
        </div>
      </div>
      <div style={{
        position: 'absolute', left: '50%', bottom: -7,
        width: 14, height: 14, marginLeft: -7,
        background: '#fff', transform: 'rotate(45deg)',
        boxShadow: '4px 4px 6px rgba(15,23,42,.08)',
      }} />
    </div>
  );
}

function Chip({ children }) {
  return <span style={{
    fontSize: 10.5, fontWeight: 600, padding: '2px 7px',
    background: '#f1f5f9', color: '#334155',
    borderRadius: 999, letterSpacing: '.01em',
  }}>{children}</span>;
}

function Star() {
  return (
    <svg width="11" height="11" viewBox="0 0 24 24" fill="#f59e0b">
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
    </svg>
  );
}

function fmtDateRange(start, end) {
  const s = new Date(start), e = new Date(end);
  const m = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  if (s.getMonth() === e.getMonth()) {
    return `${m[s.getMonth()]} ${s.getDate()}–${e.getDate()}`;
  }
  return `${m[s.getMonth()]} ${s.getDate()} – ${m[e.getMonth()]} ${e.getDate()}`;
}

function SearchMap({ tournaments, activeId, onActiveChange, pinStyle, accent, fullscreen, onToggleFullscreen, onCollapse, viewportNonce }) {
  const [hoverId, setHoverId] = React.useState(null);
  const [pan, setPan] = React.useState({ x: 0, y: 0, z: 1 });
  const containerRef = React.useRef(null);
  const dragRef = React.useRef(null);

  // Reset pan on viewport change (e.g. when toggling fullscreen) so map recenters cleanly
  React.useEffect(() => {
    setPan({ x: 0, y: 0, z: 1 });
  }, [viewportNonce]);

  const focused = hoverId || activeId;
  const focusedTournament = tournaments.find(t => t.id === focused);

  function onMouseDown(e) {
    if (e.target.closest('[data-pin]')) return;
    dragRef.current = { startX: e.clientX, startY: e.clientY, panX: pan.x, panY: pan.y };
  }
  function onMouseMove(e) {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    setPan(p => ({ ...p, x: dragRef.current.panX + dx, y: dragRef.current.panY + dy }));
  }
  function onMouseUp() { dragRef.current = null; }

  function zoom(delta) {
    setPan(p => ({ ...p, z: Math.max(0.7, Math.min(2.4, p.z + delta)) }));
  }

  return (
    <div ref={containerRef}
         onMouseDown={onMouseDown}
         onMouseMove={onMouseMove}
         onMouseUp={onMouseUp}
         onMouseLeave={onMouseUp}
         style={{
            position: 'relative', width: '100%', height: '100%',
            background: 'linear-gradient(180deg, #eef2f7 0%, #e2e8f0 100%)',
            overflow: 'hidden',
            cursor: dragRef.current ? 'grabbing' : 'grab',
            userSelect: 'none',
          }}>
      {/* Map content scales/pans together */}
      <div style={{
        position: 'absolute', inset: 0,
        transform: `translate(${pan.x}px, ${pan.y}px) scale(${pan.z})`,
        transformOrigin: 'center center',
        transition: dragRef.current ? 'none' : 'transform .2s ease-out',
      }}>
        {/* Grid */}
        <svg viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid meet"
             style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(15,23,42,.04)" strokeWidth="1"/>
            </pattern>
            <pattern id="dots" width="14" height="14" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1" fill="rgba(15,23,42,.08)"/>
            </pattern>
          </defs>
          <rect width="1000" height="600" fill="url(#grid)" />
          {/* Continental US */}
          <path d={US_OUTLINE} fill="#f8fafc" stroke="rgba(15,23,42,.18)" strokeWidth="1.2" strokeLinejoin="round" />
          <path d={US_OUTLINE} fill="url(#dots)" opacity="0.6" />
          {/* Alaska blob */}
          <path d="M 60,500 C 50,485 65,470 90,475 C 115,470 135,485 130,500 C 140,510 130,525 110,525 C 95,535 70,530 60,520 Z"
                fill="#f8fafc" stroke="rgba(15,23,42,.18)" strokeWidth="1.2" />
          <text x="95" y="552" fontSize="10" fill="rgba(15,23,42,.4)" textAnchor="middle" fontFamily="ui-monospace,monospace">AK</text>
          {/* Hawaii dots */}
          <g>
            {[[170,540],[180,548],[193,553],[205,556]].map(([x,y],i) => (
              <circle key={i} cx={x} cy={y} r={3 + i*0.5} fill="#f8fafc" stroke="rgba(15,23,42,.18)" strokeWidth="1" />
            ))}
            <text x="200" y="572" fontSize="10" fill="rgba(15,23,42,.4)" textAnchor="middle" fontFamily="ui-monospace,monospace">HI</text>
          </g>
          {/* Soft region labels */}
          <g fontFamily="ui-sans-serif,system-ui,sans-serif" fontSize="11" fill="rgba(15,23,42,.28)" letterSpacing=".12em" fontWeight="500">
            <text x="170" y="270" textAnchor="middle">WEST</text>
            <text x="370" y="220" textAnchor="middle">MOUNTAIN</text>
            <text x="580" y="195" textAnchor="middle">MIDWEST</text>
            <text x="730" y="365" textAnchor="middle">SOUTHEAST</text>
            <text x="870" y="265" textAnchor="middle">NORTHEAST</text>
            <text x="500" y="445" textAnchor="middle">SOUTH</text>
          </g>
        </svg>

        {/* Pins layer — positioned in container space (same coord system as SVG) */}
        <div style={{ position: 'absolute', inset: 0 }}>
          {tournaments.map(t => (
            <div key={t.id} data-pin>
              <MapPin
                tournament={t}
                style={pinStyle}
                isActive={activeId === t.id}
                isHovered={hoverId === t.id}
                onHover={setHoverId}
                onLeave={() => setHoverId(null)}
                onClick={(id) => onActiveChange(id === activeId ? null : id)}
                accent={accent}
              />
            </div>
          ))}
        </div>

        {/* Hover card */}
        {focusedTournament && <MapHoverCard tournament={focusedTournament} accent={accent} />}
      </div>

      {/* Map controls (don't pan) */}
      <div style={{
        position: 'absolute', top: 14, right: 14, display: 'flex', flexDirection: 'column', gap: 6, zIndex: 50,
      }}>
        <MapBtn title={fullscreen ? "Exit fullscreen" : "Fullscreen"} onClick={onToggleFullscreen}>
          {fullscreen ? (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" strokeLinecap="round"/>
            </svg>
          ) : (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" strokeLinecap="round"/>
            </svg>
          )}
        </MapBtn>
        {onCollapse && !fullscreen && (
          <MapBtn title="Hide map" onClick={onCollapse}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round"/>
            </svg>
          </MapBtn>
        )}
        <div style={{
          background: '#fff', borderRadius: 10, overflow: 'hidden',
          boxShadow: '0 2px 10px rgba(15,23,42,.12), 0 0 0 1px rgba(15,23,42,.06)',
        }}>
          <MapBtn title="Zoom in" onClick={() => zoom(0.2)} flat>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M12 5v14M5 12h14" strokeLinecap="round"/>
            </svg>
          </MapBtn>
          <div style={{ height: 1, background: '#e2e8f0' }} />
          <MapBtn title="Zoom out" onClick={() => zoom(-0.2)} flat>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M5 12h14" strokeLinecap="round"/>
            </svg>
          </MapBtn>
        </div>
      </div>

      {/* Search-as-I-move toggle (Airbnb-style) */}
      <div style={{
        position: 'absolute', bottom: 16, left: '50%', transform: 'translateX(-50%)',
        background: '#fff', borderRadius: 999, padding: '8px 14px',
        boxShadow: '0 4px 16px rgba(15,23,42,.16), 0 0 0 1px rgba(15,23,42,.06)',
        fontSize: 12.5, fontWeight: 600, color: '#0f172a',
        display: 'flex', alignItems: 'center', gap: 8,
        zIndex: 50,
      }}>
        <span style={{
          width: 22, height: 12, background: '#0f172a', borderRadius: 999,
          position: 'relative',
        }}>
          <span style={{
            position: 'absolute', right: 2, top: 2, width: 8, height: 8,
            background: '#fff', borderRadius: '50%',
          }} />
        </span>
        Search as I move the map
      </div>

      {/* Scale indicator */}
      <div style={{
        position: 'absolute', bottom: 16, right: 16,
        fontSize: 10, color: 'rgba(15,23,42,.45)',
        fontFamily: 'ui-monospace,monospace',
      }}>
        500 mi ⊢———⊣
      </div>
    </div>
  );
}

function MapBtn({ children, onClick, title, flat }) {
  return (
    <button onClick={onClick} title={title}
      style={{
        width: 34, height: 34, border: 0,
        background: flat ? '#fff' : '#fff',
        color: '#0f172a',
        borderRadius: flat ? 0 : 10,
        boxShadow: flat ? 'none' : '0 2px 10px rgba(15,23,42,.12), 0 0 0 1px rgba(15,23,42,.06)',
        cursor: 'pointer',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
      {children}
    </button>
  );
}

Object.assign(window, { SearchMap, fmtDateRange, Star });
