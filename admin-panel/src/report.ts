import {zipSync} from 'fflate';

type PlacementReport = {
  students: unknown[];
  applied: number;
  placements: {s: {n: string}; d: string; company: string; role: string; package: number; selectedOn: string}[];
  departmentRows: {d: string; students: number; applied: number; placed: number; rate: number; avg: string}[];
  rate: number;
  avg: string;
};

type Cell = {value: string | number; style?: number} | null;
type Sheet = {
  name: string;
  rows: Cell[][];
  widths: number[];
  merges: string[];
  freezeRow: number;
  filter?: string;
};

const xml = (value: string) => value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
const columnName = (column: number) => {
  let name = '';
  while (column > 0) {
    const remainder = (column - 1) % 26;
    name = String.fromCharCode(65 + remainder) + name;
    column = Math.floor((column - 1) / 26);
  }
  return name;
};
const cellXml = (cell: Cell, reference: string) => {
  if (!cell) return '';
  const style = cell.style === undefined ? '' : ` s="${cell.style}"`;
  if (typeof cell.value === 'number' && Number.isFinite(cell.value)) return `<c r="${reference}"${style}><v>${cell.value}</v></c>`;
  return `<c r="${reference}"${style} t="inlineStr"><is><t xml:space="preserve">${xml(String(cell.value))}</t></is></c>`;
};
const rowXml = (cells: Cell[], row: number, merges: string[]) => {
  const merged = (column: number) => merges.some(range => {
    const match = /^([A-Z]+)(\d+):([A-Z]+)(\d+)$/.exec(range);
    if (!match) return false;
    const first = match[1].split('').reduce((value, letter) => value * 26 + letter.charCodeAt(0) - 64, 0);
    const last = match[3].split('').reduce((value, letter) => value * 26 + letter.charCodeAt(0) - 64, 0);
    return Number(match[2]) === row && Number(match[4]) === row && column > first && column <= last;
  });
  const height = row === 1 ? ' ht="34" customHeight="1"' : [5, 9].includes(row) ? ' ht="25" customHeight="1"' : [6, 10].includes(row) ? ' ht="28" customHeight="1"' : '';
  const content = cells.map((cell, index) => merged(index + 1) ? '' : cellXml(cell, `${columnName(index + 1)}${row}`)).join('');
  return `<row r="${row}"${height}>${content}</row>`;
};

const stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<numFmts count="3"><numFmt numFmtId="164" formatCode="0&quot;%&quot;"/><numFmt numFmtId="165" formatCode="₹0.0&quot; LPA&quot;"/><numFmt numFmtId="166" formatCode="dd mmm yyyy"/></numFmts>
<fonts count="6">
<font><sz val="11"/><name val="Aptos"/><color rgb="FF243247"/></font>
<font><b/><sz val="20"/><name val="Aptos Display"/><color rgb="FFFFFFFF"/></font>
<font><sz val="10"/><name val="Aptos"/><color rgb="FF52647A"/></font>
<font><b/><sz val="10"/><name val="Aptos"/><color rgb="FFFFFFFF"/></font>
<font><b/><sz val="12"/><name val="Aptos"/><color rgb="FF173B65"/></font>
<font><b/><sz val="14"/><name val="Aptos"/><color rgb="FF173B65"/></font>
</fonts>
<fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF173B65"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFEAF2FB"/><bgColor indexed="64"/></patternFill></fill></fills>
<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left/><right/><top/><bottom style="thin"><color rgb="FFD7E1EC"/></bottom><diagonal/></border></borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="11">
<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
<xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="center"/></xf>
<xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0"/>
<xf numFmtId="0" fontId="4" fillId="3" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="center"/></xf>
<xf numFmtId="0" fontId="3" fillId="2" borderId="0" xfId="0" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyAlignment="1"><alignment vertical="center"/></xf>
<xf numFmtId="0" fontId="5" fillId="3" borderId="1" xfId="0" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
<xf numFmtId="164" fontId="0" fillId="0" borderId="1" xfId="0" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
<xf numFmtId="165" fontId="0" fillId="0" borderId="1" xfId="0" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
<xf numFmtId="166" fontId="0" fillId="0" borderId="1" xfId="0" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
</cellXfs>
<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
</styleSheet>`;

const worksheetXml = (sheet: Sheet) => {
  const maxColumn = sheet.widths.length;
  const maxRow = sheet.rows.length;
  const columns = sheet.widths.map((width, index) => `<col min="${index + 1}" max="${index + 1}" width="${width}" customWidth="1"/>`).join('');
  const rows = sheet.rows.map((row, index) => rowXml(row, index + 1, sheet.merges)).join('');
  const merges = sheet.merges.length ? `<mergeCells count="${sheet.merges.length}">${sheet.merges.map(ref => `<mergeCell ref="${ref}"/>`).join('')}</mergeCells>` : '';
  const filter = sheet.filter ? `<autoFilter ref="${sheet.filter}"/>` : '';
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<sheetViews><sheetView showGridLines="0" workbookViewId="0"><pane ySplit="${sheet.freezeRow}" topLeftCell="A${sheet.freezeRow + 1}" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft" activeCell="A${sheet.freezeRow + 1}" sqref="A${sheet.freezeRow + 1}"/></sheetView></sheetViews>
<sheetFormatPr defaultRowHeight="22"/><cols>${columns}</cols><sheetData>${rows}</sheetData>${filter}${merges}
<pageMargins left="0.3" right="0.3" top="0.5" bottom="0.5" header="0.2" footer="0.2"/>
</worksheet>`;
};

