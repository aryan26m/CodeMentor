import type { NextAuthOptions } from "next-auth";
import { getServerSession } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { User, type SupportedLanguage, type UserPlan, type UserRole } from "@/models/User";
import { checkRateLimit } from "@/lib/rate-limit";

const providers: NextAuthOptions["providers"] = [
  CredentialsProvider({
    name: "Credentials",
    credentials: {
      email: { label: "Email", type: "email" },
      password: { label: "Password", type: "password" },
    },
    async authorize(credentials) {
      const email = credentials?.email?.trim().toLowerCase();
      const password = credentials?.password;

      if (!email || !password) {
        throw new Error("Email and password are required");
      }

      const limit = checkRateLimit(`login:${email}`, 10, 15 * 60 * 1000);
      if (!limit.allowed) {
        throw new Error(
          `Too many login attempts. Try again in ${limit.retryAfterSeconds}s.`
        );
      }

      await connectDB();
      const user = await User.findOne({ email }).select("+passwordHash");
      if (!user) {
        throw new Error("Invalid email or password");
      }

      const isValid = await bcrypt.compare(password, user.passwordHash);
      if (!isValid) {
        throw new Error("Invalid email or password");
      }

      user.lastActiveAt = new Date();
      await user.save();

      return {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        plan: user.plan,
        preferredLanguage: user.preferredLanguage,
      };
    },
  }),
];

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  providers.push(
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    })
  );
}

export const authOptions: NextAuthOptions = {
  providers,
  session: {
    strategy: "jwt",
    maxAge: 7 * 24 * 60 * 60, // 7 days
  },
  pages: {
    signIn: "/login",
  },
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google" && user.email) {
        await connectDB();
        const email = user.email.toLowerCase();
        let dbUser = await User.findOne({ email });
        if (!dbUser) {
          const randomHash = await bcrypt.hash(
            crypto.randomUUID(),
            10
          );
          dbUser = await User.create({
            name: user.name || email.split("@")[0],
            email,
            passwordHash: randomHash,
            role: "LEARNER",
            plan: "FREE",
            preferredLanguage: "python",
            lastActiveAt: new Date(),
          });
        }
        user.id = dbUser._id.toString();
        user.role = dbUser.role;
        user.plan = dbUser.plan;
        user.preferredLanguage = dbUser.preferredLanguage;
      }
      return true;
    },
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id;
        token.role = (user.role ?? "LEARNER") as UserRole;
        token.plan = (user.plan ?? "FREE") as UserPlan;
        token.preferredLanguage = (user.preferredLanguage ??
          "python") as SupportedLanguage;
      }
      if (trigger === "update" && session) {
        if (session.name) token.name = session.name;
        if (session.preferredLanguage) {
          token.preferredLanguage = session.preferredLanguage;
        }
        if (session.plan) token.plan = session.plan;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.role = token.role;
        session.user.plan = token.plan;
        session.user.preferredLanguage = token.preferredLanguage;
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};

export function getAuthSession() {
  return getServerSession(authOptions);
}
