import { NextResponse } from "next/server";

export const fail = (message: string, status: number) =>
  new NextResponse(message, { status });

/** Turns an unexpected error into a logged 500. */
export const handler =
  <A extends unknown[]>(
    label: string,
    run: (...args: A) => Promise<NextResponse>
  ) =>
  async (...args: A) => {
    try {
      return await run(...args);
    } catch (error) {
      console.error(label, error);
      return fail("Something went wrong", 500);
    }
  };

/** Parsed JSON object, or an empty one when the body isn't valid JSON. */
export const readBody = async (
  request: Request
): Promise<Record<string, unknown>> => {
  const body = await request.json().catch(() => null);
  return body && typeof body === "object" ? body : {};
};
