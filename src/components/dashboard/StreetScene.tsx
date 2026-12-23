import { useId } from "react";
import { CitySky } from "@/components/CitySky";
import { ink, palettes } from "@/lib/scene";

/** Decorative streetscape. All SVG references are local to this instance. */
export function StreetScene({ variant, metro }: { variant: number; metro?: string }) {
  const id = useId();
  const [sky, , , , stone, pale, shop] = palettes[variant % palettes.length];
  const flipped = variant % 2;
  return (
    <svg viewBox="0 0 600 330" className="block w-full" aria-hidden="true">
      <CitySky id={id} variant={variant} />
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
