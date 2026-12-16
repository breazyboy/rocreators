/** The two white shapes tucked into the corners of the home page header. Decorative only. */
export function CornerBlobs() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <svg viewBox="0 0 400 320" className="absolute top-0 right-0 w-36 sm:w-64 lg:w-96">
        <path
          className="fill-foreground"
          d="M400,0 L400,300 C356,332 300,304 290,250 C281,202 232,212 192,172 C152,132 192,84 172,42 C162,20 170,0 182,0 Z"
        />
        <circle cx="318" cy="128" r="36" className="fill-background" />
        <circle cx="356" cy="236" r="12" className="fill-dot" />
      </svg>
      <svg viewBox="0 0 380 300" className="absolute bottom-0 left-0 w-36 sm:w-64 lg:w-96">
        <path
          className="fill-foreground"
          d="M0,300 L0,58 C42,18 112,40 121,100 C129,150 190,140 231,181 C271,221 251,260 301,271 C331,277 351,290 361,300 Z"
        />
        <circle cx="54" cy="170" r="36" className="fill-background" />
        <circle cx="292" cy="282" r="12" className="fill-background" />
      </svg>
    </div>
  );
}
