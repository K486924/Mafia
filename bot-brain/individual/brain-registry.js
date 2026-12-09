/* Independent runtime brain registry.
 * One mind per bot ID; personality remains deterministic and uses the original
 * Bot Brain v2 hash formulas.
 */
(function (W) {
  'use strict';
  if (W.MafiaIndividualBrains) return;
  function hash01(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    h ^= h >>> 13;
    h = Math.imul(h, 0x5bd1e995);
    h ^= h >>> 15;
    return (h >>> 0) / 4294967296;
  }
  function ensureMind(minds, botId) {
    if (!minds[botId]) {
      minds[botId] = {
        mood:{anger:0,conf:.5,anx:0}, trust:{}, sus:{}, grudge:{}, stance:{},
        reads:{}, claim:null, facts:{}, results:[], lines:[], defs:{}, said:{},
        bus:0, pbAt:0, busy:false, pushes:{}
      };
    }
    return minds[botId];
  }
  function personality(botId) {
    const h = key => hash01(String(botId) + '|' + key);
    return {
      attention:.35+h('a')*.6, sharp:.3+h('s')*.7, grudgy:h('g'), bold:h('b'),
      loyal:h('l'), patience:h('p'), talk:.35+h('t')*.65, stubborn:h('u'),
      lower:h('lo')<.55, emoji:h('em')<.45?.12+h('e2')*.25:0,
      typo:h('ty')<.35?.035:0, terse:h('te')<.4, slang:h('sl')<.5
    };
  }
  W.MafiaIndividualBrains = Object.freeze({
    ensureMind: ensureMind,
    personality: personality,
    has: function (minds, botId) { return !!(minds && minds[botId]); }
  });
})(window);
