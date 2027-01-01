import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** False on the server and during hydration, true right after. */
const useInBrowser = () =>
  useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );

export default useInBrowser;
