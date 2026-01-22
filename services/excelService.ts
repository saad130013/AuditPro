
import * as XLSX from 'xlsx';
import { SheetData, ReportSection, QuantitativeSummary, VacationStats } from '../types';

const MONTH_ORDER = [
  "JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE", 
  "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER"
];

const ARABIC_MONTHS: Record<string, string> = {
  "يناير": "JANUARY", "فبراير": "FEBRUARY", "مارس": "MARCH", "أبريل": "APRIL",
  "مايو": "MAY", "يونيو": "JUNE", "يوليو": "JULY", "أغسطس": "AUGUST",
  "سبتمبر": "SEPTEMBER", "أكتوبر": "OCTOBER", "نوفمبر": "NOVEMBER", "ديسمبر": "DECEMBER"
};

const getMonthIndex = (monthStr: string): number => {
  let normalized = String(monthStr || "").toUpperCase().trim();
  
  // Check Arabic mapping
  if (ARABIC_MONTHS[normalized]) {
    normalized = ARABIC_MONTHS[normalized];
  }

  const index = MONTH_ORDER.findIndex(m => normalized.startsWith(m) || m.startsWith(normalized));
  return index === -1 ? 999 : index;
};

// Helper to find value by multiple possible keys
const getValueByKeys = (row: any, keys: string[]) => {
  const rowKeys = Object.keys(row);
  for (const key of keys) {
    const foundKey = rowKeys.find(rk => rk.toLowerCase().trim() === key.toLowerCase() || rk.trim() === key);
    if (foundKey && row[foundKey]) return row[foundKey];
  }
  return null;
};

export const parseExcelFile = async (file: File): Promise<SheetData[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheets: SheetData[] = workbook.SheetNames.map(name => {
          const worksheet = workbook.Sheets[name];
          let jsonData = XLSX.utils.sheet_to_json(worksheet, { defval: "" });
          
          // Filter out rows that are likely "Total" rows or empty
          jsonData = jsonData.filter((row: any) => {
            const firstVal = String(Object.values(row)[0] || "").toLowerCase();
            return !firstVal.includes("total") && !firstVal.includes("إجمالي") && firstVal !== "";
          });

          // Sort leave-related data by month if available
          if (name.toLowerCase().includes("leave") || name.toLowerCase().includes("vacation") || name.toLowerCase().includes("individual")) {
            jsonData.sort((a: any, b: any) => {
              const monthA = String(getValueByKeys(a, ["Month", "الشهر"]) || "");
              const monthB = String(getValueByKeys(b, ["Month", "الشهر"]) || "");
              return getMonthIndex(monthA) - getMonthIndex(monthB);
            });
          }
          
          return {
            name,
            data: jsonData
          };
        });
        resolve(sheets);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = reject;
    reader.readAsArrayBuffer(file);
  });
};

export const calculateVacationStats = (sheets: SheetData[]): VacationStats | null => {
  const leaveSheet = sheets.find(s => 
    s.name.toLowerCase().includes("leave") || 
    s.name.toLowerCase().includes("vacation") ||
    s.name.toLowerCase().includes("individual")
  );

  if (!leaveSheet || leaveSheet.data.length === 0) return null;

  const data = leaveSheet.data;
  
  // Try to find unique identifier (MRN or Name)
  const uniqueEmployees = new Set(data.map(row => {
    const id = getValueByKeys(row, ["MRN", "رقم الملف", "Staff Name", "الاسم", "Name"]);
    return id ? String(id).trim() : null;
  }).filter(Boolean)).size;
  
  // Group by month
  const monthlyMap: Record<string, number> = {};
  data.forEach(row => {
    const monthVal = getValueByKeys(row, ["Month", "الشهر"]);
    let month = String(monthVal || "").toUpperCase().trim();
    
    // Normalize Arabic months for grouping
    for (const [ar, en] of Object.entries(ARABIC_MONTHS)) {
      if (month === ar) month = en;
    }

    if (month && !month.includes("TOTAL") && !month.includes("إجمالي")) {
      monthlyMap[month] = (monthlyMap[month] || 0) + 1;
    }
  });

  const contractBase = 531; 
  const months = Object.keys(monthlyMap).sort((a, b) => getMonthIndex(a) - getMonthIndex(b));
  
  const totalLeavesCount = data.length;
  const avgMonthly = months.length > 0 ? (totalLeavesCount / months.length).toFixed(0) : "0";

  const monthlyParticipation = months.map(m => ({
    month: m,
    count: monthlyMap[m],
    percentage: ((monthlyMap[m] / contractBase) * 100).toFixed(1) + "%"
  }));

  return {
    totalUniqueEmployees: uniqueEmployees,
    avgMonthlyParticipation: `${avgMonthly} Staff/Month`,
    dataIntegrityScore: uniqueEmployees > 0 ? "100%" : "0%",
    monthlyParticipation,
    contractBase
  };
};

export const calculateQuantitativeStats = (sheets: SheetData[]): QuantitativeSummary => {
  const statsSheet = sheets.find(s => s.name.toLowerCase().includes("stats summary"));
  
  let maleCount = 0;
  let femaleCount = 0;
  let joiners = 0;
  let leavers = 0;
  let transfers = 0;

  if (statsSheet && statsSheet.data.length > 0) {
    statsSheet.data.forEach((row: any) => {
      const keys = Object.keys(row);
      const label = String(row[keys[0]] || "").toLowerCase().trim();
      const count = parseFloat(String(row[keys[1]] || "0").replace(/[^0-9.]/g, '')) || 0;

      if (label === 'male' || label === 'ذكر') maleCount = count;
      if (label === 'female' || label === 'أنثى') femaleCount = count;
      if (label.includes('joiner') || label.includes('جديد')) joiners += count;
      if (label.includes('leaver') || label.includes('مغادر')) leavers += count;
      if (label.includes('transfer') || label.includes('نقل')) transfers += count;
    });
  }

  const total = maleCount + femaleCount;

  const getRowCount = (keywords: string[]) => {
    const s = sheets.find(s => keywords.some(k => s.name.toLowerCase().includes(k.toLowerCase())));
    return s ? s.data.length : 0;
  };

  return {
    totalEmployees: total || getRowCount(["table 1", "summary"]),
    jobRolesCount: getRowCount(["job role", "roles", "designation"]),
    joinersCount: joiners || getRowCount(["joiners", "joiner"]),
    leaversCount: leavers || getRowCount(["leavers", "leaver"]),
    transfersCount: transfers || getRowCount(["transfer", "site transfer"])
  };
};

export const mapSheetsToSections = (sheets: SheetData[]): ReportSection[] => {
  const sectionMapping: { [key: string]: string } = {
    "Table 1": "Workforce Summary",
    "Table 2": "Detailed Register",
    "Stats Summary": "Statistics Summary",
    "Individual Leave Records": "Individual Leave Records"
  };

  return sheets
    .filter(sheet => sheet.data && sheet.data.length > 0)
    .map(sheet => ({
      title: sectionMapping[sheet.name] || sheet.name,
      originalSheetName: sheet.name,
      data: sheet.data,
      headers: Object.keys(sheet.data[0])
    }));
};

export const extractDateInfo = (fileName: string): { month: string; year: string } => {
  const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const now = new Date();
  let month = months[now.getMonth()];
  let year = now.getFullYear().toString();
  const lowerName = fileName.toLowerCase();
  months.forEach(m => {
    if (lowerName.includes(m.toLowerCase())) month = m;
  });
  const yearMatch = fileName.match(/20\d{2}/);
  if (yearMatch) year = yearMatch[0];
  return { month, year };
};
