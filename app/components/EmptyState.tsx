import Logo from "./Logo";

const EmptyState = ({
  title = "Pick up where you left off",
  text = "Choose a chat, or start a new one from People.",
}: {
  title?: string;
  text?: string;
}) => (
  <div className="h-full flex flex-col justify-center items-center gap-2 px-6 text-center bg-chat">
    <Logo className="w-20 h-20 mb-4" />
    <p className="text-2xl font-bold tracking-tight">{title}</p>
    <p className="text-dim">{text}</p>
  </div>
);

export default EmptyState;
