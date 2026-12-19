import { useId } from "react";

const palettes = [
  ["#f6dfc0", "#ff9d33", "#1e5847", "#87a94f", "#c65737", "#ffcb89", "COFFEE"],
  ["#d8e8f2", "#ffba42", "#25565a", "#77aa91", "#b5614c", "#efd2a5", "DARSHINI"],
  ["#ede0fa", "#ff9762", "#433e63", "#a47cbc", "#bf6747", "#ffc489", "BAKERY"],
  ["#cfe8e5", "#ffce61", "#195862", "#69ac94", "#b36140", "#ffdb92", "CHAI"],
  ["#fee1dc", "#f89440", "#225252", "#849d66", "#ba5344", "#ffcd9f", "CANTEEN"],
  ["#dedcf4", "#ffbc51", "#2c4f52", "#7c9d91", "#ab4c3b", "#ffca90", "CAFE"],
];
const ink = "#242d35";
const branches = [[0,-150,56],[-48,-133,44],[46,-130,49],[-82,-119,29],[85,-118,29],[8,-114,28],[-36,-155,34],[31,-169,30]];
const leaves = Array.from({ length: 45 }, (_, i) => ({
  cx: Math.sin(i * 31) * 83, cy: -112 - Math.abs(Math.cos(i * 1.4)) * 49,
}));

/** Decorative streetscape. All SVG references are local to this instance. */
export function StreetScene({ variant, metro }: { variant: number; metro?: string }) {
  const id = useId();
  const [sky, sun, leaf, light, stone, pale, shop] = palettes[variant % palettes.length];
  const flipped = variant % 2;
  return (
    <svg viewBox="0 0 600 330" className="block w-full" aria-hidden="true">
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
      <g transform="rotate(-4 300 150)">
        <path d="M-15 138H620v18H-15z" fill={ink}/><path d="M-15 145H620v6H-15z" fill="#998880"/>
        <path d="M400 155h60l-19 23v95h-24v-95zM96 155h60l-19 23v95h-24v-95z" fill="#756960"/>
        {metro && (
          <g transform={flipped ? "translate(28 101)" : "translate(102 101)"}>
            <path d="M0 35V0H317Q340 0 349 32L345 35Z" fill="#fffaec" stroke={ink} strokeWidth="2"/>
            <path d="M0 29H347" stroke={metro === "Green" ? "#248160" : "#915099"} strokeWidth="6"/>
            <path d="M5 13.5H310" stroke={ink} strokeWidth="15" strokeDasharray="17 5"/>
            <path d="M315 4H327Q335 5 343 22H319Z" fill={ink}/><path d="M106 0V35M216 0V35" stroke={ink} strokeWidth="5"/>
          </g>
        )}
      </g>
      <use href={"#" + id + "tree"} transform="translate(350 271) scale(.5)"/>
      <use href={"#" + id + "tree"} transform="translate(410 272) scale(.43)"/>
      <rect y="265" width="600" height="65" fill="#eab17d"/>
      <path fill={ink} d="M0 279H600V330H0Z"/>
      <path d="M0 312H600" stroke={sky} opacity=".65" strokeDasharray="75 34" strokeWidth="3"/>
      <path fill={stone} d="M90 167h164v100H90z"/><path fill={pale} d="M248 167h66v100h-66z"/>
      <path fill={ink} d="M80 161h239v8H80zM128 202H234V267H128zM263 204H297V267H263z"/>
      <text x="182" y="191" textAnchor="middle" fontFamily="Georgia" fontSize="18" letterSpacing="3" fontWeight="bold" fill="#fff6de">{shop}</text>
      {Array.from({ length: 12 }, (_, i) => (
        <path key={i} transform={`translate(${113 + i * 11} 195)`} fill={i % 2 ? "#ffb348" : "#fff9db"} d="M3 0h11l-4 16q-6 7-11 0z"/>
      ))}
      <path d="M131 242h99v25h-99z" fill={pale}/><path d="M130 243h100M148 243v23m61-23v23" stroke={stone} strokeWidth="4"/>
      <circle cx="186" cy="225" r="6" fill={pale}/><path d="M176 240q8-19 19 0" fill="#fff1c6"/>
      <path d="M460 114H620V265H460z" fill={pale}/><path d="M446 110h170v9H446zM464 177h140v9H464z" fill={stone}/>
      {Array.from({ length: 4 }, (_, i) => <path key={i} d={`M${478 + 32 * i} 132h17v32h-17zM${478 + 32 * i} 215h17v50h-17z`} fill={ink}/>)}
      <use href={"#" + id + "tree"} transform="translate(50 276) scale(1.37)"/>
      <use href={"#" + id + "tree"} transform="translate(561 271) scale(-1.23 1.23)"/>
      <g transform={flipped ? "translate(248 224)" : "translate(348 224)"}>
        <ellipse cx="50" cy="73" rx="70" ry="5" fill="#131f24"/>
        <path d="M0 58V17Q0 1 16 1H64Q79 1 85 12L101 47Q110 51 108 64H0Z" fill="#efa323" stroke={ink} strokeWidth="3"/>
        <path d="M1 15H84L99 45H1Z" fill="#1a3436"/><path d="M66 17H81L91 40H67Z" fill={sky}/>
        <path d="M0 45H102L110 64H0Z" fill="#288655"/><path d="M36 19H61V59H36Z" fill={ink}/>
        <path d="M-3 10Q1 0 10 0H69L81 8H-3Z" fill="#ffcb41"/>
        <circle cx="102" cy="51" r="4" fill="ivory"/>
        {[18, 91].map(x => <g key={x}><circle cx={x} cy="63" r="12" fill="#152528"/><circle cx={x} cy="63" r="5" fill="#e1c395"/></g>)}
      </g>
    </svg>
  );
}
