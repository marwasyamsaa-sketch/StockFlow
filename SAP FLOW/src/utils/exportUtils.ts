export function exportToCSV(data: any[], filename: string) {
  if (data.length === 0) return;
  
  // Extract headers
  const headers = Object.keys(data[0]);
  
  // Create CSV rows
  const csvRows = [];
  csvRows.push(headers.join(','));
  
  for (const row of data) {
    const values = headers.map(header => {
      const val = row[header];
      // Escape strings containing quotes or commas
      if (typeof val === 'string') {
        const escaped = val.replace(/"/g, '""');
        return `"${escaped}"`;
      }
      if (val === null || val === undefined) {
        return '';
      }
      return val;
    });
    csvRows.push(values.join(','));
  }
  
  const csvContent = csvRows.join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function printInvoice(title: string, htmlContent: string) {
  const printWindow = window.open('', '_blank');
  if (!printWindow) return;
  printWindow.document.write(`
    <html>
      <head>
        <title>${title}</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700&display=swap');
          body {
            font-family: 'Plus Jakarta Sans', sans-serif;
            color: #111827;
            padding: 40px;
            background: #ffffff;
            margin: 0;
          }
          .invoice-container {
            max-width: 800px;
            margin: 0 auto;
          }
          .header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            border-bottom: 2px solid #ef4444; /* Erafone Red Accent */
            padding-bottom: 20px;
            margin-bottom: 30px;
          }
          .logo-area {
            display: flex;
            flex-direction: column;
          }
          .logo-title {
            font-size: 26px;
            font-weight: 800;
            color: #ef4444;
            letter-spacing: -0.5px;
          }
          .logo-sub {
            font-size: 12px;
            color: #4b5563;
            margin-top: 2px;
          }
          .doc-title {
            font-size: 20px;
            font-weight: 700;
            color: #111827;
            text-align: right;
          }
          .doc-number {
            font-size: 14px;
            color: #4b5563;
            margin-top: 5px;
          }
          .details-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 40px;
            margin-bottom: 30px;
            font-size: 14px;
            line-height: 1.5;
          }
          .details-block h4 {
            margin: 0 0 8px 0;
            color: #374151;
            font-size: 12px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            border-bottom: 1px solid #e5e7eb;
            padding-bottom: 4px;
          }
          .details-block p {
            margin: 0;
            color: #4b5563;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 20px;
            font-size: 14px;
          }
          th, td {
            padding: 12px;
            text-align: left;
            border-bottom: 1px solid #e5e7eb;
          }
          th {
            background-color: #f9fafb;
            color: #374151;
            font-weight: 600;
            text-transform: uppercase;
            font-size: 11px;
            letter-spacing: 0.5px;
          }
          .text-right {
            text-align: right;
          }
          .total-section {
            display: flex;
            justify-content: flex-end;
            margin-top: 20px;
            font-size: 14px;
          }
          .total-box {
            width: 250px;
            border-top: 2px solid #ef4444;
            padding-top: 10px;
          }
          .total-row {
            display: flex;
            justify-content: space-between;
            padding: 6px 0;
          }
          .total-row.grand {
            font-size: 16px;
            font-weight: 700;
            color: #111827;
          }
          .footer {
            margin-top: 60px;
            border-top: 1px dashed #d1d5db;
            padding-top: 20px;
            text-align: center;
            font-size: 11px;
            color: #6b7280;
          }
          .stamp {
            display: inline-block;
            border: 2px solid #10b981;
            color: #10b981;
            padding: 6px 12px;
            font-weight: 700;
            text-transform: uppercase;
            border-radius: 4px;
            transform: rotate(-5deg);
            margin-top: 15px;
            font-size: 12px;
          }
          @media print {
            body { padding: 0; }
            button { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="invoice-container">
          ${htmlContent}
        </div>
        <script>
          window.onload = function() {
            window.print();
            setTimeout(function() { window.close(); }, 500);
          };
        </script>
      </body>
    </html>
  `);
  printWindow.document.close();
}
