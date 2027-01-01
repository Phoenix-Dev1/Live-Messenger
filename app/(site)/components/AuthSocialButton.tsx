import { IconType } from "react-icons";

interface AuthSocialButtonProps {
  icon: IconType;
  label: string;
  disabled?: boolean;
  onClick: () => void;
}

const AuthSocialButton: React.FC<AuthSocialButtonProps> = ({
  icon: Icon,
  label,
  disabled,
  onClick,
}) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    className="min-h-[48px] rounded-full border border-ink/20 flex items-center justify-center gap-2.5 font-semibold hover:bg-field transition disabled:opacity-50"
  >
    <Icon size={18} />
    {label}
  </button>
);

export default AuthSocialButton;
