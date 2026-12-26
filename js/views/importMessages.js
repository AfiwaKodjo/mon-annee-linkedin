const EXPORT_AGAIN = 'Dans « Statistiques sur le contenu », choisis les 365 derniers jours, puis « Exporter ».';

/** Ce qu'on dit à la personne : ce qui ne va pas, puis quoi faire. */
const MESSAGES = {
  empty: 'Ce fichier est vide. Relance l’export depuis LinkedIn.',
  'too-big': 'Ce fichier est trop gros pour être un export LinkedIn. Vérifie que tu as choisi le bon.',
  unreadable: 'Je n’arrive pas à ouvrir ce fichier. S’il est dans le cloud (Drive, iCloud), télécharge-le d’abord sur ton appareil.',
  csv: `C’est un fichier CSV, il me faut le fichier Excel (.xlsx). ${EXPORT_AGAIN}`,
  'old-excel': 'Ce fichier est protégé ou dans un ancien format Excel. Utilise le fichier d’origine de LinkedIn, sans l’ouvrir ni l’enregistrer.',
  'not-excel': `Ce n’est pas un fichier Excel. ${EXPORT_AGAIN}`,
  damaged: 'Ce fichier est abîmé, sûrement à cause d’un téléchargement coupé. Relance l’export depuis LinkedIn.',
  'not-linkedin': `C’est bien un fichier Excel, mais pas tes statistiques LinkedIn. ${EXPORT_AGAIN}`,
  'wrong-export': `Ça vient de LinkedIn, mais ce n’est pas le bon export. ${EXPORT_AGAIN}`,
  'too-short': ({ days }) => `Ton fichier couvre seulement ${days} jours. Pour raconter ton année, choisis les 365 derniers jours, puis « Exporter ».`,
  'no-activity': 'Ton fichier est bon, mais LinkedIn n’y compte aucune vue cette année. Publie un premier post et reviens !',
  'old-browser': 'Ton navigateur est trop ancien pour lire le fichier. Mets-le à jour, ou essaie avec Chrome, Edge ou Safari.',
};

export function importMessage(error) {
  const message = MESSAGES[error.code];
  if (!message) return `Je n’arrive pas à lire ce fichier. ${EXPORT_AGAIN}`;
  return (typeof message === 'function' ? message(error.details) : message).replace(/ ([?!:»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
}
