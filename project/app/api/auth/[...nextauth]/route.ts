import NextAuth from "next-auth";
import { authOptions } from "@/lib/auth";

// NextAuth.js route handler — mounted at /api/auth/*.
// Phase 0: route exists so auth is wired; real providers land in Phase 1.
const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
