// The outer edge, storeys and glazing are separate so they can be drawn in sequence.
export default function Facade({ side }: { side: "left" | "right" }) {
  const id = "vh-facade-" + side;
  return (
    <svg className={"vh-facade " + id} viewBox="0 0 600 560" fill="none"
      data-vh-draw="" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={id + "-glass"} x2="1" y2=".4">
          <stop stopColor="#97bde9"/>
          <stop offset=".5" stopColor="#e3f0ff"/>
          <stop offset="1" stopColor="#fff"/>
        </linearGradient>
        <pattern id={id + "-mullions"} width="32" height="10" patternUnits="userSpaceOnUse" x="115">
          <path d="M1 0v10 M4 0v10" stroke="#3369ac" strokeWidth=".85"/>
          <path d="M7 0v10" stroke="white" strokeWidth="4"/>
        </pattern>
        <path id={id + "-face"} d="M-10 158 115 94 610 406V570H-10Z"/>
      </defs>
      <g className="vh-facade-glass">
        <use href={"#" + id + "-face"} fill={"url(#" + id + "-glass)"}/>
        <path d="M115 94V560H-10V158Z" fill="#81abdb" opacity=".52"/>
        <path d="M115 336 261 186 340 236 115 521ZM301 560 480 324 537 360 401 560Z" fill="white" opacity=".65"/>
      </g>
      <use className="vh-facade-windows" href={"#" + id + "-face"} fill={"url(#" + id + "-mullions)"}/>
      <g stroke="#2d63a9" strokeLinejoin="round">
        <path className="vh-facade-guides" strokeWidth=".8" opacity=".78"
          d="M115 14V94M109 69V560M0 94H264M0 21 115 94 227 37M243 79V175M371 201V560M0 315H538M115 315 47 287M0 130 115 182 181 154"/>
        <path className="vh-facade-roof" d="M115 94 -10 158M115 94 610 406M115 94V560" strokeWidth="2"/>
        <g className="vh-facade-floors">
          <path d="M-10 221 115 164 610 441V450L115 182 -10 237Z" fill="#f5faff"/>
          <path d="M-10 237 115 182 610 450V463L115 207 -10 259Z" fill="#98bfe7"/>
          <path d="M-10 277 115 227 610 473V475L115 232 -10 281Z" fill="white"/>
          <path d="M-10 357 115 315 610 517V520L115 321 -10 362Z" fill="#a6c5eb"/>
          <path d="M-10 435 115 403 610 561V564L115 409 -10 441Z" fill="#a6c5eb"/>
          <path d="M-10 515 115 491 610 605V608L115 497 -10 521Z" fill="#a6c5eb"/>
          <path d="M-10 373 115 332 610 526 M-10 451 115 420 610 570 M-10 531 115 508 610 614" opacity=".68"/>
        </g>
        <path d="M109 94h12M115 88v12M237 175h12M243 169v12M365 315h12M371 309v12"/>
      </g>
    </svg>
  );
}
