import { currentUser } from "@clerk/nextjs/server";

export async function isAdmin() {
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (!adminEmail) return false;
  const user = await currentUser();
  return (
    user?.emailAddresses.some(
      ({ emailAddress, verification }) =>
        verification?.status === "verified" && emailAddress.toLowerCase() === adminEmail,
    ) ?? false
  );
}

export async function requireAdmin() {
  if (!(await isAdmin())) throw new Error("Administrator access required");
}
