import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { AlertCircle, Wrench, Lightbulb, CheckCircle2 } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const troubleshootingSteps = [
  {
    issue: "AC Power Failure",
    symptoms: "MMU monitoring line voltage; transfers to fault if <89VAC for 500ms.",
    steps: [
      "Continuously monitor AC line voltage for adequacy.",
      "Check if AC Line input is ON (voltage >98VAC).",
      "Check if AC Line input is OFF (voltage <89VAC).",
      "Verify MMU response (fault condition if OFF for 500ms+).",
      "Note: 3VAC hysteresis prevents cycling near 89VAC threshold.",
      "Status: This is not a latching fault."
    ],
    commonFix: "Restore stable AC voltage above 98VAC; ensure no brownout conditions."
  },
  {
    issue: "Conflict",
    symptoms: "Two or more incompatible channels active (>25VAC) for 450ms+.",
    steps: [
      "Check for burned out bulbs or failed LED modules.",
      "Inspect field wires for shorts or insulation damage.",
      "Verify Programming Card is programmed and seated correctly.",
      "Test Load Switch for faults or stuck indicators.",
      "Review controller ring sequence for compatibility errors.",
      "Inspect MMU or BIU for hardware failure."
    ],
    commonFix: "Latching Fault. Replace faulty bulbs, load switches, or BIU/MMU."
  },
  {
    issue: "Red Fail",
    symptoms: "Absence of voltage on all inputs of a channel for 1000ms+.",
    steps: [
      "Check Red Enable input status (>89VAC enabled, <70VAC disabled).",
      "Inspect flash transfer relays for proper operation.",
      "Verify jumpers are present in all unused load switch slots.",
      "Check for bad load switches or improper flash wiring.",
      "Inspect K1 relay tap status (ensure not in bypass/24V).",
      "Note: Loss of load usually causes Conflict/Dual Indication, not Red Fail."
    ],
    commonFix: "Latching Fault. Replace LED module, load switch, or faulty flash relay."
  },
  {
    issue: "Min Yellow Clearance Fail",
    symptoms: "Yellow change interval detected at less than 2.7 +/- 0.1 seconds.",
    steps: [
      "Verify Red Enable input is active (required for monitoring).",
      "Check for neutral wiring issues or loose connections.",
      "Review controller programming (ensure yellows are >= 3.0s).",
      "Check for SDLC communication errors.",
      "Inspect Controller, MMU, or BIU for logic faults."
    ],
    commonFix: "Latching Fault. Fix controller timing settings or repair BIU/SDLC link."
  }
];

export default function Troubleshooting() {
  return (
    <div className="space-y-6 md:space-y-8 animate-in fade-in duration-500">
      <div className="pt-8 md:pt-0">
        <h1 className="text-2xl md:text-3xl font-display font-bold text-foreground">Troubleshooting Guide</h1>
        <p className="text-sm md:text-base text-muted-foreground mt-1">Quick reference for common signal equipment issues</p>
      </div>

      <div className="grid gap-6">
        <Accordion type="single" collapsible className="w-full space-y-4">
          {troubleshootingSteps.map((item, index) => (
            <AccordionItem key={index} value={`item-${index}`} className="border rounded-xl bg-card px-4 shadow-sm">
              <AccordionTrigger className="hover:no-underline py-4">
                <div className="flex items-center gap-3 text-left">
                  <div className="p-2 bg-primary/10 rounded-lg text-primary">
                    <AlertCircle className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="font-bold text-lg">{item.issue}</span>
                    <p className="text-sm text-muted-foreground font-normal mt-0.5">{item.symptoms}</p>
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent className="pb-6 pt-2">
                <div className="space-y-6">
                  <div>
                    <h4 className="flex items-center gap-2 font-semibold mb-3 text-primary">
                      <Wrench className="h-4 w-4" />
                      Diagnostic Steps
                    </h4>
                    <ul className="space-y-2">
                      {item.steps.map((step, sIndex) => (
                        <li key={sIndex} className="flex items-start gap-3 text-sm leading-relaxed text-muted-foreground">
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/5 text-[10px] font-bold text-primary border border-primary/10">
                            {sIndex + 1}
                          </span>
                          {step}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-lg p-4">
                    <h4 className="flex items-center gap-2 font-semibold mb-1 text-emerald-600 dark:text-emerald-400 text-sm">
                      <CheckCircle2 className="h-4 w-4" />
                      Common Resolution
                    </h4>
                    <p className="text-sm text-muted-foreground italic">
                      {item.commonFix}
                    </p>
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>

        <Card className="bg-primary/5 border-primary/10">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2 text-primary">
              <Lightbulb className="h-5 w-5" />
              Pro Tip
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Always document your findings in the <strong>Field Logs</strong> section. This helps track recurring issues and assists other technicians who might visit the same intersection later. Use the AI Assistant in the log form for more specific guidance based on exact error codes.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