export function downloadPlacementReport(report: PlacementReport, organization: string, scope: string) {
  const generated = new Date();
  const generatedLabel = generated.toLocaleDateString('en-IN', {day: 'numeric', month: 'short', year: 'numeric'});
  const placements = report.placements.slice().sort((a, b) => a.d.localeCompare(b.d) || a.s.n.localeCompare(b.s.n));
  const departments: Sheet = {
    name: 'Summary',
    widths: [25, 16, 16, 16, 19, 22],
    freezeRow: 10,
    filter: `A10:F${Math.max(10, 10 + report.departmentRows.length)}`,
    merges: ['A1:F1', 'A2:F2', 'A3:F3', 'A4:F4', 'A5:F5', 'A9:F9'],
    rows: [
      [{value: 'Placement Outcomes', style: 1}],
      [{value: organization || 'CareerTrack', style: 2}],
      [{value: `Department scope: ${scope}`, style: 2}],
      [{value: `Generated: ${generatedLabel}`, style: 2}],
      [{value: 'At a glance', style: 3}],
      [
        {value: 'Total students', style: 4}, {value: 'Students applied', style: 4}, {value: 'Students placed', style: 4},
        {value: 'Placement rate', style: 4}, {value: 'Average package', style: 4}, {value: 'Departments', style: 4},
      ],
      [
        {value: report.students.length, style: 6}, {value: report.applied, style: 6}, {value: report.placements.length, style: 6},
        {value: report.rate, style: 8}, {value: report.avg === '—' ? '—' : Number(report.avg), style: report.avg === '—' ? 6 : 9},
        {value: report.departmentRows.length, style: 6},
      ],
      [],
      [{value: 'Department outcomes', style: 3}],
      [
        {value: 'Department', style: 4}, {value: 'Students', style: 4}, {value: 'Applied', style: 4},
        {value: 'Placed', style: 4}, {value: 'Placement rate', style: 4}, {value: 'Average package', style: 4},
      ],
      ...report.departmentRows.map(row => [
        {value: row.d, style: 5}, {value: row.students, style: 7}, {value: row.applied, style: 7},
        {value: row.placed, style: 7}, {value: row.rate, style: 8},
        {value: row.avg === '—' ? '—' : Number(row.avg), style: row.avg === '—' ? 5 : 9},
      ]),
    ],
  };
  const register: Sheet = {
    name: 'Placement Register',
    widths: [27, 24, 28, 30, 20, 19],
    freezeRow: 6,
    filter: `A6:F${Math.max(6, 6 + placements.length)}`,
    merges: ['A1:F1', 'A2:F2', 'A3:F3', 'A4:F4', ...(!placements.length ? ['A7:F7'] : [])],
    rows: [
      [{value: 'Confirmed Placements', style: 1}],
      [{value: organization || 'CareerTrack', style: 2}],
      [{value: `Department scope: ${scope}`, style: 2}],
      [{value: `Generated: ${generatedLabel}`, style: 2}],
      [{value: `Placement register · ${placements.length} students`, style: 3}],
      [
        {value: 'Student', style: 4}, {value: 'Department', style: 4}, {value: 'Company', style: 4},
        {value: 'Role', style: 4}, {value: 'Package', style: 4}, {value: 'Selected on', style: 4},
      ],
      ...(placements.length ? placements.map(row => {
        const selectedDate = row.selectedOn ? new Date(row.selectedOn) : null;
        const dateValue = selectedDate && !Number.isNaN(selectedDate.getTime())
          ? Math.floor((selectedDate.getTime() - Date.UTC(1899, 11, 30)) / 86400000)
          : null;
        return [
          {value: row.s.n, style: 5}, {value: row.d, style: 5}, {value: row.company, style: 5},
          {value: row.role, style: 5}, {value: row.package, style: 9},
          dateValue === null ? null : {value: dateValue, style: 10},
        ];
      }) : [[{value: 'No confirmed placement records for this scope.', style: 2}]]),
    ],
  };
  const sheets = [departments, register];
  const files: Record<string, Uint8Array> = {
    '[Content_Types].xml': strToBytes(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
<Default Extension="xml" ContentType="application/xml"/>
<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
<Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
</Types>`),
    '_rels/.rels': strToBytes(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`),
    'xl/workbook.xml': strToBytes(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
<bookViews><workbookView/></bookViews><sheets>${sheets.map((sheet, index) => `<sheet name="${xml(sheet.name)}" sheetId="${index + 1}" r:id="rId${index + 1}"/>`).join('')}</sheets>
</workbook>`),
    'xl/_rels/workbook.xml.rels': strToBytes(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/>
<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`),
    'xl/styles.xml': strToBytes(stylesXml),
    'xl/worksheets/sheet1.xml': strToBytes(worksheetXml(departments)),
    'xl/worksheets/sheet2.xml': strToBytes(worksheetXml(register)),
  };
  const bytes = zipSync(files, {level: 6});
  const url = URL.createObjectURL(new Blob([bytes], {type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));
  const anchor = document.createElement('a');
  anchor.href = url;
  const date = `${generated.getFullYear()}-${String(generated.getMonth() + 1).padStart(2, '0')}-${String(generated.getDate()).padStart(2, '0')}`;
  anchor.download = `placement-report-${date}.xlsx`;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function strToBytes(value: string) {
  return new TextEncoder().encode(value);
}
