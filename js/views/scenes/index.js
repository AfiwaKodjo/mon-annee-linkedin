/**
 * L'ordre des scènes dans la vidéo.
 * Une scène = { id, isAvailable(content), draw(frame) }.
 * Pour en ajouter une : crée un fichier ici, puis ajoute-la à la liste.
 *
 * frame contient : pen, time (secondes depuis le début de la scène), content, stats,
 * colors, width, height, unit (1080), margin, portrait.
 */
import { intro } from './intro.js';
import { impressions } from './impressions.js';
import { topPosts } from './topPosts.js';
import { bestMonth } from './bestMonth.js';
import { hashtag } from './hashtag.js';
import { places } from './places.js';
import { numbers } from './numbers.js';
import { genre } from './genre.js';
import { recap } from './recap.js';

export { TEASER_SCENES } from './teaser.js';

export const SCENES = [intro, impressions, topPosts, bestMonth, hashtag, places, numbers, genre, recap];
