import { db } from "../server/db";
import { intersections } from "./schema";
import { sql } from "drizzle-orm";

export const initialIntersections = [
  { customId: "27/28", locationName: "19th St. & Hell On Wheels/Old Ironsides", assetHealth: "Green", controllerType: "Cobalt", controllerSerial: "SN-2728", mmuType: "EDI 16L", mmuSerial: "MMU-2728" },
  { customId: "19", locationName: "62nd St. & 58th St. & Santa Fe Ave.", assetHealth: "Green", controllerType: "Cobalt", controllerSerial: "SN-1900", mmuType: "EDI 16L", mmuSerial: "MMU-1900" },
  { customId: "37/38", locationName: "72ND & Hell on Wheels/Old Ironsides", assetHealth: "Green" },
  { customId: "53", locationName: "72nd St. & Warehouse Ave.", assetHealth: "Green" },
  { customId: "49", locationName: "761st Tank Battalion Ave. & 24th St.", assetHealth: "Green" },
  { customId: "10", locationName: "761st Tank Battalion Ave. & 31st St.", assetHealth: "Green" },
  { customId: "31", locationName: "761st Tank Battalion Ave. & 37th St.", assetHealth: "Green" },
  { customId: "54", locationName: "761st Tank Battalion Ave. & 52nd St.", assetHealth: "Green" },
  { customId: "33", locationName: "761st Tank Battalion Ave. & 58th St.", assetHealth: "Green" },
  { customId: "12", locationName: "761st Tank Battalion Ave. & 62nd St.", assetHealth: "Green" },
  { customId: "30", locationName: "761st Tank Battalion Ave. & 72nd St.", assetHealth: "Green" },
  { customId: "62", locationName: "Clarke Rd. & Headquarters Ave./Mohawk Drive", assetHealth: "Green" },
  { customId: "65/66", locationName: "Clear Creek & Old Ironside/Hell on Wheels", assetHealth: "Green" },
  { customId: "32", locationName: "Clear Creek Rd. & Commerce (PX)", assetHealth: "Green" },
  { customId: "39", locationName: "Clear Creek Rd. & Dakota Dr.", assetHealth: "Green" },
  { customId: "40", locationName: "Clear Creek Rd. & Legends Way", assetHealth: "Green" },
  { customId: "58", locationName: "Clear Creek Rd. & Turkey Run Rd.", assetHealth: "Green" },
  { customId: "61", locationName: "Clements Dr. & Clark Rd.", assetHealth: "Green" },
  { customId: "64", locationName: "East Range Rd. & Tedesco Way", assetHealth: "Green" },
  { customId: "67", locationName: "Gray Eagle & Mohawk Drive", assetHealth: "Green" },
  { customId: "23", locationName: "Legends Way & 21st ST & Central Dr.", assetHealth: "Green" },
  { customId: "24", locationName: "Legends Way & 24th St.", assetHealth: "Green" },
  { customId: "29", locationName: "Legends Way & 27th St.", assetHealth: "Green" },
  { customId: "9", locationName: "Legends Way & 31st St.", assetHealth: "Green" },
  { customId: "8", locationName: "Legends Way & 37th St.", assetHealth: "Green" },
  { customId: "35", locationName: "Legends Way & 50th St.", assetHealth: "Green" },
  { customId: "34", locationName: "Legends Way & 58th St.", assetHealth: "Green" },
  { customId: "13", locationName: "Legends Way & 62nd St.", assetHealth: "Green" },
  { customId: "11", locationName: "Legends Way & 72nd St.", assetHealth: "Green" },
  { customId: "36", locationName: "Legends Way & Pleiku Dr.", assetHealth: "Green" },
  { customId: "5", locationName: "Legends Way & T. J. Mills Blvd.", assetHealth: "Green" },
  { customId: "60", locationName: "Martin Dr. & Murphy", assetHealth: "Green" },
  { customId: "48", locationName: "Martin Dr. & Warrior Way", assetHealth: "Green" },
  { customId: "47", locationName: "Rifles Ln. & Veterans", assetHealth: "Green" },
  { customId: "20", locationName: "Santa Fe & Bluffs Ave.", assetHealth: "Green" },
  { customId: "14", locationName: "Santa Fe & Wratten", assetHealth: "Green" },
  { customId: "44", locationName: "Santa Fe Ave. & 79th St.", assetHealth: "Green" },
  { customId: "17", locationName: "Support Ave. & 58th St.", assetHealth: "Green" },
  { customId: "25", locationName: "Support Ave. & 62nd St.", assetHealth: "Green" },
  { customId: "26", locationName: "Support Ave. & 72nd St.", assetHealth: "Green" },
  { customId: "4", locationName: "T. J. Mills Blvd. & 761st Tank Battalion Ave.", assetHealth: "Green" },
  { customId: "45/46", locationName: "T. J. Mills Blvd. & Old Ironsides/Hell On Wheels", assetHealth: "Green" },
  { customId: "56", locationName: "T. J. Mills Blvd. & Phantom Warrior", assetHealth: "Green" },
  { customId: "3", locationName: "Tank Destroyer & 24th St.", assetHealth: "Green" },
  { customId: "1", locationName: "Tank Destroyer & 27th St.", assetHealth: "Green" },
  { customId: "6", locationName: "Tank Destroyer & 31st St.", assetHealth: "Green" },
  { customId: "2", locationName: "Tank Destroyer & 37th St.", assetHealth: "Green" },
  { customId: "18", locationName: "Tank Destroyer & 58th St.", assetHealth: "Green" },
  { customId: "22", locationName: "Tank Destroyer & 62nd St.", assetHealth: "Green" },
  { customId: "15", locationName: "Tank Destroyer & 72nd St.", assetHealth: "Green" },
  { customId: "42", locationName: "Tank Destroyer & 79th St.", assetHealth: "Green" },
  { customId: "7", locationName: "Tank Destroyer & Casa Blanca", assetHealth: "Green" },
  { customId: "57", locationName: "Tank Destroyer & Clarke Road", assetHealth: "Green" },
  { customId: "41", locationName: "Tank Destroyer & Clear Creek Dr.", assetHealth: "Green" },
  { customId: "16", locationName: "Tank Destroyer & Hood Stadium Rd./Commanche", assetHealth: "Green" },
  { customId: "55", locationName: "Tank Destroyer & Muskogee St.", assetHealth: "Green" },
  { customId: "59", locationName: "Tank Destroyer & New Railhead", assetHealth: "Red" },
  { customId: "21", locationName: "Tank Destroyer & T. J. Mills", assetHealth: "Green" },
  { customId: "43", locationName: "Tank Destroyer & Wratten Dr.", assetHealth: "Green" },
  { customId: "52", locationName: "Warrior Way & 10th St.", assetHealth: "Green" },
  { customId: "50", locationName: "Warrior Way & Fort Hood Bank Exit", assetHealth: "Green" },
  { customId: "51", locationName: "Warrior Way & Fort Hood II Commissary Exit", assetHealth: "Green" },
  { customId: "63", locationName: "West Range Rd. & Spearhead Rd.", assetHealth: "Green" }
];

export async function seedIntersections() {
  const existingIntersections = await db.select().from(intersections);
  
  // Check if we have placeholder data
  const hasPlaceholders = existingIntersections.some(i => 
    i.locationName.includes("Main St &") || 
    i.locationName.includes("Main St.") ||
    i.customId === "None" ||
    !i.customId ||
    (!i.controllerType && !i.mmuType && !i.controllerSerial && !i.mmuSerial) // Check if all hardware info is missing
  );

  if (existingIntersections.length > 0 && !hasPlaceholders) return;

  console.log("Seeding initial intersections...");
  
  // If we have placeholders or an empty DB, clear and re-seed
  if (existingIntersections.length > 0) {
    console.log("Cleaning up placeholder intersections...");
    await db.delete(intersections);
  }

  for (const intersection of initialIntersections) {
    await db.insert(intersections).values({
      customId: intersection.customId,
      locationName: intersection.locationName,
      assetHealth: intersection.assetHealth as any,
      controllerType: (intersection as any).controllerType,
      controllerSerial: (intersection as any).controllerSerial,
      mmuType: (intersection as any).mmuType,
      mmuSerial: (intersection as any).mmuSerial,
    });
  }
}
