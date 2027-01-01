import prisma from "@/app/libs/prismadb";
import { userSelect } from "@/app/libs/selects";

import getCurrentUser from "./getCurrentUser";

const getUsers = async () => {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    return [];
  }

  return prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    where: { NOT: { id: currentUser.id } },
    select: userSelect,
  });
};

export default getUsers;
