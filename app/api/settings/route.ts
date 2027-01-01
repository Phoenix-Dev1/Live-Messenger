import { NextResponse } from "next/server";

import getCurrentUser from "@/app/actions/getCurrentUser";
import { fail, handler, readBody } from "@/app/libs/api";
import { isAllowedImage } from "@/app/libs/images";
import prisma from "@/app/libs/prismadb";
import { userSelect } from "@/app/libs/selects";

export const POST = handler("SETTINGS", async (request: Request) => {
  const currentUser = await getCurrentUser();
  if (!currentUser) return fail("Unauthorized", 401);

  const body = await readBody(request);
  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (!name) return fail("Please enter a name", 400);

  const user = await prisma.user.update({
    where: { id: currentUser.id },
    data: {
      name: name.slice(0, 80),
      ...(isAllowedImage(body.image) && { image: body.image }),
    },
    select: userSelect,
  });

  return NextResponse.json(user);
});
