# Mafia — BGM Plan

Status: **Design specification / future implementation reference**  
Target: `K486924/Mafia` — single-file, mobile-first HTML game  
Musical identity: **Cinematic Alternative Rock + Dark Pop + Industrial Rock + Electronic Thriller**

This document records the intended soundtrack system, audio production requirements, phase behaviour, effects, asset plan, and starter Web Audio API code. It is a plan only: it does not mean the audio engine has already been implemented in the game.

---

## 1. Core concept

Build a **dynamic, adaptive soundtrack** that reacts to the match phase and the voting countdown.

The soundtrack should feel like one continuous musical identity, not a collection of unrelated songs. A recognizable electric-guitar motif should recur across the lobby, night, day, nomination, and voting arrangements. Its speed, tone, instrumentation, and intensity change as the match progresses.

The intended atmosphere is a stylish modern crime thriller: suspicion, deception, strategy, danger, and betrayal.

### Genre direction

- **Alternative rock:** main identity; expressive electric-guitar riffs, bass guitar, and live drums.
- **Dark pop:** memorable melodic hooks and polished rhythmic production.
- **Industrial rock:** heavier percussion, distorted textures, and tension.
- **Cinematic electronic:** atmospheric synthesizers, low drones, pulses, and transitions.

Avoid generic horror, haunted-house effects, overly heroic trailer music, excessive metal, and dance-club four-on-the-floor beats.

### Main musical parameters

| Property | Direction |
|---|---|
| Main key | D minor or E minor (choose one and keep phase arrangements compatible) |
| Main tempo | Approximately 105–120 BPM |
| Voting feel | Approximately 140–160 BPM, or a faster-feeling arrangement |
| Main instruments | Electric guitar, bass guitar, live drums, electronic percussion |
| Supporting instruments | Atmospheric synths and restrained low strings |
| Vocals | None |
| Mood | Dark, confident, tense, stylish, energetic |
| Structure | Memorable recurring motif with dynamic progression |

The exact key and BPM should be finalized after the generated master track is chosen.

---

## 2. Phase-by-phase soundtrack behaviour

Playback-rate values below are the requested starting concept. They are not mandatory musical tempos. Actual playback-rate changes also change pitch unless pitch-preserving time-stretching is used.

| Game state | Suggested rate | Arrangement and behaviour |
|---|---:|---|
| Normal room / lobby | 0.80–0.90x | Slow atmospheric version; clean guitar, soft reverb, restrained bass, minimal percussion. A complementary guitar riff may play as a separate layer. |
| Match starts | 0.95x | Main theme begins. Darker atmosphere; bring in the main guitar motif and establish the match's musical identity. |
| Discussion | 1.15x | Stronger bass, more prominent drums, additional guitar texture, and increased rhythmic movement. |
| Nomination | 1.30x | More aggressive guitar and tighter percussion; tension rises. |
| Voting | 1.50x | Full rock arrangement: distorted guitar, heavier drums, bass, and fast rhythmic patterns. |
| Final countdown | Up to 1.50x, or a dedicated climax stem | Heartbeat enters and becomes more prominent as time runs out. |
| Vote closes / elimination | Main BGM fades out | Stop or duck the main soundtrack; play the supplied elimination melody on its own. |
| Next round | Return to the correct phase arrangement | Transition back smoothly. Do not blindly restart the entire song if the match state has already advanced. |

### Important playback-rate note

A rate of 1.50x makes the track 50% faster and raises its pitch by roughly the same playback ratio. This can make guitar and vocals (if any) sound unnatural. The preferred final solution is:

1. Generate or edit separate arrangements at the intended tempos while keeping the same musical motif and key; or
2. Use pitch-preserving time-stretching if a suitable mobile-browser implementation is tested; or
3. Use modest playback-rate changes for transitions, while relying mainly on denser drums, faster guitar patterns, added layers, and arrangement changes to create the feeling of acceleration.

Do not assume a simple `playbackRate` change preserves pitch.

---

## 3. Dynamic voting countdown

Voting should feel like a musical countdown, not merely a louder version of the day track.

For a 30-second voting period:

- **30–20 seconds:** establish the voting guitar riff and a steady drum rhythm.
- **20–10 seconds:** add heavier guitar layers; increase bass and percussion energy.
- **10–5 seconds:** denser drum pattern, stronger distortion, and more urgent guitar rhythm.
- **5–0 seconds:** full-intensity climax; heartbeat becomes prominent.
- **At zero:** stop the countdown layer and transition into the vote result / elimination sequence.

