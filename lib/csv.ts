import Papa from "papaparse";
import { createUserSchema, type CreateUserInput } from "./validations";

interface CSVRow {
  email?: string;
  fullName?: string;
  full_name?: string;
  role?: string;
  department?: string;
}

interface ParseResult {
  success: boolean;
  data?: CreateUserInput[];
  errors?: string[];
}

export function parseUserCSV(csvContent: string): ParseResult {
  const errors: string[] = [];
  const validUsers: CreateUserInput[] = [];

  const result = Papa.parse<CSVRow>(csvContent, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (header) => header.trim().toLowerCase(),
  });

  if (result.errors.length > 0) {
    return {
      success: false,
      errors: result.errors.map((e) => `Row ${e.row}: ${e.message}`),
    };
  }

  result.data.forEach((row, index) => {
    const rowNum = index + 2; // +2 because of header and 0-indexing

    // Map potential column name variations
    const userData = {
      email: row.email?.trim() || "",
      fullName: (row.fullName || row.full_name || "").trim(),
      role: (row.role?.trim().toUpperCase() as "ADMIN" | "STAFF") || "STAFF",
      department: row.department?.trim() || "",
    };

    const validation = createUserSchema.safeParse(userData);

    if (!validation.success) {
      const fieldErrors = validation.error.issues
        .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
        .join(", ");
      errors.push(`Row ${rowNum}: ${fieldErrors}`);
    } else {
      validUsers.push(validation.data);
    }
  });

  if (errors.length > 0) {
    return { success: false, errors };
  }

  return { success: true, data: validUsers };
}

// Generate sample CSV content for download
export function getSampleCSVContent(): string {
  const headers = ["email", "fullName", "role", "department"];
  const sampleRows = [
    ["john.doe@nnpceighteen.com", "John Doe", "STAFF", "Operations"],
    ["jane.smith@nnpceighteen.com", "Jane Smith", "ADMIN", "IT"],
  ];

  return [headers.join(","), ...sampleRows.map((row) => row.join(","))].join(
    "\n",
  );
}
