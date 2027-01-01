import { redirect } from "next/navigation";

import getCurrentUser from "@/app/actions/getCurrentUser";
import { CurrentUserProvider } from "@/app/context/CurrentUserContext";

import DesktopSidebar from "./DesktopSidebar";
import MobileFooter from "./MobileFooter";

async function Sidebar({ children }: { children: React.ReactNode }) {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    // A valid session for an account that no longer exists.
    redirect("/api/auth/signout");
  }

  return (
    <CurrentUserProvider value={currentUser}>
      <div className="h-full bg-ash-50">
        <DesktopSidebar currentUser={currentUser} />
        <MobileFooter />
        <main className="lg:pl-20 h-full">{children}</main>
      </div>
    </CurrentUserProvider>
  );
}

export default Sidebar;
