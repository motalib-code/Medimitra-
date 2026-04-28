import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { PoolClient } from 'pg';
import { format } from 'date-fns';

interface SymptomLog {
  id: string;
  symptomType: string;
  severity: number;
  condition: string;
  notes?: string;
  createdAt: Date;
}

interface Medication {
  name: string;
  dosage: string;
  unit: string;
  frequency: string;
}

interface MoodLog {
  mood_score: number;
  created_at: Date;
}

export class PDFService {
  /**
   * Generate comprehensive health report PDF for patient
   */
  static async generateHealthReport(
    userId: string,
    userName: string,
    client: PoolClient
  ): Promise<Buffer> {
    const doc = new jsPDF();
    let yPosition = 20;

    // Header Section
    doc.setTextColor(20, 184, 166); // Teal color
    doc.setFontSize(24);
    doc.text('MediMitra Health Report', 20, yPosition);

    doc.setTextColor(100, 100, 100);
    doc.setFontSize(11);
    yPosition += 10;
    doc.text(`Patient: ${userName}`, 20, yPosition);
    yPosition += 5;
    doc.text(`Generated: ${format(new Date(), 'PPpp')}`, 20, yPosition);
    yPosition += 5;
    doc.text(`Report ID: ${userId.substring(0, 8)}`, 20, yPosition);
    yPosition += 15;

    // Medications Section
    try {
      const medRes = await client.query(
        `SELECT name, dosage, unit, frequency FROM medications 
         WHERE user_id = $1 AND deleted_at IS NULL`,
        [userId]
      );

      if (medRes.rows.length > 0) {
        doc.setTextColor(20, 184, 166);
        doc.setFontSize(14);
        doc.text('Current Medications', 20, yPosition);
        yPosition += 8;

        const medTable = medRes.rows.map((med) => [
          med.name,
          `${med.dosage} ${med.unit}`,
          med.frequency,
        ]);

        (doc as any).autoTable({
          startY: yPosition,
          head: [['Medication', 'Dosage', 'Frequency']],
          body: medTable,
          headStyles: { fillColor: [20, 184, 166], textColor: 255 },
          alternateRowStyles: { fillColor: [240, 250, 250] },
          margin: { left: 20, right: 20 },
        });

        yPosition = (doc as any).lastAutoTable.finalY + 10;
      }
    } catch (error) {
      console.error('Error fetching medications for PDF:', error);
    }

    // Symptom Logs Section
    try {
      const sympRes = await client.query(
        `SELECT id, symptom_type, severity, condition, notes, created_at 
         FROM symptom_logs 
         WHERE user_id = $1 
         ORDER BY created_at DESC 
         LIMIT 30`,
        [userId]
      );

      if (sympRes.rows.length > 0) {
        if (yPosition > 250) {
          doc.addPage();
          yPosition = 20;
        }

        doc.setTextColor(20, 184, 166);
        doc.setFontSize(14);
        doc.text('Recent Symptom Logs', 20, yPosition);
        yPosition += 8;

        const sympTable = sympRes.rows.map((log) => [
          format(new Date(log.created_at), 'MMM dd, yyyy'),
          log.symptom_type,
          log.severity.toString(),
          log.condition,
          log.notes ? log.notes.substring(0, 20) + '...' : '-',
        ]);

        (doc as any).autoTable({
          startY: yPosition,
          head: [['Date', 'Symptom', 'Severity', 'Condition', 'Notes']],
          body: sympTable,
          headStyles: { fillColor: [20, 184, 166], textColor: 255 },
          alternateRowStyles: { fillColor: [240, 250, 250] },
          margin: { left: 20, right: 20 },
          columnStyles: {
            0: { cellWidth: 30 },
            1: { cellWidth: 30 },
            2: { cellWidth: 20 },
            3: { cellWidth: 30 },
            4: { cellWidth: 40 },
          },
        });

        yPosition = (doc as any).lastAutoTable.finalY + 10;
      }
    } catch (error) {
      console.error('Error fetching symptoms for PDF:', error);
    }

    // Mood Summary Section
    try {
      const moodRes = await client.query(
        `SELECT AVG(mood_score) as avg_mood, 
                MAX(mood_score) as max_mood, 
                MIN(mood_score) as min_mood,
                COUNT(*) as total_checkins
         FROM mood_logs 
         WHERE user_id = $1 
         AND created_at >= NOW() - INTERVAL '30 days'`,
        [userId]
      );

      const moodData = moodRes.rows[0];

      if (yPosition > 250) {
        doc.addPage();
        yPosition = 20;
      }

      doc.setTextColor(20, 184, 166);
      doc.setFontSize(14);
      doc.text('30-Day Mood Summary', 20, yPosition);
      yPosition += 8;

      doc.setTextColor(80, 80, 80);
      doc.setFontSize(11);
      doc.text(`Average Mood Score: ${(moodData.avg_mood || 0).toFixed(1)}/5`, 20, yPosition);
      yPosition += 5;
      doc.text(`Highest: ${moodData.max_mood || 'N/A'}/5`, 20, yPosition);
      yPosition += 5;
      doc.text(`Lowest: ${moodData.min_mood || 'N/A'}/5`, 20, yPosition);
      yPosition += 5;
      doc.text(`Total Check-ins: ${moodData.total_checkins || 0}`, 20, yPosition);
      yPosition += 15;
    } catch (error) {
      console.error('Error fetching mood data for PDF:', error);
    }

    // Adherence Summary
    try {
      const adherRes = await client.query(
        `SELECT 
         COUNT(CASE WHEN status = 'taken' THEN 1 END) as taken,
         COUNT(CASE WHEN status = 'missed' THEN 1 END) as missed,
         COUNT(CASE WHEN status = 'snoozed' THEN 1 END) as snoozed,
         COUNT(*) as total
         FROM adherence_logs 
         WHERE user_id = $1 
         AND created_at >= NOW() - INTERVAL '7 days'`,
        [userId]
      );

      const adherData = adherRes.rows[0];
      const adherencePercentage =
        adherData.total > 0
          ? ((adherData.taken / adherData.total) * 100).toFixed(1)
          : 0;

      if (yPosition > 250) {
        doc.addPage();
        yPosition = 20;
      }

      doc.setTextColor(20, 184, 166);
      doc.setFontSize(14);
      doc.text('7-Day Medication Adherence', 20, yPosition);
      yPosition += 8;

      doc.setTextColor(80, 80, 80);
      doc.setFontSize(11);
      doc.text(`Adherence Rate: ${adherencePercentage}%`, 20, yPosition);
      yPosition += 5;
      doc.text(`Doses Taken: ${adherData.taken}`, 20, yPosition);
      yPosition += 5;
      doc.text(`Doses Missed: ${adherData.missed}`, 20, yPosition);
      yPosition += 5;
      doc.text(`Doses Snoozed: ${adherData.snoozed}`, 20, yPosition);
      yPosition += 15;
    } catch (error) {
      console.error('Error fetching adherence data for PDF:', error);
    }

    // Footer
    const pageCount = (doc as any).internal.pages.length - 1;
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setTextColor(150, 150, 150);
      doc.setFontSize(9);
      doc.text(
        `Page ${i} of ${pageCount}`,
        doc.internal.pageSize.getWidth() / 2,
        doc.internal.pageSize.getHeight() - 10,
        { align: 'center' }
      );
    }

