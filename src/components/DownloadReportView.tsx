import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase';
import { apiFetch } from '../api';
import { collection, addDoc, query, where, getDocs, deleteDoc, doc } from 'firebase/firestore';
import { FileDown, FileText, Download, CheckCircle2, AlertTriangle, Table, Trash2 } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export const DownloadReportView: React.FC = () => {
  const { user, userProfile } = useAuth();

  const [startLoc, setStartLoc] = useState('Bengaluru');
  const [destLoc, setDestLoc] = useState('Chikkaballapur');
  const [predDate, setPredDate] = useState(new Date().toISOString().split('T')[0]);
  const [predTime, setPredTime] = useState('08:30');

  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const [isDownloadingCsv, setIsDownloadingCsv] = useState(false);
  const [reportList, setReportList] = useState<any[]>([]);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fetchReports = async () => {
    if (!user) return;
    try {
      const q = query(collection(db, 'reports'), where('ownerId', '==', user.uid));
      const snap = await getDocs(q);
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setReportList(list);
    } catch (err) {
      console.warn('Reports fetch error:', err);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [user]);

  const handleDownloadPdf = async () => {
    setIsDownloadingPdf(true);
    setStatusMessage(null);
    setErrorMessage(null);
    const refId = `TRF-REP-${Date.now().toString().slice(-6)}`;
    const reportName = `Traffic_Prediction_Report_${predDate}.pdf`;

    try {
      const fcRes = await apiFetch('/api/forecast-15day', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          start_location: startLoc,
          destination: destLoc,
          start_date: predDate,
          prediction_time: predTime
        })
      });
      const fcData = fcRes.ok ? await fcRes.json() : { forecast_days: [] };
      const forecastDays = fcData.forecast_days || [];

      const pdfRes = await apiFetch('/api/report/generate-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_info: {
            name: userProfile?.fullName || user?.displayName || 'Traffic Analyst',
            email: user?.email || 'analyst@traffic.ai'
          },
          start_location: startLoc,
          destination: destLoc,
          prediction_date: predDate,
          prediction_time: predTime,
          forecast_15days: forecastDays,
          report_ref: refId
        })
      });

      if (pdfRes.ok) {
        const blob = await pdfRes.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = reportName;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(url);
      } else {
        generateClientPdf(reportName, refId, forecastDays);
      }

      if (user) {
        await addDoc(collection(db, 'reports'), {
          ownerId: user.uid,
          reportName,
          generationDate: new Date().toISOString(),
          reportReference: refId,
          startLocation: startLoc.slice(0, 256),
          destination: destLoc.slice(0, 256),
          createdAt: new Date().toISOString()
        });
        fetchReports();
      }

      setStatusMessage('Executive PDF Report successfully generated and downloaded.');
    } catch (err: any) {
      console.warn('PDF download error:', err);
      generateClientPdf(reportName, refId, []);
      setStatusMessage('PDF report generated locally and downloaded.');
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  const generateClientPdf = (filename: string, refId: string, forecastDays: any[]) => {
    const docPdf = new jsPDF();
    docPdf.setFontSize(16);
    docPdf.setTextColor(15, 23, 42);
    docPdf.text('FUTURE TRAFFIC PREDICTION & CONGESTION REPORT', 14, 20);

    docPdf.setFontSize(10);
    docPdf.setTextColor(2, 132, 199);
    docPdf.text(`Reference ID: ${refId} | Date: ${predDate}`, 14, 28);

    docPdf.setFontSize(10);
    docPdf.setTextColor(51, 65, 85);
    docPdf.text(`User: ${userProfile?.fullName || 'Analyst'} (${user?.email || ''})`, 14, 36);
    docPdf.text(`Route: ${startLoc} -> ${destLoc}`, 14, 42);

    const rows = forecastDays.length > 0
      ? forecastDays.map((d: any) => [
          d.date,
          d.day_of_week,
          `${Math.round(d.predicted_vehicle_count)}`,
          `${d.predicted_speed_kmh} km/h`,
          `${d.congestion_percentage}%`,
          d.congestion_level
        ])
      : [['No live rows fetched', '-', '-', '-', '-', '-']];

    autoTable(docPdf, {
      startY: 48,
      head: [['Date', 'Day', 'Vehicles (est)', 'Avg Speed', 'Congestion %', 'Category']],
      body: rows,
      theme: 'grid',
      headStyles: { fillColor: [15, 23, 42] }
    });

    docPdf.save(filename);
  };

  const handleDownloadCsv = async () => {
    setIsDownloadingCsv(true);
    setStatusMessage(null);
    setErrorMessage(null);
    try {
      const fcRes = await apiFetch('/api/forecast-15day', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          start_location: startLoc,
          destination: destLoc,
          start_date: predDate,
          prediction_time: predTime
        })
      });
      if (!fcRes.ok) throw new Error(`Forecast API returned HTTP ${fcRes.status}`);
      const fcData = await fcRes.json();

      const csvRes = await apiFetch('/api/report/export-csv', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ forecast_15days: fcData.forecast_days })
      });

      if (csvRes.ok) {
        const blob = await csvRes.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `traffic_prediction_15day_${predDate}.csv`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(url);
        setStatusMessage('CSV prediction dataset downloaded successfully.');
      } else {
        throw new Error(`CSV export failed (HTTP ${csvRes.status})`);
      }
    } catch (err: any) {
      console.warn('CSV export error:', err);
      setErrorMessage(err?.message || 'Unable to export CSV right now. Please try again.');
    } finally {
      setIsDownloadingCsv(false);
    }
  };

  const handleDeleteReport = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'reports', id));
      setReportList((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      console.warn('Delete report error:', err);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Top Banner */}
      <div className="ui-card rounded-2xl p-4 sm:p-6">
        <div className="flex items-center gap-2 text-cyan-700 dark:text-cyan-400 font-mono text-[10px] sm:text-xs font-semibold uppercase tracking-wider mb-1">
          <FileDown className="w-4 h-4" /> Comprehensive Executive Reports
        </div>
        <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100">Download Traffic Analysis Reports</h2>
        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
          Generate formal PDF reports complete with ML evaluation metrics, route comparisons, and 15-day forecasts, or export CSV datasets.
        </p>

        {/* Report Parameter Form */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mt-5 pt-4 border-t border-slate-200 dark:border-slate-800">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Starting Point</label>
            <input
              type="text"
              value={startLoc}
              onChange={(e) => setStartLoc(e.target.value)}
              className="w-full bg-navy-850 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Destination</label>
            <input
              type="text"
              value={destLoc}
              onChange={(e) => setDestLoc(e.target.value)}
              className="w-full bg-navy-850 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Prediction Date</label>
            <input
              type="date"
              value={predDate}
              onChange={(e) => setPredDate(e.target.value)}
              className="w-full bg-navy-850 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Prediction Time</label>
            <input
              type="text"
              value={predTime}
              onChange={(e) => setPredTime(e.target.value)}
              className="w-full bg-navy-850 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20"
            />
          </div>
        </div>

        {/* Download Buttons */}
        <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 mt-5">
          <button
            onClick={handleDownloadPdf}
            disabled={isDownloadingPdf}
            className="justify-center bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold px-4 py-2.5 rounded-xl text-xs transition-all shadow-glow-cyan flex items-center gap-2 disabled:opacity-50"
          >
            {isDownloadingPdf ? (
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
            ) : (
              <Download className="w-4 h-4" />
            )}
            <span>DOWNLOAD REPORT (PDF)</span>
          </button>

          <button
            onClick={handleDownloadCsv}
            disabled={isDownloadingCsv}
            className="justify-center bg-navy-850 hover:bg-navy-800 border border-slate-300 dark:border-slate-700 hover:border-cyan-500 text-slate-800 dark:text-slate-200 font-bold px-4 py-2.5 rounded-xl text-xs transition-all flex items-center gap-2 disabled:opacity-50"
          >
            {isDownloadingCsv ? (
              <span className="w-4 h-4 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin"></span>
            ) : (
              <Table className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
            )}
            <span>EXPORT CSV DATA</span>
          </button>
        </div>

        {errorMessage && (
          <div className="mt-4 p-3 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-500/40 text-red-700 dark:text-red-300 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {statusMessage && (
          <div className="mt-4 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-500/40 text-emerald-700 dark:text-emerald-300 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>{statusMessage}</span>
          </div>
        )}
      </div>

      {/* Previously Generated Reports Vault */}
      <div className="ui-card rounded-2xl p-4 sm:p-6 space-y-4">
        <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-2">
          <FileText className="w-4 h-4 text-blue-600 dark:text-blue-400" /> Previously Generated Reports (Cloud Firestore)
        </h3>

        {reportList.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400 rounded-xl bg-navy-850 border border-slate-200 dark:border-slate-800">
            No previously generated reports stored yet. Click &ldquo;DOWNLOAD REPORT (PDF)&rdquo; above to generate your first document.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left text-xs text-slate-700 dark:text-slate-300">
              <thead className="bg-navy-850 text-slate-500 dark:text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-2.5 px-3">Report Name</th>
                  <th className="py-2.5 px-3">Scope Route</th>
                  <th className="py-2.5 px-3">Reference ID</th>
                  <th className="py-2.5 px-3">Generation Date</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800 font-mono text-[11px]">
                {reportList.map((r) => (
                  <tr key={r.id} className="hover:bg-navy-850/80 transition-colors">
                    <td className="py-2.5 px-3 font-medium text-slate-900 dark:text-slate-100 font-sans">{r.reportName}</td>
                    <td className="py-2.5 px-3 font-sans text-slate-600 dark:text-slate-300">{r.startLocation} → {r.destination}</td>
                    <td className="py-2.5 px-3 text-cyan-700 dark:text-cyan-300">{r.reportReference}</td>
                    <td className="py-2.5 px-3 text-slate-500 dark:text-slate-400">{new Date(r.generationDate).toLocaleString()}</td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        onClick={() => handleDeleteReport(r.id)}
                        className="text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition-colors p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
