const Block = ({ className }: { className: string }) => (
  <div className={`bg-field animate-shimmer ${className}`} />
);

const ListSkeleton = () => (
  <aside
    aria-hidden="true"
    className="fixed top-0 bottom-[72px] left-0 w-full lg:w-list bg-panel lg:border-r border-line overflow-hidden"
  >
    <div className="h-[72px] flex items-center px-5">
      <Block className="w-28 h-7 rounded-lg" />
    </div>
    <Block className="mx-4 mb-3 h-11 rounded-2xl" />
    <div className="px-2">
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i} className="flex items-center gap-3 px-3 py-2.5">
          <Block className="w-[46px] h-[46px] rounded-2xl shrink-0" />
          <div className="flex-1 space-y-2">
            <Block className="h-3.5 w-2/5 rounded-full" />
            <Block className="h-3 w-3/4 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  </aside>
);

export default ListSkeleton;
