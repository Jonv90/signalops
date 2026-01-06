import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertFieldLogSchema } from "@shared/schema";
import { z } from "zod";
import { useCreateLog, useDiagnoseError } from "@/hooks/use-logs";
import { useIntersections } from "@/hooks/use-intersections";
import { Loader2, Sparkles, MapPin, User, Thermometer, Info, Wrench, Search, HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

const formSchema = insertFieldLogSchema.extend({
  intersectionId: z.coerce.number().min(1, "Please select an intersection"),
  date: z.coerce.date(),
});

type FormValues = z.infer<typeof formSchema>;

export function CreateLogDialog({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const createLog = useCreateLog();
  const diagnose = useDiagnoseError();
  const { data: intersections } = useIntersections();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      date: new Date(),
      technician: "",
      arrivalStatus: "Normal",
      weather: "Dry",
      controllerModel: "",
      mmuStatus: "Clear",
      errorCode: "",
      affectedPhases: "",
      componentReplaced: "None",
      componentSlotId: "",
      workPerformed: "",
      rootCauseCategory: "Unknown",
      notes: "",
      followUpNeeded: "No",
    },
  });

  const errorCode = form.watch("errorCode");
  
  const handleDiagnose = async () => {
    if (!errorCode) return;
    try {
      const result = await diagnose.mutateAsync({ errorCode });
      form.setValue("workPerformed", 
        `${result.advice}\n\nSteps:\n${result.steps.map(s => `- ${s}`).join('\n')}`
      );
      toast({
        title: "AI Diagnosis Complete",
        description: "Suggested diagnostic steps added to work performed.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Diagnosis Failed",
        description: "Could not get AI suggestions.",
      });
    }
  };

  const onSubmit = async (data: FormValues) => {
    try {
      await createLog.mutateAsync(data);
      toast({
        title: "Log Created",
        description: "Field log successfully recorded.",
      });
      setOpen(false);
      form.reset();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to create log",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto bg-background border-border shadow-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-display font-bold">New Field Log</DialogTitle>
          <DialogDescription className="text-muted-foreground/90 font-medium">Record detailed maintenance activity.</DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 mt-4">
            {/* Header Info */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 bg-muted border border-border/50 rounded-lg">
              <FormField
                control={form.control}
                name="date"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2"><Info className="h-4 w-4" /> Date/Time</FormLabel>
                    <FormControl>
                      <Input type="datetime-local" className="bg-background border-border/60 shadow-sm" {...field} value={field.value ? new Date(field.value).toISOString().slice(0, 16) : ''} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="intersectionId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2"><MapPin className="h-4 w-4" /> Intersection</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value?.toString()}>
                      <FormControl><SelectTrigger className="bg-background border-border/60 shadow-sm"><SelectValue placeholder="Select" /></SelectTrigger></FormControl>
                      <SelectContent className="bg-popover border-border shadow-md">
                        {intersections?.map(i => (
                          <SelectItem key={i.id} value={i.id.toString()}>
                            {i.customId ? `[${i.customId}] ` : ""}{i.locationName}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="technician"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2"><User className="h-4 w-4" /> Technician</FormLabel>
                    <FormControl><Input placeholder="Name" className="bg-background border-border/60 shadow-sm" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* 1. Initial State */}
            <div className="space-y-4">
              <h4 className="font-bold border-b pb-2">1. Initial State</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="arrivalStatus"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Arrival Status</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl><SelectTrigger className="bg-background border-border/60 shadow-sm"><SelectValue /></SelectTrigger></FormControl>
                        <SelectContent className="bg-popover border-border shadow-md">
                          <SelectItem value="Flash">Flash</SelectItem>
                          <SelectItem value="Dark">Dark</SelectItem>
                          <SelectItem value="Normal">Normal</SelectItem>
                          <SelectItem value="Reported Error">Reported Error</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="weather"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2"><Thermometer className="h-4 w-4" /> Weather</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl><SelectTrigger className="bg-background border-border/60 shadow-sm"><SelectValue /></SelectTrigger></FormControl>
                        <SelectContent className="bg-popover border-border shadow-md">
                          <SelectItem value="Dry">Dry</SelectItem>
                          <SelectItem value="Rain">Rain</SelectItem>
                          <SelectItem value="Snow">Snow</SelectItem>
                          <SelectItem value="High Heat">High Heat</SelectItem>
                          <SelectItem value="Construction Nearby">Construction Nearby</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* 2. Diagnostic Data */}
            <div className="space-y-4">
              <h4 className="font-bold border-b pb-2">2. Diagnostic Data</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="controllerModel"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Controller Model</FormLabel>
                      <FormControl><Input placeholder="e.g. Cobalt" className="bg-background border-border/60 shadow-sm" {...field} /></FormControl>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="mmuStatus"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>MMU/CMU Status</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl><SelectTrigger className="bg-background border-border/60 shadow-sm"><SelectValue /></SelectTrigger></FormControl>
                        <SelectContent className="bg-popover border-border shadow-md">
                          <SelectItem value="Clear">Clear</SelectItem>
                          <SelectItem value="Conflict">Conflict</SelectItem>
                          <SelectItem value="Red Fail">Red Fail</SelectItem>
                          <SelectItem value="Dual Indication">Dual Indication</SelectItem>
                          <SelectItem value="24V">24V</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="errorCode"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Error Code</FormLabel>
                      <div className="flex gap-2">
                        <FormControl><Input placeholder="from display" className="bg-background border-border/60 shadow-sm" {...field} /></FormControl>
                        {field.value && (
                          <Button type="button" variant="outline" size="icon" onClick={handleDiagnose} disabled={diagnose.isPending}>
                            {diagnose.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                          </Button>
                        )}
                      </div>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="affectedPhases"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Affected Phases</FormLabel>
                      <FormControl><Input placeholder="e.g. 2 & 6" className="bg-background border-border/60 shadow-sm" {...field} /></FormControl>
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* 3. Action Taken */}
            <div className="space-y-4">
              <h4 className="font-bold border-b pb-2">3. Action Taken</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="componentReplaced"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2"><Wrench className="h-4 w-4" /> Component Replaced</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl><SelectTrigger className="bg-background border-border/60 shadow-sm"><SelectValue /></SelectTrigger></FormControl>
                        <SelectContent className="bg-popover border-border shadow-md">
                          <SelectItem value="Load Switch">Load Switch</SelectItem>
                          <SelectItem value="MMU">MMU</SelectItem>
                          <SelectItem value="Controller">Controller</SelectItem>
                          <SelectItem value="Power Supply">Power Supply</SelectItem>
                          <SelectItem value="Bulb">Bulb</SelectItem>
                          <SelectItem value="None">None</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="componentSlotId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Component Slot/ID</FormLabel>
                      <FormControl><Input placeholder="Slot #" className="bg-background border-border/60 shadow-sm" {...field} value={field.value || ""} /></FormControl>
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="workPerformed"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Work Performed</FormLabel>
                    <FormControl><Textarea className="min-h-[100px] bg-background border-border/60 shadow-sm" {...field} /></FormControl>
                  </FormItem>
                )}
              />
            </div>

            {/* 4. Root Cause */}
            <div className="space-y-4">
              <h4 className="font-bold border-b pb-2">4. Root Cause</h4>
              <FormField
                control={form.control}
                name="rootCauseCategory"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2"><Search className="h-4 w-4" /> Category</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                      <SelectContent>
                        <SelectItem value="Equipment Failure">Equipment Failure</SelectItem>
                        <SelectItem value="Weather">Weather</SelectItem>
                        <SelectItem value="Vandalism">Vandalism</SelectItem>
                        <SelectItem value="Human Error">Human Error</SelectItem>
                        <SelectItem value="Vibration">Vibration</SelectItem>
                        <SelectItem value="Unknown">Unknown</SelectItem>
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Notes</FormLabel>
                    <FormControl><Textarea className="min-h-[80px] bg-background border-border/60 shadow-sm" {...field} value={field.value || ""} /></FormControl>
                  </FormItem>
                )}
              />
            </div>

            {/* 5. Follow-up */}
            <div className="p-4 bg-muted border border-border/50 rounded-lg flex items-center justify-between">
              <FormField
                control={form.control}
                name="followUpNeeded"
                render={({ field }) => (
                  <FormItem className="flex items-center gap-4 space-y-0">
                    <FormLabel className="flex items-center gap-2 font-bold"><HelpCircle className="h-4 w-4" /> Follow-up Needed?</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl><SelectTrigger className="w-[80px] bg-background border-border/60 shadow-sm"><SelectValue /></SelectTrigger></FormControl>
                      <SelectContent className="bg-popover border-border shadow-md">
                        <SelectItem value="Yes">Yes</SelectItem>
                        <SelectItem value="No">No</SelectItem>
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
              <div className="flex gap-3">
                <Button variant="outline" type="button" onClick={() => setOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={createLog.isPending}>
                  {createLog.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Submit
                </Button>
              </div>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
