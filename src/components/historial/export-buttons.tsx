'use client';

import { Download } from 'lucide-react';

export interface ExportRow {
  fecha: string;
  calorias: number;
  carbos_netos: number;
  proteina: number;
  deficit: number;
  pasos: number;
  agua_ml: number;
  cumplimiento: number;
  peso: number | null;
}

export function ExportButtons({ rows }: { rows: ExportRow[] }) {
  function downloadCSV() {
    const headers = ['fecha', 'calorias', 'carbos_netos', 'proteina', 'deficit', 'pasos', 'agua_ml', 'cumplimiento', 'peso'];
    const lines = [headers.join(',')];
    for (const r of rows) {
      lines.push([r.fecha, r.calorias, r.carbos_netos, r.proteina, r.deficit, r.pasos, r.agua_ml, r.cumplimiento, r.peso ?? ''].join(','));
    }
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ketofit-historial-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function printPDF() {
    window.print();
  }

  return (
    <div className="flex gap-2">
      <button onClick={downloadCSV} className="btn-ghost text-xs"><Download className="h-3.5 w-3.5" /> CSV</button>
      <button onClick={printPDF} className="btn-ghost text-xs"><Download className="h-3.5 w-3.5" /> PDF</button>
    </div>
  );
}
