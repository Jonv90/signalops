import { Link, useLocation } from "wouter";
import { LayoutDashboard, MapPin, ClipboardList, Activity, LifeBuoy, X, Menu, Users, LogOut, Shield, Wrench, Eye } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useAuthContext } from "@/contexts/AuthContext";
import { Badge } from "@/components/ui/badge";

const navigation = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Intersections', href: '/intersections', icon: MapPin },
  { name: 'Field Logs', href: '/logs', icon: ClipboardList },
  { name: 'Troubleshooting', href: '/troubleshooting', icon: LifeBuoy },
];

const roleLabels = {
  admin: "Admin",
  tech: "Technician",
  readonly: "Read Only",
};

const roleIcons = {
  admin: Shield,
  tech: Wrench,
  readonly: Eye,
};

export function Sidebar() {
  const [location] = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const { user, isAdmin, role, logout } = useAuthContext();

  // Close sidebar when location changes on mobile
  useEffect(() => {
    setIsOpen(false);
  }, [location]);

  const RoleIcon = roleIcons[role] || Eye;

  return (
    <>
      {/* Mobile Toggle */}
      <Button
        variant="ghost"
        size="icon"
        className="fixed top-4 left-4 z-50 md:hidden"
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
      </Button>

      {/* Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      <div className={cn(
        "fixed inset-y-0 left-0 z-40 flex h-full w-64 flex-col bg-card border-r border-border shadow-xl transition-transform duration-300 md:relative md:translate-x-0",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="flex h-16 shrink-0 items-center px-6 border-b border-border bg-card/50 backdrop-blur-sm">
          <Activity className="h-8 w-8 text-primary mr-3" />
          <span className="text-xl font-display font-bold text-foreground tracking-tight">
            SignalOps
          </span>
        </div>
        <nav className="flex-1 space-y-1 px-4 py-6 overflow-y-auto">
          {navigation.map((item) => {
            const isActive = location === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "group flex items-center px-3 py-3 text-sm font-medium rounded-xl transition-all duration-200 ease-in-out",
                  isActive
                    ? "bg-primary text-primary-foreground shadow-md shadow-primary/20"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <item.icon
                  className={cn(
                    "mr-3 h-5 w-5 flex-shrink-0 transition-colors",
                    isActive ? "text-primary-foreground" : "text-muted-foreground group-hover:text-foreground"
                  )}
                  aria-hidden="true"
                />
                {item.name}
              </Link>
            );
          })}
          
          {isAdmin && (
            <>
              <div className="pt-4 pb-2">
                <p className="px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Admin</p>
              </div>
              <Link
                href="/admin/users"
                className={cn(
                  "group flex items-center px-3 py-3 text-sm font-medium rounded-xl transition-all duration-200 ease-in-out",
                  location === "/admin/users"
                    ? "bg-primary text-primary-foreground shadow-md shadow-primary/20"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
                data-testid="link-admin-users"
              >
                <Users
                  className={cn(
                    "mr-3 h-5 w-5 flex-shrink-0 transition-colors",
                    location === "/admin/users" ? "text-primary-foreground" : "text-muted-foreground group-hover:text-foreground"
                  )}
                  aria-hidden="true"
                />
                User Management
              </Link>
            </>
          )}
        </nav>
        <div className="p-4 border-t border-border space-y-3">
          {user && (
            <div className="bg-muted/50 rounded-xl p-3" data-testid="user-profile-section">
              <div className="flex items-center gap-3">
                {user.profileImageUrl ? (
                  <img 
                    src={user.profileImageUrl} 
                    alt={user.firstName || "User"} 
                    className="w-8 h-8 rounded-full"
                    data-testid="img-user-avatar"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center" data-testid="icon-user-avatar">
                    <RoleIcon className="w-4 h-4 text-primary" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate" data-testid="text-user-name">{user.firstName} {user.lastName}</p>
                  <Badge variant="outline" className="text-xs mt-1" data-testid="badge-user-role">
                    {roleLabels[role] || "Read Only"}
                  </Badge>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="w-full mt-3 justify-start"
                onClick={() => logout()}
                data-testid="button-logout"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Sign Out
              </Button>
            </div>
          )}
          <div className="bg-muted/50 rounded-xl p-4">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">System Status</p>
            <div className="flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500"></span>
              </span>
              <span className="text-sm font-medium text-foreground">Operational</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
