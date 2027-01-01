const Logo = ({ className = "w-12 h-12" }: { className?: string }) => (
  <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
    <path
      className="fill-accent"
      d="M16 5h16a13 13 0 0 1 13 13v6a13 13 0 0 1-13 13H21l-9.5 7.2A1.6 1.6 0 0 1 9 43v-7.4A13 13 0 0 1 3 24.500V18A13 13 0 0 1 16 5Z"
    />
    <circle className="fill-on-accent" cx="15" cy="21" r="3" />
    <circle className="fill-on-accent" cx="24" cy="21" r="3" />
    <circle className="fill-on-accent" cx="33" cy="21" r="3" />
  </svg>
);

export default Logo;
