"use strict";
// Positions are relative to the cabin. The front is at the bottom of the view.
function vehiclePlan(kind, available, riders = [], interactive = false) {
  const van = kind === "van",
    H = van ? 437 : 368,
    front = H - 146;
  const rows = van
    ? [
        [6, 7, 8],
        [3, 4, 5],
        [1, 2, 0],
      ]
    : [
        [2, 3, 4],
        [1, 0],
      ];
  const shell = van
    ? "M44 9 H206 Q224 9 224 34 V376 Q224 425 199 427 Q125 435 51 427 Q26 425 26 376 V34 Q26 9 44 9Z"
    : "M60 14 Q125 2 190 14 Q217 21 222 77 L223 272 Q219 341 202 351 Q125 371 48 351 Q31 341 27 272 L28 77 Q33 21 60 14Z";
  let seats = "";
  rows.forEach((row, i) =>
    row.forEach((n, j) => {
      const x = row.length === 2 ? 72 + j * 106 : 69 + j * 56,
        y = front - 40 - (rows.length - 1 - i) * (van ? 80 : 87);
      const person = riders.find((p) => p.seat_no === n),
        selected = available.includes(n);
      const state = !n
        ? "wheel"
        : person
          ? person.picked
            ? "onboard"
            : person.driver_ok && person.confirmed
              ? "confirmed"
              : "reserved"
          : selected
            ? "free"
            : "blocked";
      const label = {
        wheel: "Șofer",
        free: "Liber",
        blocked: "Indisponibil",
        reserved: "Rezervat",
        confirmed: "Confirmat",
        onboard: "Preluat",
      }[state];
      const glyph = {
        wheel: "Ș",
        free: "✓",
        blocked: "×",
        reserved: "…",
        confirmed: "✓",
        onboard: "✓",
      }[state];
      const can = interactive && n && !person;
      seats += `<g class="seat ${state}" transform="translate(${x} ${y})" ${can ? `data-seat="${n}" role="button" aria-pressed="${selected}" tabindex="0"` : 'role="img"'} aria-label="${n ? "Loc " + n + ", " : ""}${label}">
     <title>${n ? "Loc " + n + " · " : ""}${label}</title>
     <rect x="-26" y="-35" width="52" height="70" rx="10" fill="transparent"/>
     <rect x="-23" y="-23" width="46" height="55" rx="11" fill="#060e1a" opacity=".33"/>
     <rect x="-22" y="-24" width="44" height="53" rx="10" fill="currentColor" stroke="#fff" stroke-opacity=".42"/>
     <path d="M-19 18V-7q0-9 7-10H12q7 1 7 10v25" fill="none" stroke="#fff" stroke-width="2.7" opacity=".22"/>
     <path d="M-21 17q21-5 42 0v5q0 7-8 7H-13q-8 0-8-7Z" fill="#000" opacity=".12"/>
     <rect x="-14" y="-32" width="28" height="14" rx="6" fill="currentColor" stroke="#fff" stroke-opacity=".45"/>
     <path d="M-8 -29H8" stroke="#fff" stroke-width="2" opacity=".4" stroke-linecap="round"/>
     ${glyph === "✓" ? '<path d="M-9 -2l6 6 13-14" stroke="white" fill="none" stroke-width="4.3" stroke-linecap="round" stroke-linejoin="round"/>' : `<text y="6" font-size="24">${glyph}</text>`}
     <text y="23" font-size="14">${n || ""}</text></g>`;
    }),
  );
  return `<svg class="vehicle" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 250 ${H}" role="group" aria-label="${van ? "Microbuz cu opt locuri" : "Autoturism cu patru locuri"} pentru pasageri">
   <defs>
   <linearGradient id="alloy"><stop stop-color="#65727f"/><stop offset=".04" stop-color="#c1cad1"/><stop offset=".1" stop-color="#fbfcfd"/><stop offset=".19" stop-color="#a7b3ba"/><stop offset=".46" stop-color="#f8fafc"/><stop offset=".83" stop-color="#c6ced5"/><stop offset=".93" stop-color="#fdfdfd"/><stop offset="1" stop-color="#737f8b"/></linearGradient>
   <linearGradient id="glass" x2=".28" y2="1"><stop stop-color="#243846"/><stop offset=".55" stop-color="#5a7487"/><stop offset=".58" stop-color="#7c96a6"/><stop offset="1" stop-color="#2a4050"/></linearGradient>
   <linearGradient id="floor" x2="0" y2="1"><stop stop-color="#323d47"/><stop offset=".45" stop-color="#595f63"/><stop offset="1" stop-color="#313842"/></linearGradient>
   </defs>
   <path d="${shell}" fill="url(#alloy)" stroke="#85929b" stroke-width="1.5"/>
   ${[0, 1]
     .map(
       (
         k,
       ) => `<g transform="${k ? "translate(250 0) scale(-1 1)" : "translate(0 0)"}">
   <path d="M36 40L30 86V${front - 32}L38 ${front}Z" fill="url(#glass)" stroke="#66747c"/>
   <path d="M29 119h9M29 125h9" stroke="#b3c2ca" stroke-width="3"/>
   <rect x="27" y="95" width="3" height="17" rx="1.5" fill="#76818b"/>
   <path d="M35 ${front + 35}l-9-5-7 12q-19 2-15-6l7-10 15-2" fill="url(#alloy)" stroke="#697782"/>
   <path d="M44 19L${van ? 76 : 78} 15l-7 8-29 6Z" fill="#a8363d" stroke="#5d333b"/>
   <path d="M43 ${H - 48}q4 13 42 15l-8 12q-31-3-34-12Z" fill="#fffbed" stroke="#8895a4" stroke-width="1.6"/>
   <path d="M51 ${H - 71}l16 31 16 4" stroke="#8e9ba8" fill="none"/>
   </g>`,
     )
     .join("")}
   <path d="M55 32 Q125 21 195 32L205 ${van ? 51 : 62}H45Z" fill="url(#glass)" stroke="#23323f" stroke-width="3"/>
   <rect x="39" y="${van ? 47 : 57}" width="172" height="${front - (van ? 24 : 34)}" rx="17" fill="url(#floor)" stroke="#212e3a" stroke-width="4"/>
   <path d="M40 ${front}H210V${front + 18}Q125 ${front + 36} 40 ${front + 18}Z" fill="#161f2b"/>
   <rect x="106" y="${front + 2}" width="35" height="14" rx="4" fill="#4a6678"/>
   <rect x="111" y="${front + 5}" width="25" height="3" rx="1" fill="#7898a3"/>
   <path d="M43 ${front + 26}Q125 ${front + 40} 207 ${front + 26}L197 ${front + 68}Q125 ${front + 84} 53 ${front + 68}Z" fill="url(#glass)" stroke="#293d4d" stroke-width="3"/>
   <path d="M53 ${front + 34}Q83 ${front + 41} 123 ${front + 41}" stroke="white" opacity=".35" stroke-width="2.5" fill="none"/>
   <g transform="translate(${van ? 181 : 178} ${front + 8})">
   <circle r="16" stroke="#a2afb4" stroke-width="6" fill="#253945"/>
   <circle r="16" stroke="#111a24" stroke-width="4.5" fill="none"/>
   <path d="M-14 3L0 0 14 3M0 0V-15" stroke="#b7c3ca" stroke-width="3" fill="none"/>
   <circle r="6" fill="#121c28"/></g>
   <path d="M87 ${H - 30}Q125 ${H - 26} 163 ${H - 30}L156 ${H - 17}Q125 ${H - 13} 94 ${H - 17}Z" fill="#23303c"/>
   <rect x="106" y="${H - 25}" width="38" height="7" rx="2" fill="#e2e8eb"/>
   ${seats}</svg>`;
}
