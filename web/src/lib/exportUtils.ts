import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

export interface PdfSummaryItem {
  label: string;
  value: string;
}

export interface TablePdfOptions {
  filename: string;
  title: string;
  subtitle?: string;
  summary?: PdfSummaryItem[];
  headers: string[];
  rows: Array<Array<string | number>>;
  footerNote?: string;
}

export interface ReceiptPdfOptions {
  filename: string;
  title: string;
  subtitle?: string;
  badge?: string;
  highlightLabel?: string;
  highlightValue?: string;
  fields: Array<{ label: string; value: string }>;
  notes?: string;
  footerNote?: string;
}

type UnknownRecord = Record<string, unknown>;

function asRecord(value: object | null | undefined): UnknownRecord {
  return (value ?? {}) as UnknownRecord;
}

function toPdfSafeText(value: unknown): string {
  if (value === null || value === undefined || value === '') return '-';
  return String(value)
    .replace(/₹/g, 'INR ')
    .replace(/•/g, ' - ')
    .replace(/[^\x20-\x7E\r\n]/g, ' ')
    .trim() || '-';
}

function escapeCsvCell(value: unknown): string {
  if (value === null || value === undefined) return '""';
  const str = String(value).replace(/\r?\n/g, ' ');
  return `"${str.replace(/"/g, '""')}"`;
}

