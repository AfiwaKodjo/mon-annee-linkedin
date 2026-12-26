import { ImportError } from './ImportError.js';

/**
 * Lit un fichier .xlsx dans le navigateur, sans bibliothèque.
 * Un .xlsx est un ZIP qui contient des fichiers XML : on ouvre le ZIP,
 * puis on lit chaque feuille.
 *
 * @param {ArrayBuffer} buffer contenu du fichier
 * @returns {Promise<string[][][]>} feuilles > lignes > cellules (en texte)
 */
export async function readXlsx(buffer) {
  if (typeof DecompressionStream === 'undefined') throw new ImportError('old-browser');
  try {
    return await readSheets(buffer);
  } catch (error) {
    if (error instanceof ImportError) throw error;
    throw new ImportError('damaged'); // ZIP coupé, compression ou XML illisible
  }
}

async function readSheets(buffer) {
  const zip = openZip(buffer);
  const sharedStrings = zip.has('xl/sharedStrings.xml')
    ? elements(await zip.xml('xl/sharedStrings.xml'), 'si').map(textOf)
    : [];

  const sheetNames = zip.names()
    .filter((name) => /^xl\/worksheets\/sheet\d+\.xml$/.test(name))
    .sort((a, b) => sheetNumber(a) - sheetNumber(b));
  if (!sheetNames.length) throw new ImportError('not-excel'); // un autre ZIP : archive, .docx...

  const sheets = [];
  for (const name of sheetNames) {
    const rows = elements(await zip.xml(name), 'row');
    sheets.push(rows.map((row) => readRow(row, sharedStrings)));
  }
  return sheets;
}

/* ---------- XML ---------- */

const elements = (node, tag) => [...node.getElementsByTagNameNS('*', tag)];
const textOf = (node) => elements(node, 't').map((t) => t.textContent).join('');
const sheetNumber = (name) => Number(name.match(/(\d+)\.xml/)[1]);

function readRow(row, sharedStrings) {
  const cells = [];
  elements(row, 'c').forEach((cell, position) => {
    const letters = (cell.getAttribute('r') || '').replace(/\d/g, '');
    const column = letters ? columnIndex(letters) : position;
    cells[column] = readCell(cell, sharedStrings);
  });
  return Array.from(cells, (value) => (value ?? '').trim());
}

function readCell(cell, sharedStrings) {
  const type = cell.getAttribute('t');
  const value = elements(cell, 'v')[0]?.textContent ?? '';
  if (type === 's') return sharedStrings[Number(value)];
  if (type === 'inlineStr') return textOf(cell);
  return value;
}

/** « A » → 0, « B » → 1, « AA » → 26 */
function columnIndex(letters) {
  return [...letters].reduce((total, letter) => total * 26 + letter.charCodeAt(0) - 64, 0) - 1;
}

/* ---------- ZIP ---------- */

const END_OF_ZIP = 0x06054b50;

function openZip(buffer) {
  const view = new DataView(buffer);
  const bytes = new Uint8Array(buffer);
  const decoder = new TextDecoder();
  const entries = new Map();

  let end = buffer.byteLength - 22;
  while (end >= 0 && view.getUint32(end, true) !== END_OF_ZIP) end--;
  if (end < 0) throw new ImportError('damaged');

  let position = view.getUint32(end + 16, true);
  for (let count = view.getUint16(end + 10, true); count > 0; count--) {
    const nameLength = view.getUint16(position + 28, true);
    const header = view.getUint32(position + 42, true);
    const name = decoder.decode(bytes.subarray(position + 46, position + 46 + nameLength));
    entries.set(name, {
      compressed: view.getUint16(position + 10, true) !== 0,
      size: view.getUint32(position + 20, true),
      start: header + 30 + view.getUint16(header + 26, true) + view.getUint16(header + 28, true),
    });
    position += 46 + nameLength + view.getUint16(position + 30, true) + view.getUint16(position + 32, true);
  }

  return {
    has: (name) => entries.has(name),
    names: () => [...entries.keys()],
    async xml(name) {
      const { compressed, size, start } = entries.get(name);
      let blob = new Blob([bytes.subarray(start, start + size)]);
      if (compressed) {
        blob = await new Response(blob.stream().pipeThrough(new DecompressionStream('deflate-raw'))).blob();
      }
      const xml = new DOMParser().parseFromString(await blob.text(), 'text/xml');
      if (xml.querySelector('parsererror')) throw new ImportError('damaged');
      return xml;
    },
  };
}
