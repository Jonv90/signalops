import { useLogs, useDeleteLog } from "@/hooks/use-logs";
import { CreateLogDialog } from "@/components/CreateLogDialog";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Calendar, Wrench, AlertCircle, Trash2, User, Thermometer, Info, HelpCircle } from "lucide-react";
import { format } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useAuthContext } from "@/contexts/AuthContext";

export default function Logs() {
  const { data: logs, isLoading } = useLogs();
  const deleteLog = useDeleteLog();
  const { toast } = useToast();
  const { canCreate, isAdmin } = useAuthContext();

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this log?")) return;
    try {
      await deleteLog.mutateAsync(id);
      toast({
        title: "Log Deleted",
        description: "Field log has been removed.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to delete log",
      });
    }
  };

  if (isLoading) return <LogsSkeleton />;

  return (
    <div className="space-y-6 md:space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-8 md:pt-0">
        <div>
          <h1 className="text-2xl md:text-3xl font-display font-bold text-foreground">Field Logs</h1>
          <p className="text-sm md:text-base text-muted-foreground mt-1">Maintenance history and detailed reports</p>
        </div>
        {canCreate && (
          <CreateLogDialog>
            <Button size="lg" className="w-full sm:w-auto shadow-lg hover:shadow-primary/25 transition-all" data-testid="button-add-log">
              <Plus className="mr-2 h-5 w-5" />
              Add New Log
            </Button>
          </CreateLogDialog>
        )}
      </div>

      <div className="space-y-6">
        {logs?.length === 0 ? (
          <div className="text-center py-20 bg-muted/30 rounded-2xl border border-dashed border-border">
            <div className="bg-muted w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Wrench className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-medium text-foreground">No logs found</h3>
            <p className="text-muted-foreground mb-6">
              {canCreate ? "Start by creating your first maintenance log." : "No maintenance logs have been recorded yet."}
            </p>
            {canCreate && (
              <CreateLogDialog>
                <Button variant="outline" data-testid="button-create-first-log">Create Log</Button>
              </CreateLogDialog>
            )}
          </div>
        ) : (
          logs?.map((log) => (
            <Card key={log.id} className="group overflow-hidden hover:shadow-md transition-all duration-200 border-border/60">
              <div className="bg-primary/5 px-6 py-3 border-b border-border/40 flex justify-between items-center">
                <div className="flex items-center gap-4 text-sm text-muted-foreground overflow-x-auto">
                  <span className="flex items-center shrink-0"><Calendar className="mr-1.5 h-4 w-4" /> {format(new Date(log.date), "MMM d, yyyy h:mm a")}</span>
                  <span className="flex items-center shrink-0"><User className="mr-1.5 h-4 w-4" /> {log.technician}</span>
                  <span className="flex items-center shrink-0"><Thermometer className="mr-1.5 h-4 w-4" /> {log.weather}</span>
                </div>
                {isAdmin && (
                  <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive h-8 w-8" onClick={() => handleDelete(log.id)} data-testid={`button-delete-log-${log.id}`}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
              <CardContent className="p-6 space-y-6">
                <div className="flex flex-col md:flex-row justify-between gap-6">
                  {/* Left Side: Info */}
                  <div className="flex-1 space-y-4">
                    <div>
                      <h3 className="text-xl font-bold text-foreground">
                        {log.intersection?.locationName || `Intersection #${log.intersectionId}`}
                        {log.intersection?.customId && <span className="ml-2 text-muted-foreground text-sm font-mono">[{log.intersection.customId}]</span>}
                      </h3>
                      <div className="flex flex-wrap gap-2 mt-2">
                        <Badge variant="secondary" className="bg-rose-500/10 text-rose-600 border-rose-500/20">{log.errorCode}</Badge>
                        <Badge variant="outline">{log.arrivalStatus}</Badge>
                        <Badge variant="outline">{log.mmuStatus}</Badge>
                        {log.followUpNeeded === "Yes" && <Badge className="bg-amber-500/10 text-amber-600 border-amber-500/20"><HelpCircle className="mr-1 h-3 w-3" /> Follow-up</Badge>}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground font-semibold uppercase text-[10px] tracking-wider">Controller</p>
                        <p>{log.controllerModel}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground font-semibold uppercase text-[10px] tracking-wider">Phases</p>
                        <p>{log.affectedPhases}</p>
                      </div>
                    </div>
                  </div>

                  {/* Right Side: Action & Cause */}
                  <div className="flex-[1.5] grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="bg-muted/30 rounded-lg p-4 border border-border/50">
                      <p className="text-[10px] font-bold text-muted-foreground uppercase mb-2 flex items-center gap-1.5"><Wrench className="h-3 w-3" /> Work Performed</p>
                      <p className="text-sm leading-relaxed whitespace-pre-line">{log.workPerformed}</p>
                      {log.componentReplaced !== "None" && (
                        <p className="text-xs text-primary font-medium mt-2">Replaced: {log.componentReplaced} {log.componentSlotId && `(Slot ${log.componentSlotId})`}</p>
                      )}
                    </div>
                    <div className="bg-muted/30 rounded-lg p-4 border border-border/50">
                      <p className="text-[10px] font-bold text-muted-foreground uppercase mb-2 flex items-center gap-1.5"><Info className="h-3 w-3" /> Root Cause: {log.rootCauseCategory}</p>
                      <p className="text-sm leading-relaxed">{log.notes || "No additional notes."}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

function LogsSkeleton() {
  return (
    <div className="space-y-8 pt-8 md:pt-0">
      <div className="flex justify-between items-center">
        <div className="space-y-2">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-64" />
        </div>
        <Skeleton className="h-10 w-32" />
      </div>
      <div className="space-y-6">
        {[1, 2, 3].map(i => (
          <Skeleton key={i} className="h-56 w-full rounded-xl" />
        ))}
      </div>
    </div>
  );
}
