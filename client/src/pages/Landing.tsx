import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, Wrench, BarChart3, Loader2 } from "lucide-react";

export default function Landing() {
  const [needsSetup, setNeedsSetup] = useState<boolean | null>(null);

  useEffect(() => {
    fetch("/api/auth/setup-status")
      .then(res => res.json())
      .then(data => setNeedsSetup(data.needsSetup))
      .catch(() => setNeedsSetup(false));
  }, []);

  if (needsSetup === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <div className="max-w-4xl mx-auto text-center space-y-8">
        <div className="space-y-4">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
            SignalOps
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Traffic Signal Maintenance Management System
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 my-12">
          <Card>
            <CardHeader>
              <Shield className="w-10 h-10 text-primary mb-2" />
              <CardTitle>Asset Tracking</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Monitor health status of 63 intersections with real-time updates
              </CardDescription>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <Wrench className="w-10 h-10 text-primary mb-2" />
              <CardTitle>Field Logging</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Document maintenance activities with industry-standard 5-section format
              </CardDescription>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <BarChart3 className="w-10 h-10 text-primary mb-2" />
              <CardTitle>Analytics</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Track trends and identify problem intersections with dashboard insights
              </CardDescription>
            </CardContent>
          </Card>
        </div>

        <Button 
          size="lg" 
          onClick={() => window.location.href = needsSetup ? "/setup" : "/login"}
          data-testid="button-login"
        >
          {needsSetup ? "Get Started" : "Sign In to Continue"}
        </Button>
      </div>
    </div>
  );
}
