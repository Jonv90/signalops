import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Shield } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";

interface ExistingUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
}

export default function Setup() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [selectedUserId, setSelectedUserId] = useState<string | "new">("new");
  const [existingUsers, setExistingUsers] = useState<ExistingUser[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isCheckingStatus, setIsCheckingStatus] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    checkSetupStatus();
  }, []);

  const checkSetupStatus = async () => {
    try {
      const response = await fetch("/api/auth/setup-status");
      const data = await response.json();
      
      if (!data.needsSetup) {
        window.location.href = "/login";
        return;
      }

      const usersResponse = await fetch("/api/auth/setup-users");
      if (usersResponse.ok) {
        const users = await usersResponse.json();
        setExistingUsers(users.filter((u: any) => u.role === "admin"));
        if (users.length > 0 && users.some((u: any) => u.role === "admin")) {
          setSelectedUserId(users.find((u: any) => u.role === "admin")?.id || "new");
        }
      }
    } catch (error) {
      console.error("Setup status check failed:", error);
    } finally {
      setIsCheckingStatus(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          username,
          password,
          firstName: selectedUserId === "new" ? firstName : undefined,
          lastName: selectedUserId === "new" ? lastName : undefined,
          userId: selectedUserId !== "new" ? selectedUserId : undefined,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || "Setup failed");
      }

      await queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({ title: "Setup complete", description: "You are now logged in" });
      window.location.href = "/";
    } catch (error: any) {
      toast({
        title: "Setup Failed",
        description: error.message || "Could not complete setup",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (isCheckingStatus) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const selectedUser = existingUsers.find(u => u.id === selectedUserId);

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-2">
            <Shield className="w-12 h-12 text-primary" />
          </div>
          <CardTitle className="text-2xl">SignalOps Setup</CardTitle>
          <CardDescription>
            Create your administrator account to get started
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {existingUsers.length > 0 && (
              <div className="space-y-2">
                <Label>Account to Configure</Label>
                <Select value={selectedUserId} onValueChange={setSelectedUserId}>
                  <SelectTrigger data-testid="select-existing-user">
                    <SelectValue placeholder="Select an account" />
                  </SelectTrigger>
                  <SelectContent>
                    {existingUsers.map((user) => (
                      <SelectItem key={user.id} value={user.id}>
                        {user.firstName} {user.lastName} ({user.email})
                      </SelectItem>
                    ))}
                    <SelectItem value="new">Create New Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            {selectedUserId === "new" && (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName">First Name</Label>
                  <Input
                    id="firstName"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    required
                    data-testid="input-setup-first-name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Last Name</Label>
                  <Input
                    id="lastName"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    required
                    data-testid="input-setup-last-name"
                  />
                </div>
              </div>
            )}

            {selectedUser && (
              <div className="p-3 bg-muted rounded-md">
                <p className="text-sm text-muted-foreground">
                  Setting up credentials for: <strong>{selectedUser.firstName} {selectedUser.lastName}</strong>
                </p>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                type="text"
                placeholder="Choose a username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                data-testid="input-setup-username"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Choose a password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={4}
                data-testid="input-setup-password"
              />
              <p className="text-xs text-muted-foreground">Minimum 4 characters</p>
            </div>
            <Button 
              type="submit" 
              className="w-full" 
              disabled={isLoading}
              data-testid="button-submit-setup"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                "Complete Setup"
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