function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatDateValue(value: unknown): string {
  if (!value) return '-';
  const parsed = new Date(String(value));
  if (Number.isNaN(parsed.getTime())) return String(value);
  return parsed.toLocaleString();
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Generates and downloads an RFC-4180 CSV file with UTF-8 BOM so all values open cleanly in Excel/Sheets.
 */
export function downloadCsvFile(
  filename: string,
  headers: string[],
  rows: Array<Array<unknown>>
): void {
  const headerLine = headers.map((h) => escapeCsvCell(h)).join(',');
  const dataLines = rows.map((row) => row.map((cell) => escapeCsvCell(cell)).join(','));
  const csvContent = '\uFEFF' + [headerLine, ...dataLines].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  triggerBlobDownload(blob, filename.endsWith('.csv') ? filename : `${filename}.csv`);
}

/**
 * Generates and downloads an Excel-compatible spreadsheet (.xls) containing structured rows.
 */
export function downloadExcelFile(
  filename: string,
  sheetName: string,
  headers: string[],
  rows: Array<Array<unknown>>
): void {
  const thead = `<tr>${headers.map((h) => `<th>${escapeHtml(h)}</th>`).join('')}</tr>`;
  const tbody = rows
    .map((row) => `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join('')}</tr>`)
    .join('');

  const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<title>${escapeHtml(sheetName)}</title>
</head>
<body>
<table border="1">
<thead>${thead}</thead>
<tbody>${tbody}</tbody>
</table>
</body>
</html>`;

  const blob = new Blob(['\uFEFF' + html], { type: 'application/vnd.ms-excel;charset=utf-8;' });
  const targetName = filename.replace(/\.(xlsx|xls)$/i, '') + '.xls';
  triggerBlobDownload(blob, targetName);
}

function drawPdfHeader(doc: jsPDF, title: string, subtitle?: string, badge?: string): number {
  const pageWidth = doc.internal.pageSize.getWidth();

  doc.setFillColor(5, 150, 105);
  doc.rect(0, 0, pageWidth, 28, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text(toPdfSafeText(title), 14, 13);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(
    toPdfSafeText(subtitle || 'ReCircle Waste Recycling & Sustainability Platform'),
    14,
    21
  );

  if (badge) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.text(toPdfSafeText(badge).toUpperCase(), pageWidth - 14, 13, { align: 'right' });
  }

  doc.setTextColor(39, 39, 42);
  return 36;
}

function addPdfFooters(doc: jsPDF, footerNote?: string): void {
  const totalPages = doc.getNumberOfPages();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const generatedLabel = `Generated ${new Date().toLocaleString()} | ReCircle Platform`;

  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(113, 113, 122);
    doc.text(toPdfSafeText(footerNote || generatedLabel), 14, pageHeight - 10);
    doc.text(`Page ${i} of ${totalPages}`, pageWidth - 14, pageHeight - 10, { align: 'right' });
  }
}

/**
 * Generates and saves a multi-row tabular PDF report using jsPDF + jspdf-autotable.
 */
export function downloadTablePdf(options: TablePdfOptions): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  let cursorY = drawPdfHeader(doc, options.title, options.subtitle, 'OFFICIAL REPORT');

  if (options.summary && options.summary.length > 0) {
    const summaryRows = options.summary.map((item) => [
      toPdfSafeText(item.label),
      toPdfSafeText(item.value),
    ]);
    autoTable(doc, {
      startY: cursorY,
      head: [['Metric', 'Value']],
      body: summaryRows,
      theme: 'grid',
      headStyles: { fillColor: [24, 24, 27], textColor: 255, fontSize: 9 },
      styles: { fontSize: 9, cellPadding: 2.5 },
      columnStyles: { 0: { fontStyle: 'bold', cellWidth: 65 } },
      margin: { left: 14, right: 14 },
    });
    const lastTable = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable;
    cursorY = (lastTable?.finalY ?? cursorY) + 8;
  }

  const safeBody =
    options.rows.length > 0
      ? options.rows.map((row) => row.map((cell) => toPdfSafeText(cell)))
      : [[`No records available`, ...options.headers.slice(1).map(() => '-')]];

  autoTable(doc, {
    startY: cursorY,
    head: [options.headers.map((h) => toPdfSafeText(h))],
    body: safeBody,
    theme: 'striped',
    headStyles: { fillColor: [5, 150, 105], textColor: 255, fontSize: 8.5, fontStyle: 'bold' },
    styles: { fontSize: 8, cellPadding: 2.5, overflow: 'linebreak' },
    margin: { left: 14, right: 14, bottom: 18 },
  });

  addPdfFooters(doc, options.footerNote);
  const safeName = options.filename.endsWith('.pdf')
    ? options.filename
    : `${options.filename}.pdf`;
  doc.save(safeName);
}

/**
 * Generates and saves a single-document receipt, manifest, or certificate PDF.
 */
export function downloadReceiptPdf(options: ReceiptPdfOptions): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  let cursorY = drawPdfHeader(doc, options.title, options.subtitle, options.badge || 'VERIFIED');

  if (options.highlightLabel || options.highlightValue) {
    const pageWidth = doc.internal.pageSize.getWidth();
    doc.setFillColor(236, 253, 245);
    doc.setDrawColor(16, 185, 129);
    doc.roundedRect(14, cursorY, pageWidth - 28, 22, 2, 2, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(4, 120, 87);
    doc.text(toPdfSafeText(options.highlightLabel || 'Summary'), 19, cursorY + 7);

    doc.setFontSize(14);
    doc.setTextColor(24, 24, 27);
    doc.text(toPdfSafeText(options.highlightValue || '-'), 19, cursorY + 16);

    cursorY += 28;
  }

  autoTable(doc, {
    startY: cursorY,
    head: [['Field', 'Details']],
    body: options.fields.map((f) => [toPdfSafeText(f.label), toPdfSafeText(f.value)]),
    theme: 'grid',
    headStyles: { fillColor: [24, 24, 27], textColor: 255, fontSize: 9 },
    styles: { fontSize: 9, cellPadding: 3, overflow: 'linebreak' },
    columnStyles: { 0: { fontStyle: 'bold', cellWidth: 62 } },
    margin: { left: 14, right: 14 },
  });

  if (options.notes) {
    const lastTable = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable;
    const noteY = (lastTable?.finalY ?? cursorY) + 10;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(39, 39, 42);
    doc.text('Notes:', 14, noteY);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.text(toPdfSafeText(options.notes), 14, noteY + 5, { maxWidth: 180 });
  }

  addPdfFooters(doc, options.footerNote);
  const safeName = options.filename.endsWith('.pdf')
    ? options.filename
    : `${options.filename}.pdf`;
  doc.save(safeName);
}

export function exportListingsToCsv(listings: object[], filename?: string): void {
  const headers = [
    'Listing ID',
    'Title',
    'Category',
    'Weight (KG)',
    'Unit',
    'Reward Points',
    'Status',
    'Pickup Address',
    'City',
    'Latitude',
    'Longitude',
    'Created At',
  ];

  const rows = listings.map((raw) => {
    const l = asRecord(raw);
    const categoryObj = l.category as UnknownRecord | undefined;
    const categoryName = String(categoryObj?.name || l.category_name || 'Recyclable');
    return [
      l.id ?? '',
      l.title ?? '',
      categoryName,
      l.quantity_kg ?? 0,
      l.quantity_unit ?? 'kg',
      l.reward_points_earned ?? l.estimated_points ?? 0,
      l.status ?? '',
      l.pickup_address ?? '',
      l.pickup_city ?? '',
      l.pickup_latitude ?? l.latitude ?? '',
      l.pickup_longitude ?? l.longitude ?? '',
      formatDateValue(l.created_at),
    ];
  });

  downloadCsvFile(filename || `recircle_waste_listings_${Date.now()}.csv`, headers, rows);
}

export function exportAuditLogsToCsv(logs: object[], filename?: string): void {
  const headers = ['Log ID', 'Timestamp', 'Action', 'Actor', 'Target', 'Severity', 'Details'];

  const rows = logs.map((raw) => {
    const log = asRecord(raw);
    const targetText =
      log.target ||
      (log.target_type ? `${log.target_type}${log.target_id ? ` #${log.target_id}` : ''}` : '-');
    return [
      log.id ?? '',
      formatDateValue(log.timestamp || log.created_at),
      log.action ?? '',
      log.actor || log.user_email || (log.admin_id ? `Admin #${log.admin_id}` : 'System'),
      targetText,
      log.severity || 'INFO',
      log.details || log.description || log.note || '',
    ];
  });

  downloadCsvFile(filename || `recircle_audit_logs_${Date.now()}.csv`, headers, rows);
}

