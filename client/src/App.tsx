import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Sidebar } from "@/components/Sidebar";
import Dashboard from "@/pages/Dashboard";
import Intersections from "@/pages/Intersections";
import Logs from "@/pages/Logs";
import Troubleshooting from "@/pages/Troubleshooting";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/intersections" component={Intersections} />
      <Route path="/logs" component={Logs} />
      <Route path="/troubleshooting" component={Troubleshooting} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="flex h-screen w-full bg-background overflow-hidden font-body relative">
          <Sidebar />
          <main className="flex-1 overflow-y-auto w-full">
            <div className="container mx-auto max-w-7xl p-4 md:p-8 pb-20">
              <Router />
            </div>
          </main>
          <Toaster />
        </div>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
