import { Link, useLocation } from "wouter";
import { LayoutDashboard, MapPin, ClipboardList, Activity, LifeBuoy } from "lucide-react";
import { cn } from "@/lib/utils";

const navigation = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Intersections', href: '/intersections', icon: MapPin },
  { name: 'Field Logs', href: '/logs', icon: ClipboardList },
  { name: 'Troubleshooting', href: '/troubleshooting', icon: LifeBuoy },
];

export function Sidebar() {
  const [location] = useLocation();

  return (
    <div className="flex h-full w-64 flex-col bg-card border-r border-border shadow-xl z-20">
      <div className="flex h-16 shrink-0 items-center px-6 border-b border-border bg-card/50 backdrop-blur-sm">
        <Activity className="h-8 w-8 text-primary mr-3" />
        <span className="text-xl font-display font-bold text-foreground tracking-tight">
          SignalOps
        </span>
      </div>
      <nav className="flex-1 space-y-1 px-4 py-6">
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
      </nav>
      <div className="p-4 border-t border-border">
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
  );
}
