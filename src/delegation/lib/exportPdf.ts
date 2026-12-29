import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  DecisionExample,
  evaluatePlacement,
  RUNG_ORDER,
  RungId,
} from './delegation';

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export function exportDecisionsToPdf(decisions: DecisionExample[]): void {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'pt',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 36;

  // Header band matching the ocean-teal palette
  doc.setFillColor(...hexToRgb('#015B69'));
  doc.rect(0, 0, pageWidth, 84, 'F');
  doc.setFillColor(...hexToRgb('#7DE3D8'));
  doc.rect(0, 81, pageWidth, 3, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text('Delegation Ladder — Decision Register', marginX, 38);

  doc.setTextColor(194, 250, 244);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  const dateLabel = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  doc.text(
    `Generated ${dateLabel}  ·  ${decisions.length} decisions scored by consequence and reversibility`,
    marginX,
    58,
  );

  const scored = decisions.map((decision) => ({
    decision,
    placement: evaluatePlacement(
      decision.consequence,
      decision.reversibility,
      decision.legitimacyOverride,
    ),
  }));

  // Compact four-rung summary strip
  const stripY = 100;
  const stripGap = 10;
  const cardWidth = (pageWidth - marginX * 2 - stripGap * 3) / 4;

  RUNG_ORDER.forEach((rung, idx) => {
    const count = scored.filter((s) => s.placement.rung.id === rung.id).length;
    const x = marginX + idx * (cardWidth + stripGap);

    doc.setFillColor(...hexToRgb(rung.bgHex));
    doc.roundedRect(x, stripY, cardWidth, 40, 5, 5, 'F');

    doc.setTextColor(...hexToRgb(rung.textHex));
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.text(rung.label, x + 12, stripY + 18);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.text(`${count} ${count === 1 ? 'decision' : 'decisions'}`, x + 12, stripY + 31);
  });

  const rungByRow: RungId[] = scored.map((s) => s.placement.rung.id);

  const bodyRows = scored.map(({ decision, placement }) => {
    const overrideNote = decision.legitimacyOverride ? ' (Legitimacy override)' : '';
    return [
      `${decision.title}\n${decision.summary}`,
      decision.domain,
      decision.accountableOwner || 'Unassigned',
      `${placement.consequenceLabel} / ${placement.reversibilityLabel}${overrideNote}`,
      placement.rung.label,
      `${placement.reasoning}\nSafeguard: ${placement.safeguardNote}`,
    ];
  });

  autoTable(doc, {
    startY: 156,
    margin: { left: marginX, right: marginX, bottom: 38 },
    head: [
      [
        'Decision & Context',
        'Domain',
        'Accountable Owner',
        'Levers (C / R)',
        'Rung',
        'Reasoning & Safeguard',
      ],
    ],
    body: bodyRows,
    theme: 'grid',
    styles: {
      font: 'helvetica',
      fontSize: 8.2,
      cellPadding: 7,
      textColor: [6, 52, 60],
      lineColor: [204, 232, 230],
      lineWidth: 0.5,
      valign: 'top',
      overflow: 'linebreak',
    },
    headStyles: {
      fillColor: hexToRgb('#064E54'),
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8.3,
      cellPadding: 8,
    },
    alternateRowStyles: {
      fillColor: [242, 250, 249],
    },
    columnStyles: {
      0: { cellWidth: 162 },
      1: { cellWidth: 78 },
      2: { cellWidth: 98 },
      3: { cellWidth: 92 },
      4: { cellWidth: 78, fontStyle: 'bold', halign: 'center' },
      5: { cellWidth: 'auto' },
    },
    didParseCell: (data) => {
      if (data.section === 'body' && data.column.index === 4) {
        const rId = rungByRow[data.row.index];
        const rung = RUNG_ORDER.find((r) => r.id === rId);
        if (rung) {
          data.cell.styles.fillColor = hexToRgb(rung.bgHex);
          data.cell.styles.textColor = hexToRgb(rung.textHex);
          data.cell.styles.valign = 'middle';
        }
      }
    },
    didDrawPage: () => {
      doc.setDrawColor(204, 232, 230);
      doc.setLineWidth(0.5);
      doc.line(marginX, pageHeight - 28, pageWidth - marginX, pageHeight - 28);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(6, 78, 84);
      doc.text(
        'Delegation Ladder  ·  Assist / Recommend / Execute / Never-delegate',
        marginX,
        pageHeight - 15,
      );
    },
  });

  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(6, 78, 84);
    doc.text(`Page ${p} of ${totalPages}`, pageWidth - marginX, pageHeight - 15, {
      align: 'right',
    });
  }

  doc.save('delegation-ladder-decisions.pdf');
}
