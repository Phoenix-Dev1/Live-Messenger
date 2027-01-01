import { create } from "zustand";

interface ActiveListStore {
  /** Ids of the users who are online. */
  members: string[];
  add: (id: string) => void;
  remove: (id: string) => void;
  set: (ids: string[]) => void;
}

const useActiveList = create<ActiveListStore>((set) => ({
  members: [],
  add: (id) =>
    set((state) =>
      state.members.includes(id) ? state : { members: [...state.members, id] }
    ),
  remove: (id) =>
    set((state) => ({
      members: state.members.filter((memberId) => memberId !== id),
    })),
  set: (ids) => set({ members: ids }),
}));

export const useIsActive = (userId?: string) =>
  useActiveList((state) => !!userId && state.members.includes(userId));

export default useActiveList;
