import { useId } from 'react'

const HOLE = 'M95 257A130 130 0 1 1 205 257L250 420Q256 445 230 445L70 445Q44 445 50 420Z'

type Look = { bg: string; ink: string; hi: string; art: React.ReactNode }
const cup = (
  <>
    <ellipse cx="160" cy="146" rx="62" ry="11" fill="#c9a27c" />
    <path d="M112 84h88v28a44 34 0 0 1-88 0z" fill="#fff8ee" />
    <path d="M172 84h28v28a44 34 0 0 1-34 33q10-24 6-61z" fill="#e4d2bb" />
    <path d="M199 92q26 0 20 20t-26 14" fill="none" stroke="#fff8ee" strokeWidth="8" />
    <ellipse cx="156" cy="84" rx="44" ry="9" fill="#6b3f22" />
    <path d="M144 66q-9-11 0-21t0-19M166 66q-9-11 0-21t0-19" fill="none" stroke="#fff8ee" strokeWidth="4" strokeLinecap="round" opacity=".7" />
  </>
)
const flower = (
  <>
    <path d="M160 156V92M160 134q-32-2-36-24 28 0 36 24M160 144q30-4 34-26-26 2-34 26" fill="#4f7a4a" stroke="#4f7a4a" strokeWidth="5" />
    {[0, 60, 120, 180, 240, 300].map((a) => (
      <ellipse key={a} cx="160" cy="48" rx="15" ry="25" fill={a % 120 ? '#e58ba3' : '#f3aebf'} transform={`rotate(${a} 160 72)`} />
    ))}
    <circle cx="160" cy="72" r="12" fill="#f0c45c" />
  </>
)
const shirt = (
  <>
    <path d="M160 46q-2-14 9-14t8 9q-2 7-17 11l-40 22h80z" fill="none" stroke="#3b3b46" strokeWidth="4" />
    <path d="M136 64l-36 18 12 30 16-7v52h64v-52l16 7 12-30-36-18q-24 20-48 0z" fill="#3d5a80" />
    <path d="M184 64l36 18-12 30-16-7v52h-20q12-50 12-93z" fill="#2d4565" />
  </>
)
const plate = (
  <>
    <circle cx="160" cy="98" r="54" fill="#fff" />
    <circle cx="160" cy="98" r="38" fill="#eee3d6" />
    <path d="M130 100q10-34 34-24t26 22q-4 26-30 26t-30-24z" fill="#c6482f" />
    <path d="M142 92q14-16 30-4M150 108q14-10 26 0" stroke="#f4c95d" strokeWidth="6" fill="none" strokeLinecap="round" />
    <path d="M84 56v84M76 56v22q8 8 16 0V56M236 56q-14 20-4 42v42" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" />
  </>
)
const cake = (
  <>
    <ellipse cx="160" cy="148" rx="72" ry="10" fill="#d9a5ae" />
    <path d="M108 98h104v48H108z" fill="#8a4b3a" />
    <path d="M180 98h32v48h-32z" fill="#6f392b" />
    <path d="M102 98q0-22 58-22t58 22q-4 18-14 6-10 18-20 2-12 20-24 0-12 18-22-2-12 16-20-2-10 10-16-4z" fill="#fff3f1" />
    <circle cx="160" cy="68" r="11" fill="#c92f45" />
  </>
)
const shop = (
  <>
    <path d="M100 82h120v72H100z" fill="#f5efe2" />
    <path d="M92 56h136l8 30H84z" fill="#b8862f" />
    <path d="M119 56h27l-2 30h-30zM173 56h27l6 30h-31z" fill="#f5efe2" />
    <path d="M112 100h48v34h-48z" fill="#93b7c9" />
    <path d="M176 100h30v54h-30z" fill="#5a4320" />
  </>
)
const LOOKS: Record<string, Look> = {
  Cafeteria: { bg: '#8a5a38', ink: '#3a2213', hi: '#f7ead8', art: cup },
  Floricultura: { bg: '#f7dde2', ink: '#4c2632', hi: '#fff7f8', art: flower },
  'Loja de roupas': { bg: '#cfd8e3', ink: '#20304a', hi: '#f5f8fb', art: shirt },
  Restaurante: { bg: '#2f4a3c', ink: '#1d2f26', hi: '#f3efe4', art: plate },
  Confeitaria: { bg: '#f3c6cc', ink: '#5b2430', hi: '#fff6f6', art: cake },
}

