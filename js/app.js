/** Point d'entrée : crée le modèle, les vues et les contrôleurs, puis les relie. */
import { WrappedModel } from './models/WrappedModel.js';
import { StageView } from './views/StageView.js';
import { PlayerView } from './views/PlayerView.js';
import { WelcomeView } from './views/WelcomeView.js';
import { ShareView } from './views/ShareView.js';
import { PlayerController } from './controllers/PlayerController.js';
import { WelcomeController } from './controllers/WelcomeController.js';
import { ExportController } from './controllers/ExportController.js';
import { isLinkedInApp, isPhone } from './services/device.js';

const page = document.querySelector('main');
const model = new WrappedModel({ portrait: isPhone() }); // le format vertical remplit mieux un téléphone
const stage = new StageView(document.querySelector('#stage'));
const welcomeView = new WelcomeView(page);
const shareView = new ShareView(document.querySelector('#share'));

const player = new PlayerController({ model, stage, view: new PlayerView(document.querySelector('#preview')) });
new WelcomeController({ model, view: welcomeView, player });
const exporter = new ExportController({ model, view: shareView, player });

/** Deux écrans : « welcome » (bande-annonce et dépôt du fichier) ou « story » (l'année et le partage). */
function showScreen() {
  page.dataset.screen = model.hasStats ? 'story' : 'welcome';
  if (model.hasStats) shareView.showName(model.content.firstName);
}

model.addEventListener('change', () => {
  showScreen();
  player.refresh();
});

if (isLinkedInApp()) welcomeView.showInAppNotice();
showScreen();
await stage.loadFonts().catch(() => {}); // sans les polices, on affiche quand même
exporter.reset(); // si un fichier avait déjà été déposé, sa vidéo se prépare
if (matchMedia('(prefers-reduced-motion: reduce)').matches) player.showScene(model.hasStats ? 'intro' : 'teaser-impressions');
else player.play(0);
