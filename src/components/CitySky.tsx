import { ink, palettes } from "@/lib/scene";

const branches = [[0,-150,56],[-48,-133,44],[46,-130,49],[-82,-119,29],[85,-118,29],[8,-114,28],[-36,-155,34],[31,-169,30]];
const leaves = Array.from({ length: 45 }, (_, i) => ({
  cx: Math.sin(i * 31) * 83, cy: -112 - Math.abs(Math.cos(i * 1.4)) * 49,
}));

export function CitySky({ id, variant }: { id: string; variant: number }) {
  const [sky, sun, leaf, light] = palettes[variant % palettes.length];
  const flipped = variant % 2;
  return (
    <>
      <defs>
        <g id={id + "tree"}>
          <path fill={ink} d="M-8 0L-6-60 -48-117 -8-78 -19-165 3-88 61-145 10-71 30-88 5-51 9 0Z"/>
          {branches.map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill={i < 6 ? leaf : light}/>)}
          <g transform="rotate(-8)" opacity=".6">
            {leaves.map((point, i) => <ellipse key={i} {...point} rx="5" ry="2.6" fill={i % 3 ? light : sky}/>)}
          </g>
          <path d="M0 -73L-55-119 -12-91 -15-126 0-91 47-126" fill={ink}/>
        </g>
        <g id={id + "tower"}>
          <rect width="54" height="180" fill="#ac8f89"/>
          <path d="M6 9h33M6 20h33M6 31h33M6 42h33" stroke={sky} strokeWidth="5" strokeDasharray="6 4"/>
        </g>
      </defs>
      <rect width="600" height="330" fill={sky}/>
      <circle cx={flipped ? 194 : 376} cy="96" r="68" fill={sun}/>
      <path d="M140 74h109m-67-7h86m135-20h89m-67 5h75" stroke="#fff9e4" strokeWidth="3" opacity=".8"/>
      <path stroke={ink} strokeWidth="2.4" fill="none" d="M232 37q8-3 12 5q3-9 12-9m16 19q6-3 10 3q3-6 9-6m-88 7q6-2 9 3q2-6 8-6"/>
      {Array.from({ length: 14 }, (_, i) => (
        <use key={i} href={"#" + id + "tower"} x={i * 46 - 15} y={108 + Math.sin(47 * i + variant) * 30} opacity=".46"/>
      ))}
    </>
  );
}
