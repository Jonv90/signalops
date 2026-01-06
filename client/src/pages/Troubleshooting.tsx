import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { AlertCircle, Wrench, Lightbulb, CheckCircle2 } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const troubleshootingSteps = [
  {
    issue: "MMU Flash (Conflict Monitor)",
    symptoms: "Signals are flashing yellow or all-red unexpectedly.",
    steps: [
      "Check the MMU display for specific fault codes (e.g., conflict, dual indication).",
      "Inspect load switches for any stuck or failed indicators.",
      "Verify that the program card is seated correctly.",
      "Check for loose wiring in the backplane or terminal blocks.",
      "Check 24V DC monitor status; ensure power supply is within range (22-26V).",
      "Look for moisture or ants in the cabinet that could cause low-resistance paths."
    ],
    commonFix: "Reset MMU or replace faulty load switch. Check power supply if 24V error persists."
  },
  {
    issue: "Controller 'No Communications'",
    symptoms: "Controller is running but central system cannot see it.",
    steps: [
      "Verify IP address settings in the controller's Network menu.",
      "Check fiber or radio link lights on the modem/transceiver.",
      "Inspect RJ45 connections for corrosion or loose pins.",
      "Reboot the network switch or PoE injector.",
      "Check if the cabinet UPS has dropped power to the comms equipment."
    ],
    commonFix: "Reseat cables or power cycle communications equipment."
  },
  {
    issue: "Preemption Not Clearing",
    symptoms: "Intersection stays on green/red for one direction indefinitely.",
    steps: [
      "Check the preemption card for active calls (LEDs).",
      "Inspect optical detectors for dirt, snow, or bird nests.",
      "Verify detector wiring at the terminal strip.",
      "Check controller 'Special Functions' menu for stuck inputs.",
      "Ensure the emergency vehicle isn't parked nearby with a 'hot' emitter."
    ],
    commonFix: "Clean detector lens or replace faulty discriminator card."
  },
  {
    issue: "Red Fail",
    symptoms: "Signal head is dark or missing a red indication.",
    steps: [
      "Verify power at the signal head with a voltmeter.",
      "Check the load switch for the corresponding channel.",
      "Inspect the LED module for visible damage or failure.",
      "Check field wire connections in the cabinet.",
      "Verify 'Red Enable' jumpers are properly installed on the MMU backplane."
    ],
    commonFix: "Replace LED module or load switch."
  },
  {
    issue: "Detector Fault",
    symptoms: "Constant call on a phase or no calls being placed.",
    steps: [
      "Check the loop amplifier display for 'Open' or 'Short' indications.",
      "Inspect the loop lead-in at the pull box for damage.",
      "Verify loop resistance and insulation with a megohmmeter if possible.",
      "Try retuning the detector amplifier.",
      "Check for pavement failure or utility cuts through the loop wires."
    ],
    commonFix: "Retune amplifier or repair damaged loop lead-in."
  },
  {
    issue: "Communication Loss",
    symptoms: "Intersection is offline in the management system.",
    steps: [
      "Check the radio or modem for power and signal strength LEDs.",
      "Verify network cables (Cat5e/Cat6) are securely plugged in.",
      "Restart the communication device.",
      "Ping the device from the central office to check connectivity.",
      "Ensure antenna is aligned correctly if using wireless links."
    ],
    commonFix: "Restart modem or replace faulty network cable."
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
