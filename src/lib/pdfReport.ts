import { jsPDF } from 'jspdf';
import { ALL_TICKET_STUBS, UNITS } from '../content/units';
import { ticketStatus } from './progress';
import type { AppState } from '../types/curriculum';

const PAGE_W = 210;
const PAGE_H = 297;
const MARGIN = 15;
const CONTENT_W = PAGE_W - MARGIN * 2; // 180mm
const FOOTER_Y = PAGE_H - 10;
const MAX_Y = PAGE_H - 18;

const COLOR_ACCENT: [number, number, number] = [59, 61, 168]; // #3B3DA8
const COLOR_TEXT: [number, number, number] = [21, 33, 29]; // #15211D
const COLOR_MUTED: [number, number, number] = [74, 89, 84]; // #4A5954
const COLOR_PAPER: [number, number, number] = [238, 242, 241]; // #EEF2F1
const COLOR_BORDER: [number, number, number] = [207, 216, 213]; // #CFD8D5
const COLOR_ALT_ROW: [number, number, number] = [247, 249, 248];
const COLOR_OK: [number, number, number] = [23, 102, 63]; // #17663F
const COLOR_OK_BG: [number, number, number] = [228, 243, 234];
const COLOR_WARN: [number, number, number] = [125, 74, 0]; // #7D4A00
const COLOR_WARN_BG: [number, number, number] = [255, 243, 217];

function safePdfText(value: string): string {
  // Keep text strictly within printable WinAnsi / ASCII so PDF viewers never show garbled glyphs
  return value
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2192/g, '->')
    .replace(/\u2022/g, '*')
    .replace(/\u00b7/g, '|')
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, '');
}

function formatDate(iso?: string): string {
  if (!iso) return '-';
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '-';
    return d.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return '-';
  }
}

