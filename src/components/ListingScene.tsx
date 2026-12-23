import { memo, useId } from "react";
import { CitySky } from "./CitySky";
import { ink, palettes, sceneVariant } from "@/lib/scene";

type Listing =
  | { kind: "restaurant"; name: string; location: string; cuisine: string; type: string }
  | { kind: "property"; location: string; type: string; bhk: number; area: number };

function restaurantSign(description: string) {
  if (/bakery|pastry|cake/i.test(description)) return "BAKERY";
  if (/café|cafe|coffee/i.test(description)) return "CAFÉ";
  if (/dessert|ice cream/i.test(description)) return "SWEETS";
  if (/pizza/i.test(description)) return "PIZZA";
  if (/biryani/i.test(description)) return "BIRYANI";
  if (/barbecue|grill|bbq|kebab/i.test(description)) return "GRILL";
  if (/brewery|\bpub\b|\bbar\b/i.test(description)) return "BREW";
  return "KITCHEN";
}

function Planter({ x, y, leaf }: { x: number; y: number; leaf: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0-13Q-29-25-21-43Q-9-38-3-27Q-9-53 1-59Q11-46 5-27Q15-42 24-39Q20-19 0-13" fill={leaf} />
      <path d="M-16-22H16L12 0H-12Z" fill="#d46745" />
      <path d="M-18-21H18" stroke="#ffad64" strokeWidth="6" />
    </g>
  );
}

function Storefront({ variant, sign }: { variant: number; sign: string }) {
  const [, sun, leaf, , stone, pale] = palettes[variant % palettes.length];
  const style = Math.floor(variant / palettes.length);
  const stripe = ["#fff2cb", sun, pale][style % 3];
  const awning = style % 2 ? leaf : stone;
  return (
    <g transform={variant % 2 ? "translate(28 0)" : "translate(-24 0)"}>
      <path d="M133 68H461V240H133Z" fill={pale} />
      <path d="M452 68H480V240H452ZM154 114H438V240H154Z" fill={stone} />
      <path d="M122 60H482V72H122Z" fill={ink} />
      <rect x="156" y="76" width="280" height="38" rx="3" fill={awning} />
      <text x="296" y="103" textAnchor="middle" fill="#fff6de" fontFamily="Georgia, serif" fontSize="26" fontWeight="bold" letterSpacing="5">{sign}</text>
      <path d="M180 95h28m175 0h28" stroke="#ffe2a4" strokeWidth="3" />
      <path d="M161 128H430V238H161Z" fill={ink} />
      <path d="M168 144H332V211H168ZM354 144H423V234H354Z" fill="#435359" />
      <path d="M173 202L214 151H232L190 202ZM365 211L417 151V172L365 232Z" fill="#fff6de" opacity=".13" />
      {[196, 250, 304].map(x => (
        <g key={x} transform={`translate(${x} 0)`}>
          <path d="M0 145V165" stroke={ink} strokeWidth="3" />
          <circle cy="171" r="6" fill="#fff3b3" />
          <path d="M-13 170Q0 146 13 170Z" fill={sun} />
          <path d="M-11 198H6Q6 207-2 207Q-11 207-11 198M5 199Q17 199 6 204" fill="#ffecce" />
        </g>
      ))}
      <path d="M157 209H340V240H157Z" fill={awning} />
      <path d="M154 209H343M388 145V235" stroke={pale} strokeWidth="5" />
      <path d="M151 116H441L458 148H134Z" fill={awning} />
      {Array.from({ length: 14 }, (_, i) => {
        const x = 151 + i * 290 / 14;
        const end = 134 + i * 324 / 14;
        return <path key={i} d={`M${x} 116h21L${end + 23.4} 148q-11.5 15-23.4 0Z`}
          fill={i % 2 ? awning : stripe} />;
      })}
      <Planter x={143} y={244} leaf={leaf} />
      <Planter x={451} y={244} leaf={leaf} />
      <g transform="translate(246 216)">
        <path d="M-24 1H24M0 2V27M-12 27H12M-45-5V27M45-5V27M-45 12H-23V27M45 12H23V27" stroke={ink} strokeWidth="5" fill="none" />
        <path d="M-6-9H6L4 0H-4Z" fill="#fff2cb" /><circle cy="-13" r="6" fill={sun} />
      </g>
      <path d="M319 196H350L357 246H311Z" fill={ink} stroke="#e5a366" strokeWidth="5" />
      <path d="M324 210h21M322 220h17M321 228h24" stroke="#fff6de" strokeWidth="3" />
    </g>
  );
}