If the voting duration differs, calculate the intensity from the actual remaining time and total voting duration. Do not hard-code a 30-second assumption.

### Heartbeat design

- Use a separate heartbeat asset, not a heartbeat baked into the main music.
- Begin subtly near the final countdown (suggested: last 10 seconds).
- Increase its volume or rhythmic prominence toward zero.
- Keep it below the music and game voice/narrator where necessary.
- Stop it immediately when voting ends, is cancelled, or the match changes state.
- Avoid stacking multiple heartbeat instances if the countdown updates repeatedly.

---

## 4. Elimination and round transition

When the vote closes and a player is eliminated:

1. Cancel voting intensity automation and stop the heartbeat.
2. Fade the main BGM and any complementary riff layer down smoothly.
3. Play the supplied elimination melody by itself, at its intended pitch and volume.
4. Allow the elimination sequence, card, and narrator to complete without competing music.
5. After the elimination sequence, return to the appropriate next phase's soundtrack.
6. If the game ends instead of continuing, play the game-over music/ending sequence rather than restarting the normal loop.

The elimination melody should be an event cue, not part of the endlessly looping background track.

---

## 5. Audio effects and mixing plan

Effects should be automated subtly by phase. Avoid applying every effect at maximum strength.

| Effect / process | Intended use |
|---|---|
| EQ | Control muddiness; preserve guitar definition; shape bass and treble by phase. |
| Reverb | More atmospheric in lobby/night; reduce during intense voting for clarity. |
| Distortion / saturation | Gradually add aggression to guitar layers, especially nomination and voting. |
| Compression | Keep loudness controlled and the mix consistent without crushing dynamics. |
| Low-pass filter | Optional muffled transition effect, then reopen smoothly. Do not leave the whole mix muffled. |
| High-pass filter | Remove unnecessary sub-bass rumble where appropriate. |
| Delay | Subtle rhythmic echo on guitar; avoid cluttering dialogue. |
| Stereo width | Give the main theme a cinematic image while keeping bass and important cues centered. |
| Volume automation | Make room for narration, player interactions, and sound effects. |
| Fades / crossfades | Prevent abrupt cuts, clicks, and overlapping phase tracks. |
| Pitch / playback rate | Use carefully; simple rate changes also alter pitch. |

### Suggested mix priorities

1. Narrator and essential game sounds must remain intelligible.
2. Main music should sit behind conversation, not compete with it.
3. Heartbeat should be audible but not overpowering.
4. Bass should be deep and controlled, not muddy.
5. Guitar should remain clear and recognizable on phone speakers.
6. Test on low-volume phone speakers as well as headphones.

---

## 6. Audio assets to prepare

