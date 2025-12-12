"use server";

import { cookies } from "next/headers";

export async function getAdminUser(id: number) {
  const cookieStore = await cookies();
  const token = cookieStore.get("INKARI_TOKEN")?.value;

  if (!token) {
    throw new Error("No auth token");
  }

  const url = `${process.env.API_URL}/api/admin/users/${id}`;

  const res = await fetch(url, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    cache: "no-store",
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Fetch failed: ${res.status} ${body}`);
  }

  return await res.json();
}
