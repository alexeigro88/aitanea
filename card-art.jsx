// card-art.jsx — real youth-soccer photos for tournament card hero images
// Photo URLs verified from Unsplash's kids-soccer collection (each alt-text
// confirms "kids", "children", or "boy/girl playing soccer"). SVG fallback
// kept as defence-in-depth if any image fails to load.

const SCENE_PHOTOS = {
  // California / beach — kids on green field, bright outdoor
  beach: "https://images.unsplash.com/photo-1601176682258-172d20729a0c?w=800&q=80&auto=format&fit=crop",
  // Rocky Mountain — group of young children playing soccer
  mountain: "https://images.unsplash.com/photo-1680024436315-fb06267264b2?w=800&q=80&auto=format&fit=crop",
  // City / floodlit night — young children mid-game
  city: "https://images.unsplash.com/photo-1680024439029-d7d4b7f4cba1?w=800&q=80&auto=format&fit=crop",
  // Open field — boy in red & blue jersey kicking the ball
  field: "https://images.unsplash.com/photo-1609422644211-a85c36ee36a7?w=800&q=80&auto=format&fit=crop",
  // Indoor futsal — close-up of a boy playing soccer
  indoor: "https://images.unsplash.com/photo-1544333323-ec9ed3218dd1?w=800&q=80&auto=format&fit=crop",
  // Trophy / featured — pair of kids playing (celebratory)
  trophy: "https://images.unsplash.com/photo-1701872324421-f537bc8f61de?w=800&q=80&auto=format&fit=crop",
  // Desert / Phoenix — children playing soccer
  desert: "https://images.unsplash.com/photo-1526232761682-d26e03ac148e?w=800&q=80&auto=format&fit=crop",
  // Forest / PNW — children on green grass field
  forest: "https://images.unsplash.com/photo-1601176682258-172d20729a0c?w=800&q=80&auto=format&fit=crop",
  // Prairie / Midwest — group of young children playing
  prairie: "https://images.unsplash.com/photo-1680024436315-fb06267264b2?w=800&q=80&auto=format&fit=crop",
  // Lake / Minneapolis — young children playing soccer
  lake: "https://images.unsplash.com/photo-1680024439029-d7d4b7f4cba1?w=800&q=80&auto=format&fit=crop",
  // Capitol / DC — children playing soccer
  capitol: "https://images.unsplash.com/photo-1526232761682-d26e03ac148e?w=800&q=80&auto=format&fit=crop",
};

function CardArt({ scene, style, className, mode }) {
  const [failed, setFailed] = React.useState(false);
  const photo = SCENE_PHOTOS[scene] || SCENE_PHOTOS.field;
  const Scene = SCENES[scene] || SCENES.field;

  return (
    <div className={className}
         style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden',
           background: '#0f172a', ...style }}>
      {!failed && (
        <img
          src={photo}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          style={{
            position: 'absolute', inset: 0,
            width: '100%', height: '100%',
            objectFit: 'cover',
            display: 'block',
          }}
        />
      )}
      {failed && (
        <svg viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice"
             style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          <Scene mode={mode} />
        </svg>
      )}
    </div>
  );
}

// ── Reusable soccer atoms ────────────────────────────────────

function Sky({ gradient }) {
  return <rect width="400" height="220" fill={gradient}/>;
}

function PitchForeground({ color = '#15803d', stripeColor = 'rgba(255,255,255,.06)' }) {
  // Foreground grass with perspective stripes + far chalk line
  return (
    <g>
      <path d="M0 150 L400 150 L400 220 L0 220 Z" fill={color}/>
      {/* perspective stripes */}
      <path d="M0 150 L400 150 L400 165 L0 175 Z" fill={stripeColor}/>
      <path d="M0 182 L400 175 L400 192 L0 200 Z" fill={stripeColor}/>
      <path d="M0 210 L400 200 L400 220 L0 220 Z" fill={stripeColor} opacity=".6"/>
      {/* halfway line vanishing */}
      <path d="M0 150 L400 150" stroke="rgba(255,255,255,.35)" strokeWidth="1.2"/>
      <path d="M200 150 L196 220" stroke="rgba(255,255,255,.25)" strokeWidth="1"/>
    </g>
  );
}