Suggested filenames (final names can be adjusted to match the repository's asset conventions):

| Asset | Purpose |
|---|---|
| `audio/mafia_main.mp3` | Main soundtrack / recurring guitar identity |
| `audio/mafia_lobby_riff.mp3` | Optional complementary clean guitar layer for the lobby |
| `audio/mafia_night.mp3` | Optional darker night arrangement |
| `audio/mafia_day.mp3` | Optional discussion arrangement |
| `audio/mafia_voting.mp3` | High-energy voting arrangement |
| `audio/mafia_voting_final.mp3` | Optional final-countdown climax |
| `audio/mafia_heartbeat.mp3` | Separate heartbeat cue |
| `audio/mafia_elimination.mp3` | User-supplied elimination melody |
| `audio/mafia_transition.mp3` | Optional short transition cue |
| `audio/mafia_gameover.mp3` | Optional ending cue |

Not every file is required. The first implementation can use one main loop plus the lobby riff, heartbeat, and elimination melody. Separate phase arrangements can be added once generated.

---

## 7. Gemini generation direction

Generate the main theme first. Do not generate every phase independently before establishing the central motif.

### Main-theme prompt

Create an original instrumental soundtrack for a modern Mafia social-deduction game. This is the game's main musical identity, so it must sound distinctive, memorable, cinematic, and professionally produced.

The genre is a fusion of cinematic alternative rock, dark pop, industrial rock, and electronic thriller music. Electric guitar must be one of the defining instruments. Combine memorable guitar riffs with deep bass guitar, punchy live drums, subtle electronic percussion, atmospheric synthesizers, and occasional restrained cinematic string textures.

The sound should be sophisticated, dark, confident, suspenseful, and energetic. Imagine a stylish modern crime thriller where every character could be lying and every decision could change the outcome.

Use expressive electric-guitar riffs with clean, slightly gritty, and distorted tones. Give the bass a deep but controlled rhythmic role. Blend punchy live rock drums with modern electronic percussion. Use synthesizers for restrained dark atmosphere, low drones, and pulses. Use strings sparingly.

Create a recognizable central guitar motif that can be rearranged for lobby, night, discussion, nomination, and voting. Use minor-key harmony, interesting rhythmic patterns, tension-building chord progressions, and carefully controlled dynamic changes.

Maintain a sense of forward movement. Avoid excessively slow ambient music. The track should be able to support quieter sections while leaving room for more aggressive arrangements.

Produce a clear, professionally mixed recording with separated instruments, tight low-end, punchy drums, detailed guitar textures, controlled high frequencies, and no muddy bass or harsh treble.

Instrumental only: no vocals, lyrics, spoken words, or choir. No cheesy horror effects, jump scares, generic trailer music, overly heroic orchestral melodies, excessively heavy metal guitar, or repetitive dance beat.

Create a coherent composition with a memorable guitar identity, natural progression, strong dynamics, and a polished ending.

### Follow-up phase prompts

After choosing the main theme, ask Gemini to create variations that preserve:
- The same key and harmonic identity.
- The same recognizable guitar motif.
- Compatible bar lengths and phrase boundaries.
- Similar mix balance and sound palette.

Then request:
- **Lobby version:** clean guitar, reduced drums, slow and spacious.
- **Night version:** darker guitar tone, low bass, restrained percussion.
- **Discussion version:** steady drums and more active guitar rhythm.
- **Nomination version:** stronger distortion and rising percussion.
- **Voting version:** aggressive guitar and fast, punchy drums.
- **Final countdown:** a short climax or stem that can align with the remaining voting time.

If possible, request stems (guitar, bass, drums, synth/other) or separate instrumental layers. This makes later mixing and dynamic layering much easier.

---

## 8. Suggested editing workflow

1. Keep an untouched copy of the original Gemini-generated track.
2. Use an AI stem splitter such as Moises to extract guitar, bass, drums, and other instruments where available.
3. Import the stems into a multitrack editor such as BandLab.
4. Adjust EQ, compression, reverb, distortion, delay, volume, and fades.
5. Create phase-specific arrangements or alternate mixes.
6. Export clean MP3 or AAC assets for the game. Use WAV during editing if possible to avoid repeated lossy encoding.
7. Listen on the actual Android phone and check that the guitar, bass, drums, and heartbeat remain clear at low volume.

AI stem separation can produce bleed or artifacts. Keep the original mix as a reference and do not discard it.

---

## 9. Web Audio API implementation reference

The following is a **starter implementation pattern**, not a drop-in patch for the current game. It must be integrated with the game's real phase names, countdown state, audio asset paths, and existing sound manager. Avoid creating a second competing audio engine if the game already has one.

### A. Basic phase playback-rate control

For an ordinary HTML audio element:

```js
// Simple example only. This changes pitch as well as speed.
function setMusicRate(audio, rate) {
  audio.playbackRate = rate;
}

setMusicRate(mainMusic, 0.95); // Match starts
setMusicRate(mainMusic, 1.15); // Discussion
setMusicRate(mainMusic, 1.30); // Nomination
setMusicRate(mainMusic, 1.50); // Voting
```

### B. Web Audio API engine pattern

This version uses an AudioBufferSourceNode so playback rate, gain, and effects can be automated. AudioBufferSourceNode is one-shot: create a new source node whenever a track must be restarted. A looping source can continue while its playback rate is changed.

```js
// Starter pattern. Integrate with the existing game audio manager.
const MafiaBGM = (() => {
  let ctx;
  let master;
  let musicGain;
  let filter;
  let buffers = {};
  let currentSource = null;
  let currentName = null;
  let heartbeatSource = null;
  let heartbeatGain = null;
  let activeToken = 0;

  function init() {
    if (ctx) return;

    ctx = new (window.AudioContext || window.webkitAudioContext)();

    master = ctx.createGain();
    musicGain = ctx.createGain();
    filter = ctx.createBiquadFilter();

    filter.type = "lowpass";
    filter.frequency.value = 20000;

    musicGain.gain.value = 0.75;
    master.gain.value = 1;

    musicGain.connect(filter);
    filter.connect(master);
    master.connect(ctx.destination);
  }

  async function unlock() {
    init();
    if (ctx.state === "suspended") {
      await ctx.resume();
    }
  }

  async function load(name, url) {
    await unlock();
    const response = await fetch(url);
    if (!response.ok) throw new Error("Could not load audio: " + url);

    const data = await response.arrayBuffer();
    buffers[name] = await ctx.decodeAudioData(data);
  }

  function makeSource(name, loop = true) {
    const buffer = buffers[name];
    if (!buffer) throw new Error("Audio not loaded: " + name);

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = loop;
    source.connect(musicGain);
    return source;
  }

  function stopMain(fadeSeconds = 0.8) {
    if (!currentSource) return;

    const old = currentSource;
    currentSource = null;
    currentName = null;

    const now = ctx.currentTime;
    musicGain.gain.cancelScheduledValues(now);
    musicGain.gain.setValueAtTime(musicGain.gain.value, now);
    musicGain.gain.linearRampToValueAtTime(0, now + fadeSeconds);

    setTimeout(() => {
      try { old.stop(); } catch (_) {}
    }, fadeSeconds * 1000 + 50);
  }

  async function play(name, options = {}) {
    await unlock();

    const {
      rate = 1,
      fadeSeconds = 1,
      loop = true
    } = options;

    const token = ++activeToken;
    const next = makeSource(name, loop);
    next.playbackRate.setValueAtTime(rate, ctx.currentTime);

    const previous = currentSource;
    currentSource = next;
    currentName = name;

    const now = ctx.currentTime;
    musicGain.gain.cancelScheduledValues(now);
    musicGain.gain.setValueAtTime(0, now);
    musicGain.gain.linearRampToValueAtTime(0.75, now + fadeSeconds);

    next.start();

    if (previous) {
      // Fade the old source using a separate per-source gain in a
      // production implementation for a true independent crossfade.
      try { previous.stop(now + fadeSeconds); } catch (_) {}
    }

    return token;
  }

  function setRate(rate, rampSeconds = 1.5) {
    if (!currentSource || !ctx) return;
    const now = ctx.currentTime;
    currentSource.playbackRate.cancelScheduledValues(now);
    currentSource.playbackRate.setValueAtTime(
      currentSource.playbackRate.value,
      now
    );
    currentSource.playbackRate.linearRampToValueAtTime(
      rate,
      now + rampSeconds
    );
  }

  function setFilterFrequency(hz, rampSeconds = 1) {
    if (!ctx) return;
    const now = ctx.currentTime;
    filter.frequency.cancelScheduledValues(now);
    filter.frequency.setTargetAtTime(hz, now, rampSeconds / 3);
  }

  function setVolume(value, rampSeconds = 0.5) {
    if (!ctx) return;
    const now = ctx.currentTime;
    musicGain.gain.cancelScheduledValues(now);
    musicGain.gain.setTargetAtTime(
      Math.max(0, Math.min(1, value)),
      now,
      rampSeconds / 3
    );
  }

  async function playHeartbeat() {
    await unlock();
    if (heartbeatSource || !buffers.heartbeat) return;

    heartbeatSource = ctx.createBufferSource();
    heartbeatGain = ctx.createGain();

    heartbeatSource.buffer = buffers.heartbeat;
    heartbeatSource.loop = true;
    heartbeatGain.gain.value = 0.12;

    heartbeatSource.connect(heartbeatGain);
    heartbeatGain.connect(master);
    heartbeatSource.start();
  }

  function setHeartbeatIntensity(value) {
    if (!heartbeatGain || !ctx) return;
    const now = ctx.currentTime;
    heartbeatGain.gain.setTargetAtTime(
      Math.max(0, Math.min(0.6, value)),
      now,
      0.15
    );
  }

  function stopHeartbeat() {
    if (!heartbeatSource) return;
    try { heartbeatSource.stop(); } catch (_) {}
    heartbeatSource.disconnect();
    heartbeatSource = null;
    heartbeatGain = null;
  }

  async function playCue(name) {
    await unlock();
    const cue = makeSource(name, false);
    cue.connect(master);
    cue.start();
    cue.onended = () => cue.disconnect();
  }

  function stopAll() {
    activeToken++;
    stopHeartbeat();
    if (currentSource) {
      try { currentSource.stop(); } catch (_) {}
      currentSource.disconnect();
      currentSource = null;
      currentName = null;
    }
  }

  return {
    init, unlock, load, play, setRate, setFilterFrequency,
    setVolume, playHeartbeat, setHeartbeatIntensity,
    stopHeartbeat, playCue, stopAll
  };
})();
```

**Production note:** the starter above demonstrates the API shape, but its shared music gain means it is not a true independent crossfade between two music tracks. For production, give each source its own GainNode, fade the old source down while fading the new source up, and disconnect the old source after the fade. Also replace the `setTimeout` cleanup with audio-clock scheduling where practical. Do not ship this snippet without integration and testing.

### C. Phase mapping example

```js
const BGM_PHASES = {
  lobby:      { rate: 0.85, volume: 0.42, filter: 9000 },
  starting:   { rate: 0.95, volume: 0.55, filter: 14000 },
  discussion: { rate: 1.15, volume: 0.52, filter: 17000 },
  nomination: { rate: 1.30, volume: 0.62, filter: 19000 },
  voting:     { rate: 1.50, volume: 0.68, filter: 20000 }
};

function applyBGMPhase(phase) {
  const settings = BGM_PHASES[phase];
  if (!settings) return;

  MafiaBGM.setRate(settings.rate, 2);
  MafiaBGM.setVolume(settings.volume, 1);
  MafiaBGM.setFilterFrequency(settings.filter, 1);
}
```

### D. Countdown intensity example

Call this from the game's existing voting countdown update. It must not create a new timer every time it is called.

```js
function updateVotingBGM(remainingSeconds, totalSeconds) {
  if (!Number.isFinite(remainingSeconds) ||
      !Number.isFinite(totalSeconds) ||
      totalSeconds <= 0) return;

  const remaining = Math.max(0, remainingSeconds);
  const progress = 1 - Math.min(1, remaining / totalSeconds);

  // Main voting rate can rise modestly as the countdown progresses.
  const rate = 1.35 + progress * 0.15;
  MafiaBGM.setRate(rate, 0.4);

  if (remaining <= 10 && remaining > 0) {
    MafiaBGM.playHeartbeat();
    const urgency = 1 - remaining / 10;
    MafiaBGM.setHeartbeatIntensity(0.10 + urgency * 0.35);
  } else {
    MafiaBGM.stopHeartbeat();
  }
}
```

### E. Elimination sequence example

This is sequencing pseudocode. The actual game should call it only after the vote has conclusively ended and the eliminated player's result has been resolved.

```js
async function playEliminationSequence() {
  MafiaBGM.stopHeartbeat();

  // Fade the main BGM down before the standalone cue.
  MafiaBGM.setVolume(0, 0.8);
  await new Promise(resolve => setTimeout(resolve, 850));

  await MafiaBGM.playCue("elimination");

  // The real game should wait for the cue's ended event or known duration,
  // then select the next soundtrack phase from the actual game state.
}
```

For a final implementation, prefer an audio-ended callback or a promise based on the decoded cue duration over guessing the cue duration. The phase controller must not restart music during the elimination cue.

---

## 10. Implementation requirements and safeguards

- Integrate with the existing game's audio manager and phase/state machine; do not add duplicate listeners or duplicate music engines.
- Use the game's actual phase identifiers and countdown source. Do not assume phase names or durations without inspecting the current code.
- Start/resume AudioContext only after a user gesture, because mobile browsers commonly block autoplay.
- Preload audio assets where practical and handle failed fetch/decode gracefully.
- Keep all audio paths synchronized with the service worker asset list and bump the cache version when required.
- Avoid overlapping copies of the main theme, heartbeat, or elimination cue.
- Cancel pending fades and countdown automation when the phase changes, the player leaves, the match ends, or a vote is cancelled.
- Use audio-clock automation for smooth transitions; avoid abrupt changes that click or pop.
- Respect the user's music volume setting and mute state.
- Ensure narration, role sounds, voting feedback, and other important game effects remain audible.
- Test on Android Chrome and iOS Safari, including background/foreground changes and interrupted audio contexts.
- Check memory usage on mobile; do not decode many large full-length tracks simultaneously unless necessary.
- Test the loop points so the music does not click or leave silence between repetitions.
- Do not claim this plan has been implemented until the actual game code is changed and tested.

---

## 11. Suggested implementation order

1. Finalize and approve the main guitar theme.
2. Prepare the lobby riff, heartbeat, and elimination cue.
3. Inspect the current `index.html` audio system and identify real phase transitions.
4. Implement one shared BGM controller with smooth fades and phase-based automation.
5. Connect lobby, match start, discussion, nomination, voting, and countdown states.
6. Add heartbeat synchronization.
7. Add the elimination cue and ensure the next phase resumes correctly.
8. Add optional separate phase arrangements and advanced effects.
9. Update `sw.js` with every new audio asset and bump the cache version.
10. Syntax-check all inline scripts and test the full match flow on mobile.

**Guiding principle:** the guitar motif is Mafia's musical signature. The game should make that motif evolve with the tension of the match, then give the elimination melody a clear moment of silence and attention.
