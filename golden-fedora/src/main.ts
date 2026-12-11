import '@fontsource/limelight/400.css';
import '@fontsource/special-elite/400.css';
import '@fontsource/nunito/400.css';
import '@fontsource/nunito/700.css';
import '@fontsource/nunito/900.css';
import './style.css';
import { Game } from './core/Game';
import { installDebug } from './ui/Debug';

async function boot() {
  // canvas textures need the fonts before anything is painted
  try {
    await Promise.all([document.fonts.load('40px Limelight'), document.fonts.load('40px "Special Elite"'), document.fonts.load('700 40px Nunito'), document.fonts.load('900 40px Nunito')]);
  } catch {
    /* fall back to system fonts */
  }
  const canvas = document.getElementById('c') as HTMLCanvasElement;
  const game = new Game(canvas);
  (window as any).__gf = game;
  if (new URLSearchParams(location.search).has('debug')) installDebug(game);
  document.getElementById('loading')?.remove();
}
boot();
