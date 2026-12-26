/**
 * Un fichier refusé. Le modèle donne seulement la raison (`code`) :
 * c'est la vue qui choisit les mots (voir views/importMessages.js).
 */
export class ImportError extends Error {
  constructor(code, details = {}) {
    super(code);
    this.name = 'ImportError';
    this.code = code;
    this.details = details;
  }
}
