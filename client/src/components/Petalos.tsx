import type { CSSProperties } from 'react';

const petalos = [
  { x: 3, size: 11, duracion: 14, retraso: 2, deriva: 55 },
  { x: 9, size: 8, duracion: 18, retraso: 9, deriva: -40 },
  { x: 14, size: 14, duracion: 12, retraso: 5, deriva: 70 },
  { x: 20, size: 9, duracion: 20, retraso: 14, deriva: -55 },
  { x: 26, size: 12, duracion: 16, retraso: 1, deriva: 45 },
  { x: 31, size: 7, duracion: 19, retraso: 11, deriva: -35 },
  { x: 37, size: 15, duracion: 13, retraso: 7, deriva: 65 },
  { x: 43, size: 10, duracion: 17, retraso: 3, deriva: -60 },
  { x: 48, size: 8, duracion: 15, retraso: 16, deriva: 40 },
  { x: 54, size: 13, duracion: 21, retraso: 6, deriva: -50 },
  { x: 60, size: 9, duracion: 14, retraso: 12, deriva: 75 },
  { x: 66, size: 16, duracion: 19, retraso: 4, deriva: -45 },
  { x: 71, size: 10, duracion: 16, retraso: 17, deriva: 50 },
  { x: 77, size: 7, duracion: 22, retraso: 8, deriva: -65 },
  { x: 82, size: 14, duracion: 13, retraso: 0, deriva: 35 },
  { x: 88, size: 9, duracion: 18, retraso: 13, deriva: -55 },
  { x: 93, size: 12, duracion: 15, retraso: 10, deriva: 60 },
  { x: 97, size: 8, duracion: 20, retraso: 5, deriva: -30 },
];

/** Pétalos de cerezo que caen suavemente por encima del paisaje. */
export function Petalos() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {petalos.map((petalo, indice) => (
        <span
          key={indice}
          className="petalo"
          style={
            {
              left: `${petalo.x}%`,
              width: `${petalo.size}px`,
              height: `${Math.round(petalo.size * 0.72)}px`,
              animationDuration: `${petalo.duracion}s`,
              animationDelay: `-${petalo.retraso}s`,
              '--deriva': `${petalo.deriva}px`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