/** Miniatura desenhada de um site, por ramo. Usada quando o projeto não tem foto. */
export function MiniSite({ segment, centered }: { segment: string; centered?: boolean }) {
  const l = LOOKS[segment] ?? { bg: '#d9c9a3', ink: '#3b2c10', hi: '#fffaf0', art: shop }
  return (
    <svg className="mini" viewBox="0 0 320 200" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
      <path fill={l.hi} d="M0 0h320v200H0z" />
      <path fill={l.bg} d="M0 18h320v146H0z" />
      <rect x="12" y="6" width="38" height="6" rx="3" fill={l.ink} />
      {[222, 250, 278].map((x) => (
        <rect key={x} x={x} y="7" width="20" height="4" rx="2" fill={l.ink} opacity=".45" />
      ))}
      <g transform={centered ? 'translate(-16 -8) scale(1.1)' : 'translate(74 4)'}>{l.art}</g>
      {!centered && (
        <>
          <rect x="18" y="58" width="104" height="11" rx="5.500" fill={l.hi} />
          <rect x="18" y="76" width="78" height="11" rx="5.500" fill={l.hi} />
          <rect x="18" y="102" width="58" height="18" rx="9" fill={l.ink} />
        </>
      )}
      {[14, 114, 214].map((x) => (
        <rect key={x} x={x} y="174" width="92" height="40" rx="6" fill={l.bg} opacity=".55" />
      ))}
    </svg>
  )
}