function FarGoal({ x = 195, y = 138, w = 60, h = 24, color = 'rgba(255,255,255,.85)' }) {
  return (
    <g transform={`translate(${x - w/2},${y - h})`}>
      <rect width={w} height={h} fill="none" stroke={color} strokeWidth="1.4"/>
      <path d={`M0 ${h} L-6 ${h+8} L${w+6} ${h+8} L${w} ${h}`} fill="rgba(255,255,255,.06)" stroke={color} strokeWidth="1.1"/>
      <g stroke={color} strokeOpacity=".45" strokeWidth=".4">
        {[w*.2, w*.4, w*.6, w*.8].map((nx, i) => <line key={i} x1={nx} y1="0" x2={nx} y2={h}/>)}
        {[h*.3, h*.6].map((ny, i) => <line key={i} x1="0" y1={ny} x2={w} y2={ny}/>)}
      </g>
    </g>
  );
}

function Ball({ x, y, r = 16, rot = 0, shadow = true, color = '#fff' }) {
  return (
    <g transform={`translate(${x},${y}) rotate(${rot})`}>
      {shadow && <ellipse cx="0" cy={r + 4} rx={r * .9} ry={r * .22} fill="rgba(0,0,0,.32)"/>}
      <circle r={r} fill={color} stroke="#0f172a" strokeWidth="1.2"/>
      {/* center pentagon + leading lines */}
      <path d={`M0 -${r*.55} L${r*.5} -${r*.18} L${r*.32} ${r*.42} L-${r*.32} ${r*.42} L-${r*.5} -${r*.18} Z`}
            fill="#0f172a"/>
      <path d={`M0 -${r*.55} L0 -${r*.95}
                M${r*.5} -${r*.18} L${r*.95} -${r*.3}
                M-${r*.5} -${r*.18} L-${r*.95} -${r*.3}
                M${r*.32} ${r*.42} L${r*.55} ${r*.88}
                M-${r*.32} ${r*.42} L-${r*.55} ${r*.88}`}
            stroke="#0f172a" strokeWidth="1.2" fill="none" strokeLinecap="round"/>
    </g>
  );
}

// Player kicking the ball — running silhouette, right leg forward
function PlayerKick({ x = 90, y = 175, scale = 1, color = '#0f172a', accent = '#dc2626', mirrored = false }) {
  return (
    <g transform={`translate(${x},${y}) scale(${mirrored ? -scale : scale},${scale})`}>
      {/* shadow */}
      <ellipse cx="0" cy="2" rx="22" ry="3" fill="rgba(0,0,0,.32)"/>
      {/* leg back */}
      <path d="M-2 -32 L4 -10 L10 0" stroke={color} strokeWidth="6" strokeLinecap="round" fill="none"/>
      {/* leg front (kicking) */}
      <path d="M-2 -32 L8 -22 L22 -16" stroke={color} strokeWidth="6" strokeLinecap="round" fill="none"/>
      {/* torso */}
      <path d="M-4 -55 L-2 -32" stroke={accent} strokeWidth="13" strokeLinecap="round"/>
      {/* arm back */}
      <path d="M-3 -52 L-12 -38 L-16 -28" stroke={color} strokeWidth="5" strokeLinecap="round" fill="none"/>
      {/* arm front */}
      <path d="M-2 -50 L8 -42 L14 -34" stroke={color} strokeWidth="5" strokeLinecap="round" fill="none"/>
      {/* head */}
      <circle cx="-1" cy="-63" r="7.5" fill={color}/>
    </g>
  );
}

// Running silhouette (chasing the ball)
function PlayerRun({ x = 320, y = 180, scale = .85, color = '#0f172a', accent = '#1e293b', mirrored = false }) {
  return (
    <g transform={`translate(${x},${y}) scale(${mirrored ? -scale : scale},${scale})`}>
      <ellipse cx="0" cy="2" rx="18" ry="2.5" fill="rgba(0,0,0,.3)"/>
      <path d="M-2 -30 L-10 -12 L-14 0" stroke={color} strokeWidth="5" strokeLinecap="round" fill="none"/>
      <path d="M-2 -30 L4 -16 L12 -6" stroke={color} strokeWidth="5" strokeLinecap="round" fill="none"/>
      <path d="M-3 -52 L-2 -30" stroke={accent} strokeWidth="11" strokeLinecap="round"/>
      <path d="M-3 -48 L-14 -36 L-18 -28" stroke={color} strokeWidth="4.5" strokeLinecap="round" fill="none"/>
      <path d="M-2 -46 L10 -38 L18 -30" stroke={color} strokeWidth="4.5" strokeLinecap="round" fill="none"/>
      <circle cx="-1" cy="-59" r="6.5" fill={color}/>
    </g>
  );
}

