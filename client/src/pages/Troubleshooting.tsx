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
  },
  {
    issue: "Min Yellow & Red Clearance Fail",
    symptoms: "Yellow + Red clearance interval less than 2.7 +/- 0.1 seconds.",
    steps: [
      "Provides protection for pedestrian channels or channels with no yellow.",
      "Check pedestrian channel settings (Check your PEDS).",
      "Review controller programming for short intervals.",
      "Inspect Controller, MMU, or BIU for logic hardware faults.",
      "Verify SDLC link integrity."
    ],
    commonFix: "Latching Fault. Adjust pedestrian/clearance timing or replace faulty unit."
  },
  {
    issue: "Port 1 Fail",
    symptoms: "Type 0 frame not received from controller for 300ms.",
    steps: [
      "Verify Port 1 is enabled (disabled in Type 12 operation).",
      "Check for latching fault (occurs after 3rd time in 24 hours).",
      "Inspect SDLC cable and termination resistors.",
      "Check for EMI / RFI or grounding issues in the cabinet.",
      "Inspect Controller, MMU, or BIUs for communication faults."
    ],
    commonFix: "Latching Fault (3x/24hr). Replace SDLC cable or fix grounding/EMI issues."
  },
  {
    issue: "Controller Voltage Monitor (CVM)",
    symptoms: "Controller unit indicates internal problem; forcing MMU to flash.",
    steps: [
      "Normally True (Low); Floats False (High) when fault occurs.",
      "Startup: Should show 24V DC on (115) terminal.",
      "Running: Should show 0V DC on (115) terminal.",
      "Check for Time-of-Day 'Hard' Flash (CVM Flash).",
      "Inspect MMU, CVM output circuit, or loose (115) terminal connection.",
      "Verify SDLC cable and check for Surge/Power event damage.",
      "Ensure Program Card is populated."
    ],
    commonFix: "Non-latching (unless jumpered). Fix (115) terminal or replace controller/MMU."
  },
  {
    issue: "Dual Indication",
    symptoms: "Simultaneous incompatible inputs (e.g., Green+Yellow) on one channel.",
    steps: [
      "Detects Walk + Red, Walk + Yellow, or Green + Yellow/Red.",
      "Check for bad load switches or stuck relays.",
      "Inspect field wiring for short circuits between phases.",
      "Verify load status (Open loads can trigger false indications).",
      "Inspect Controller/BIU output circuits for failure."
    ],
    commonFix: "Latching Fault. Replace load switch or repair field short."
  },
  {
    issue: "TS-2 Diag Flash & No Exit",
    symptoms: "Internal TS-2 logic failure or repetitive SDLC frame faults.",
    steps: [
      "DIAG FLASH: Non-critical but latches until fixed/reprogrammed.",
      "NO EXIT: Critical; requires power recycle after 3 faults in 24 hours.",
      "FRAME FAULTS 128-131: Related to the MMU.",
      "FRAME FAULTS 138-141: Related to T&F BIUs.",
      "FRAME FAULTS 148-155: Related to Detector Racks or Camera Processors.",
      "Check SDLC cables, BIU failure, or overlapping overlaps."
    ],
    commonFix: "Latching Fault. Check SDLC integrity or recycle power (for No Exit)."
  },
  {
    issue: "Field Checks",
    symptoms: "Mismatch between controller output and sensed field signal input.",
    steps: [
      "MMU compares Type 0 command frame to actual field voltage.",
      "Trigger occurs when controller output and field input do not match.",
      "Monitoring can be enabled or disabled per channel.",
      "Example: Controller sets Ch 2/6 Green, but Ch 8 Green activates via short.",
      "Inspect for field wiring short circuits.",
      "Check for mismatched programming between controller and MMU."
    ],
    commonFix: "Latching Fault. Repair field wiring shorts or fix channel programming."
  },
  {
    issue: "Card Ajar",
    symptoms: "PGM CARD AJAR status screen displayed; MMU in fault mode.",
    steps: [
      "Check if Program Card is absent or not fully seated.",
      "Inspect the edge connector for debris or bent pins.",
      "Ensure the card is properly aligned in the connector.",
      "Verify that the OUTPUT relay contacts have transferred to Fault position."
    ],
    commonFix: "Latching Fault. Reseat the Program Card correctly in the edge connector."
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
