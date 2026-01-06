import type { Express } from "express";
import { isAuthenticated, createUser, hashPassword } from "./passwordAuth";
import { requireAdmin } from "./roleMiddleware";
import { db } from "../../db";
import { users } from "@shared/models/auth";
import { eq } from "drizzle-orm";

// Register auth-specific routes
export function registerAuthRoutes(app: Express): void {
  // Get current authenticated user
  app.get("/api/auth/user", isAuthenticated, async (req: any, res) => {
    try {
      const { passwordHash, ...safeUser } = req.user;
      res.json(safeUser);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Admin: Get all users
  app.get("/api/admin/users", ...requireAdmin, async (req: any, res) => {
    try {
      const allUsers = await db.select({
        id: users.id,
        username: users.username,
        email: users.email,
        firstName: users.firstName,
        lastName: users.lastName,
        profileImageUrl: users.profileImageUrl,
        role: users.role,
        createdAt: users.createdAt,
        updatedAt: users.updatedAt,
      }).from(users);
      res.json(allUsers);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  // Admin: Create user with username/password
  app.post("/api/admin/users", ...requireAdmin, async (req: any, res) => {
    try {
      const { username, password, firstName, lastName, email, role } = req.body;
      
      if (!username || !password) {
        return res.status(400).json({ message: "Username and password are required" });
      }

      if (password.length < 4) {
        return res.status(400).json({ message: "Password must be at least 4 characters" });
      }

      const validRoles = ["admin", "tech", "readonly"];
      const userRole = role || "readonly";
      if (!validRoles.includes(userRole)) {
        return res.status(400).json({ message: "Invalid role. Must be admin, tech, or readonly" });
      }

      const existing = await db.select().from(users).where(eq(users.username, username));
      if (existing.length > 0) {
        return res.status(400).json({ message: "Username already exists" });
      }

      const user = await createUser({
        username,
        password,
        firstName,
        lastName,
        email,
        role: userRole as "admin" | "tech" | "readonly",
      });

      const { passwordHash, ...safeUser } = user;
      res.status(201).json(safeUser);
    } catch (error: any) {
      console.error("Error creating user:", error);
      const message = error.code === "23505" ? "Username already exists" : "Failed to create user";
      res.status(500).json({ message });
    }
  });

  // Admin: Update user details
  app.patch("/api/admin/users/:id", ...requireAdmin, async (req: any, res) => {
    try {
      const { id } = req.params;
      const { username, password, firstName, lastName, email, role } = req.body;
      
      const updateData: any = { updatedAt: new Date() };
      
      if (username !== undefined) {
        const existing = await db.select().from(users).where(eq(users.username, username));
        if (existing.length > 0 && existing[0].id !== id) {
          return res.status(400).json({ message: "Username already exists" });
        }
        updateData.username = username;
      }
      
      if (password) {
        if (password.length < 4) {
          return res.status(400).json({ message: "Password must be at least 4 characters" });
        }
        updateData.passwordHash = await hashPassword(password);
      }
      
      if (firstName !== undefined) updateData.firstName = firstName;
      if (lastName !== undefined) updateData.lastName = lastName;
      if (email !== undefined) updateData.email = email;
      if (role !== undefined) {
        if (!["admin", "tech", "readonly"].includes(role)) {
          return res.status(400).json({ message: "Invalid role" });
        }
        updateData.role = role;
      }

      const [updated] = await db
        .update(users)
        .set(updateData)
        .where(eq(users.id, id))
        .returning();
      
      if (!updated) {
        return res.status(404).json({ message: "User not found" });
      }

      const { passwordHash, ...safeUser } = updated;
      res.json(safeUser);
    } catch (error) {
      console.error("Error updating user:", error);
      res.status(500).json({ message: "Failed to update user" });
    }
  });

  // Admin: Update user role
  app.patch("/api/admin/users/:id/role", ...requireAdmin, async (req: any, res) => {
    try {
      const { id } = req.params;
      const { role } = req.body;
      
      if (!["admin", "tech", "readonly"].includes(role)) {
        return res.status(400).json({ message: "Invalid role" });
      }

      const [updated] = await db
        .update(users)
        .set({ role, updatedAt: new Date() })
        .where(eq(users.id, id))
        .returning();
      
      if (!updated) {
        return res.status(404).json({ message: "User not found" });
      }

      res.json(updated);
    } catch (error) {
      console.error("Error updating user role:", error);
      res.status(500).json({ message: "Failed to update role" });
    }
  });

  // Admin: Delete user
  app.delete("/api/admin/users/:id", ...requireAdmin, async (req: any, res) => {
    try {
      const { id } = req.params;
      const currentUserId = req.user.id;
      
      // Prevent self-deletion
      if (id === currentUserId) {
        return res.status(400).json({ message: "Cannot delete your own account" });
      }

      const [deleted] = await db
        .delete(users)
        .where(eq(users.id, id))
        .returning();
      
      if (!deleted) {
        return res.status(404).json({ message: "User not found" });
      }

      res.json({ message: "User deleted successfully" });
    } catch (error) {
      console.error("Error deleting user:", error);
      res.status(500).json({ message: "Failed to delete user" });
    }
  });
}
