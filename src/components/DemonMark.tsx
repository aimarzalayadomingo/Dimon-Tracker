// El dimoni del logo, dibuixat en SVG: un format d'imatge fet de formes descrites amb codi.
// - viewBox="0 0 64 64": dibuixem en una quadrícula de 64x64, i després s'escala a la mida que vulguem.
// - <path d="...">: una forma. M = mou el llapis, C = corba, Q = corba simple, L = línia, Z = tanca.
// - fill="currentColor": pinta amb el color del text, i per això agafa el color del tema (text-accent).

export function DemonMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={className}>
      {/* Banyes */}
      <path fill="currentColor" d="M19 24 C11 18 8 9 11 1 C14 10 20 15 27 17 Z" />
      <path fill="currentColor" d="M45 24 C53 18 56 9 53 1 C50 10 44 15 37 17 Z" />
      {/* Cap, en forma d'escut que acaba en punxa (la barbeta) */}
      <path
        fill="currentColor"
        d="M12 30 C12 20 21 15 32 15 C43 15 52 20 52 30 L52 38 C52 50 42 58 32 63 C22 58 12 50 12 38 Z"
      />
      {/* Ulls enfadats i boca: forats del color del fons */}
      <g className="fill-ink">
        <path d="M18 31 L29 35 L28 40 L20 38 Z" />
        <path d="M46 31 L35 35 L36 40 L44 38 Z" />
        {/* somriure */}
        <path d="M19 44 Q32 61 45 44 Q32 50 19 44 Z" />
      </g>
      {/* ullals, del color del cap, per sobre de la boca */}
      <path fill="currentColor" d="M24 45.6 L28.5 47.6 L26 53 Z" />
      <path fill="currentColor" d="M40 45.6 L35.5 47.6 L38 53 Z" />
    </svg>
  );
}
