/* Mafia Bot Engine — compatibility bridge.
 * Keeps the current game-owned bot runtime intact while providing a stable
 * boundary for later extraction. It delegates to the existing global hooks.
 */
(function (W) {
  'use strict';
  if (W.BotEngine) return;
  W.BotEngine = Object.freeze({
    tick: function () {
      if (typeof G === 'undefined' || !G || !G.testMode) return false;
      if (typeof W.runBots === 'function') return W.runBots();
      return false;
    },
    observeChat: function (speaker, message) {
      return typeof W.botObserveChat === 'function' ? W.botObserveChat(speaker, message) : undefined;
    },
    score: function (bot, playerId) {
      return typeof W.botScore === 'function' ? W.botScore(bot, playerId) : 0;
    },
    chatLine: function (bot, others) {
      return typeof W.botChatLine === 'function' ? W.botChatLine(bot, others) : '';
    },
    act: function (player, decision) {
      return typeof W.act === 'function' ? W.act(player, decision) : undefined;
    },
    timeline: function (event) {
      return typeof W.tl === 'function' ? W.tl(event) : undefined;
    },
    isReady: function () {
      return typeof W.runBots === 'function';
    }
  });
})(window);
