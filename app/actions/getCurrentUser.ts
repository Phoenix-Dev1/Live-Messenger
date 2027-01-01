import { cache } from "react";

import prisma from "@/app/libs/prismadb";
import { userSelect } from "@/app/libs/selects";

import getSession from "./getsession";

/** Cached per request, so layouts and pages can all call it. */
const getCurrentUser = cache(async () => {
  const session = await getSession();

  if (!session?.user?.email) {
    return null;
  }

  return prisma.user.findUnique({
    where: { email: session.user.email },
    select: userSelect,
  });
});

export default getCurrentUser;
