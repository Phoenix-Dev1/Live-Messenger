import { HiUsers } from "react-icons/hi2";

/** The People icon with a plus, for starting a group. */
const GroupAddIcon = () => (
  <svg viewBox="0 0 30 24" width={28} height={22} aria-hidden="true">
    <HiUsers size={24} />
    <path
      d="M26 2.5v7M22.5 6h7"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
    />
  </svg>
);

export default GroupAddIcon;
