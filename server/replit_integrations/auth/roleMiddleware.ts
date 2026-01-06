import type { RequestHandler } from "express";
import { isAuthenticated } from "./passwordAuth";

export type UserRole = "admin" | "tech" | "readonly";

export const requireRole = (...allowedRoles: UserRole[]): RequestHandler[] => {
  return [
    isAuthenticated,
    async (req: any, res, next) => {
      try {
        const user = req.user;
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
    }
  ];
};

export const requireAdmin = requireRole("admin");
export const requireTechOrAdmin = requireRole("admin", "tech");
export const requireAnyRole = requireRole("admin", "tech", "readonly");
