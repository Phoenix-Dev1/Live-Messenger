"use client";

import { createContext, useContext } from "react";

import { PublicUser } from "@/app/types";

const CurrentUserContext = createContext<PublicUser | null>(null);

/** Comes from the server, so the first paint already knows who is signed in. */
export const CurrentUserProvider = ({
  value,
  children,
}: {
  value: PublicUser;
  children: React.ReactNode;
}) => (
  <CurrentUserContext.Provider value={value}>
    {children}
  </CurrentUserContext.Provider>
);

export const useCurrentUser = () => {
  const user = useContext(CurrentUserContext);
  if (!user) {
    throw new Error("useCurrentUser must be used inside the signed-in layout");
  }
  return user;
};