function buildTransactionRows(transactions: object[]): {
  headers: string[];
  rows: Array<Array<string | number>>;
  earnedPts: number;
  redeemedPts: number;
} {
  const headers = ['Transaction ID', 'Type', 'Points', 'INR Value', 'Status', 'Description', 'Date'];
  let earnedPts = 0;
  let redeemedPts = 0;

  const rows = transactions.map((raw) => {
    const tx = asRecord(raw);
    const pts = Number(tx.points ?? tx.amount ?? 0);
    const txType = String(tx.type || (pts >= 0 ? 'credit' : 'debit')).toLowerCase();
    if (txType === 'debit' || pts < 0) {
      redeemedPts += Math.abs(pts);
    } else {
      earnedPts += Math.abs(pts);
    }
    return [
      `#${tx.id ?? '-'}`,
      txType.toUpperCase(),
      pts,
      `INR ${(Math.abs(pts) * 0.01).toFixed(2)}`,
      String(tx.status || 'completed').toUpperCase(),
      String(tx.description || tx.reference_type || 'Wallet Settlement'),
      formatDateValue(tx.created_at || tx.timestamp),
    ];
  });

  return { headers, rows, earnedPts, redeemedPts };
}

export function exportTransactionsToCsv(transactions: object[], filename?: string): void {
  const { headers, rows } = buildTransactionRows(transactions);
  downloadCsvFile(filename || `recircle_transactions_${Date.now()}.csv`, headers, rows);
}

export function exportTransactionsToExcel(transactions: object[], filename?: string): void {
  const { headers, rows } = buildTransactionRows(transactions);
  downloadExcelFile(
    filename || `recircle_transactions_${Date.now()}.xls`,
    'ReCircle Transactions',
    headers,
    rows
  );
}

export function exportTransactionsToPdf(
  transactions: object[],
  options?: { title?: string; subtitle?: string; filename?: string }
): void {
  const { headers, rows, earnedPts, redeemedPts } = buildTransactionRows(transactions);
  downloadTablePdf({
    filename: options?.filename || `recircle_financial_statement_${Date.now()}.pdf`,
    title: options?.title || 'ReCircle Financial Statement & Ledger',
    subtitle: options?.subtitle || 'Audited Eco-Rewards & Payout Settlement Ledger',
    summary: [
      { label: 'Total Entries', value: String(transactions.length) },
      { label: 'Total Earned', value: `${earnedPts} PTS (INR ${(earnedPts * 0.01).toFixed(2)})` },
      { label: 'Total Redeemed', value: `${redeemedPts} PTS (INR ${(redeemedPts * 0.01).toFixed(2)})` },
    ],
    headers,
    rows,
  });
}

