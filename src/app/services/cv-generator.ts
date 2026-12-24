import {DOCUMENT, isPlatformBrowser} from '@angular/common';
import {Injectable, PLATFORM_ID, inject} from '@angular/core';
import {
  PORTFOLIO_PROJECTS,
  PROFILE_INFO,
  PROGRAMMING_LANGUAGES,
  TECHNOLOGIES,
  TRANSLATIONS,
} from '../data/portfolio.data';
import {Locale} from '../models/portfolio.model';

@Injectable({providedIn: 'root'})
export class CvGenerator {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly document = inject(DOCUMENT);

  download(locale: Locale): boolean {
    if (!isPlatformBrowser(this.platformId)) {
      return false;
    }

    const pdfBytes = this.buildPdfBytes(locale);
    const blob = new Blob([pdfBytes], {type: 'application/pdf'});
    const url = URL.createObjectURL(blob);

    const anchor = this.document.createElement('a');
    anchor.href = url;
    anchor.download =
      locale === 'fr'
        ? 'Benjamin-Ohandja-CV-FR.pdf'
        : 'Benjamin-Ohandja-CV-EN.pdf';
    anchor.rel = 'noopener';
    this.document.body.appendChild(anchor);
    anchor.click();
    this.document.body.removeChild(anchor);

    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    return true;
  }

  private buildPdfBytes(locale: Locale): ArrayBuffer {
    const t = TRANSLATIONS[locale];
    const isFr = locale === 'fr';

    const commands: string[] = [];
    const pageWidth = 595;
    const marginX = 48;
    const maxLineChars = 76;

    const addText = (
      text: string,
      x: number,
      y: number,
      size: number,
      font: 'F1' | 'F2' = 'F1',
      gray = 0.07,
    ) => {
      const safe = this.escapePdfText(this.toAsciiLatin(text));
      commands.push(
        `${gray.toFixed(2)} g BT /${font} ${size} Tf ${x} ${y} Td (${safe}) Tj ET`,
      );
    };

    const addRule = (y: number, width = 1) => {
      commands.push(
        `0.07 G ${width} w ${marginX} ${y} m ${pageWidth - marginX} ${y} l S`,
      );
    };

    // Border frame for a crisp editorial CV matching the portfolio aesthetic
    commands.push(
      `0.07 G 1.2 w 32 32 ${pageWidth - 64} 778 re S`,
    );

    let y = 760;
    addText(PROFILE_INFO.fullName.toUpperCase(), marginX, y, 20, 'F2', 0.07);
    y -= 24;
    addText(t.roleTitle, marginX, y, 13, 'F2', 0.25);
    y -= 20;
    addText(
      `${t.location}  |  ${PROFILE_INFO.email}  |  ${PROFILE_INFO.phoneDisplay}`,
      marginX,
      y,
      9,
      'F1',
      0.32,
    );
    y -= 14;
    addText(
      `GitHub: ${PROFILE_INFO.githubUrl}  |  LinkedIn: ${PROFILE_INFO.linkedinUrl}`,
      marginX,
      y,
      9,
      'F1',
      0.32,
    );

    y -= 16;
    addRule(y, 1.2);
    y -= 28;

    addText(isFr ? 'PROFIL' : 'SUMMARY', marginX, y, 11, 'F2', 0.07);
    y -= 18;
    for (const line of this.wrapText(t.tagline, maxLineChars)) {
      addText(line, marginX, y, 10, 'F1', 0.12);
      y -= 15;
    }

    y -= 14;
    addRule(y, 0.6);
    y -= 26;

    addText(
      isFr ? 'COMPETENCES TECHNIQUES' : 'TECHNICAL SKILLS',
      marginX,
      y,
      11,
      'F2',
      0.07,
    );
    y -= 18;
    const langs = PROGRAMMING_LANGUAGES.map((item) => item.label).join(', ');
    const techs = TECHNOLOGIES.map((item) => item.label).join(', ');
    addText(`${t.languagesHeading}: ${langs}`, marginX, y, 10, 'F1', 0.12);
    y -= 16;
    addText(`${t.technologiesHeading}: ${techs}`, marginX, y, 10, 'F1', 0.12);

    y -= 20;
    addRule(y, 0.6);
    y -= 26;

    addText(
      isFr ? 'PROJETS SELECTIONNES' : 'SELECTED PROJECTS',
      marginX,
      y,
      11,
      'F2',
      0.07,
    );
    y -= 22;

    for (const project of PORTFOLIO_PROJECTS) {
      addText(project.cardTitle[locale], marginX, y, 11, 'F2', 0.07);
      y -= 14;
      addText(project.cardStack, marginX, y, 9, 'F2', 0.35);
      y -= 15;
      for (const line of this.wrapText(
        project.fullDescription[locale],
        maxLineChars,
      )) {
        addText(line, marginX, y, 9.5, 'F1', 0.15);
        y -= 14;
      }
      if (project.url) {
        addText(project.url, marginX, y, 8.5, 'F1', 0.35);
        y -= 13;
      }
      y -= 14;
    }

    y = 64;
    addRule(y + 18, 0.6);
    addText(
      `${t.copyright} — ${isFr ? 'Genere depuis le portfolio' : 'Generated from portfolio'}`,
      marginX,
      y,
      8.5,
      'F1',
      0.4,
    );

    const streamContent = commands.join('\n');
    const encoder = new TextEncoder();

    const objects: string[] = [
      '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
      '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
      `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n`,
      '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Courier /Encoding /WinAnsiEncoding >>\nendobj\n',
      '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Courier-Bold /Encoding /WinAnsiEncoding >>\nendobj\n',
      `6 0 obj\n<< /Length ${streamContent.length} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
    ];

    let pdf = '%PDF-1.4\n';
    const offsets: number[] = [0];
    for (const obj of objects) {
      offsets.push(pdf.length);
      pdf += obj;
    }

    const xrefOffset = pdf.length;
    pdf += `xref\n0 ${objects.length + 1}\n`;
    pdf += '0000000000 65535 f \n';
    for (let i = 1; i < offsets.length; i += 1) {
      pdf += `${offsets[i].toString().padStart(10, '0')} 00000 n \n`;
    }
    pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

    return encoder.encode(pdf).buffer;
  }

  private wrapText(text: string, maxChars: number): string[] {
    const words = text.split(/\s+/);
    const lines: string[] = [];
    let current = '';

    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (candidate.length <= maxChars) {
        current = candidate;
      } else {
        if (current) {
          lines.push(current);
        }
        current = word;
      }
    }
    if (current) {
      lines.push(current);
    }
    return lines;
  }

  private toAsciiLatin(text: string): string {
    return text
      .replaceAll('\u2019', "'")
      .replaceAll('\u2018', "'")
      .replaceAll('\u2014', '-')
      .replaceAll('\u2013', '-')
      .replaceAll('\u00A9', '(c)')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^\x20-\x7E]/g, ' ');
  }

  private escapePdfText(text: string): string {
    return text
      .replaceAll('\\', '\\\\')
      .replaceAll('(', '\\(')
      .replaceAll(')', '\\)');
  }
}
