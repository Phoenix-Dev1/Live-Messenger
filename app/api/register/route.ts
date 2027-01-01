import bcrypt from "bcrypt";
import { NextResponse } from "next/server";

import { fail, handler, readBody } from "@/app/libs/api";
import prisma from "@/app/libs/prismadb";

export const POST = handler("REGISTER", async (request: Request) => {
  const body = await readBody(request);
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email =
    typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!email || !name || !password) return fail("Please fill in all fields", 400);

  if (await prisma.user.findUnique({ where: { email } })) {
    return fail("This email is already registered", 409);
  }

  const user = await prisma.user.create({
    data: {
      email,
      name: name.slice(0, 80),
      hashedPassword: await bcrypt.hash(password, 12),
    },
    select: { id: true },
  });

  return NextResponse.json(user);
});
