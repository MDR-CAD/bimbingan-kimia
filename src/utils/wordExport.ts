import {
  AlignmentType,
  BorderStyle,
  Document,
  ImageRun,
  Packer,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  VerticalAlign,
  WidthType,
  convertMillimetersToTwip,
} from 'docx';
import type { GuidanceJournal } from '../types/guidance';
import {
  computeFittedDimensions,
  dataUrlToUint8Array,
} from './imageUtils';
import {
  formatHariTanggal,
  formatIndonesianDateOnly,
  formatTimeRange,
} from './timeUtils';

const FONT_NAME = 'Times New Roman';

const BORDER_COLOR = '1E293B';

const TABLE_CELL_MARGINS = {
  top: 110,
  bottom: 110,
  left: 140,
  right: 140,
};

const NO_BORDER = {
  style: BorderStyle.NONE,
  size: 0,
  color: 'FFFFFF',
};

const ALL_NONE_BORDERS = {
  top: NO_BORDER,
  bottom: NO_BORDER,
  left: NO_BORDER,
  right: NO_BORDER,
  insideHorizontal: NO_BORDER,
  insideVertical: NO_BORDER,
};

function makeCellBorder(size = 6) {
  return {
    style: BorderStyle.SINGLE,
    size,
    color: BORDER_COLOR,
  };
}

function makeInfoRow(label: string, value: string): TableRow {
  return new TableRow({
    cantSplit: true,
    children: [
      new TableCell({
        width: { size: 2300, type: WidthType.DXA },
        borders: ALL_NONE_BORDERS,
        margins: { top: 45, bottom: 45, left: 0, right: 60 },
        children: [
          new Paragraph({
            children: [
              new TextRun({
                text: label,
                font: FONT_NAME,
                size: 22,
              }),
            ],
          }),
        ],
      }),
      new TableCell({
        width: { size: 280, type: WidthType.DXA },
        borders: ALL_NONE_BORDERS,
        margins: { top: 45, bottom: 45, left: 0, right: 40 },
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({
                text: ':',
                font: FONT_NAME,
                size: 22,
              }),
            ],
          }),
        ],
      }),
      new TableCell({
        width: { size: 7058, type: WidthType.DXA },
        borders: ALL_NONE_BORDERS,
        margins: { top: 45, bottom: 45, left: 40, right: 0 },
        children: [
          new Paragraph({
            children: [
              new TextRun({
                text: value || '-',
                font: FONT_NAME,
                size: 22,
                bold: label === 'Nama Siswa' || label === 'Guru Pembimbing',
              }),
            ],
          }),
        ],
      }),
    ],
  });
}

