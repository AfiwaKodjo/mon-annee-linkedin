import { isTouch } from './device.js';

/**
 * Permet de retrouver la page plus tard sur un ordinateur.
 * Rend le texte à afficher sur le bouton.
 */
export async function sendLink() {
  const url = location.origin + location.pathname;
  if (isTouch() && navigator.share) {
    try {
      await navigator.share({ title: document.title, url });
      return 'Lien envoyé';
    } catch (error) {
      if (error.name === 'AbortError') return 'M’envoyer le lien';
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    return 'Lien copié';
  } catch {
    return url; // copie refusée : on montre l'adresse
  }
}