export function exportTransactionReceiptPdf(rawTransaction: object): void {
  const transaction = asRecord(rawTransaction);
  const pts = Number(transaction.points ?? transaction.amount ?? 0);
  downloadReceiptPdf({
    filename: `recircle_receipt_${transaction.id ?? Date.now()}.pdf`,
    title: 'ReCircle Official Financial Receipt',
    subtitle: `Transaction Reference #TX-${transaction.id ?? '0'}`,
    badge: String(transaction.status || 'SETTLED'),
    highlightLabel: 'Settlement Value',
    highlightValue: `${pts >= 0 ? '+' : ''}${pts} PTS (INR ${(Math.abs(pts) * 0.01).toFixed(2)})`,
    fields: [
      { label: 'Transaction ID', value: `#${transaction.id ?? '-'}` },
      { label: 'Entry Type', value: String(transaction.type || 'CREDIT').toUpperCase() },
      { label: 'Description', value: String(transaction.description || 'Pickup Settlement') },
      { label: 'Timestamp', value: formatDateValue(transaction.created_at || transaction.timestamp) },
      { label: 'Status', value: String(transaction.status || 'SETTLED').toUpperCase() },
      { label: 'Reference', value: String(transaction.reference_id || `TX-${transaction.id ?? '8840'}`) },
    ],
    footerNote: 'ReCircle Audited Escrow Ledger Receipt',
  });
}

export function exportWasteListingPdf(rawListing: object, rawPickup?: object | null): void {
  const listing = asRecord(rawListing);
  const pickup = asRecord(rawPickup);
  const categoryObj = listing.category as UnknownRecord | undefined;
  const factoryObj = pickup.factory as UnknownRecord | undefined;
  const lat = listing.pickup_latitude ?? listing.latitude;
  const lng = listing.pickup_longitude ?? listing.longitude;

  downloadReceiptPdf({
    filename: `recircle_listing_${listing.id ?? Date.now()}.pdf`,
    title: 'ReCircle Waste Listing Receipt',
    subtitle: `Listing ID #LST-${listing.id ?? '0'}`,
    badge: String(listing.status || 'ACTIVE'),
    highlightLabel: 'Material & Estimated Weight',
    highlightValue: `${listing.title || 'Recyclable Waste'} (${listing.quantity_kg ?? 0} ${listing.quantity_unit ?? 'kg'})`,
    fields: [
      { label: 'Listing ID', value: `#LST-${listing.id ?? '-'}` },
      { label: 'Category', value: String(categoryObj?.name || listing.category_name || 'Recyclable') },
      { label: 'Quantity', value: `${listing.quantity_kg ?? 0} ${listing.quantity_unit ?? 'kg'}` },
      { label: 'Reward Points', value: `${listing.reward_points_earned ?? listing.estimated_points ?? 0} PTS` },
      { label: 'Status', value: String(listing.status || 'active').toUpperCase() },
      { label: 'Pickup Address', value: String(listing.pickup_address || '-') },
      { label: 'City', value: String(listing.pickup_city || '-') },
      { label: 'GPS Coordinates', value: lat && lng ? `${lat}, ${lng}` : 'Not specified' },
      { label: 'Assigned Factory', value: String(factoryObj?.name || pickup.factory_name || 'Pending Dispatch') },
      { label: 'Created Date', value: formatDateValue(listing.created_at) },
    ],
    notes: listing.description ? String(listing.description) : undefined,
    footerNote: 'ReCircle Verified Recyclable Waste Manifest',
  });
}

export function exportPickupManifestPdf(
  rawPickup: object,
  mode: 'manifest' | 'receipt' | 'esg' = 'manifest'
): void {
  const pickup = asRecord(rawPickup);
  const listing = (pickup.listing || pickup.waste_listing || {}) as UnknownRecord;
  const factory = (pickup.factory || {}) as UnknownRecord;
  const driver = (pickup.driver || {}) as UnknownRecord;
  const weightKg = Number(pickup.actual_weight_kg ?? pickup.quantity_kg ?? listing.quantity_kg ?? 0);
  const co2Saved = Number((weightKg * 1.8).toFixed(2));
  const pointsEarned = Number(pickup.final_reward_points ?? pickup.reward_points ?? Math.round(weightKg * 150));

  const titleMap = {
    manifest: 'ReCircle Pickup Dispatch Manifest',
    receipt: 'ReCircle Pickup Collection Receipt',
    esg: 'ReCircle ESG Impact & Collection Manifest',
  };

  const fields: Array<{ label: string; value: string }> = [
    { label: 'Pickup Request ID', value: `#REQ-${pickup.id ?? '-'}` },
    { label: 'Waste Material', value: String(listing.category_name || listing.title || 'Recyclable Waste') },
    { label: 'Verified Weight', value: `${weightKg} KG` },
    { label: 'Status', value: String(pickup.status || 'scheduled').toUpperCase() },
    { label: 'Recycling Facility', value: String(pickup.factory_name || factory.name || 'Recycling Hub') },
    { label: 'Driver Name', value: String(pickup.driver_name || driver.name || 'Assigned Driver') },
    { label: 'Driver Phone', value: String(pickup.driver_phone || driver.phone || '-') },
    { label: 'Vehicle Number', value: String(pickup.vehicle_number || driver.vehicle_number || '-') },
    { label: 'Collection Address', value: String(listing.pickup_address || pickup.pickup_address || '-') },
    { label: 'Scheduled Date', value: String(pickup.scheduled_date || formatDateValue(pickup.created_at)) },
  ];

  if (mode === 'esg') {
    fields.push(
      { label: 'CO2 Offset Achieved', value: `${co2Saved} kg CO2e` },
      { label: 'Landfill Diverted', value: `${weightKg} KG` },
      { label: 'Eco-Points Issued', value: `+${pointsEarned} PTS` }
    );
  }

  downloadReceiptPdf({
    filename: `recircle_${mode}_REQ-${pickup.id ?? Date.now()}.pdf`,
    title: titleMap[mode],
    subtitle: `Pickup Lot #REQ-${pickup.id ?? '0'}`,
    badge: String(pickup.status || 'VERIFIED'),
    highlightLabel: mode === 'esg' ? 'Verified Carbon Offset & Rewards' : 'Verified Collection Weight',
    highlightValue: mode === 'esg' ? `${co2Saved} kg CO2 Saved | +${pointsEarned} PTS` : `${weightKg} KG`,
    fields,
    footerNote: 'ReCircle Circular Logistics & Scope 3 Traceability Record',
  });
}