export async function exportJournalToWord(journal: GuidanceJournal): Promise<void> {
  const { identity, timeConfig, sessions } = journal;
  const children: (Paragraph | Table)[] = [];

  // 1. Kop Surat (Optional)
  if (identity.includeKop) {
    const kopTextParagraphs: Paragraph[] = [];

    if (identity.institution.trim()) {
      kopTextParagraphs.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { after: 40 },
          children: [
            new TextRun({
              text: identity.institution.toUpperCase(),
              font: FONT_NAME,
              size: 24, // 12pt
              bold: true,
            }),
          ],
        })
      );
    }

    if (identity.faculty.trim()) {
      kopTextParagraphs.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { after: 30 },
          children: [
            new TextRun({
              text: identity.faculty.toUpperCase(),
              font: FONT_NAME,
              size: 28, // 14pt
              bold: true,
            }),
          ],
        })
      );
    }

    if (identity.department.trim()) {
      kopTextParagraphs.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { after: 40 },
          children: [
            new TextRun({
              text: identity.department,
              font: FONT_NAME,
              size: 21, // 10.5pt
            }),
          ],
        })
      );
    }

    const doubleBottomBorder = {
      style: BorderStyle.DOUBLE,
      size: 12,
      color: BORDER_COLOR,
    };

    if (identity.logoDataUrl) {
      const targetSize = identity.logoSizePx ?? 72;
      const dims = await computeFittedDimensions(
        identity.logoDataUrl,
        targetSize
      );
      const imageBytes = dataUrlToUint8Array(identity.logoDataUrl);
      const logoRun = new ImageRun({
        type: 'png',
        data: imageBytes,
        transformation: {
          width: dims.width,
          height: dims.height,
        },
      });

      if ((identity.logoPosition ?? 'left') === 'left') {
        const logoCellWidth = Math.max(1350, Math.min(2200, Math.round(dims.width * 15 + 320)));
        const textCellWidth = 9638 - logoCellWidth;
        const kopCellBorders = {
          top: NO_BORDER,
          left: NO_BORDER,
          right: NO_BORDER,
          bottom: doubleBottomBorder,
        };

        children.push(
          new Table({
            width: { size: 9638, type: WidthType.DXA },
            borders: ALL_NONE_BORDERS,
            rows: [
              new TableRow({
                cantSplit: true,
                children: [
                  new TableCell({
                    width: { size: logoCellWidth, type: WidthType.DXA },
                    verticalAlign: VerticalAlign.CENTER,
                    borders: kopCellBorders,
                    margins: { top: 0, bottom: 120, left: 0, right: 120 },
                    children: [
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        children: [logoRun],
                      }),
                    ],
                  }),
                  new TableCell({
                    width: { size: textCellWidth, type: WidthType.DXA },
                    verticalAlign: VerticalAlign.CENTER,
                    borders: kopCellBorders,
                    margins: { top: 0, bottom: 120, left: 60, right: 0 },
                    children:
                      kopTextParagraphs.length > 0
                        ? kopTextParagraphs
                        : [new Paragraph({ children: [] })],
                  }),
                ],
              }),
            ],
          })
        );
      } else {
        // Logo di Atas Tengah
        children.push(
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 80 },
            children: [logoRun],
          })
        );
        children.push(...kopTextParagraphs);
        children.push(
          new Paragraph({
            spacing: { before: 0, after: 120 },
            border: {
              bottom: { ...doubleBottomBorder, space: 4 },
            },
            children: [],
          })
        );
      }
    } else if (kopTextParagraphs.length > 0) {
      children.push(...kopTextParagraphs);
      children.push(
        new Paragraph({
          spacing: { before: 0, after: 120 },
          border: {
            bottom: { ...doubleBottomBorder, space: 4 },
          },
          children: [],
        })
      );
    }
  }

  // 2. Judul Dokumen
  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: identity.includeKop ? 200 : 0, after: 60 },
      children: [
        new TextRun({
          text: (identity.documentTitle || 'JURNAL KEGIATAN BIMBINGAN SISWA').toUpperCase(),
          font: FONT_NAME,
          size: 26, // 13pt
          bold: true,
        }),
      ],
    })
  );

  if (identity.academicYear.trim()) {
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 220 },
        children: [
          new TextRun({
            text: `Tahun Pelajaran ${identity.academicYear}`,
            font: FONT_NAME,
            size: 21,
          }),
        ],
      })
    );
  }

  // 3. Blok Identitas Guru Pembimbing (Optional)
  if (identity.includeIdentityBlock) {
    const infoRows: TableRow[] = [
      makeInfoRow('Guru Pembimbing', identity.supervisorName),
      makeInfoRow('NIP / NUPTK', identity.supervisorId),
      makeInfoRow('Bidang / Program', identity.thesisTitle),
    ];

    children.push(
      new Table({
        width: { size: 9638, type: WidthType.DXA },
        borders: ALL_NONE_BORDERS,
        rows: infoRows,
      })
    );

    children.push(
      new Paragraph({
        spacing: { before: 120, after: 120 },
        children: [],
      })
    );
  }

  // 4. Tabel Utama Jurnal Bimbingan: NO | Hari / Tanggal | Materi | Waktu
  const colWidths = {
    no: 750,
    date: 2450,
    materi: 4238,
    waktu: 2200,
  };

  const cellBorder = makeCellBorder(6);
  const gridBorders = {
    top: cellBorder,
    bottom: cellBorder,
    left: cellBorder,
    right: cellBorder,
    insideHorizontal: cellBorder,
    insideVertical: cellBorder,
  };

  const headerCellShading = {
    type: ShadingType.CLEAR,
    color: 'auto',
    fill: 'E2E8F0',
  };

  const headerRow = new TableRow({
    tableHeader: true,
    cantSplit: true,
    children: [
      new TableCell({
        width: { size: colWidths.no, type: WidthType.DXA },
        verticalAlign: VerticalAlign.CENTER,
        shading: headerCellShading,
        margins: TABLE_CELL_MARGINS,
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({
                text: 'NO',
                font: FONT_NAME,
                size: 22,
                bold: true,
              }),
            ],
          }),
        ],
      }),
      new TableCell({
        width: { size: colWidths.date, type: WidthType.DXA },
        verticalAlign: VerticalAlign.CENTER,
        shading: headerCellShading,
        margins: TABLE_CELL_MARGINS,
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({
                text: 'Hari / Tanggal',
                font: FONT_NAME,
                size: 22,
                bold: true,
              }),
            ],
          }),
        ],
      }),
      new TableCell({
        width: { size: colWidths.materi, type: WidthType.DXA },
        verticalAlign: VerticalAlign.CENTER,
        shading: headerCellShading,
        margins: TABLE_CELL_MARGINS,
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({
                text: 'Materi Bimbingan',
                font: FONT_NAME,
                size: 22,
                bold: true,
              }),
            ],
          }),
        ],
      }),
      new TableCell({
        width: { size: colWidths.waktu, type: WidthType.DXA },
        verticalAlign: VerticalAlign.CENTER,
        shading: headerCellShading,
        margins: TABLE_CELL_MARGINS,
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({
                text: 'Waktu',
                font: FONT_NAME,
                size: 22,
                bold: true,
              }),
            ],
          }),
        ],
      }),
    ],
  });

  const dataRows = sessions.map((session, idx) => {
    const hariTanggal = formatHariTanggal(session.date, timeConfig.dateFormat);
    const waktu = formatTimeRange(
      session.startTime,
      session.durationMinutes,
      timeConfig.timezone,
      timeConfig.includeDurationInWord
    );

    const materiLines = (session.materi || '-').split('\n');

    return new TableRow({
      cantSplit: true,
      children: [
        new TableCell({
          width: { size: colWidths.no, type: WidthType.DXA },
          verticalAlign: VerticalAlign.TOP,
          margins: TABLE_CELL_MARGINS,
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [
                new TextRun({
                  text: String(idx + 1),
                  font: FONT_NAME,
                  size: 21,
                }),
              ],
            }),
          ],
        }),
        new TableCell({
          width: { size: colWidths.date, type: WidthType.DXA },
          verticalAlign: VerticalAlign.TOP,
          margins: TABLE_CELL_MARGINS,
          children: [
            new Paragraph({
              alignment: AlignmentType.LEFT,
              children: [
                new TextRun({
                  text: hariTanggal,
                  font: FONT_NAME,
                  size: 21,
                }),
              ],
            }),
          ],
        }),
        new TableCell({
          width: { size: colWidths.materi, type: WidthType.DXA },
          verticalAlign: VerticalAlign.TOP,
          margins: TABLE_CELL_MARGINS,
          children: materiLines.map(
            (line) =>
              new Paragraph({
                alignment: AlignmentType.LEFT,
                spacing: { after: 40 },
                children: [
                  new TextRun({
                    text: line,
                    font: FONT_NAME,
                    size: 21,
                  }),
                ],
              })
          ),
        }),
        new TableCell({
          width: { size: colWidths.waktu, type: WidthType.DXA },
          verticalAlign: VerticalAlign.TOP,
          margins: TABLE_CELL_MARGINS,
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [
                new TextRun({
                  text: waktu,
                  font: FONT_NAME,
                  size: 21,
                }),
              ],
            }),
          ],
        }),
      ],
    });
  });

  if (dataRows.length === 0) {
    dataRows.push(
      new TableRow({
        cantSplit: true,
        children: [
          new TableCell({
            columnSpan: 4,
            margins: TABLE_CELL_MARGINS,
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: 'Belum ada data sesi bimbingan.',
                    font: FONT_NAME,
                    size: 21,
                    italics: true,
                  }),
                ],
              }),
            ],
          }),
        ],
      })
    );
  }

  children.push(
    new Table({
      width: { size: 9638, type: WidthType.DXA },
      borders: gridBorders,
      rows: [headerRow, ...dataRows],
    })
  );

  // 5. Blok Tanda Tangan (Optional)
  if (identity.includeSignatureBlock) {
    const formattedSignDate = formatIndonesianDateOnly(identity.signDate);
    const cityDateLine = [identity.city.trim(), formattedSignDate]
      .filter(Boolean)
      .join(', ');

    children.push(
      new Paragraph({
        spacing: { before: 360, after: 100 },
        children: [],
      })
    );

    children.push(
      new Table({
        width: { size: 9638, type: WidthType.DXA },
        borders: ALL_NONE_BORDERS,
        rows: [
          new TableRow({
            cantSplit: true,
            children: [
              new TableCell({
                width: { size: 5000, type: WidthType.DXA },
                borders: ALL_NONE_BORDERS,
                children: [new Paragraph({ children: [] })],
              }),
              new TableCell({
                width: { size: 4638, type: WidthType.DXA },
                borders: ALL_NONE_BORDERS,
                children: [
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    children: [
                      new TextRun({
                        text: cityDateLine || '...................., ....................',
                        font: FONT_NAME,
                        size: 21,
                      }),
                    ],
                  }),
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    spacing: { after: 900 },
                    children: [
                      new TextRun({
                        text: 'Guru Pembimbing',
                        font: FONT_NAME,
                        size: 21,
                      }),
                    ],
                  }),
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    children: [
                      new TextRun({
                        text: identity.supervisorName || '........................................',
                        font: FONT_NAME,
                        size: 21,
                        bold: true,
                        underline: {},
                      }),
                    ],
                  }),
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    children: [
                      new TextRun({
                        text: identity.supervisorId
                          ? `NIP/NUPTK. ${identity.supervisorId}`
                          : 'NIP/NUPTK. ............................',
                        font: FONT_NAME,
                        size: 20,
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),
        ],
      })
    );
  }

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            size: {
              width: convertMillimetersToTwip(210),
              height: convertMillimetersToTwip(297),
            },
            margin: {
              top: convertMillimetersToTwip(20),
              right: convertMillimetersToTwip(20),
              bottom: convertMillimetersToTwip(20),
              left: convertMillimetersToTwip(20),
            },
          },
        },
        children,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const safeName = (identity.supervisorName || journal.name || 'Jurnal_Bimbingan')
    .trim()
    .replace(/[^a-zA-Z0-9\s_-]/g, '')
    .replace(/\s+/g, '_');

  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `Jurnal_Bimbingan_${safeName || 'Dokumen'}.docx`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
