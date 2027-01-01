/**
 * Clean Blue Horizon SVG illustration of peers collaborating and exchanging skills.
 */
const HeroCollaborationIllustration = () => (
  <svg
    viewBox="0 0 560 410"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    style={{ width: '100%', height: 'auto', display: 'block' }}
    role="img"
    aria-label="Illustration of people collaborating and exchanging skills on SkillBridge"
  >
    {/* Soft background shapes */}
    <rect x="16" y="18" width="528" height="374" rx="28" fill="#F3F8FD" />
    <circle cx="280" cy="205" r="145" fill="#D0E1F2" fillOpacity="0.45" />
    <circle cx="280" cy="205" r="102" fill="#FFFFFF" fillOpacity="0.82" stroke="#9FC0E3" strokeWidth="1.5" strokeDasharray="6 6" />

    {/* Connecting Arcs */}
    <path d="M126 168 C 195 72, 365 72, 434 168" stroke="#6E9ECC" strokeWidth="2.5" strokeDasharray="5 5" />
    <path d="M138 270 C 215 338, 345 338, 422 270" stroke="#4D79A8" strokeWidth="2.5" strokeDasharray="5 5" />

    {/* Center Exchange Badge */}
    <circle cx="280" cy="204" r="46" fill="#223A5E" />
    <circle cx="280" cy="204" r="37" fill="#355982" />
    <path
      d="M261 196 H298 M290 188 L299 196 L290 204 M299 213 H262 M270 205 L261 213 L270 221"
      stroke="#FFFFFF"
      strokeWidth="3.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />

    {/* Floating Skill Pill – Top Left */}
    <g>
      <rect x="50" y="64" width="144" height="44" rx="22" fill="#FFFFFF" stroke="#D0E1F2" strokeWidth="1.5" />
      <circle cx="76" cy="86" r="13" fill="#D0E1F2" />
      <path d="M71 86 L74 82 M71 86 L74 90 M81 86 L78 82 M81 86 L78 90" stroke="#223A5E" strokeWidth="2" strokeLinecap="round" />
      <text x="98" y="91" fill="#223A5E" fontFamily="Inter, sans-serif" fontSize="13.5" fontWeight="700">Python &amp; Web</text>
    </g>

    {/* Floating Skill Pill – Top Right */}
    <g>
      <rect x="366" y="64" width="144" height="44" rx="22" fill="#FFFFFF" stroke="#D0E1F2" strokeWidth="1.5" />
      <circle cx="392" cy="86" r="13" fill="#9FC0E3" fillOpacity="0.45" />
      <rect x="386" y="80" width="12" height="12" rx="2.5" stroke="#223A5E" strokeWidth="1.8" />
      <line x1="386" y1="86" x2="398" y2="86" stroke="#223A5E" strokeWidth="1.6" />
      <line x1="392" y1="80" x2="392" y2="92" stroke="#223A5E" strokeWidth="1.6" />
      <text x="414" y="91" fill="#223A5E" fontFamily="Inter, sans-serif" fontSize="13.5" fontWeight="700">Data &amp; Excel</text>
    </g>

    {/* Floating Tag – Bottom Center */}
    <g>
      <rect x="196" y="328" width="168" height="40" rx="20" fill="#FFFFFF" stroke="#9FC0E3" strokeWidth="1.5" />
      <circle cx="219" cy="348" r="7" fill="#4D79A8" />
      <path d="M216 348 L218.2 350.2 L222.5 345.8" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <text x="234" y="353" fill="#223A5E" fontFamily="Inter, sans-serif" fontSize="12.5" fontWeight="700">Mutual Skill Match</text>
    </g>

    {/* Left Collaborator Card */}
    <g>
      <rect x="44" y="148" width="168" height="148" rx="18" fill="#FFFFFF" stroke="#D0E1F2" strokeWidth="1.5" />
      <circle cx="128" cy="196" r="28" fill="#D0E1F2" />
      <circle cx="128" cy="189" r="10.5" fill="#223A5E" />
      <path d="M107 219 C109 203, 147 203, 149 219" fill="#355982" />
      {/* Mini Laptop */}
      <rect x="92" y="232" width="72" height="18" rx="4" fill="#4D79A8" />
      <rect x="84" y="248" width="88" height="6" rx="3" fill="#223A5E" />
      <rect x="76" y="264" width="104" height="16" rx="8" fill="#F3F8FD" stroke="#D0E1F2" />
      <text x="128" y="276" textAnchor="middle" fill="#355982" fontFamily="Inter, sans-serif" fontSize="10.5" fontWeight="700">Teaches • Learns</text>
    </g>

    {/* Right Collaborator Card */}
    <g>
      <rect x="348" y="148" width="168" height="148" rx="18" fill="#FFFFFF" stroke="#D0E1F2" strokeWidth="1.5" />
      <circle cx="432" cy="196" r="28" fill="#9FC0E3" fillOpacity="0.55" />
      <circle cx="432" cy="189" r="10.5" fill="#355982" />
      <path d="M411 219 C413 203, 451 203, 453 219" fill="#223A5E" />
      {/* Mini Tablet / Notebook */}
      <rect x="396" y="232" width="72" height="18" rx="4" fill="#6E9ECC" />
      <rect x="388" y="248" width="88" height="6" rx="3" fill="#355982" />
      <rect x="380" y="264" width="104" height="16" rx="8" fill="#F3F8FD" stroke="#D0E1F2" />
      <text x="432" y="276" textAnchor="middle" fill="#355982" fontFamily="Inter, sans-serif" fontSize="10.5" fontWeight="700">Mentors • Grows</text>
    </g>

    {/* Decorative graduation cap node at top */}
    <g transform="translate(254, 42)">
      <circle cx="26" cy="26" r="24" fill="#FFFFFF" stroke="#9FC0E3" strokeWidth="1.5" />
      <path d="M26 14 L42 22 L26 30 L10 22 Z" fill="#223A5E" />
      <path d="M16 25.5 V33 C16 36, 36 36, 36 33 V25.5 L26 30.5 Z" fill="#4D79A8" />
      <line x1="41" y1="22" x2="41" y2="33" stroke="#223A5E" strokeWidth="2" strokeLinecap="round" />
    </g>
  </svg>
);

export default HeroCollaborationIllustration;
