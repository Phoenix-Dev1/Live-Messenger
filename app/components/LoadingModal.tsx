const LoadingModal = () => (
  <div
    role="status"
    className="fixed inset-0 z-50 grid place-items-center bg-panel/70"
  >
    <span className="w-10 h-10 rounded-full border-4 border-line border-t-accent animate-spin" />
    <span className="sr-only">Opening chat</span>
  </div>
);

export default LoadingModal;