/** A fechadura do logo: por ela se vê a vitrine. */
export function Keyhole({ children }: { children: React.ReactNode }) {
  const id = useId().replace(/:/g, '')
  return (
    <div className="keyhole" aria-hidden="true">
      <svg width="0" height="0" style={{ position: 'absolute' }}>
        <clipPath id={`c${id}`} clipPathUnits="objectBoundingBox">
          <path d={HOLE} transform="scale(.0033333 .0021739)" />
        </clipPath>
      </svg>
      <div className="keyhole-in" style={{ clipPath: `url(#c${id})` }}>
        <div className="reel">{children}</div>
      </div>
      <svg className="keyhole-rim" viewBox="0 0 300 460">
        <defs>
          <linearGradient id={`g${id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fbeec0" />
            <stop offset=".35" stopColor="#d8a94e" />
            <stop offset=".6" stopColor="#8a5e1e" />
            <stop offset=".8" stopColor="#f1d688" />
            <stop offset="1" stopColor="#8a5e1e" />
          </linearGradient>
        </defs>
        <path d={HOLE} fill="none" stroke="#050505" strokeWidth="20" />
        <path d={HOLE} fill="none" stroke={`url(#g${id})`} strokeWidth="11" />
        <path d={HOLE} fill="none" stroke="#fdf3c8" strokeWidth="1.500" transform="translate(5.500 7) scale(.963 .97)" opacity=".7" />
      </svg>
    </div>
  )
}

/** Celular encostando na plaquinha NFC */
export function NfcArt() {
  return (
    <svg className="nfc" viewBox="0 0 360 220" role="img" aria-label="Celular encostando em uma plaquinha NFC">
      <path d="M28 186h304l-22 16H50z" fill="#19191b" />
      <path d="M52 186l14-112q1-8 9-8h92q8 0 8 8l8 112z" fill="#c8963a" />
      <path d="M62 178l12-98q1-5 6-5h82q5 0 5 5l7 98z" fill="#0c0c0d" />
      <path d="M104 106a24 24 0 0 1 32 0M96 94a38 38 0 0 1 48 0" stroke="#e6c06a" strokeWidth="5" fill="none" strokeLinecap="round" />
      <circle cx="120" cy="118" r="5" fill="#e6c06a" />
      <path d="M88 140h66M98 154h46" stroke="#b9b5ac" strokeWidth="6" strokeLinecap="round" />
      <g transform="rotate(-14 250 100)">
        <rect x="204" y="18" width="88" height="164" rx="15" fill="#35353a" />
        <rect x="209" y="23" width="78" height="154" rx="11" fill="#f4f1ea" />
        <rect x="236" y="28" width="24" height="5" rx="2.500" fill="#35353a" />
        <circle cx="248" cy="66" r="17" fill="#c8963a" />
        <path d="M240 66l6 6 11-12" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M225 98h46M232 111h32" stroke="#7d7a74" strokeWidth="6" strokeLinecap="round" />
        <rect x="222" y="132" width="52" height="19" rx="9.500" fill="#0c0c0d" />
      </g>
    </svg>
  )
}

/** Enfeites de cada tema de promoção */
export function PromoArt({ theme }: { theme: string }) {
  if (theme === 'natal')
    return (
      <svg className="promo-art" viewBox="0 0 200 220" aria-hidden="true">
        <path className="string" d="M60 0v66M118 0v112M168 0v44" stroke="#f1d688" strokeWidth="2" />
        <g fill="#d8a94e"><circle cx="60" cy="92" r="26" /><path d="M53 60h14v10H53z" /></g>
        <path d="M60 118a26 26 0 0 0 20-43q4 28-20 43z" fill="#845a1e" />
        <g fill="#f4f1ea"><circle cx="118" cy="146" r="34" /><path d="M110 104h16v12h-16z" /></g>
        <path d="M84 146h68" stroke="#b3202f" strokeWidth="12" />
        <circle cx="168" cy="62" r="18" fill="#1f6b45" />
        <path d="M162 40h12v8h-12z" fill="#d8a94e" />
      </svg>
    )
  if (theme === 'ano_novo')
    return (
      <svg className="promo-art" viewBox="0 0 200 220" aria-hidden="true">
        {[[120, 76, 1, '#f1d688'], [54, 142, 0.55, '#f4f1ea'], [168, 172, 0.45, '#d8a94e']].map(([x, y, s, c]) => (
          <g key={x} transform={`translate(${x} ${y}) scale(${s})`} stroke={c as string} strokeWidth="4" strokeLinecap="round">
            {Array.from({ length: 16 }, (_, i) => (
              <path key={i} d={i % 2 ? 'M0-26V-48' : 'M0-22V-66'} transform={`rotate(${i * 22.5})`} />
            ))}
          </g>
        ))}
      </svg>
    )
  if (theme === 'black_friday')
    return (
      <svg className="promo-art" viewBox="0 0 200 220" aria-hidden="true">
        <g transform="rotate(18 110 100)">
          <path d="M70 46l40-30 40 30v130H70z" fill="#e6c06a" />
          <path d="M126 28l24 18v130h-24z" fill="#a8772a" />
          <circle cx="110" cy="50" r="8" fill="#050505" />
          <path d="M92 138l36-52" stroke="#050505" strokeWidth="8" strokeLinecap="round" />
          <circle cx="94" cy="96" r="9" fill="none" stroke="#050505" strokeWidth="6" />
          <circle cx="126" cy="128" r="9" fill="none" stroke="#050505" strokeWidth="6" />
        </g>
      </svg>
    )
  return (
    <svg className="promo-art" viewBox="0 0 200 220" aria-hidden="true">
      <path d={HOLE} transform="translate(48 10) scale(.44)" fill="#050505" opacity=".85" />
    </svg>
  )
}
