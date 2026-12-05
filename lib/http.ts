import "server-only";
import { NextResponse } from "next/server";
import { AppError } from "./documents";
import { currentUser, type User } from "./session";

/** Wraps a route handler: requires a signed-in user and turns errors into JSON responses. */
export function withUser<A extends unknown[]>(handler: (user: User, ...args: A) => Promise<Response>) {
  return async (...args: A): Promise<Response> => {
    try {
      const user = await currentUser();
      if (!user) return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
      return await handler(user, ...args);
    } catch (err) {
      if (err instanceof AppError) return NextResponse.json({ error: err.message }, { status: err.status });
      console.error(err);
      return NextResponse.json({ error: "Something went wrong on the server. Please try again." }, { status: 500 });
    }
  };
}

export async function readJson(req: Request): Promise<Record<string, unknown>> {
  try {
    const body = await req.json();
    if (body && typeof body === "object" && !Array.isArray(body)) return body as Record<string, unknown>;
  } catch {}
  throw new AppError(400, "Request body must be a JSON object.");
}