export function exportWalletStatementPdf(
  rawWallet: object,
  rawUser: object | null | undefined,
  transactions: object[]
): void {
  const wallet = asRecord(rawWallet);
  const user = asRecord(rawUser);
  const balance = Number(wallet?.balance ?? user?.wallet_balance ?? 0);
  const points = Number(wallet?.points ?? user?.reward_points ?? 0);
  const { headers, rows } = buildTransactionRows(transactions);

  downloadTablePdf({
    filename: `recircle_wallet_statement_${Date.now()}.pdf`,
    title: 'ReCircle Green Wallet Statement',
    subtitle: `Account Holder: ${String(user?.name || user?.email || 'ReCircle Member')}`,
    summary: [
      { label: 'Cash Balance', value: `INR ${balance.toFixed(2)}` },
      { label: 'Eco-Points Balance', value: `${points} PTS` },
      { label: 'Total Transactions', value: String(transactions.length) },
    ],
    headers,
    rows,
    footerNote: 'ReCircle Green Wallet Digital Statement',
  });
}

export function exportEsgImpactPdf(
  rawWallet: object,
  rawUser: object | null | undefined,
  rawAnalytics: object,
  rawListings: object[],
  rawPickups: object[]
): void {
  const wallet = asRecord(rawWallet);
  const user = asRecord(rawUser);
  const analytics = asRecord(rawAnalytics);
  const listings = rawListings.map((item) => asRecord(item));
  const totalKg = Number(
    analytics?.total_weight_kg ??
      listings.reduce((sum, item) => sum + Number(item.quantity_kg || 0), 0)
  );
  const co2Saved = Number(analytics?.total_carbon_saved_kg ?? (totalKg * 1.8).toFixed(2));
  const points = Number(wallet?.points ?? user?.reward_points ?? 0);

  downloadReceiptPdf({
    filename: `recircle_esg_impact_report_${Date.now()}.pdf`,
    title: 'ReCircle ESG Sustainability Impact Report',
    subtitle: `Prepared for ${String(user?.name || user?.email || 'ReCircle Member')}`,
    badge: 'ISO SCOPE 3',
    highlightLabel: 'Cumulative Carbon Offset',
    highlightValue: `${co2Saved} kg CO2e Diverted`,
    fields: [
      { label: 'Member Name', value: String(user?.name || 'ReCircle Contributor') },
      { label: 'Member Email', value: String(user?.email || '-') },
      { label: 'Total Recycled Weight', value: `${totalKg.toFixed(2)} KG` },
      { label: 'CO2 Emissions Avoided', value: `${co2Saved} kg CO2e` },
      { label: 'Completed/Active Pickups', value: String(rawPickups.length) },
      { label: 'Waste Listings Logged', value: String(listings.length) },
      { label: 'Eco-Points Earned', value: `${points} PTS` },
    ],
    footerNote: 'ReCircle Scope 3 Circular Economy Impact Certificate',
  });
}
