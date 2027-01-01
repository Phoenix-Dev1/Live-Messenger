import { memo } from "react";

const TypingIndicator = ({ name }: { name: string }) => (
  <div
    role="status"
    className="self-start mt-3 flex items-center gap-1.5 h-11 px-4 rounded-[20px] bg-bubble"
  >
    <span className="sr-only">{name} is typing</span>
    {[0, 150, 300].map((delay) => (
      <span
        key={delay}
        className="w-2 h-2 rounded-full bg-ink/60 animate-typing"
        style={{ animationDelay: `${delay}ms` }}
      />
    ))}
  </div>
);

export default memo(TypingIndicator);
