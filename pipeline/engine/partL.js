// ---------- LOOKS bridge (optional): the four extra looks in pipeline/looks/ inside this engine ----------
// Assemble with partL right BEFORE partE; copy pipeline/looks/ into the project folder as looks/.
// LK.base / LK.oneline / LK.watercolor / LK.lightbox / LK.riso hold the modules once boot() reaches buildScenes(), so call them there.
// Build heavy things (paper, sheets, sprites, a press) ONCE in buildScenes(); in the scene's draw use the engine's global `ctx` and local time.
const LK = {};
window.LOOKS_READY = (async () => {
  for (const n of ['base', 'oneline', 'watercolor', 'lightbox', 'riso']) LK[n] = await import(new URL(`looks/${n}.js`, location.href).href);
  await LK.base.fonts('looks');
})();
