/** Sunrise by day, moonrise in the dark theme. */
const Daybreak = () => (
  <svg
    viewBox="0 0 600 700"
    preserveAspectRatio="xMidYMid slice"
    aria-hidden="true"
    className="absolute inset-0 w-full h-full"
  >
    <defs>
      <linearGradient id="sky" x2="0" y2="1">
        <stop className="[stop-color:#ffb199] dark:[stop-color:#2a1a33]" />
        <stop
          offset="1"
          className="[stop-color:#ffe6c9] dark:[stop-color:#8a3b3f]"
        />
      </linearGradient>
    </defs>
    <path fill="url(#sky)" d="M0 0h600v700H0z" />
    <circle
      cx="300"
      cy="340"
      r="130"
      className="fill-[#fff6e6] dark:fill-[#ffdcc4]"
    />
    <path
      className="fill-[#f08a70] dark:fill-[#74303a]"
      d="M0 440c130-70 250-60 360-10s170 20 240-20v290H0z"
    />
    <path
      className="fill-[#d93a26] dark:fill-[#4d1f2b]"
      d="M0 540c150-60 280-20 400 10s150 0 200-20v170H0z"
    />
    <path
      className="fill-[#9c2416] dark:fill-[#2b131c]"
      d="M0 630c180-50 330 10 600-20v90H0z"
    />
  </svg>
);

export default Daybreak;