export async function generateProgressPdf(state: AppState): Promise<string> {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  const totalTickets = ALL_TICKET_STUBS.length;
  const completedTickets = ALL_TICKET_STUBS.filter((t) => state.tickets[t.id]?.completed);
  const completedCount = completedTickets.length;
  const overallPct = Math.round((completedCount / totalTickets) * 100);
  const totalHintsUsed = ALL_TICKET_STUBS.reduce(
    (sum, t) => sum + (state.tickets[t.id]?.hintsUnlocked ?? 0),
    0,
  );
  const solutionsViewed = ALL_TICKET_STUBS.filter(
    (t) => state.tickets[t.id]?.solutionViewed,
  ).length;
  const unitsDone = UNITS.filter((u) =>
    u.tickets.every((t) => state.tickets[t.id]?.completed),
  ).length;

  const studentName = safePdfText(state.studentName.trim() || 'Not entered');
  const rollNumber = safePdfText(state.rollNumber.trim() || 'Not entered');
  const generatedAt = safePdfText(
    new Date().toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }),
  );

  // Subtle continuation page header helper
  const drawContinuationHeader = () => {
    doc.setFillColor(...COLOR_ACCENT);
    doc.rect(0, 0, PAGE_W, 2.5, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(...COLOR_TEXT);
    doc.text('FlaskPath - Practice Progress Report', MARGIN, 10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...COLOR_MUTED);
    doc.text(`${studentName}  |  Roll: ${rollNumber}`, PAGE_W - MARGIN, 10, { align: 'right' });
    doc.setDrawColor(...COLOR_BORDER);
    doc.setLineWidth(0.3);
    doc.line(MARGIN, 12.5, PAGE_W - MARGIN, 12.5);
  };

  let y = 0;

  // ========== PAGE 1 HEADER BANNER ==========
  doc.setFillColor(...COLOR_ACCENT);
  doc.rect(0, 0, PAGE_W, 33, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('FlaskPath Practice Progress Report', MARGIN, 13.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text('Web Development Using Python (SBCAI2TT203AMI)  |  BCA (AI) - Semester II', MARGIN, 20.5);
  doc.setFontSize(9);
  doc.setTextColor(252, 235, 230);
  doc.text('G H Raisoni Skilltech University, Nagpur', MARGIN, 26.5);

  // Small pill badge on top right
  doc.setFillColor(255, 255, 255);
  doc.roundedRect(PAGE_W - MARGIN - 36, 9, 36, 13, 2, 2, 'F');
  doc.setTextColor(...COLOR_ACCENT);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(`${completedCount} / ${totalTickets}`, PAGE_W - MARGIN - 18, 15.5, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(...COLOR_MUTED);
  doc.text('TICKETS DONE', PAGE_W - MARGIN - 18, 20, { align: 'center' });

  y = 40;

  // ========== STUDENT DETAILS & SUMMARY CARD ==========
  doc.setFillColor(...COLOR_PAPER);
  doc.setDrawColor(...COLOR_BORDER);
  doc.setLineWidth(0.35);
  doc.roundedRect(MARGIN, y, CONTENT_W, 30, 2, 2, 'FD');

  // Left column: Student info
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...COLOR_MUTED);
  doc.text('STUDENT DETAILS', MARGIN + 5, y + 6.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(...COLOR_MUTED);
  doc.text('Name:', MARGIN + 5, y + 13);
  doc.text('Roll No.:', MARGIN + 5, y + 19);
  doc.text('Generated:', MARGIN + 5, y + 25);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...COLOR_TEXT);
  doc.text(doc.splitTextToSize(studentName, 74)[0], MARGIN + 26, y + 13);
  doc.text(doc.splitTextToSize(rollNumber, 74)[0], MARGIN + 26, y + 19);
  doc.setFont('helvetica', 'normal');
  doc.text(generatedAt, MARGIN + 26, y + 25);

  // Vertical divider
  const midX = MARGIN + 106;
  doc.setDrawColor(...COLOR_BORDER);
  doc.line(midX, y + 4.5, midX, y + 25.5);

  // Right column: Overall metrics + progress bar
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...COLOR_MUTED);
  doc.text('OVERALL PROGRESS', midX + 5, y + 6.5);

  doc.setFontSize(13);
  doc.setTextColor(...COLOR_ACCENT);
  doc.text(`${overallPct}%`, midX + 5, y + 13.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...COLOR_MUTED);
  doc.text(`(${unitsDone}/4 units fully done)`, midX + 20, y + 13.5);

  // Progress bar
  const barX = midX + 5;
  const barY = y + 16;
  const barW = 63;
  doc.setFillColor(223, 230, 227);
  doc.roundedRect(barX, barY, barW, 3.8, 1.8, 1.8, 'F');
  if (overallPct > 0) {
    doc.setFillColor(...COLOR_ACCENT);
    doc.roundedRect(barX, barY, Math.max(3.5, (barW * overallPct) / 100), 3.8, 1.8, 1.8, 'F');
  }

  doc.setFontSize(8.2);
  doc.setTextColor(...COLOR_TEXT);
  doc.text(`Hints opened: ${totalHintsUsed}   |   Solutions viewed: ${solutionsViewed}`, barX, y + 25);

  y += 35.5;

  // ========== DISCLAIMER BANNER ==========
  doc.setFillColor(...COLOR_WARN_BG);
  doc.setDrawColor(229, 190, 115);
  doc.setLineWidth(0.3);
  doc.roundedRect(MARGIN, y, CONTENT_W, 11.5, 1.5, 1.5, 'FD');
  doc.setFillColor(...COLOR_WARN);
  doc.rect(MARGIN, y, 2, 11.5, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...COLOR_WARN);
  doc.text('IMPORTANT NOTE: ', MARGIN + 5, y + 4.8);
  doc.setFont('helvetica', 'normal');
  doc.text(
    'This report records self-reported browser practice only. Official lab marks are awarded',
    MARGIN + 32.5,
    y + 4.8,
  );
  doc.text('by the faculty member after practical verification and viva voce.', MARGIN + 5, y + 9);

  y += 18;

  // ========== UNIT-WISE SUMMARY TABLE ==========
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...COLOR_TEXT);
  doc.text('1. Unit-Wise Progress Summary', MARGIN, y);
  y += 3.5;

  const sumCols = {
    unit: MARGIN,
    hours: MARGIN + 108,
    done: MARGIN + 128,
    bar: MARGIN + 150,
  };

  // Header row
  doc.setFillColor(...COLOR_TEXT);
  doc.rect(MARGIN, y, CONTENT_W, 7.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(255, 255, 255);
  doc.text('Unit & Syllabus Title', sumCols.unit + 3, y + 5.1);
  doc.text('Hours', sumCols.hours + 9, y + 5.1, { align: 'center' });
  doc.text('Completed', sumCols.done + 10, y + 5.1, { align: 'center' });
  doc.text('Progress', sumCols.bar + 13, y + 5.1, { align: 'center' });
  y += 7.5;

  UNITS.forEach((unit, idx) => {
    const done = unit.tickets.filter((t) => state.tickets[t.id]?.completed).length;
    const total = unit.tickets.length;
    const pct = Math.round((done / total) * 100);
    const rowH = 8.8;

    if (idx % 2 === 1) {
      doc.setFillColor(...COLOR_ALT_ROW);
      doc.rect(MARGIN, y, CONTENT_W, rowH, 'F');
    }
    doc.setDrawColor(...COLOR_BORDER);
    doc.setLineWidth(0.25);
    doc.rect(MARGIN, y, CONTENT_W, rowH, 'S');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(...COLOR_TEXT);
    const unitTitle = safePdfText(`${unit.roman}: ${unit.title}`);
    doc.text(doc.splitTextToSize(unitTitle, 102)[0], sumCols.unit + 3, y + 5.7);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...COLOR_MUTED);
    doc.text(`${unit.hours} hrs`, sumCols.hours + 9, y + 5.7, { align: 'center' });

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...(done === total ? COLOR_OK : COLOR_TEXT));
    doc.text(`${done} / ${total}`, sumCols.done + 10, y + 5.7, { align: 'center' });

    // Mini bar + percentage
    const miniX = sumCols.bar + 1;
    doc.setFillColor(223, 230, 227);
    doc.roundedRect(miniX, y + 3, 15, 2.8, 1.2, 1.2, 'F');
    if (pct > 0) {
      doc.setFillColor(...(done === total ? COLOR_OK : COLOR_ACCENT));
      doc.roundedRect(miniX, y + 3, Math.max(2.2, (15 * pct) / 100), 2.8, 1.2, 1.2, 'F');
    }
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...COLOR_TEXT);
    doc.text(`${pct}%`, miniX + 27, y + 5.6, { align: 'right' });

    y += rowH;
  });

  y += 10;

  // ========== DETAILED TICKET CHECKLIST ==========
  const ensureSpace = (needed: number, redrawTableHeader = false) => {
    if (y + needed <= MAX_Y) return;
    doc.addPage();
    drawContinuationHeader();
    y = 18;
    if (redrawTableHeader) drawDetailTableHeader();
  };

  const dCols = {
    id: MARGIN,
    title: MARGIN + 15,
    status: MARGIN + 114,
    hints: MARGIN + 141,
    date: MARGIN + 154,
  };

  const drawDetailTableHeader = () => {
    doc.setFillColor(...COLOR_TEXT);
    doc.rect(MARGIN, y, CONTENT_W, 7, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(255, 255, 255);
    doc.text('ID', dCols.id + 2.5, y + 4.8);
    doc.text('Practical Ticket', dCols.title + 2, y + 4.8);
    doc.text('Status', dCols.status + 12.5, y + 4.8, { align: 'center' });
    doc.text('Hints', dCols.hints + 6.5, y + 4.8, { align: 'center' });
    doc.text('Completed On', dCols.date + 13, y + 4.8, { align: 'center' });
    y += 7;
  };

  ensureSpace(26);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...COLOR_TEXT);
  doc.text('2. Detailed Ticket Practice Log', MARGIN, y);
  y += 3.5;
  drawDetailTableHeader();

  for (const unit of UNITS) {
    ensureSpace(16, true);
    // Unit sub-header band
    doc.setFillColor(...COLOR_PAPER);
    doc.setDrawColor(...COLOR_BORDER);
    doc.setLineWidth(0.25);
    doc.rect(MARGIN, y, CONTENT_W, 6.8, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    doc.setTextColor(...COLOR_ACCENT);
    doc.text(safePdfText(`${unit.roman} - ${unit.title}`), MARGIN + 2.5, y + 4.7);
    y += 6.8;

    unit.tickets.forEach((ticket, idx) => {
      ensureSpace(7.5, true);
      const prog = state.tickets[ticket.id];
      const isDone = Boolean(prog?.completed);
      const isStarted = ticketStatus(state, ticket.id) === 'started';
      const rowH = 7;

      if (idx % 2 === 1) {
        doc.setFillColor(...COLOR_ALT_ROW);
        doc.rect(MARGIN, y, CONTENT_W, rowH, 'F');
      }
      doc.setDrawColor(...COLOR_BORDER);
      doc.setLineWidth(0.2);
      doc.rect(MARGIN, y, CONTENT_W, rowH, 'S');

      // ID
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(...COLOR_MUTED);
      doc.text(ticket.id, dCols.id + 2.5, y + 4.7);

      // Title (+ Bug Clinic suffix)
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.2);
      doc.setTextColor(...COLOR_TEXT);
      const label = safePdfText(
        ticket.isBugClinic ? `${ticket.title} [Bug Clinic]` : ticket.title,
      );
      doc.text(doc.splitTextToSize(label, 96)[0], dCols.title + 2, y + 4.7);

      // Status pill
      if (isDone) {
        doc.setFillColor(...COLOR_OK_BG);
        doc.roundedRect(dCols.status + 2, y + 1.3, 21, 4.4, 1.2, 1.2, 'F');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.1);
        doc.setTextColor(...COLOR_OK);
        doc.text('Completed', dCols.status + 12.5, y + 4.5, { align: 'center' });
      } else if (isStarted) {
        doc.setFillColor(...COLOR_WARN_BG);
        doc.roundedRect(dCols.status + 2, y + 1.3, 21, 4.4, 1.2, 1.2, 'F');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.1);
        doc.setTextColor(...COLOR_WARN);
        doc.text('In Progress', dCols.status + 12.5, y + 4.5, { align: 'center' });
      } else {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.4);
        doc.setTextColor(...COLOR_MUTED);
        doc.text('Not Started', dCols.status + 12.5, y + 4.5, { align: 'center' });
      }

      // Hints count
      const hints = prog?.hintsUnlocked ?? 0;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.8);
      doc.setTextColor(...COLOR_MUTED);
      doc.text(`${hints}/3`, dCols.hints + 6.5, y + 4.7, { align: 'center' });

      // Date
      doc.setFontSize(7.5);
      doc.text(isDone ? formatDate(prog?.completedAt) : '-', dCols.date + 13, y + 4.7, {
        align: 'center',
      });

      y += rowH;
    });
  }

  // ========== FACULTY VERIFICATION & SIGN-OFF BLOCK ==========
  y += 9;
  ensureSpace(40);

  doc.setFillColor(...COLOR_PAPER);
  doc.setDrawColor(...COLOR_BORDER);
  doc.setLineWidth(0.35);
  doc.roundedRect(MARGIN, y, CONTENT_W, 34, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...COLOR_TEXT);
  doc.text('3. Faculty Lab Verification & Viva Sign-Off', MARGIN + 5, y + 6.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  doc.setTextColor(...COLOR_MUTED);
  doc.text('Remarks / Viva Notes:', MARGIN + 5, y + 13);
  doc.setDrawColor(160, 154, 142);
  doc.setLineWidth(0.25);
  doc.line(MARGIN + 38, y + 13.5, PAGE_W - MARGIN - 5, y + 13.5);

  // Signature lines
  const sigY = y + 26.5;
  doc.line(MARGIN + 5, sigY, MARGIN + 58, sigY);
  doc.line(MARGIN + 68, sigY, MARGIN + 121, sigY);
  doc.line(MARGIN + 131, sigY, PAGE_W - MARGIN - 5, sigY);

  doc.setFontSize(7.6);
  doc.setTextColor(...COLOR_MUTED);
  doc.text('Student Signature', MARGIN + 31.5, sigY + 4.2, { align: 'center' });
  doc.text('Faculty Signature', MARGIN + 94.5, sigY + 4.2, { align: 'center' });
  doc.text('Verification Date', MARGIN + 153, sigY + 4.2, { align: 'center' });

  // ========== FOOTER ON EVERY PAGE ==========
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setDrawColor(...COLOR_BORDER);
    doc.setLineWidth(0.25);
    doc.line(MARGIN, FOOTER_Y - 4.5, PAGE_W - MARGIN, FOOTER_Y - 4.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(...COLOR_MUTED);
    doc.text(
      'FlaskPath - Self-Reported Practice Report  |  SBCAI2TT203AMI  |  G H Raisoni Skilltech University',
      MARGIN,
      FOOTER_Y,
    );
    doc.text(`Page ${p} of ${totalPages}`, PAGE_W - MARGIN, FOOTER_Y, { align: 'right' });
  }

  const slug = (state.rollNumber.trim() || state.studentName.trim() || 'student')
    .replace(/[^a-zA-Z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 32);
  const filename = `FlaskPath-Report-${slug || 'student'}.pdf`;
  const blob = doc.output('blob');
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  return filename;
}