function Residence({ variant, apartment }: { variant: number; apartment: boolean }) {
  const [, , leaf, light, stone, pale] = palettes[variant % palettes.length];
  const style = Math.floor(variant / palettes.length);
  const floors = apartment ? 3 + style % 2 : 2;
  const roof = 236 - floors * 48;
  const pitched = !apartment && style % 3 !== 0;
  const facade = style % 4 < 2 ? pale : "#fff0d0";
  return (
    <g transform={variant % 2 ? "translate(600 0) scale(-1 1)" : undefined}>
      <path d={`M123 235V${roof + 22}H299V235ZM358 235V${roof + 36}H482V235Z`} fill={stone} />
      <path d={`M221 236V${roof}H417V236Z`} fill={facade} />
      <path d={`M210 ${roof}h218M114 ${roof + 22}h102M417 ${roof + 36}h75`} stroke={ink} strokeWidth="9" />
      {pitched ? (
        <path d={`M198 ${roof}l121-65 121 65Z`} fill={stone} stroke={ink} strokeWidth="6" strokeLinejoin="round" />
      ) : (
        <g transform={`translate(329 ${roof})`}>
          <rect x="-4" y="-20" width="66" height="17" fill={stone} />
          <rect x="9" y="-33" width="29" height="15" rx="4" fill={ink} />
          <path d="M-78-5V-26H-39V-5M-59-26V-5" fill="none" stroke={ink} strokeWidth="3" />
        </g>
      )}
      {Array.from({ length: floors }, (_, i) => (
        <g key={i} transform={`translate(0 ${roof + i * 48})`}>
          <path d="M240 11H306V40H240ZM334 11H398V40H334Z" fill={ink} />
          <path d="M274 11v29M366 11v29" stroke={pale} strokeWidth="3" />
          {i > 0 && <path d="M139 9h24v28h-24ZM177 9h24v28h-24ZM435 9h29v28h-29Z" fill={ink} />}
          <path d="M221 45H417" stroke="#fff0d0" strokeWidth="9" />
          <path d="M225 42V27h188v15M225 34h188" stroke={stone} strokeWidth="3" fill="none" />
          <path d="M228 35H410" stroke={stone} strokeWidth="14" strokeDasharray="2 11" />
          <g transform={`translate(${i % 2 ? 229 : 308} 0)`}>
            <path d="M0 41Q-7 14 10 25Q18 6 24 24Q40 17 33 41Z" fill={leaf} />
            <circle cx="20" cy="27" r="7" fill={light} />
          </g>
        </g>
      ))}
      <path d="M273 239V195H341V239Z" fill={ink} />
      <path d="M306 198V238" stroke={pale} strokeWidth="4" />
      <path d="M253 194H361" stroke={stone} strokeWidth="9" />
      <path d="M95 226Q97 174 138 201Q155 168 181 202Q207 184 222 226ZM375 226Q383 179 414 207Q431 166 455 201Q491 178 505 226Z" fill={leaf} />
      <path d="M87 216H247V240H87ZM370 216H504V240H370Z" fill={pale} />
      <path d="M86 216H247M370 216H507M249 235H367" stroke={stone} strokeWidth="7" />
      <Planter x={242} y={242} leaf={leaf} /><Planter x={372} y={242} leaf={leaf} />
    </g>
  );
}

/** Decorative illustrations, never photographs of the actual listings. */
export const ListingScene = memo(function ListingScene(listing: Listing) {
  const id = useId();
  const restaurant = listing.kind === "restaurant";
  const key = restaurant ? listing.name : [listing.type, listing.bhk, listing.area].join("-");
  const variant = sceneVariant(listing.location + ":" + key);
  const [sky] = palettes[variant % palettes.length];
  return (
    <svg viewBox="0 0 600 270" className="block w-full" aria-hidden="true">
      <CitySky id={id} variant={variant} />
      <use href={"#" + id + "tree"} transform="translate(115 236) scale(.73)" />
      <use href={"#" + id + "tree"} transform="translate(488 236) scale(.65)" />
      <path d="M0 232H600V270H0Z" fill="#edba88" />
      <path d="M0 248H600V270H0Z" fill={ink} />
      <path d="M0 263H600" stroke={sky} strokeDasharray="72 37" strokeWidth="3" opacity=".65" />
      {restaurant
        ? <Storefront variant={variant} sign={restaurantSign(listing.name + " " + listing.type + " " + listing.cuisine)} />
        : <Residence variant={variant} apartment={!/villa|independent|house|bungalow/i.test(listing.type)} />}
      <use href={"#" + id + "tree"} transform="translate(30 246) scale(1.14)" />
      <use href={"#" + id + "tree"} transform="translate(566 246) scale(-1 1)" />
    </svg>
  );
});
