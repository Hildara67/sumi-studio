interface ArbolCerezoProps {
  x: number;
  y: number;
  escala?: number;
}

function ArbolCerezo({ x, y, escala = 1 }: ArbolCerezoProps) {
  return (
    <g transform={`translate(${x} ${y}) scale(${escala})`}>
      <path d="M0 0 C -2 -30, -6 -56, -15 -82" fill="none" stroke="#7A6AAF" strokeWidth="7" strokeLinecap="round" opacity=".5" />
      <path d="M-8 -45 L-38 -72 M-11 -58 L21 -84" fill="none" stroke="#7A6AAF" strokeWidth="3.5" strokeLinecap="round" opacity=".45" />
      <circle cx="-36" cy="-80" r="30" fill="#EFA7C0" opacity=".7" />
      <circle cx="-2" cy="-99" r="34" fill="#F1B7CE" opacity=".8" />
      <circle cx="27" cy="-84" r="28" fill="#DE86A7" opacity=".55" />
      <circle cx="-13" cy="-69" r="25" fill="#F8D7E3" opacity=".9" />
      <circle cx="13" cy="-66" r="19" fill="#EFA7C0" opacity=".7" />
    </g>
  );
}

/** Paisaje decorativo de cerezos y lavanda, fijo y detrás del contenido. */
export function Paisaje() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-cerezo-50 via-lavanda-50 to-white" />
      <div className="absolute -left-28 top-16 h-80 w-80 rounded-full bg-lavanda-200/40 blur-3xl" />
      <div className="absolute -right-28 top-8 h-80 w-80 rounded-full bg-cerezo-200/40 blur-3xl" />

      <svg
        className="absolute inset-x-0 bottom-0 h-[46vh] min-h-[260px] w-full"
        viewBox="0 0 1440 360"
        preserveAspectRatio="xMidYMax slice"
      >
        <circle cx="1160" cy="78" r="44" fill="#F8D7E3" opacity=".65" />

        <path
          d="M0 186 C 210 118, 390 212, 640 166 S 1080 112, 1440 178 L1440 360 L0 360 Z"
          fill="#EFE9FA"
          opacity=".8"
        />
        <path
          d="M0 238 C 250 176, 470 282, 760 218 S 1190 178, 1440 238 L1440 360 L0 360 Z"
          fill="#DCD0F3"
          opacity=".6"
        />
        <path
          d="M0 300 C 280 252, 520 330, 820 284 S 1220 262, 1440 306 L1440 360 L0 360 Z"
          fill="#FBE6EF"
          opacity=".85"
        />

        <g stroke="#7A6AAF" strokeWidth="2.5" strokeLinecap="round" opacity=".35">
          {Array.from({ length: 36 }, (_, indice) => {
            const x = indice * 42 + 12;
            const y = 300 + Math.sin(indice / 3.2) * 9;
            return (
              <g key={indice}>
                <path d={`M${x} ${y} l0 -13`} />
                <path d={`M${x - 4} ${y - 7} l4 -6`} strokeWidth="2" />
                <path d={`M${x + 4} ${y - 7} l-4 -6`} strokeWidth="2" />
              </g>
            );
          })}
        </g>

        <ArbolCerezo x={168} y={306} escala={0.95} />
        <ArbolCerezo x={1280} y={318} escala={0.75} />
        <ArbolCerezo x={1090} y={296} escala={0.5} />
      </svg>
    </div>
  );
}
