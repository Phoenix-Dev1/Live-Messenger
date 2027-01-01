import { redirect } from "next/navigation";

import getCurrentUser from "@/app/actions/getCurrentUser";
import { CurrentUserProvider } from "@/app/context/CurrentUserContext";

import NavBar from "./NavBar";

/** Shell for every signed-in page: a list on the left, its content on the right. */
async function Sidebar({ children }: { children: React.ReactNode }) {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    // A valid session for an account that no longer exists.
    redirect("/api/auth/signout");
  }

  return (
    <CurrentUserProvider value={currentUser}>
      <NavBar />
      <div className="h-full">{children}</div>
    </CurrentUserProvider>
  );
}

export default Sidebar;