    // DPDPA Disclaimer
    doc.addPage();
    doc.setTextColor(20, 184, 166);
    doc.setFontSize(14);
    doc.text('Data Privacy & Compliance', 20, 20);

    doc.setTextColor(80, 80, 80);
    doc.setFontSize(10);
    const disclaimerText = `This report contains confidential health information protected under the Digital Personal Data Protection Act, 2023 (DPDPA) and other applicable privacy laws. 

The data in this report:
• Is personal and confidential
• Should not be shared with unauthorized persons
• Is intended only for the patient and authorized healthcare providers
• May be subject to legal privilege

For questions about your data or privacy practices, please contact MediMitra Support.

Unauthorized access, use, or disclosure of this information may result in legal consequences.

© 2025 MediMitra Health Technologies. All rights reserved.`;

    doc.text(disclaimerText, 20, 40, { maxWidth: 170, align: 'left' });

    // Return PDF as buffer
    return Buffer.from(doc.output('arraybuffer'));
  }

  /**
   * Generate symptom-specific export report
   */
  static async generateSymptomReport(
    userId: string,
    userName: string,
    days: number = 30,
    client: PoolClient
  ): Promise<Buffer> {
    const doc = new jsPDF();
    let yPosition = 20;

    // Header
    doc.setTextColor(20, 184, 166);
    doc.setFontSize(22);
    doc.text('Symptom Tracking Report', 20, yPosition);

    doc.setTextColor(100, 100, 100);
    doc.setFontSize(10);
    yPosition += 8;
    doc.text(`Patient: ${userName} | Period: Last ${days} days | Generated: ${format(new Date(), 'PPp')}`, 20, yPosition);
    yPosition += 12;

    // Fetch symptoms
    const sympRes = await client.query(
      `SELECT symptom_type, severity, condition, notes, created_at 
       FROM symptom_logs 
       WHERE user_id = $1 
       AND created_at >= NOW() - INTERVAL '${days} days'
       ORDER BY created_at DESC`,
      [userId]
    );

    if (sympRes.rows.length === 0) {
      doc.setTextColor(150, 150, 150);
      doc.setFontSize(11);
      doc.text('No symptom data recorded in this period.', 20, yPosition);
    } else {
      const table = sympRes.rows.map((log) => [
        format(new Date(log.created_at), 'MMM dd, HH:mm'),
        log.symptom_type,
        log.severity.toString(),
        log.condition,
        log.notes || '-',
      ]);

      (doc as any).autoTable({
        startY: yPosition,
        head: [['Date & Time', 'Symptom', 'Severity', 'Condition', 'Notes']],
        body: table,
        headStyles: { fillColor: [20, 184, 166], textColor: 255, fontStyle: 'bold' },
        alternateRowStyles: { fillColor: [245, 250, 250] },
        margin: { left: 20, right: 20 },
        columnStyles: {
          0: { cellWidth: 35 },
          1: { cellWidth: 30 },
          2: { cellWidth: 20 },
          3: { cellWidth: 35 },
          4: { cellWidth: 50 },
        },
      });

      yPosition = (doc as any).lastAutoTable.finalY + 15;

      // Severity Distribution
      const severityGroups = sympRes.rows.reduce(
        (acc, log) => {
          acc[log.severity] = (acc[log.severity] || 0) + 1;
          return acc;
        },
        {} as Record<number, number>
      );

      if (yPosition > 240) {
        doc.addPage();
        yPosition = 20;
      }

      doc.setTextColor(20, 184, 166);
      doc.setFontSize(12);
      doc.text('Severity Distribution', 20, yPosition);
      yPosition += 8;

      doc.setTextColor(80, 80, 80);
      doc.setFontSize(10);
      Object.entries(severityGroups).forEach(([severity, count]) => {
        const label =
          parseInt(severity) <= 3
            ? 'Mild'
            : parseInt(severity) <= 6
              ? 'Moderate'
              : 'Severe';
        doc.text(`${severity}/10 (${label}): ${count} occurrences`, 20, yPosition);
        yPosition += 5;
      });
    }

    // Add footer with page numbers
    const pageCount = (doc as any).internal.pages.length - 1;
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setTextColor(150, 150, 150);
      doc.setFontSize(9);
      doc.text(
        `Page ${i} of ${pageCount}`,
        doc.internal.pageSize.getWidth() / 2,
        doc.internal.pageSize.getHeight() - 10,
        { align: 'center' }
      );
    }

    return Buffer.from(doc.output('arraybuffer'));
  }

  /**
   * Generate medication adherence calendar
   */
  static async generateAdherenceReport(
    userId: string,
    userName: string,
    client: PoolClient
  ): Promise<Buffer> {
    const doc = new jsPDF('l'); // landscape
    let yPosition = 20;

    // Header
    doc.setTextColor(20, 184, 166);
    doc.setFontSize(22);
    doc.text('30-Day Medication Adherence Report', 20, yPosition);

    doc.setTextColor(100, 100, 100);
    doc.setFontSize(10);
    yPosition += 8;
    doc.text(
      `Patient: ${userName} | Period: Last 30 days | Generated: ${format(new Date(), 'PPp')}`,
      20,
      yPosition
    );
    yPosition += 12;

    // Fetch adherence data
    const adherRes = await client.query(
      `SELECT 
       DATE(logged_at) as date,
       status,
       COUNT(*) as count
       FROM adherence_logs 
       WHERE user_id = $1 
       AND logged_at >= NOW() - INTERVAL '30 days'
       GROUP BY DATE(logged_at), status
       ORDER BY date DESC`,
      [userId]
    );

    // Create calendar grid
    const adherenceMap = new Map<string, Record<string, number>>();
    adherRes.rows.forEach((row) => {
      const dateStr = format(new Date(row.date), 'yyyy-MM-dd');
      if (!adherenceMap.has(dateStr)) {
        adherenceMap.set(dateStr, { taken: 0, missed: 0, snoozed: 0 });
      }
      adherenceMap.get(dateStr)![row.status] = row.count;
    });

    // Calculate stats
    const stats = {
      total: 0,
      taken: 0,
      missed: 0,
      snoozed: 0,
    };

    adherRes.rows.forEach((row) => {
      stats.total += row.count;
      stats[row.status] += row.count;
    });

    const adherencePercentage =
      stats.total > 0 ? ((stats.taken / stats.total) * 100).toFixed(1) : 0;

    // Display stats
    doc.setTextColor(20, 184, 166);
    doc.setFontSize(12);
    doc.text('Adherence Summary', 20, yPosition);
    yPosition += 6;

    const statsTable = [
      [`Adherence Rate: ${adherencePercentage}%`],
      [`Doses Taken: ${stats.taken}`],
      [`Doses Missed: ${stats.missed}`],
      [`Total Doses: ${stats.total}`],
    ];

    (doc as any).autoTable({
      startY: yPosition,
      body: statsTable,
      theme: 'plain',
      margin: { left: 20 },
      columnStyles: { 0: { textColor: [80, 80, 80] } },
    });

    yPosition = (doc as any).lastAutoTable.finalY + 10;

    // Legend
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text('Status Legend:', 20, yPosition);
    yPosition += 5;

    doc.setFillColor(34, 197, 94); // Green for taken
    doc.rect(20, yPosition - 2, 3, 3, 'F');
    doc.text('Taken', 25, yPosition);

    doc.setFillColor(239, 68, 68); // Red for missed
    doc.rect(80, yPosition - 2, 3, 3, 'F');
    doc.text('Missed', 85, yPosition);

    doc.setFillColor(251, 191, 36); // Yellow for snoozed
    doc.rect(140, yPosition - 2, 3, 3, 'F');
    doc.text('Snoozed', 145, yPosition);

    // Add footer
    const pageCount = (doc as any).internal.pages.length - 1;
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setTextColor(150, 150, 150);
      doc.setFontSize(9);
      doc.text(
        `Page ${i} of ${pageCount}`,
        doc.internal.pageSize.getWidth() / 2,
        doc.internal.pageSize.getHeight() - 10,
        { align: 'center' }
      );
    }

    return Buffer.from(doc.output('arraybuffer'));
  }
}

// Augment jsPDF with autoTable
declare module 'jspdf' {
  interface jsPDF {
    autoTable: any;
    lastAutoTable: any;
  }
}
