import "server-only";
import { cookies } from "next/headers";
import { query } from "./db";

/*
  Mocked sign-in. The chosen user id is kept in an httpOnly cookie, and every
  request looks the user up in the database again, so an invalid or stale
  cookie simply means "signed out". There are no passwords: this stands in for
  real auth, which the brief allows, and the README says so.
*/

export const SESSION_COOKIE = "ajaia_uid";

export interface User {
  id: string;
  name: string;
  email: string;
}

export async function currentUser(): Promise<User | null> {
  const id = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!id) return null;
  const rows = await query<User>("SELECT id, name, email FROM users WHERE id = $1", [id]);
  return rows[0] ?? null;
}

export async function listUsers(): Promise<User[]> {
  return query<User>("SELECT id, name, email FROM users ORDER BY name");
}
