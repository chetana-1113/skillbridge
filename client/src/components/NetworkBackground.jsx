/**
 * Lightweight, responsive SVG interconnected-people network background.
 * Uses only the Blue Horizon palette with low-contrast lines so hero text stays crisp.
 */
const NetworkBackground = () => (
  <svg
    className="bh-hero-network"
    viewBox="0 0 1440 680"
    preserveAspectRatio="xMidYMid slice"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    {/* Connecting Lines */}
    <g stroke="#9FC0E3" strokeWidth="1.25" strokeOpacity="0.45">
      <line x1="70" y1="120" x2="210" y2="65" />
      <line x1="70" y1="120" x2="145" y2="275" />
      <line x1="210" y1="65" x2="395" y2="105" />
      <line x1="145" y1="275" x2="72" y2="475" />
      <line x1="145" y1="275" x2="285" y2="405" />
      <line x1="72" y1="475" x2="220" y2="590" />
      <line x1="220" y1="590" x2="430" y2="545" />
      <line x1="430" y1="545" x2="585" y2="625" />
      <line x1="395" y1="105" x2="590" y2="60" />
      <line x1="590" y1="60" x2="740" y2="160" />
      <line x1="585" y1="625" x2="780" y2="565" />
      <line x1="780" y1="565" x2="960" y2="620" />
      <line x1="740" y1="160" x2="910" y2="90" />
      <line x1="910" y1="90" x2="1120" y2="145" />
      <line x1="1120" y1="145" x2="1285" y2="75" />
      <line x1="1285" y1="75" x2="1385" y2="220" />
      <line x1="1385" y1="220" x2="1325" y2="415" />
      <line x1="1325" y1="415" x2="1390" y2="565" />
      <line x1="1325" y1="415" x2="1175" y2="540" />
      <line x1="1175" y1="540" x2="960" y2="620" />
      <line x1="1120" y1="145" x2="1245" y2="295" strokeDasharray="4 5" />
      <line x1="780" y1="565" x2="910" y2="455" strokeDasharray="4 5" />
      <line x1="1245" y1="295" x2="1385" y2="220" />
    </g>

    {/* Secondary Delicate Lines */}
    <g stroke="#D0E1F2" strokeWidth="1" strokeOpacity="0.8">
      <line x1="395" y1="105" x2="480" y2="225" />
      <line x1="590" y1="60" x2="665" y2="265" />
      <line x1="285" y1="405" x2="430" y2="545" />
      <line x1="910" y1="90" x2="845" y2="285" />
      <line x1="1175" y1="540" x2="1080" y2="430" />
      <line x1="1245" y1="295" x2="1325" y2="415" />
    </g>

    {/* Circular Small Connection Dots */}
    <g fill="#6E9ECC" fillOpacity="0.45">
      <circle cx="210" cy="65" r="5" />
      <circle cx="395" cy="105" r="6" />
      <circle cx="145" cy="275" r="4.5" />
      <circle cx="285" cy="405" r="5" />
      <circle cx="430" cy="545" r="5.5" />
      <circle cx="740" cy="160" r="5" />
      <circle cx="780" cy="565" r="6" />
      <circle cx="1120" cy="145" r="5.5" />
      <circle cx="1245" cy="295" r="4.5" />
      <circle cx="1080" cy="430" r="4" />
      <circle cx="910" cy="455" r="4" />
      <circle cx="1390" cy="565" r="5" />
    </g>

    {/* Circular User Profile Nodes */}
    {[
      { cx: 70, cy: 120, r: 22, bg: '#D0E1F2', fg: '#355982' },
      { cx: 72, cy: 475, r: 20, bg: '#E3EFFB', fg: '#4D79A8' },
      { cx: 220, cy: 590, r: 24, bg: '#D0E1F2', fg: '#223A5E' },
      { cx: 590, cy: 60, r: 19, bg: '#E3EFFB', fg: '#4D79A8' },
      { cx: 585, cy: 625, r: 20, bg: '#D0E1F2', fg: '#355982' },
      { cx: 910, cy: 90, r: 23, bg: '#D0E1F2', fg: '#223A5E' },
      { cx: 1285, cy: 75, r: 22, bg: '#E3EFFB', fg: '#355982' },
      { cx: 1385, cy: 220, r: 25, bg: '#D0E1F2', fg: '#223A5E' },
      { cx: 1325, cy: 415, r: 20, bg: '#E3EFFB', fg: '#4D79A8' },
      { cx: 1175, cy: 540, r: 24, bg: '#D0E1F2', fg: '#355982' },
      { cx: 960, cy: 620, r: 20, bg: '#E3EFFB', fg: '#4D79A8' },
    ].map((node, i) => (
      <g key={i} opacity="0.72">
        <circle cx={node.cx} cy={node.cy} r={node.r + 6} fill="#FFFFFF" fillOpacity="0.55" stroke="#D0E1F2" strokeWidth="1" />
        <circle cx={node.cx} cy={node.cy} r={node.r} fill={node.bg} />
        {/* Minimalist head & shoulders user icon */}
        <circle cx={node.cx} cy={node.cy - node.r * 0.18} r={node.r * 0.27} fill={node.fg} fillOpacity="0.75" />
        <path
          d={`M ${node.cx - node.r * 0.48} ${node.cy + node.r * 0.48} C ${node.cx - node.r * 0.45} ${node.cy + node.r * 0.16}, ${node.cx + node.r * 0.45} ${node.cy + node.r * 0.16}, ${node.cx + node.r * 0.48} ${node.cy + node.r * 0.48}`}
          fill={node.fg}
          fillOpacity="0.75"
        />
      </g>
    ))}
  </svg>
);

export default NetworkBackground;
