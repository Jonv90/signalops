import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertFieldLogSchema } from "@shared/schema";
import { z } from "zod";
import { useCreateLog, useDiagnoseError } from "@/hooks/use-logs";
import { useIntersections } from "@/hooks/use-intersections";
import { Loader2, Sparkles, AlertCircle, CheckCircle2 } from "lucide-react";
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
      errorCode: "",
      fixAction: "",
    },
  });

  const errorCode = form.watch("errorCode");
  
  const handleDiagnose = async () => {
    if (!errorCode) return;
    
    try {
      const result = await diagnose.mutateAsync({ errorCode });
      
      form.setValue("fixAction", 
        `${result.advice}\n\nSteps:\n${result.steps.map(s => `- ${s}`).join('\n')}`
      );
      
      toast({
        title: "AI Diagnosis Complete",
        description: "Suggested fix actions have been added to the form.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Diagnosis Failed",
        description: "Could not get AI suggestions at this time.",
      });
    }
  };

  const onSubmit = async (data: FormValues) => {
    try {
      await createLog.mutateAsync(data);
      toast({
        title: "Log Created",
        description: "Field log has been successfully recorded.",
      });
      setOpen(false);
      form.reset();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create log",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[600px] bg-card">
        <DialogHeader>
          <DialogTitle className="text-2xl font-display">New Field Log</DialogTitle>
          <DialogDescription>
            Record maintenance activity or error reports for an intersection.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 mt-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="intersectionId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Intersection</FormLabel>
                    <Select 
                      onValueChange={field.onChange} 
                      defaultValue={field.value?.toString()}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select location" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {intersections?.map((intersection) => (
                          <SelectItem 
                            key={intersection.id} 
                            value={intersection.id.toString()}
                          >
                            {intersection.customId ? `[ID: ${intersection.customId}] ` : ""}{intersection.locationName}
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
                name="date"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Date & Time</FormLabel>
                    <FormControl>
                      <Input 
                        type="datetime-local" 
                        {...field} 
                        value={field.value ? new Date(field.value).toISOString().slice(0, 16) : ''}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="errorCode"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Error Code / Issue</FormLabel>
                  <div className="flex gap-2">
                    <FormControl>
                      <Input placeholder="e.g. Red Fail, MMU Flash" {...field} />
                    </FormControl>
                    {field.value && (
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        className="shrink-0 border-primary/20 text-primary hover:bg-primary/5 hover:text-primary"
                        onClick={handleDiagnose}
                        disabled={diagnose.isPending}
                        title="Ask AI Assistant"
                      >
                        {diagnose.isPending ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Sparkles className="h-4 w-4" />
                        )}
                      </Button>
                    )}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            {diagnose.data && (
              <div className="bg-primary/5 border border-primary/10 rounded-lg p-4 text-sm animate-in fade-in slide-in-from-top-2">
                <div className="flex items-start gap-2 text-primary font-medium mb-2">
                  <Sparkles className="h-4 w-4 mt-0.5" />
                  AI Suggestion
                </div>
                <div className="text-muted-foreground space-y-2">
                  <p>{diagnose.data.advice}</p>
                </div>
              </div>
            )}

            <FormField
              control={form.control}
              name="fixAction"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Action Taken</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Describe the fix or diagnostic steps taken..." 
                      className="min-h-[120px]"
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-3 pt-4">
              <Button variant="outline" type="button" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={createLog.isPending}>
                {createLog.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Submit Log
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
