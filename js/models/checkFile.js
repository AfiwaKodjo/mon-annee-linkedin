import { ImportError } from './ImportError.js';

const MAX_SIZE = 20 * 1024 * 1024; // un export LinkedIn pèse moins de 100 Ko

/**
 * Vérifie le fichier avant de l'ouvrir et rend son contenu.
 * On regarde les premiers octets plutôt que le nom : un .pdf renommé en .xlsx
 * reste un .pdf, et certains téléphones cachent l'extension.
 */
export async function readCheckedFile(file) {
  if (file.size > MAX_SIZE) throw new ImportError('too-big');

  let buffer;
  try {
    buffer = await file.arrayBuffer();
  } catch {
    throw new ImportError('unreadable'); // fichier déplacé, ou resté dans le cloud
  }
  if (buffer.byteLength === 0) throw new ImportError('empty');

  const start = [...new Uint8Array(buffer, 0, Math.min(4, buffer.byteLength))]
    .map((byte) => byte.toString(16).padStart(2, '0')).join('');
  if (start === '504b0304') return buffer; // PK.. : un .xlsx est un ZIP
  if (start === 'd0cf11e0') throw new ImportError('old-excel'); // vieux .xls, ou .xlsx avec mot de passe
  if (/\.csv$/i.test(file.name)) throw new ImportError('csv');
  if (/\.xlsx$/i.test(file.name)) throw new ImportError('damaged');
  throw new ImportError('not-excel');
}
