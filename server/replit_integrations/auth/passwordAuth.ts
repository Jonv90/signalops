import bcrypt from "bcryptjs";
import session from "express-session";
import type { Express, RequestHandler } from "express";
import connectPg from "connect-pg-simple";
import { db } from "../../db";
import { users, type User } from "@shared/models/auth";
import { eq } from "drizzle-orm";

const SALT_ROUNDS = 10;

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function getSession() {
  const sessionTtl = 7 * 24 * 60 * 60 * 1000; // 1 week
  const pgStore = connectPg(session);
  const sessionStore = new pgStore({
    conString: process.env.DATABASE_URL,
    createTableIfMissing: true,
    ttl: sessionTtl,
    tableName: "sessions",
    errorLog: (err: Error) => {
      console.error("Session store error:", err);
    },
  });
  
  if (!process.env.SESSION_SECRET) {
    throw new Error("SESSION_SECRET environment variable is required");
  }
  
  const isProduction = process.env.NODE_ENV === "production";
  
  return session({
    secret: process.env.SESSION_SECRET,
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    proxy: isProduction,
    cookie: {
      httpOnly: true,
      secure: isProduction,
      maxAge: sessionTtl,
      sameSite: "lax",
    },
  });
}

declare module "express-session" {
  interface SessionData {
    userId: string;
  }
}

export async function setupAuth(app: Express) {
  app.set("trust proxy", 1);
  app.use(getSession());

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = req.body;

      if (!username || !password) {
        return res.status(400).json({ message: "Username and password are required" });
      }

      const [user] = await db.select().from(users).where(eq(users.username, username));

      if (!user || !user.passwordHash) {
        return res.status(401).json({ message: "Invalid username or password" });
      }

      const isValid = await verifyPassword(password, user.passwordHash);
      if (!isValid) {
        return res.status(401).json({ message: "Invalid username or password" });
      }

      req.session.userId = user.id;
      
      const { passwordHash, ...safeUser } = user;
      res.json(safeUser);
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ message: "Login failed" });
    }
  });

  app.post("/api/auth/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ message: "Logout failed" });
      }
      res.clearCookie("connect.sid");
      res.json({ message: "Logged out successfully" });
    });
  });

  app.get("/api/auth/setup-status", async (_req, res) => {
    try {
      const allUsers = await db.select().from(users);
      const hasAnyPassword = allUsers.some(u => u.passwordHash);
      res.json({ needsSetup: !hasAnyPassword, userCount: allUsers.length });
    } catch (error) {
      console.error("Setup status error:", error);
      res.status(500).json({ message: "Failed to check setup status" });
    }
  });

  app.get("/api/auth/setup-users", async (_req, res) => {
    try {
      const allUsers = await db.select().from(users);
      const hasAnyPassword = allUsers.some(u => u.passwordHash);
      
      if (hasAnyPassword) {
        return res.status(403).json({ message: "Setup already completed" });
      }

      const safeUsers = allUsers.map(({ passwordHash, ...u }) => u);
      res.json(safeUsers);
    } catch (error) {
      console.error("Setup users error:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  app.post("/api/auth/setup", async (req, res) => {
    try {
      const allUsers = await db.select().from(users);
      const hasAnyPassword = allUsers.some(u => u.passwordHash);
      
      if (hasAnyPassword) {
        return res.status(403).json({ message: "Setup already completed" });
      }

      const { username, password, userId, firstName, lastName } = req.body;

      if (!username || !password) {
        return res.status(400).json({ message: "Username and password are required" });
      }

      if (password.length < 4) {
        return res.status(400).json({ message: "Password must be at least 4 characters" });
      }

      const passwordHash = await hashPassword(password);

      if (userId) {
        const [updated] = await db
          .update(users)
          .set({ 
            username, 
            passwordHash,
            firstName: firstName || undefined,
            lastName: lastName || undefined,
            updatedAt: new Date() 
          })
          .where(eq(users.id, userId))
          .returning();
        
        if (!updated) {
          return res.status(404).json({ message: "User not found" });
        }

        req.session.userId = updated.id;
        const { passwordHash: _, ...safeUser } = updated;
        return res.json(safeUser);
      } else {
        const user = await createUser({
          username,
          password,
          firstName: firstName || "Admin",
          lastName: lastName || "User",
          role: "admin",
        });

        req.session.userId = user.id;
        const { passwordHash: _, ...safeUser } = user;
        return res.json(safeUser);
      }
    } catch (error: any) {
      console.error("Setup error:", error);
      if (error.code === "23505") {
        return res.status(400).json({ message: "Username already exists" });
      }
      res.status(500).json({ message: "Setup failed" });
    }
  });
}

export const isAuthenticated: RequestHandler = async (req: any, res, next) => {
  if (!req.session.userId) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const [user] = await db.select().from(users).where(eq(users.id, req.session.userId));
  
  if (!user) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  req.user = user;
  next();
};

export async function createUser(userData: {
  username: string;
  password: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  role?: "admin" | "tech" | "readonly";
}): Promise<User> {
  const passwordHash = await hashPassword(userData.password);
  
  const [user] = await db
    .insert(users)
    .values({
      username: userData.username,
      passwordHash,
      firstName: userData.firstName,
      lastName: userData.lastName,
      email: userData.email,
      role: userData.role || "readonly",
    })
    .returning();

  return user;
}
