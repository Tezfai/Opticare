import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const privatePage = createRouteMatcher([
  "/dashboard(.*)",
  "/appointments(.*)",
  "/voice(.*)",
  "/pro(.*)",
  "/admin(.*)",
]);

export default clerkMiddleware(async (auth, request) => {
  if (privatePage(request) && !(await auth()).userId) {
    return NextResponse.redirect(new URL("/", request.url));
  }
});

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest|wav|mp3)).*)",
    "/(api|trpc)(.*)",
  ],
};
