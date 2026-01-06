export { setupAuth, isAuthenticated, getSession, hashPassword, createUser } from "./passwordAuth";
export { authStorage, type IAuthStorage } from "./storage";
export { registerAuthRoutes } from "./routes";
export { requireRole, requireAdmin, requireTechOrAdmin, requireAnyRole, type UserRole } from "./roleMiddleware";
