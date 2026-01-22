
import React from 'react';
import { ReportData, ReportSection } from '../types';

interface ReportPreviewProps {
  report: ReportData;
  onSummaryChange?: (newSummary: string) => void;
}

const ReportPreview: React.FC<ReportPreviewProps> = ({ report, onSummaryChange }) => {
  const preparerText = `Prepared by: ${report.preparedBy}`;

  if (report.type === 'vacation') {
    return (
      <div className="flex flex-col items-center bg-gray-200 p-12 min-h-screen font-sans">
        {/* Vacation Report Pages */}
        <div className="bg-white shadow-2xl w-[210mm] min-h-[297mm] mb-12 overflow-hidden flex flex-col print:shadow-none print:m-0">
          <div className="bg-[#1e293b] text-white p-16 text-center">
            <h1 className="text-4xl font-black uppercase tracking-widest mb-4">Annual Vacation Report</h1>
            <p className="text-sm opacity-80 uppercase tracking-widest">Prepared for: Environmental Services Department</p>
            <p className="text-lg font-bold mt-2">FISCAL YEAR {report.reportYear || '2025'}</p>
          </div>

          <div className="p-[20mm] flex-1">
            <div className="mb-12">
              <h3 className="text-sm font-black uppercase text-[#1e293b] border-b-2 border-[#1e293b] pb-2 mb-6">Key Performance Indicators</h3>
              <div className="bg-white border border-gray-200">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-[#334155] text-white">
                      <th className="p-3 font-bold uppercase border-r border-slate-500">Key Performance Indicator</th>
                      <th className="p-3 font-bold uppercase">Value</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    <tr className="bg-gray-50/50">
                      <td className="p-3 text-gray-700 border-r border-gray-100">Total Unique Employees with Leave</td>
                      <td className="p-3 font-bold text-blue-600">{report.vacationStats?.totalUniqueEmployees}</td>
                    </tr>
                    <tr>
                      <td className="p-3 text-gray-700 border-r border-gray-100">Average Monthly Participation</td>
                      <td className="p-3 font-bold text-blue-600">{report.vacationStats?.avgMonthlyParticipation}</td>
                    </tr>
                    <tr className="bg-gray-50/50">
                      <td className="p-3 text-gray-700 border-r border-gray-100">Data Integrity Score</td>
                      <td className="p-3 font-bold text-emerald-600">{report.vacationStats?.dataIntegrityScore}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-black uppercase text-[#1e293b] border-b-2 border-[#1e293b] pb-2 mb-6">Monthly Leave Participation</h3>
              <div className="bg-white border border-gray-200 overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-[#1e40af] text-white">
                      <th className="p-3 font-bold uppercase border-r border-blue-400">Reporting Month</th>
                      <th className="p-3 font-bold uppercase border-r border-blue-400">Employee Count (Took Leave)</th>
                      <th className="p-3 font-bold uppercase">Percentage of Contract ({report.vacationStats?.contractBase})</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 uppercase">
                    {report.vacationStats?.monthlyParticipation.map((item, i) => (
                      <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                        <td className="p-3 text-gray-700 font-medium border-r border-gray-100">{item.month}</td>
                        <td className="p-3 font-black text-[#1e40af] border-r border-gray-100">{item.count} Employees</td>
                        <td className="p-3 text-gray-600">{item.percentage}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="p-8 text-center text-[10px] text-gray-400 border-t border-gray-100 italic">
            Safari Company Employees' Leave Report | {preparerText} | Page 1 of ?
          </div>
        </div>

        {/* Detailed Individual Records Pages */}
        {report.sections.map((section, sIndex) => {
          const rowsPerPage = 32;
          const chunks = [];
          for (let i = 0; i < section.data.length; i += rowsPerPage) {
            chunks.push(section.data.slice(i, i + rowsPerPage));
          }

          return chunks.map((chunk, cIndex) => (
            <div key={`${sIndex}-${cIndex}`} className="bg-white shadow-2xl w-[210mm] min-h-[297mm] mb-12 overflow-hidden flex flex-col print:shadow-none print:m-0">
              <div className="bg-[#1e293b] text-white p-6 text-center">
                <h2 className="text-xl font-bold uppercase tracking-widest">{section.title}</h2>
              </div>
              <div className="p-[15mm] flex-1">
                <table className="w-full text-left text-[10px] border-collapse border border-slate-200">
                  <thead>
                    <tr className="bg-[#475569] text-white font-bold uppercase">
                      {section.headers.map((h, i) => (
                        <th key={i} className="p-2 border border-slate-400">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="uppercase">
                    {chunk.map((row, rIndex) => (
                      <tr key={rIndex} className={rIndex % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                        {section.headers.map((h, colIndex) => (
                          <td key={colIndex} className="p-2 border border-slate-200 text-slate-700">
                            {row[h]}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="p-8 text-center text-[10px] text-gray-400 border-t border-gray-100 italic">
                Safari Company Employees' Leave Report | {preparerText} | Page {cIndex + 2} of ?
              </div>
            </div>
          ));
        })}

        {/* Executive Summary (Final Page for Vacation) */}
        <div className="bg-white shadow-2xl w-[210mm] h-[297mm] p-[25mm] mb-12 relative overflow-hidden flex flex-col print:shadow-none print:m-0">
          <h3 className="text-2xl font-bold border-b-2 border-black pb-3 mb-8 uppercase tracking-tighter">
            Executive Summary
          </h3>
          <textarea
            className="w-full h-[180mm] text-gray-900 leading-relaxed text-lg text-justify bg-transparent border-none focus:ring-0 resize-none font-sans p-0 outline-none"
            value={report.executiveSummary}
            onChange={(e) => onSummaryChange?.(e.target.value)}
          />
          <div className="absolute bottom-[25mm] left-[25mm] right-[25mm] text-center text-gray-400 text-[10px] border-t pt-4 italic">
            Final Page | {preparerText} | Confidential
          </div>
        </div>
      </div>
    );
  }

  // Audit Report UI
  return (
    <div className="flex flex-col items-center bg-gray-200 p-12 min-h-screen font-serif">
      {/* Cover Page */}
      <div className="bg-white shadow-2xl w-[210mm] h-[297mm] p-[25mm] flex flex-col justify-between mb-12 overflow-hidden print:shadow-none print:m-0">
        <div className="mt-48 text-center">
          <h1 className="text-5xl font-bold text-black border-b-4 border-black pb-8 uppercase tracking-tighter">
            Monthly Workforce Audit Report
          </h1>
          <div className="mt-12">
            <h2 className="text-3xl text-gray-800 font-semibold uppercase">{report.reportMonth} {report.reportYear}</h2>
          </div>
          <p className="mt-20 text-gray-400 text-sm tracking-widest uppercase">Official Document | Confidential</p>
        </div>
        <div className="text-center text-gray-500 text-sm border-t pt-12">
          <p className="font-bold text-black uppercase tracking-widest">{report.preparedBy}</p>
        </div>
      </div>

      {/* Stats Summary (Page 2) */}
      {report.sections.filter(s => s.originalSheetName === "Stats Summary").map((section, sIdx) => (
        <div key={sIdx} className="bg-white shadow-2xl w-[210mm] min-h-[297mm] p-[25mm] mb-12 relative overflow-hidden print:shadow-none print:m-0">
          <div className="border border-black bg-neutral-50 p-4 mb-6">
            <h3 className="text-sm font-black uppercase tracking-widest text-black">
              SUMMARY STATISTICS FOR {report.reportMonth.toUpperCase()}
            </h3>
          </div>
          <div className="border border-gray-300">
            <table className="w-full text-left border-collapse">
              <tbody>
                {section.data.map((row, rIdx) => (
                  <tr key={rIdx} className={`border-b border-gray-300 ${["Nationality", "Gender"].some(k => String(row[Object.keys(row)[0]]).toLowerCase() === k.toLowerCase()) ? 'bg-neutral-100 font-bold' : 'bg-white'}`}>
                    {Object.keys(row).map((h, cIdx) => (
                      <td key={cIdx} className={`py-2 px-4 text-[11px] border-r border-gray-200 last:border-r-0 ${cIdx > 0 ? 'text-right' : ''}`}>
                        {row[h]}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-8 text-[11px] italic text-gray-600 border-l-2 border-gray-300 pl-4 py-1">
            The above figures reflect the reported workforce composition for the audit period.
          </p>
          <div className="absolute bottom-[25mm] left-[25mm] right-[25mm] text-center text-gray-400 text-[10px] border-t pt-4">
            Page 2 | {preparerText} | Confidential
          </div>
        </div>
      ))}

      {/* Quantitative Overview (Page 3) */}
      {report.stats && (
        <div className="bg-white shadow-2xl w-[210mm] h-[297mm] p-[25mm] mb-12 relative overflow-hidden print:shadow-none print:m-0">
          <h3 className="text-2xl font-bold border-b-2 border-black pb-3 mb-12 uppercase tracking-tighter">
            Workforce Metrics Overview
          </h3>
          <div className="grid grid-cols-2 gap-8 mt-12">
            <div className="border-4 border-black p-8 flex flex-col items-center justify-center">
              <span className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2">Total Workforce (M+F)</span>
              <span className="text-6xl font-black text-black">{report.stats.totalEmployees}</span>
              <span className="text-[10px] mt-4 font-bold text-gray-400 uppercase">Calculated Aggregated Headcount</span>
            </div>
            <div className="border-2 border-black p-8 flex flex-col items-center justify-center">
              <span className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2">Site Transfers</span>
              <span className="text-6xl font-black text-black">{report.stats.transfersCount}</span>
              <span className="text-[10px] mt-4 font-bold text-gray-400 uppercase">Internal Movements</span>
            </div>
            <div className="border-2 border-black p-8 flex flex-col items-center justify-center">
              <span className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2">New Joiners</span>
              <span className="text-6xl font-black text-black">{report.stats.joinersCount}</span>
              <span className="text-[10px] mt-4 font-bold text-gray-400 uppercase">Current Month Arrivals</span>
            </div>
            <div className="border-2 border-black p-8 flex flex-col items-center justify-center">
              <span className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2">Staff Leavers</span>
              <span className="text-6xl font-black text-black">{report.stats.leaversCount}</span>
              <span className="text-[10px] mt-4 font-bold text-gray-400 uppercase">Current Month Exits</span>
            </div>
          </div>
          <div className="mt-12 p-8 border-t-2 border-black italic text-gray-600 text-sm">
            "The data reflects an unverified status as of the audit cut-off date and is consolidated from Safari Company records. It has not been audited or approved by the Environmental Services Department."
          </div>
          <div className="absolute bottom-[25mm] left-[25mm] right-[25mm] text-center text-gray-400 text-[10px] border-t pt-4">
            Page 3 | {preparerText} | Confidential
          </div>
        </div>
      )}

      {/* Executive Summary (Final Page) */}
      <div className="bg-white shadow-2xl w-[210mm] h-[297mm] p-[25mm] mb-12 relative overflow-hidden print:shadow-none print:m-0">
        <h3 className="text-2xl font-bold border-b-2 border-black pb-3 mb-8 uppercase tracking-tighter">
          Executive Summary
        </h3>
        <textarea
          className="w-full h-[180mm] text-gray-900 leading-relaxed text-lg text-justify bg-transparent border-none focus:ring-0 resize-none font-serif p-0 outline-none"
          value={report.executiveSummary}
          onChange={(e) => onSummaryChange?.(e.target.value)}
        />
        <div className="absolute bottom-[25mm] left-[25mm] right-[25mm] text-center text-gray-400 text-[10px] border-t pt-4">
          Final Page | {preparerText} | Confidential
        </div>
      </div>
    </div>
  );
};

export default ReportPreview;
