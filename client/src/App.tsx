import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Sidebar } from "@/components/Sidebar";
import Dashboard from "@/pages/Dashboard";
import Intersections from "@/pages/Intersections";
import Logs from "@/pages/Logs";
import Troubleshooting from "@/pages/Troubleshooting";
import AdminUsers from "@/pages/AdminUsers";
import Landing from "@/pages/Landing";
import Login from "@/pages/Login";
import Setup from "@/pages/Setup";
import NotFound from "@/pages/not-found";
import { AuthProvider, useAuthContext } from "@/contexts/AuthContext";
import { Loader2 } from "lucide-react";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/intersections" component={Intersections} />
      <Route path="/logs" component={Logs} />
      <Route path="/troubleshooting" component={Troubleshooting} />
      <Route path="/admin/users" component={AdminUsers} />
      <Route component={NotFound} />
    </Switch>
  );
}

function AuthenticatedApp() {
  const { isLoading, isAuthenticated } = useAuthContext();
  const [location] = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (location === "/login") {
    return <Login />;
  }

  if (location === "/setup") {
    return <Setup />;
  }

  if (!isAuthenticated) {
    return <Landing />;
  }

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden font-body relative">
      <Sidebar />
      <main className="flex-1 overflow-y-auto w-full">
        <div className="container mx-auto max-w-7xl p-4 md:p-8 pb-20">
          <Router />
        </div>
      </main>
      <Toaster />
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <AuthenticatedApp />
        </AuthProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
