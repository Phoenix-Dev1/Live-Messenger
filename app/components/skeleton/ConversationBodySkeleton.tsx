import clsx from "clsx";

const BUBBLES = ["w-52", "w-40 self-end", "w-64", "w-36", "w-56 self-end"];

const ConversationBodySkeleton = () => (
  <div className="lg:pl-list h-full" aria-hidden="true">
    <div className="h-full flex flex-col bg-chat">
      <div className="h-[72px] shrink-0 flex items-center gap-3 px-5 border-b border-line">
        <div className="w-[46px] h-[46px] rounded-2xl bg-field animate-shimmer" />
        <div className="h-4 w-32 rounded-full bg-field animate-shimmer" />
      </div>
      <div className="flex-1 flex flex-col justify-end gap-3 px-4 md:px-12 pb-4">
        {BUBBLES.map((className) => (
          <div
            key={className}
            className={clsx(
              "h-11 rounded-[20px] bg-bubble animate-shimmer",
              className
            )}
          />
        ))}
      </div>
      <div className="h-14 mx-3 md:mx-10 mb-4 rounded-[28px] bg-field animate-shimmer" />
    </div>
  </div>
);

export default ConversationBodySkeleton;
