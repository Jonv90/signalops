import XLSX from 'xlsx';
import { storage } from './server/storage';
import { db } from './server/db';
import { intersections } from './shared/schema';

async function importIntersections() {
  try {
    const workbook = XLSX.readFile('attached_assets/Intersection_Inspection_List_for_app_1767657197067.xlsx');
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(worksheet) as any[];

    console.log(`Found ${data.length} rows in the spreadsheet.`);

    // Clear existing intersections if any
    await db.delete(intersections);

    for (const row of data) {
      // Adjust property names based on actual spreadsheet columns
      const customId = row['ID'] || row['Intersection ID'] || row['#'] || null;
      const locationName = row['Location'] || row['Intersection'] || row['Location Name'] || Object.values(row)[0];
      const health = row['Health'] || row['Asset Health'] || "Green";

      if (locationName) {
        await storage.createIntersection({
          customId: customId ? String(customId) : null,
          locationName: String(locationName),
          assetHealth: (health === "Yellow" || health === "Red") ? health : "Green",
        });
      }
    }

    console.log('Import complete.');
    process.exit(0);
  } catch (error) {
    console.error('Import failed:', error);
    process.exit(1);
  }
}

importIntersections();
