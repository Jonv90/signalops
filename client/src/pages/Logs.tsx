import { useLogs, useDeleteLog } from "@/hooks/use-logs";
import { CreateLogDialog } from "@/components/CreateLogDialog";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Calendar, Wrench, AlertCircle, Trash2 } from "lucide-react";
import { format } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

export default function Logs() {
  const { data: logs, isLoading } = useLogs();
  const deleteLog = useDeleteLog();
  const { toast } = useToast();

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
          <p className="text-sm md:text-base text-muted-foreground mt-1">Maintenance history and error reports</p>
        </div>
        <CreateLogDialog>
          <Button size="lg" className="w-full sm:w-auto shadow-lg hover:shadow-primary/25 transition-all">
            <Plus className="mr-2 h-5 w-5" />
            Add New Log
          </Button>
        </CreateLogDialog>
      </div>

      <div className="space-y-4">
        {logs?.length === 0 ? (
          <div className="text-center py-20 bg-muted/30 rounded-2xl border border-dashed border-border">
            <div className="bg-muted w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Wrench className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-medium text-foreground">No logs found</h3>
            <p className="text-muted-foreground mb-6">Start by creating your first maintenance log.</p>
            <CreateLogDialog>
              <Button variant="outline">Create Log</Button>
            </CreateLogDialog>
          </div>
        ) : (
          logs?.map((log) => (
            <Card key={log.id} className="group hover:shadow-md transition-all duration-200 border-border/60">
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="flex-1 space-y-3">
                    <div className="flex items-center gap-3">
                      <Badge variant="outline" className="px-2.5 py-0.5 rounded-full border-primary/20 bg-primary/5 text-primary">
                        ID: {log.intersection?.customId || log.intersectionId}
                      </Badge>
                      <span className="flex items-center text-sm text-muted-foreground">
                        <Calendar className="mr-1.5 h-4 w-4" />
                        {format(new Date(log.date), "MMM d, yyyy 'at' h:mm a")}
                      </span>
                    </div>
                    
                    <div>
                      <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
                        {log.intersection?.locationName || `Intersection #${log.intersectionId}`}
                      </h3>
                      <div className="flex items-center mt-1 text-sm font-medium text-rose-600 dark:text-rose-400">
                        <AlertCircle className="mr-1.5 h-4 w-4" />
                        Error: {log.errorCode}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="text-muted-foreground hover:text-destructive transition-colors"
                      onClick={() => handleDelete(log.id)}
                      disabled={deleteLog.isPending}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>

                  <div className="flex-1 bg-muted/50 rounded-lg p-4 text-sm border border-border/50">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                      Action Taken
                    </p>
                    <p className="text-foreground whitespace-pre-line leading-relaxed">
                      {log.fixAction}
                    </p>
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
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div className="space-y-2">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-64" />
        </div>
        <Skeleton className="h-10 w-32" />
      </div>
      <div className="space-y-4">
        {[1, 2, 3].map(i => (
          <Skeleton key={i} className="h-40 w-full rounded-xl" />
        ))}
      </div>
    </div>
  );
}
