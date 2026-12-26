/** Ce qui change selon l'appareil. */

/** Téléphone ou tablette : on utilise surtout le doigt. */
export const isTouch = () => matchMedia('(pointer: coarse)').matches;

/** Petit écran tenu à la verticale. */
export const isPhone = () => isTouch() && Math.min(screen.width, screen.height) < 600;

/** Le navigateur intégré à l'appli LinkedIn bloque souvent les fichiers. */
export const isLinkedInApp = () => /LinkedInApp/i.test(navigator.userAgent);