// Sun / floodlight halo
function Sun({ cx, cy, r, color = '#fff', opacity = .85 }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r*1.5} fill={color} opacity={opacity*.18}/>
      <circle cx={cx} cy={cy} r={r} fill={color} opacity={opacity}/>
    </g>
  );
}

function CornerFlag({ x = 8, y = 155, flagColor = '#fbbf24' }) {
  return (
    <g transform={`translate(${x},${y})`}>
      <line x1="0" y1="0" x2="0" y2="-50" stroke="#fff" strokeWidth="1.3" opacity=".8"/>
      <path d="M0 -50 L18 -44 L0 -38 Z" fill={flagColor}/>
    </g>
  );
}

// Spectator dots in the background
function Crowd({ y = 130, color = '#0f172a', opacity = .45 }) {
  const dots = [];
  for (let x = 10; x < 400; x += 6) {
    const yy = y + ((x * 13) % 7) - 3;
    dots.push(<circle key={x} cx={x} cy={yy} r={1.8} fill={color} opacity={opacity}/>);
  }
  return <g>{dots}</g>;
}

// ── Scenes (all soccer-first) ────────────────────────────────

const SCENES = {

  // California / coastal — sunset pitch with ocean horizon
  beach: () => (
    <g>
      <Sky gradient="url(#beachSky)"/>
      <defs>
        <linearGradient id="beachSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fde68a"/>
          <stop offset=".55" stopColor="#fb923c"/>
          <stop offset="1" stopColor="#dc2626"/>
        </linearGradient>
      </defs>
      {/* sun */}
      <Sun cx={310} cy={95} r={32} color="#fef9c3"/>
      {/* sea */}
      <path d="M0 120 Q200 116 400 120 L400 150 L0 150 Z" fill="rgba(12,74,110,.55)"/>
      <path d="M0 132 L400 130 L400 150 L0 150 Z" fill="rgba(12,74,110,.7)"/>
      {/* palm */}
      <g transform="translate(40,150)">
        <path d="M0 0 Q-2 -40 6 -90" fill="none" stroke="#451a03" strokeWidth="5" strokeLinecap="round"/>
        <g transform="translate(6,-90)" fill="#065f46">
          <path d="M0 0 Q-22 -8 -45 -2 Q-25 2 0 0"/>
          <path d="M0 0 Q-25 6 -50 22 Q-25 6 0 0"/>
          <path d="M0 0 Q22 -10 50 -5 Q25 2 0 0"/>
          <path d="M0 0 Q22 8 48 24 Q25 8 0 0"/>
        </g>
      </g>
      <PitchForeground color="#fde68a" stripeColor="rgba(180,83,9,.18)"/>
      <FarGoal color="rgba(255,255,255,.95)"/>
      <CornerFlag flagColor="#dc2626"/>
      <PlayerKick x={120} y={195} accent="#dc2626"/>
      <Ball x={180} y={188} r={14} rot={-25}/>
      <PlayerRun x={310} y={205} mirrored color="#0f172a" accent="#0c4a6e"/>
    </g>
  ),

  // Mountain / Colorado / PNW
  mountain: () => (
    <g>
      <Sky gradient="url(#mtnSky)"/>
      <defs>
        <linearGradient id="mtnSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#bae6fd"/>
          <stop offset="1" stopColor="#7dd3fc"/>
        </linearGradient>
      </defs>
      <Sun cx={50} cy={50} r={18}/>
      {/* back peaks */}
      <path d="M0 130 L60 70 L100 110 L180 50 L240 105 L300 65 L400 110 L400 150 L0 150 Z" fill="rgba(15,23,42,.35)"/>
      {/* snow caps */}
      <path d="M170 60 L185 80 L200 65 L195 85 L180 80 Z" fill="#fff"/>
      <path d="M290 75 L300 90 L310 73 L305 90 Z" fill="#fff" opacity=".85"/>
      {/* front peaks */}
      <path d="M0 145 L80 90 L130 130 L200 75 L260 130 L320 90 L400 140 L400 150 L0 150 Z" fill="#1e293b"/>
      <PitchForeground color="#15803d" stripeColor="rgba(255,255,255,.08)"/>
      <FarGoal color="rgba(255,255,255,.9)"/>
      <CornerFlag flagColor="#fbbf24"/>
      <PlayerKick x={110} y={200} accent="#1d4ed8"/>
      <Ball x={170} y={192} r={15} rot={-15}/>
      <PlayerRun x={330} y={207} mirrored accent="#7c2d12"/>
    </g>
  ),

  // City / floodlit night match
  city: () => (
    <g>
      <Sky gradient="url(#citySky)"/>
      <defs>
        <linearGradient id="citySky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1e1b4b"/>
          <stop offset="1" stopColor="#312e81"/>
        </linearGradient>
      </defs>
      {/* floodlights cones */}
      <path d="M40 30 L20 150 L60 150 Z" fill="rgba(254,243,199,.18)"/>
      <path d="M360 30 L340 150 L380 150 Z" fill="rgba(254,243,199,.18)"/>
      {/* skyline */}
      <g fill="#0f172a">
        <rect x="0" y="105" width="50" height="45"/>
        <rect x="50" y="85" width="60" height="65"/>
        <rect x="110" y="70" width="40" height="80"/>
        <path d="M125 70 L125 55 L130 55 L130 70"/>
        <rect x="150" y="90" width="55" height="60"/>
        <rect x="205" y="60" width="40" height="90"/>
        <rect x="245" y="85" width="55" height="65"/>
        <rect x="300" y="100" width="40" height="50"/>
        <rect x="340" y="80" width="60" height="70"/>
      </g>
      {/* windows */}
      <g fill="#fef3c7" opacity=".85">
        {[[10,120],[10,135],[28,120],[28,135],[60,100],[60,130],[85,100],[85,130],
          [120,82],[120,110],[140,82],[140,110],[160,105],[180,125],
          [212,75],[230,95],[258,98],[278,128],[310,115],[310,135],
          [355,95],[378,115]].map(([x,y],i) => (
          <rect key={i} x={x} y={y} width="4" height="6"/>
        ))}
      </g>
      <PitchForeground color="#166534" stripeColor="rgba(255,255,255,.07)"/>
      <FarGoal color="rgba(255,255,255,.9)"/>
      <CornerFlag flagColor="#dc2626"/>
      <PlayerKick x={130} y={205} accent="#dc2626"/>
      <Ball x={180} y={188} r={14} rot={-30}/>
      <PlayerRun x={310} y={210} mirrored accent="#1d4ed8"/>
    </g>
  ),

  // Field — full daylight pitch w/ crowd
  field: () => (
    <g>
      <Sky gradient="url(#fldSky)"/>
      <defs>
        <linearGradient id="fldSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#bfdbfe"/>
          <stop offset="1" stopColor="#dbeafe"/>
        </linearGradient>
      </defs>
      {/* stadium silhouette + crowd */}
      <path d="M0 110 Q200 90 400 110 L400 150 L0 150 Z" fill="#1e293b"/>
      <Crowd y={120} color="#0f172a" opacity={.6}/>
      <PitchForeground color="#15803d" stripeColor="rgba(255,255,255,.08)"/>
      <FarGoal color="rgba(255,255,255,.95)"/>
      <CornerFlag flagColor="#fbbf24"/>
      <PlayerKick x={115} y={195} accent="#dc2626"/>
      <Ball x={180} y={188} r={16} rot={-20}/>
      <PlayerRun x={320} y={208} mirrored accent="#1d4ed8"/>
    </g>
  ),

  // Indoor futsal — dramatic spotlights
  indoor: () => (
    <g>
      <Sky gradient="url(#inSky)"/>
      <defs>
        <linearGradient id="inSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0f172a"/>
          <stop offset="1" stopColor="#1e293b"/>
        </linearGradient>
      </defs>
      {/* ceiling truss */}
      <rect y="0" width="400" height="14" fill="#0f172a"/>
      <rect x="40" y="14" width="50" height="4" fill="#fef3c7" opacity=".9"/>
      <rect x="180" y="14" width="40" height="4" fill="#fef3c7" opacity=".9"/>
      <rect x="310" y="14" width="50" height="4" fill="#fef3c7" opacity=".9"/>
      {/* spotlight cones */}
      <path d="M65 18 L20 150 L110 150 Z" fill="rgba(254,243,199,.16)"/>
      <path d="M200 18 L170 150 L230 150 Z" fill="rgba(254,243,199,.18)"/>
      <path d="M335 18 L290 150 L380 150 Z" fill="rgba(254,243,199,.16)"/>
      {/* court */}
      <path d="M40 110 L360 110 L400 220 L0 220 Z" fill="#312e81"/>
      <path d="M40 110 L360 110 L400 220 L0 220 Z" fill="none" stroke="#fef3c7" strokeWidth="1.4" opacity=".7"/>
      <line x1="200" y1="110" x2="200" y2="220" stroke="#fef3c7" strokeWidth="1.4" opacity=".5"/>
      <ellipse cx="200" cy="170" rx="55" ry="15" fill="none" stroke="#fef3c7" strokeWidth="1.4" opacity=".5"/>
      <PlayerKick x={125} y={205} accent="#fbbf24" color="#0f172a"/>
      <Ball x={180} y={195} r={13} rot={-25}/>
      <PlayerRun x={310} y={208} mirrored accent="#fff" color="#0f172a"/>
    </g>
  ),

  // Trophy / featured marquee
  trophy: () => (
    <g>
      <Sky gradient="url(#trSky)"/>
      <defs>
        <radialGradient id="trSky" cx=".5" cy=".5" r=".8">
          <stop offset="0" stopColor="#fef08a"/>
          <stop offset=".6" stopColor="#f59e0b"/>
          <stop offset="1" stopColor="#92400e"/>
        </radialGradient>
      </defs>
      {/* sun rays */}
      <g stroke="rgba(255,255,255,.18)" strokeWidth="2">
        {[0,30,60,90,120,150,180].map(a => (
          <line key={a} x1="200" y1="110"
                x2={200 + 240*Math.cos(a*Math.PI/180)}
                y2={110 + 240*Math.sin(a*Math.PI/180)}/>
        ))}
      </g>
      {/* confetti */}
      {[[40,30,'#fff'],[90,55,'#0f172a'],[330,40,'#fff'],[360,75,'#0f172a'],[60,150,'#fff'],
        [340,165,'#fff'],[100,80,'#dc2626'],[300,30,'#dc2626'],[200,25,'#fff'],[260,55,'#0f172a']].map(([x,y,c],i) => (
        <rect key={i} x={x} y={y} width="6" height="3" fill={c} transform={`rotate(${i*36} ${x} ${y})`}/>
      ))}
      {/* trophy */}
      <g transform="translate(200,115)">
        <path d="M-50 -25 Q-80 -25 -80 5 Q-80 30 -55 30" fill="none" stroke="#fde68a" strokeWidth="7" strokeLinecap="round"/>
        <path d="M50 -25 Q80 -25 80 5 Q80 30 55 30" fill="none" stroke="#fde68a" strokeWidth="7" strokeLinecap="round"/>
        <path d="M-50 -50 L50 -50 L45 35 Q45 60 0 60 Q-45 60 -45 35 Z" fill="#fde68a" stroke="#78350f" strokeWidth="2"/>
        <path d="M-35 -42 L-35 25 Q-35 45 -10 50" fill="none" stroke="#fff" strokeWidth="3" opacity=".7" strokeLinecap="round"/>
        <Ball x={0} y={0} r={18} shadow={false}/>
        <rect x="-25" y="60" width="50" height="10" fill="#fde68a" stroke="#78350f" strokeWidth="2"/>
        <rect x="-38" y="70" width="76" height="14" fill="#fde68a" stroke="#78350f" strokeWidth="2"/>
      </g>
    </g>
  ),

  // Desert — Phoenix
  desert: () => (
    <g>
      <Sky gradient="url(#dstSky)"/>
      <defs>
        <linearGradient id="dstSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fed7aa"/>
          <stop offset=".55" stopColor="#f97316"/>
          <stop offset="1" stopColor="#9a3412"/>
        </linearGradient>
      </defs>
      <Sun cx={320} cy={70} r={28} color="#fef3c7"/>
      <path d="M0 130 Q100 110 200 125 Q300 138 400 118 L400 150 L0 150 Z" fill="#9a3412"/>
      <path d="M0 140 Q150 130 300 140 Q380 145 400 142 L400 150 L0 150 Z" fill="#7c2d12"/>
      {/* saguaro */}
      <g transform="translate(50,150)" fill="#15803d">
        <rect x="-5" y="-55" width="10" height="55" rx="2"/>
        <rect x="-18" y="-40" width="8" height="25" rx="2"/>
        <rect x="-18" y="-46" width="5" height="10"/>
        <rect x="10" y="-44" width="8" height="28" rx="2"/>
        <rect x="13" y="-50" width="5" height="10"/>
      </g>
      <PitchForeground color="#a16207" stripeColor="rgba(120,53,15,.25)"/>
      <FarGoal color="rgba(255,255,255,.85)"/>
      <CornerFlag flagColor="#fff"/>
      <PlayerKick x={130} y={200} accent="#dc2626"/>
      <Ball x={185} y={190} r={14} rot={-20}/>
      <PlayerRun x={320} y={208} mirrored accent="#0c4a6e"/>
    </g>
  ),

  // Forest / PNW
  forest: () => (
    <g>
      <Sky gradient="url(#frSky)"/>
      <defs>
        <linearGradient id="frSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#064e3b"/>
          <stop offset="1" stopColor="#022c22"/>
        </linearGradient>
      </defs>
      <Sun cx={70} cy={45} r={14} color="#fef9c3" opacity={.6}/>
      {/* trees */}
      {[[40,150,55],[100,150,75],[170,150,65],[240,150,80],[310,150,70],[370,150,60],
        [70,150,40],[140,150,45],[200,150,50],[280,150,55],[345,150,45]
      ].map(([x,y,h],i) => (
        <g key={i}>
          <path d={`M${x-h/3} ${y} L${x} ${y-h} L${x+h/3} ${y} Z`} fill={i%2 ? '#064e3b' : '#022c22'}/>
          <path d={`M${x-h/4} ${y-h*.35} L${x} ${y-h*1.05} L${x+h/4} ${y-h*.35} Z`}
                fill={i%2 ? '#065f46' : '#064e3b'}/>
        </g>
      ))}
      <PitchForeground color="#166534" stripeColor="rgba(255,255,255,.08)"/>
      <FarGoal color="rgba(255,255,255,.9)"/>
      <CornerFlag flagColor="#fbbf24"/>
      <PlayerKick x={115} y={200} accent="#10b981"/>
      <Ball x={175} y={190} r={14} rot={-22}/>
      <PlayerRun x={325} y={207} mirrored accent="#fbbf24"/>
    </g>
  ),

  // Prairie / Midwest
  prairie: () => (
    <g>
      <Sky gradient="url(#prSky)"/>
      <defs>
        <linearGradient id="prSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fef3c7"/>
          <stop offset="1" stopColor="#fbbf24"/>
        </linearGradient>
      </defs>
      <Sun cx={340} cy={55} r={22} color="#fff"/>
      {/* silo + barn */}
      <g transform="translate(60,150)">
        <rect x="0" y="-50" width="40" height="50" fill="#b91c1c"/>
        <path d="M0 -50 L20 -68 L40 -50 Z" fill="#7f1d1d"/>
        <rect x="14" y="-30" width="12" height="20" fill="#0f172a"/>
      </g>
      <g transform="translate(330,150)">
        <rect x="-10" y="-55" width="20" height="55" fill="#7c2d12"/>
        <ellipse cx="0" cy="-55" rx="10" ry="5" fill="#451a03"/>
      </g>
      <PitchForeground color="#15803d" stripeColor="rgba(255,255,255,.08)"/>
      <FarGoal color="rgba(255,255,255,.9)"/>
      <CornerFlag flagColor="#fbbf24"/>
      <PlayerKick x={130} y={200} accent="#1d4ed8"/>
      <Ball x={185} y={190} r={14} rot={-20}/>
      <PlayerRun x={315} y={207} mirrored accent="#dc2626"/>
    </g>
  ),

  // Lake / Minnesota
  lake: () => (
    <g>
      <Sky gradient="url(#lkSky)"/>
      <defs>
        <linearGradient id="lkSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#bae6fd"/>
          <stop offset="1" stopColor="#7dd3fc"/>
        </linearGradient>
      </defs>
      <Sun cx={310} cy={45} r={18}/>
      {/* far shore */}
      <path d="M0 100 Q200 92 400 100 L400 115 L0 115 Z" fill="#0c4a6e" opacity=".7"/>
      {/* water */}
      <rect x="0" y="115" width="400" height="35" fill="url(#water)"/>
      <defs>
        <linearGradient id="water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0891b2"/>
          <stop offset="1" stopColor="#164e63"/>
        </linearGradient>
      </defs>
      {[120,130,140].map((y,i) => (
        <path key={i} d={`M0 ${y} Q100 ${y-1.5} 200 ${y} Q300 ${y+1.5} 400 ${y}`}
              stroke="#67e8f9" strokeWidth=".5" fill="none" opacity={.5 - i*.1}/>
      ))}
      {/* shore trees */}
      {[[20,100,16],[50,103,12],[80,100,14],[360,103,13],[385,100,15]].map(([x,y,h],i) => (
        <path key={i} d={`M${x-h/3} ${y} L${x} ${y-h} L${x+h/3} ${y} Z`} fill="#064e3b"/>
      ))}
      {/* boat */}
      <g transform="translate(120,130)">
        <path d="M-18 0 L18 0 L14 6 L-14 6 Z" fill="#fff"/>
        <path d="M0 0 L0 -16 L13 -2 Z" fill="#dc2626"/>
        <line x1="0" y1="-16" x2="0" y2="0" stroke="#0f172a" strokeWidth="1.2"/>
      </g>
      <PitchForeground color="#15803d" stripeColor="rgba(255,255,255,.08)"/>
      <FarGoal color="rgba(255,255,255,.9)"/>
      <CornerFlag flagColor="#dc2626"/>
      <PlayerKick x={130} y={200} accent="#0891b2"/>
      <Ball x={185} y={190} r={14} rot={-22}/>
      <PlayerRun x={320} y={207} mirrored accent="#1d4ed8"/>
    </g>
  ),

  // Capitol / DC
  capitol: () => (
    <g>
      <Sky gradient="url(#capSky)"/>
      <defs>
        <linearGradient id="capSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fecaca"/>
          <stop offset="1" stopColor="#dc2626"/>
        </linearGradient>
      </defs>
      {/* monument */}
      <path d="M48 60 L55 30 L62 60 Z" fill="#fff" opacity=".4"/>
      <rect x="48" y="60" width="14" height="65" fill="#fff" opacity=".55"/>
      {/* capitol dome */}
      <g transform="translate(310,125)">
        <rect x="-60" y="-15" width="120" height="15" fill="#fff" opacity=".85"/>
        <rect x="-45" y="-30" width="90" height="15" fill="#fff" opacity=".9"/>
        <path d="M-22 -30 Q-22 -65 0 -65 Q22 -65 22 -30 Z" fill="#fff" opacity=".95"/>
        <rect x="-2" y="-73" width="4" height="8" fill="#fbbf24"/>
        <circle cx="0" cy="-73" r="2.5" fill="#fbbf24"/>
      </g>
      <PitchForeground color="#15803d" stripeColor="rgba(255,255,255,.1)"/>
      <FarGoal color="rgba(255,255,255,.95)"/>
      <CornerFlag flagColor="#fff"/>
      <PlayerKick x={125} y={200} accent="#1d4ed8"/>
      <Ball x={185} y={190} r={15} rot={-20}/>
      <PlayerRun x={320} y={207} mirrored accent="#0f172a"/>
    </g>
  ),
};

Object.assign(window, { CardArt });
