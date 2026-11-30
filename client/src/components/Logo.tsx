/** Marca visual: un libro abierto del que brotan un cerezo en flor y una lavanda. */
export function Logo({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="sumi-logo-fondo" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F7F4FD" />
          <stop offset="100%" stopColor="#FBE6EF" />
        </linearGradient>
        <linearGradient id="sumi-logo-petalo" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFF5F9" />
          <stop offset="100%" stopColor="#EFA7C0" />
        </linearGradient>
        <linearGradient id="sumi-logo-libro" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#EFE9FA" />
        </linearGradient>
      </defs>

      <rect x="1" y="1" width="62" height="62" rx="18" fill="url(#sumi-logo-fondo)" stroke="#DCD0F3" strokeWidth="1.5" />

      {/* Libro abierto: el estudio. */}
      <path d="M9 39 C16 35 24 36 31 40 L31 53 C24 49 16 48 9 52 Z" fill="url(#sumi-logo-libro)" stroke="#7A6AAF" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M55 39 C48 35 40 36 33 40 L33 53 C40 49 48 48 55 52 Z" fill="url(#sumi-logo-libro)" stroke="#7A6AAF" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M32 40 L32 53" stroke="#9682CC" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M14 42 L26 45 M38 45 L50 42" stroke="#B9A9E0" strokeWidth="1.2" strokeLinecap="round" />

      {/* Flor de cerezo: cinco pétalos alrededor del centro. */}
      {([0, 72, 144, 216, 288] as const).map((angulo) => (
        <path
          key={angulo}
          d="M24 19 C20.5 15.5 19.5 9.5 24 6 C28.5 9.5 27.5 15.5 24 19 Z"
          transform={`rotate(${angulo} 24 19)`}
          fill="url(#sumi-logo-petalo)"
          stroke="#DE86A7"
          strokeWidth="0.7"
        />
      ))}
      <circle cx="24" cy="19" r="3.2" fill="#F1B7CE" stroke="#DE86A7" strokeWidth="0.6" />
      <circle cx="23" cy="18" r="1" fill="#FFFFFF" opacity="0.85" />

      {/* Ramita de lavanda. */}
      <path d="M46 36 C46 28 47 20 50 11" fill="none" stroke="#7A6AAF" strokeWidth="1.7" strokeLinecap="round" />
      <ellipse cx="44" cy="30" rx="2.4" ry="3.4" transform="rotate(-25 44 30)" fill="#9682CC" />
      <ellipse cx="49.5" cy="27" rx="2.3" ry="3.2" transform="rotate(25 49.5 27)" fill="#B9A9E0" />
      <ellipse cx="45" cy="23" rx="2.2" ry="3.1" transform="rotate(-25 45 23)" fill="#9682CC" />
      <ellipse cx="50.5" cy="19" rx="2.1" ry="3" transform="rotate(25 50.5 19)" fill="#B9A9E0" />
      <ellipse cx="50" cy="14" rx="2" ry="2.8" fill="#7A6AAF" />
    </svg>
  );
}
