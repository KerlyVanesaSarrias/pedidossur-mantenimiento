/**
 * Ilustración de la bodega y el camión de reparto. En el wireframe era un recuadro rayado
 * ("Imagen de bodega / camión de reparto"); se dibujó en SVG con la paleta del sitio
 * para no depender de fotos de terceros.
 */
export default function Ilustracion() {
  const caja = (x: number, y: number, w = 46, h = 34) => (
    <g key={`${x}-${y}`}>
      <rect x={x} y={y} width={w} height={h} rx="3" fill="#f4d9a8" />
      <rect x={x} y={y} width={w} height={8} rx="3" fill="#e8c27f" />
      <rect x={x + w / 2 - 5} y={y} width="10" height={h} fill="#e2b56a" opacity=".55" />
    </g>
  );
  return (
    <svg viewBox="0 0 600 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="cielo" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3b7ae6" />
          <stop offset="1" stopColor="#2459b8" />
        </linearGradient>
      </defs>
      <rect width="600" height="800" fill="url(#cielo)" />
      <circle cx="480" cy="140" r="120" fill="#fff" opacity=".06" />
      <circle cx="90" cy="260" r="70" fill="#fff" opacity=".05" />

      {/* Bodega */}
      <path d="M70 470 L300 330 L530 470 Z" fill="#1d4fa8" />
      <rect x="95" y="460" width="410" height="250" fill="#e3ecfb" />
      <rect x="95" y="460" width="410" height="14" fill="#c9d9f6" />
      <text x="300" y="440" textAnchor="middle" fontFamily="Roboto, Arial" fontWeight="700" fontSize="22" fill="#fff" letterSpacing="2">
        DISTRIBUIDORA SUR
      </text>
      {/* Puerta abierta con estantes */}
      <rect x="150" y="500" width="300" height="210" fill="#2b3442" />
      {[540, 600, 660].map((y) => (
        <rect key={y} x="160" y={y + 34} width="280" height="6" fill="#6b7280" />
      ))}
      {[
        [170, 540], [222, 540], [330, 540], [382, 540],
        [170, 600], [274, 600], [326, 600],
        [196, 660], [248, 660], [352, 660], [404, 660],
      ].map(([x, y]) => caja(x, y, 46, 34))}
      {/* Persiana subida */}
      {[500, 512, 524].map((y) => (
        <rect key={y} x="150" y={y} width="300" height="8" fill="#c9d9f6" />
      ))}

      {/* Piso */}
      <rect x="0" y="710" width="600" height="90" fill="#1d4fa8" />
      <rect x="0" y="752" width="600" height="6" fill="#fff" opacity=".15" />

      {/* Camión */}
      <g transform="translate(330 610)">
        <rect x="0" y="0" width="170" height="110" rx="6" fill="#fff" />
        <rect x="0" y="0" width="170" height="16" rx="6" fill="#dfe7f5" />
        <path d="M170 34 h52 l38 40 v36 h-90 z" fill="#f6f7f8" />
        <path d="M182 44 h36 l26 28 h-62 z" fill="#9fc0f0" />
        <rect x="170" y="96" width="92" height="14" fill="#cbd5e1" />
        <text x="85" y="66" textAnchor="middle" fontFamily="Roboto, Arial" fontWeight="700" fontSize="17" fill="#2f6fde">
          PedidosSur
        </text>
        {[[44, 112], [210, 112]].map(([cx, cy]) => (
          <g key={cx}>
            <circle cx={cx} cy={cy} r="20" fill="#1f2328" />
            <circle cx={cx} cy={cy} r="8" fill="#cbd5e1" />
          </g>
        ))}
      </g>
      {/* Cajas listas para cargar */}
      {caja(110, 676, 52, 34)}
      {caja(168, 676, 52, 34)}
      {caja(139, 642, 52, 34)}
    </svg>
  );
}
