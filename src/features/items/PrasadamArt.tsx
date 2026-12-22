type Kind = 'cup' | 'discs' | 'balls' | 'bowl'

// A drawing on a banana leaf for the card, only decoration. The items have no photos,
// so the drawing is picked from the name.
function kindOf(name: string): Kind {
  const lower = name.toLowerCase()
  if (/payasam|pradhaman/.test(lower)) return 'bowl'
  if (/aravana|nivedyam|panchamritham/.test(lower)) return 'cup'
  if (/unniyappam|vadamala|modakam/.test(lower)) return 'balls'
  return 'discs'
}

export function PrasadamArt({ name, dimmed = false }: { name: string; dimmed?: boolean }) {
  const kind = kindOf(name)

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 200 130"
      className={`size-full ${dimmed ? 'opacity-50 grayscale' : ''}`}
      preserveAspectRatio="xMidYMid meet"
    >
      <ellipse cx="100" cy="76" rx="86" ry="42" fill="#4f9d5e" />
      <path d="M22 76h156M60 76l-22-26M100 76l-8-36M140 76l22-26M60 76l-22 26M100 76l-8 36M140 76l22 26" stroke="#7fbf8a" strokeWidth="2" fill="none" strokeLinecap="round" />

      {kind === 'cup' && (
        <>
          <ellipse cx="100" cy="82" rx="30" ry="9" fill="#2f7a42" opacity="0.5" />
          <path d="M72 38h56l-6 44a6 6 0 0 1-6 5H84a6 6 0 0 1-6-5z" fill="#d5dadc" />
          <path d="M73 52h54l-2 14H75z" fill="#e3a82b" />
          <ellipse cx="100" cy="38" rx="28" ry="8" fill="#5a2e1a" />
          <ellipse cx="97" cy="37" rx="10" ry="2.5" fill="#8a5233" />
        </>
      )}

      {kind === 'discs' && (
        <>
          <circle cx="82" cy="78" r="26" fill="#a85f2c" />
          <circle cx="82" cy="78" r="18" fill="#cf8445" />
          <circle cx="122" cy="74" r="24" fill="#a85f2c" />
          <circle cx="122" cy="74" r="16" fill="#cf8445" />
          <circle cx="104" cy="94" r="20" fill="#8f4d22" />
          <circle cx="104" cy="94" r="13" fill="#b8703a" />
        </>
      )}

      {kind === 'balls' && (
        <>
          {[
            [78, 84],
            [100, 90],
            [122, 84],
            [89, 66],
            [111, 66],
            [100, 50],
          ].map(([x, y]) => (
            <g key={`${x}-${y}`}>
              <circle cx={x} cy={y} r="13" fill="#5b2f1a" />
              <circle cx={x - 4} cy={y - 4} r="4" fill="#8a5233" />
            </g>
          ))}
        </>
      )}

      {kind === 'bowl' && (
        <>
          <ellipse cx="100" cy="90" rx="38" ry="8" fill="#2f7a42" opacity="0.5" />
          <path d="M60 58h80a40 36 0 0 1-80 0z" fill="#e8d9b5" />
          <path d="M60 58h80a40 36 0 0 1-3 12H63a40 36 0 0 1-3-12z" fill="#d9c493" />
          <ellipse cx="100" cy="58" rx="40" ry="10" fill="#f6ecd2" />
          <ellipse cx="100" cy="58" rx="33" ry="7" fill="#f2c36b" />
        </>
      )}
    </svg>
  )
}
