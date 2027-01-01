/** The sign-in landscape as a wide banner. The sun follows the time of day. */
const Scene = ({ hour }: { hour: number }) => {
  // Highest at 13:00, on the horizon at 6:00 and 20:00.
  const height = Math.max(0, 1 - Math.abs(hour - 13) / 7);

  return (
    <svg
      viewBox="0 0 1200 300"
      preserveAspectRatio="xMaxYMax slice"
      aria-hidden="true"
      className="absolute inset-0 w-full h-full"
    >
      <defs>
        <linearGradient id="banner-sky" x2="0" y2="1">
          <stop className="[stop-color:#ffb199] dark:[stop-color:#2a1a33]" />
          <stop
            offset="1"
            className="[stop-color:#ffe6c9] dark:[stop-color:#8a3b3f]"
          />
        </linearGradient>
      </defs>
      <path fill="url(#banner-sky)" d="M0 0h1200v300H0z" />
      <circle
        cx="930"
        cy="200"
        r="68"
        style={{ transform: `translateY(${-height * 32}px)` }}
        className="transition-transform duration-1000 ease-out fill-[#fff6e6] dark:fill-[#ffdcc4]"
      />
      <path
        className="fill-[#f08a70] dark:fill-[#74303a]"
        d="M0 236c200-50 420-20 640-14s360-70 560-22v100H0z"
      />
      <path
        className="fill-[#d93a26] dark:fill-[#4d1f2b]"
        d="M0 268c260-40 460 6 700 2s340-44 500-22v52H0z"
      />
      <path
        className="fill-[#9c2416] dark:fill-[#2b131c]"
        d="M0 290c320-26 620 8 1200-14v24H0z"
      />
    </svg>
  );
};

export default Scene;
