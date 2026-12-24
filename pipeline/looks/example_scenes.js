// Worked example: the four looks as scenes of one film in the daily engine.
// cat engine/partA.js engine/partI.js engine/partS.js engine/partL.js looks/example_scenes.js engine/partE.js > <slug>/index.html ; copy looks/ to <slug>/looks/
// A real film uses ONE of these looks and NEW drawings made with the module's API; never ship a demo() scene.
function buildScenes() {
  window.CAP_LINES = 'all';
  ['lightbox', 'riso', 'watercolor', 'oneline'].forEach((n, i) => {
    const draw = LK[n].demo(), a = i * 7, b = a + 7;          // build once
    scene(n, a, b, 'look', t => draw(ctx, clamp(t - a, 0, 7)));  // draw with the engine's ctx and local time
    SCN[i].tr = [, 'push', 'ink', 'push'][i]; SCN[i].push = 0;   // looks have their own camera
  });
}
