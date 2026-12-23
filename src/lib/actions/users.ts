import { currentUser } from "@clerk/nextjs/server";
import { prisma } from "../prisma";

// Deep links and direct sign-ins may skip the landing page entirely.
export async function getPatient() {
  const user = await currentUser();
  const email = user?.primaryEmailAddress;
  if (!user || !email) throw new Error("Sign in with an email address to book.");

  const profile = {
    email: email.emailAddress,
    firstName: user.firstName,
    lastName: user.lastName,
    phone: user.primaryPhoneNumber?.phoneNumber ?? null,
  };
  const patient = await prisma.user.upsert({
    where: { clerkId: user.id },
    create: { clerkId: user.id, ...profile },
    update: profile,
    select: { id: true },
  });
  return {
    id: patient.id,
    verifiedEmail: email.verification?.status === "verified" ? profile.email : null,
  };
}
