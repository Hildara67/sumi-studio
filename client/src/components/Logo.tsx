/** Marca rasterizada sin fondo: flor de cerezo y dos trazos morado/rosa. */
export function Logo({ className = 'h-10 w-10' }: { className?: string }) {
  return <img src="/logo.png" className={className} alt="" aria-hidden="true" draggable={false} />;
}
