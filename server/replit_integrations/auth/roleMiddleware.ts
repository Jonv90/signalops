import type { RequestHandler } from "express";
import { authStorage } from "./storage";

export type UserRole = "admin" | "tech" | "readonly";

export const requireRole = (...allowedRoles: UserRole[]): RequestHandler[] => {
  const authMiddleware: RequestHandler = async (req: any, res, next) => {
    try {
      // Get user ID from passport session
      const passportUser = req.user as any;
      if (!passportUser?.claims?.sub) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      // Get full user from database
      const dbUser = await authStorage.getUser(passportUser.claims.sub);
      if (!dbUser) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      req.dbUser = dbUser;
      next();
    } catch (error) {
      console.error("Auth middleware error:", error);
      res.status(500).json({ message: "Authentication error" });
    }
  };

  const roleMiddleware: RequestHandler = async (req: any, res, next) => {
    try {
      const user = req.dbUser;
      if (!user) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const userRole = user.role as UserRole || "readonly";
      if (!allowedRoles.includes(userRole)) {
        return res.status(403).json({ message: "Insufficient permissions" });
      }

      req.userRole = userRole;
      next();
    } catch (error) {
      console.error("Role check error:", error);
      res.status(500).json({ message: "Authorization error" });
    }
  };

  return [authMiddleware, roleMiddleware];
};

export const requireAdmin = requireRole("admin");
export const requireTechOrAdmin = requireRole("admin", "tech");
export const requireAnyRole = requireRole("admin", "tech", "readonly");
