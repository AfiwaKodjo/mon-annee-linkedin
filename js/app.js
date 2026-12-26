/** Point d'entrée : crée le modèle, les vues et les contrôleurs, puis les relie. */
import { WrappedModel } from './models/WrappedModel.js';
import { StageView } from './views/StageView.js';
import { PlayerView } from './views/PlayerView.js';
import { SettingsView } from './views/SettingsView.js';
import { PlayerController } from './controllers/PlayerController.js';
import { SettingsController } from './controllers/SettingsController.js';
import { ExportController } from './controllers/ExportController.js';
import { Music } from './services/Music.js';
import { isLinkedInApp, isPhone } from './services/device.js';

const model = new WrappedModel({ portrait: isPhone() }); // le format vertical remplit mieux un téléphone
const music = new Music();
const stage = new StageView(document.querySelector('#stage'));
const playerView = new PlayerView(document.querySelector('#preview'));
const settingsView = new SettingsView(document.querySelector('#settings'));

const player = new PlayerController({ model, stage, view: playerView, music });
new SettingsController({ model, view: settingsView, player });
new ExportController({ model, stage, view: settingsView, player, music });
playerView.onFullscreen(() => settingsView.showExportMessage('Le plein écran n’est pas disponible ici.'));

// Le modèle change → on redessine
model.addEventListener('change', () => {
  settingsView.render(model);
  player.refresh();
});

if (isLinkedInApp()) settingsView.showInAppNotice();
settingsView.render(model);
await stage.loadFonts().catch(() => {}); // sans les polices, on affiche quand même
if (matchMedia('(prefers-reduced-motion: reduce)').matches) player.showScene('intro');
else player.play(0);
