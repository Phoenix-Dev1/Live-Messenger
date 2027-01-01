import { cache } from "react";

import prisma from "@/app/libs/prismadb";
import { userSelect } from "@/app/libs/selects";

import getCurrentUser from "./getCurrentUser";

/** Shared by the layout and the page within one request. */
const getUsers = cache(async () => {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    return [];
  }

  return prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    where: { NOT: { id: currentUser.id } },
    select: userSelect,
  });
});

export default getUsers;
