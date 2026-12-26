import { isTouch } from './device.js';

/**
 * Donne le fichier à la personne.
 * Sur téléphone et tablette : menu de partage (Photos, LinkedIn, WhatsApp...).
 * Sur ordinateur, ou si le partage est impossible : téléchargement classique.
 */
export async function saveFile(blob, fileName) {
  const file = new File([blob], fileName, { type: blob.type });
  if (isTouch() && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return;
    } catch (error) {
      if (error.name === 'AbortError') return; // menu fermé : c'est un choix
    }
  }
  download(blob, fileName);
}

function download(blob, fileName) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = fileName;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
}
