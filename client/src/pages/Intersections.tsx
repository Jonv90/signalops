import { useState } from "react";
import { useIntersections, useUpdateIntersection } from "@/hooks/use-intersections";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Search, SlidersHorizontal, MapPin } from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { useAuthContext } from "@/contexts/AuthContext";

type HealthStatus = "Green" | "Yellow" | "Red";

export default function Intersections() {
  const { data: intersections, isLoading } = useIntersections();
  const updateIntersection = useUpdateIntersection();
  const { toast } = useToast();
  const { isAdmin } = useAuthContext();
  
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [newCustomId, setNewCustomId] = useState("");

  const handleUpdate = async (id: number, updates: Partial<any>) => {
    try {
      await updateIntersection.mutateAsync({ id, ...updates });
      toast({
        title: "Updated",
        description: "Intersection details updated successfully",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Update Failed",
        description: "Could not update intersection details",
      });
    }
  };

  const filteredIntersections = intersections?.filter(item => {
    const matchesSearch = item.locationName.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = statusFilter === "all" || item.assetHealth === statusFilter;
    return matchesSearch && matchesFilter;
  });

  if (isLoading) return <IntersectionsSkeleton />;

  return (
    <div className="space-y-6 md:space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-8 md:pt-0">
        <div>
          <h1 className="text-2xl md:text-3xl font-display font-bold text-foreground">Intersections</h1>
          <p className="text-sm md:text-base text-muted-foreground mt-1">Manage asset health for all 63 locations</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 bg-card p-4 rounded-xl border border-border shadow-sm">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search locations..." 
            className="pl-9 bg-background"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="w-full sm:w-48">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="bg-background">
              <SlidersHorizontal className="mr-2 h-4 w-4" />
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="Green">Green Only</SelectItem>
              <SelectItem value="Yellow">Yellow Only</SelectItem>
              <SelectItem value="Red">Red Only</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredIntersections?.length === 0 ? (
          <div className="col-span-full py-12 text-center text-muted-foreground">
            No intersections found matching your criteria.
          </div>
        ) : (
          filteredIntersections?.map((intersection) => (
            <Card key={intersection.id} className="group hover:shadow-lg transition-all duration-300 border-border/60">
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="p-2 bg-primary/10 rounded-lg text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                    <MapPin className="h-6 w-6" />
                  </div>
                  <div className="flex gap-2">
                    {isAdmin ? (
                      <Select 
                        defaultValue={intersection.assetHealth} 
                        onValueChange={(val) => handleUpdate(intersection.id, { assetHealth: val as HealthStatus })}
                      >
                        <SelectTrigger className="w-[100px] h-8 text-xs font-medium border-none shadow-none bg-transparent hover:bg-muted focus:ring-0 px-0 justify-end gap-1" data-testid={`select-status-${intersection.id}`}>
                           <StatusBadge status={intersection.assetHealth as HealthStatus} />
                        </SelectTrigger>
                        <SelectContent align="end">
                          <SelectItem value="Green">Green</SelectItem>
                          <SelectItem value="Yellow">Yellow</SelectItem>
                          <SelectItem value="Red">Red</SelectItem>
                        </SelectContent>
                      </Select>
                    ) : (
                      <StatusBadge status={intersection.assetHealth as HealthStatus} />
                    )}
                  </div>
                </div>
                
                <h3 className="text-lg font-bold text-foreground mb-1 line-clamp-1" title={intersection.locationName}>
                  {intersection.locationName}
                </h3>
                <div className="flex items-center gap-2 mb-4">
                  {isAdmin && editingId === intersection.id ? (
                    <div className="flex items-center gap-1 w-full">
                      <Input
                        size={1}
                        className="h-7 py-1 px-2 text-xs font-mono"
                        value={newCustomId}
                        onChange={(e) => setNewCustomId(e.target.value)}
                        placeholder="New ID"
                        autoFocus
                        data-testid={`input-custom-id-${intersection.id}`}
                      />
                      <Button 
                        size="sm" 
                        className="h-7 px-2 text-[10px]" 
                        onClick={() => {
                          handleUpdate(intersection.id, { customId: newCustomId });
                          setEditingId(null);
                        }}
                        disabled={updateIntersection.isPending}
                        data-testid={`button-save-custom-id-${intersection.id}`}
                      >
                        Save
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="h-7 px-2 text-[10px]" 
                        onClick={() => setEditingId(null)}
                        data-testid={`button-cancel-custom-id-${intersection.id}`}
                      >
                        Cancel
                      </Button>
                    </div>
                  ) : isAdmin ? (
                    <div 
                      className="group/id flex items-center gap-2 cursor-pointer"
                      onClick={() => {
                        setEditingId(intersection.id);
                        setNewCustomId(intersection.customId || "");
                      }}
                    >
                      <p className="text-xs text-muted-foreground font-mono">
                        ID: {intersection.customId || "None"}
                      </p>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-4 w-4 opacity-0 group-hover/id:opacity-100 transition-opacity"
                      >
                        <Search className="h-3 w-3" />
                      </Button>
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground font-mono">
                      ID: {intersection.customId || "None"}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="space-y-1">
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">Controller</p>
                    <div className="space-y-1">
                      {isAdmin ? (
                        <>
                          <Input 
                            className="h-7 text-xs bg-muted/50" 
                            placeholder="Type" 
                            defaultValue={intersection.controllerType || ""}
                            onBlur={(e) => handleUpdate(intersection.id, { controllerType: e.target.value })}
                            data-testid={`input-controller-type-${intersection.id}`}
                          />
                          <Input 
                            className="h-7 text-xs bg-muted/50 font-mono" 
                            placeholder="Serial #" 
                            defaultValue={intersection.controllerSerial || ""}
                            onBlur={(e) => handleUpdate(intersection.id, { controllerSerial: e.target.value })}
                            data-testid={`input-controller-serial-${intersection.id}`}
                          />
                        </>
                      ) : (
                        <>
                          <p className="text-xs">{intersection.controllerType || "N/A"}</p>
                          <p className="text-xs font-mono text-muted-foreground">{intersection.controllerSerial || "N/A"}</p>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">MMU</p>
                    <div className="space-y-1">
                      {isAdmin ? (
                        <>
                          <Input 
                            className="h-7 text-xs bg-muted/50" 
                            placeholder="Type" 
                            defaultValue={intersection.mmuType || ""}
                            onBlur={(e) => handleUpdate(intersection.id, { mmuType: e.target.value })}
                            data-testid={`input-mmu-type-${intersection.id}`}
                          />
                          <Input 
                            className="h-7 text-xs bg-muted/50 font-mono" 
                            placeholder="Serial #" 
                            defaultValue={intersection.mmuSerial || ""}
                            onBlur={(e) => handleUpdate(intersection.id, { mmuSerial: e.target.value })}
                            data-testid={`input-mmu-serial-${intersection.id}`}
                          />
                        </>
                      ) : (
                        <>
                          <p className="text-xs">{intersection.mmuType || "N/A"}</p>
                          <p className="text-xs font-mono text-muted-foreground">{intersection.mmuSerial || "N/A"}</p>
                        </>
                      )}
                    </div>
                  </div>
                </div>
                
                <div className="pt-4 border-t border-border flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">Asset Health</span>
                  <div className="w-24 h-1.5 rounded-full bg-muted overflow-hidden">
                    <div 
                      className={`h-full rounded-full ${
                        intersection.assetHealth === 'Green' ? 'bg-emerald-500 w-full' :
                        intersection.assetHealth === 'Yellow' ? 'bg-amber-500 w-2/3' : 
                        'bg-rose-500 w-1/3'
                      }`} 
                    />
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

function IntersectionsSkeleton() {
  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-64" />
      </div>
      <div className="flex gap-4">
        <Skeleton className="h-10 flex-1" />
        <Skeleton className="h-10 w-48" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[1, 2, 3, 4, 5, 6].map(i => (
          <Skeleton key={i} className="h-48 rounded-xl" />
        ))}
      </div>
    </div>
  );
}
