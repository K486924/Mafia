# MASTER GAME DEVELOPMENT PROMPT — ERA CORP. LUXURY SUITES

## 1. YOUR ROLE AND OBJECTIVE

You are the lead game architect, gameplay programmer, multiplayer engineer, AI engineer, pixel-art UI designer, and QA engineer.

Build a complete, playable game called **Era Corp. Luxury Suites** from scratch.

This is a social-deduction Mafia game in which the hotel itself is the game world. Players physically move around the hotel, enter rooms, meet other players, perform their role abilities, investigate suspicious activity, protect guests, attack targets, and participate in meetings.

This must NOT be a conventional Mafia game with a hotel background and ordinary target-selection menus. The physical hotel is central to gameplay.

The finished result must be a working game, not a visual mock-up, menu-only prototype, walking simulator, conventional Mafia game with decorative hotel graphics, collection of disconnected features, or partially implemented demo with non-functional buttons.

Build the complete game systems and connect them together. Before implementation, establish the architecture and identify missing information. Do not silently invent role rules or change established mechanics.

---

## 2. NON-NEGOTIABLE TECHNICAL REQUIREMENTS

### Rendering and game format
- Entirely 2D.
- Pixel-art graphics throughout.
- No Three.js, 3D assets, 3D rendering, first-person camera, or switching into 3D when entering rooms.
- No external 3D environments.
- Maintain consistent pixel-art proportions and visual style.

The hotel, characters, furniture, doors, rooms, objects, UI, and effects must all belong to the same 2D pixel-art world.

### Movement
- Eight-direction movement.
- Mobile-first controls.
- Virtual joystick.
- Tap-to-move support.
- Smooth movement between positions.
- Collision detection.
- Doors and room transitions.
- Characters must not walk through walls or blocked furniture.
- Movement must remain responsive on lower-end Android phones.

### Development architecture
Use a modular internal architecture even if the final deliverable is a single HTML file. Keep these systems logically separated:
1. Game engine.
2. Hotel world and map renderer.
3. Character movement and collision.
4. Room and door management.
5. Mafia rules and role abilities.
6. Night-action resolution.
7. Voting and meeting systems.
8. Bot AI.
9. Multiplayer networking.
10. Character customization.
11. Cosmetics and furniture.
12. Economy and profiles.
13. Persistence.
14. UI and menus.
15. Audio and visual effects.

The bot brain must remain separate from the main game logic. Do not mix bot decision-making into rendering. The game must be playable solo with bots before multiplayer is considered complete.

---

## 3. THE HOTEL WORLD

### Overall concept
Era Corp. is a luxury hotel. It should feel like a real, navigable place rather than a collection of static screens. Players should walk around, enter areas, discover other characters, use objects, and physically travel between locations.

Visual direction: understated luxury with a noir atmosphere.
- Dark wood.
- Muted bronze and gold.
- Warm interior lighting.
- Deep shadows.
- Subtle pixel textures.
- Distinct room designs.
- Carefully controlled lighting effects.

Avoid excessive neon, cluttered interfaces, generic fantasy visuals, or cartoonish effects that conflict with the hotel setting.

### Required hotel locations

#### A. Main lobby
The central gathering area. Include:
- Main entrance.
- Reception desk.
- Waiting area.
- Decorative furniture.
- Lighting.
- Doors leading to other hotel sections.
- Visible player and bot characters.
- Navigation indicators where necessary.

Players must be able to walk around the lobby.

#### B. Reception
A real hotel location containing:
- Reception counter.
- Hotel information.
- Access to available hotel areas.
- Guest-related interactions.
- Match or room information where appropriate.

Reception must not replace the actual game world.

#### C. Lounge
Include seating, tables, decorative objects, walkable paths, and character interactions.

#### D. Residential wing
Create a corridor containing individual player suite doors. Room allocation must be dynamic: do not display unnecessary occupied rooms when a match has fewer players, and generate enough rooms when there are more players.

Each player receives a stable room assignment for the duration of the match. Assignments must:
- Be independent of role.
- Never reveal faction or role.
- Remain stable when player-list ordering changes.
- Work for living and eliminated players.
- Be associated with the correct player identity.

Never assign Mafia to one side of the corridor or special roles to particular room numbers.

#### E. Assembly room
The main meeting location. Include:
- Large meeting table.
- Individual seating positions.
- Character positions.
- Discussion and voting interaction.
- Meeting announcements.
- Elimination announcements.
- Appropriate meeting lighting and atmosphere.

When a meeting begins, players and bots must gather here.

#### F. Private suites
Every player has an individual private suite. Suites are separate instances: one player entering their suite must not automatically allow other players to see inside.

Each suite should contain:
- Bed.
- Furniture.
- Decorations.
- Walkable space.
- Door and exit.
- Character position.
- Customizable objects.
- Appropriate interaction points.

Players can customize their own suite using furniture and cosmetic items. Keep suites 2D pixel art; do not switch rendering styles or cameras.

#### G. Future hotel expansion
Build the map system so additional floors and hotel areas can be added without rewriting core movement. Use a reusable tile-map architecture with distinct tile properties for:
- Walkable floors.
- Walls.
- Doors.
- Windows.
- Furniture.
- Interactive objects.
- Stairs or floor transitions.
- Decorative elements.

Furniture and walls must participate in collision where appropriate.

---

## 4. PHYSICAL GAMEPLAY — THE MOST IMPORTANT SYSTEM

Players must perform actions through the hotel world. Do not reduce all abilities to selecting a name from a menu.

Examples:
- A Mafia player receives their night objective, leaves their suite, travels through the residential corridor, reaches the selected victim's room, enters or interacts with the room, and performs the attack.
- A Doctor leaves their suite and travels to the room of the person they want to protect.
- A Detective physically visits the selected room to investigate.
- A Vampire Lord travels to a living player's room to convert them.
- A Scapegoat travels to an eligible eliminated player's room to perform resurrection.

The physical journey must be visible and meaningful.

### Action journey requirements
Every physical action must have:
1. An action decision.
2. A valid target.
3. A destination room.
4. A journey.
5. An arrival.
6. An interaction.
7. An action result.
8. A record in the game state.
9. Appropriate consequences.

Do not resolve an action merely because the player clicked a target.

### Journey interruptions
Account for:
- Player changing their mind.
- Invalid target.
- Target leaving the match.
- Target dying before arrival.
- Phase ending during travel.
- Player disconnecting.
- Player being interrupted by another game event.
- Two characters attempting to enter the same room.
- Multiple players visiting the same target.
- A bot attempting an action while another action is already pending.

Invalid or interrupted journeys must not accidentally execute actions. The authoritative game state must decide whether an action is valid when it arrives, not merely when the journey begins.

### Private room privacy
Distinguish between:
- A player entering their own suite.
- A visitor arriving at another player's suite.
- A player being inside their suite.
- An eliminated player's room.
- A room that is being visited.
- A room that is currently inaccessible.

Do not expose private role information through room numbers, door colours, map labels, character appearance, or movement patterns.

---

## 5. CORE MAFIA MATCH STRUCTURE

Preserve the established Mafia gameplay structure. Support:
- Match setup.
- Player and bot allocation.
- Role distribution.
- Private role reveals.
- Daytime.
- Discussion.
- Voting.
- Elimination.
- Nighttime.
- Role actions.
- Action resolution.
- Win-condition checks.
- Match results.
- Return to lobby.

Support up to 15 players, with the exact human/bot composition configurable.

Do not repeat roles unless existing role-distribution rules explicitly permit it.

Role distribution must account for available roles, required factions, optional roles, missing special roles, minimum player requirements, invalid combinations, and faction balance. Do not assign a role that depends on another unavailable role unless the rules explicitly permit it.

### Daytime
Players can move through permitted public areas, communicate, discuss suspicion and evidence, visit permitted locations, and gather in the assembly room when the meeting phase begins.

### Discussion
Support human messages, bot messages, accusations, defences, suspicion, evidence, role claims, counterclaims, and reactions to previous events. Bots must use only information they are allowed to know.

### Voting
Support vote selection, vote changes if permitted, vote locking, vote counting, ties, abstentions, missing votes, disconnected players, and elimination announcements. Voting results must be calculated by the authoritative game state.

### Nighttime
- Transition into night mode.
- Change hotel atmosphere.
- Give players their permitted actions.
- Physically travel to destinations.
- Validate actions.
- Resolve actions according to role priority and established rules.
- Announce results appropriately.

Do not reveal hidden roles through generic narrator messages.

---

## 6. ROLE SYSTEM

Support this established role roster:
1. Civilian
2. Mafia
3. Doctor
4. Detective
5. Granny
6. Guard
7. Judge
8. Mayor
9. Rebel
10. Oracle
11. Shapeshifter
12. Chef
13. Scapegoat
14. Vampire
15. Vampire Lord
16. Hitman

The role system must be data-driven. Each role should define:
- Faction.
- Win condition.
- Abilities.
- Ability availability.
- Action phase.
- Target restrictions.
- Action priority.
- Information received.
- Information revealed publicly.
- Interaction with other roles.
- Death behavior.
- Conversion behavior.
- Special victory conditions.

Do not hardcode role logic into individual UI buttons. Every role action must connect to the same authoritative action-validation and resolution system.

### Civilian
- Has no special night ability unless another established rule grants one.
- Participates in discussion.
- Uses public information and reasoning.
- Votes during meetings.
- Wins according to the Town faction's victory condition.

### Mafia
- Belongs to the Mafia faction.
- Participates in Mafia's nightly attack.
- Coordinates according to existing Mafia rules.
- Physically travels to the selected target's room.
- Attack results are resolved against protection and other role effects.
- Does not automatically know every player's private information.

### Doctor
The Doctor chooses a player to protect and physically travels from their suite to the selected player's room.

Critical rule: the Doctor does not know whom Mafia has attacked.

If Mafia attacks the exact player the Doctor protected, that player survives. If the Doctor protects a different player, treatment is wasted and the Mafia target dies unless another valid protection effect applies.

Resolve protection against the actual attack target. Never give the Doctor automatic information about Mafia's target.

### Detective
The Detective investigates a player through a physical visit to their room. Use the established role-information rules. Do not reveal every hidden detail unless the Detective's rules permit it. Results are private to the Detective unless a separate mechanic reveals them.

### Granny, Guard, Judge, Mayor and Rebel
Retain their existing individual abilities and restrictions. Do not replace their abilities with generic Mafia abilities.

Use exact role definitions supplied by the user or original game rules. If an exact ability or interaction is unavailable, identify the missing rule and request clarification. Never invent a substitute.

### Oracle
The Oracle selects two players to investigate whether they belong to the same faction.

The Oracle must:
- Select two valid players.
- Physically visit both destinations.
- Receive the same-faction comparison result.
- Receive no information beyond that comparison.
- Be able to pass if the rules permit passing.

The action must not silently fail because its UI or target-selection flow was not connected.

### Shapeshifter
When voted out, the Shapeshifter swaps identity with the selected Mafia target according to the established rules. The public sees the target Mafia player eliminated. The public elimination message must not expose the Shapeshifter prematurely.

Established win message:
> You were fooled! It was [name] all along.

Preserve the actual identity and faction transition in game state. This is not merely a visual disguise.

### Chef
The Chef chooses support for Mafia or Civilian at the start of the game.

The Chef can poison at most one player per day, and only when the previous poison has expired. The Chef cannot switch support and poison during the same night.

Poison rules:
- Poisoned players do not die immediately.
- On day three, the poisoned player automatically says they feel sick.
- They die the following day unless cured.
- If a Doctor exists, the Doctor can cure the poisoned player before death.
- If no Doctor exists, the poison report is skipped.
- Poison does not affect Vampire or Vampire Lord.
- The Chef is exposed after the poisoned player dies.
- A Detective identifying the Chef causes the Chef's removal alongside the normal vote process.

Chef faction support:
- Poisoning a Town player means the Chef supports Mafia.
- Poisoning a Mafia player means the Chef supports Town.

Chef wins only with the supported faction and only if the Chef's poison eliminated at least one opposing-faction player. The Chef does not win when the game ends too early or abruptly for this condition to be fulfilled.

Do not reveal the Chef's hidden role through narrator wording before the correct exposure condition.

### Scapegoat and Vampire Lord transformation

This is a major mechanic and must be implemented accurately.

#### Scapegoat sacrifice
The Scapegoat can choose an eligible eliminated special-role player to resurrect.

Requirements:
- The target must be eligible.
- The target must still exist in the match.
- The target must be revivable.
- The Scapegoat sacrifices itself.
- The resurrected player retains their original faction.
- After successful resurrection, the Scapegoat becomes Vampire Lord.

If no valid resurrection target exists:
- The ability does not activate.
- The Scapegoat is not sacrificed.
- The ability is preserved.

Do not allow resurrection of arbitrary eliminated players who do not meet eligibility rules.

#### Vampire Lord
After transformation, the Scapegoat becomes Vampire Lord. The Vampire Lord can directly convert only one living player.

Conversion must:
- Change the target's role and faction.
- Remove the target's previous role abilities.
- Remove Mafia's nightly kill ability from a converted Mafia player.
- Register the converted player as the first Vampire.
- Preserve the correct player identity and hotel room.

If the Vampire Lord dies, the Vampire faction loses.

#### Vampire infection chain
A created Vampire can infect one player every two days.

The infection chain must:
- Track each conversion.
- Track the next permitted infection time.
- Prevent extra infections before the required interval.
- Preserve converted player identity.
- Remove original abilities.
- Update faction.
- Keep conversion hidden until the specified awareness timing.

A newly infected player initially does not know they have been converted. Their UI changes on the second day, when they become aware.

If only Town and Vampires remain, Town receives two votes per day.

Do not reveal Vampire status through hotel room assignments, door colours, or public character appearance.

### Hitman
The Hitman is introduced through an auction between Town and Mafia.

Auction rules:
- Ten-second countdown.
- Bidding controls with increment and decrement.
- Both sides can bid.
- The Hitman ultimately chooses which side to join.
- The winning bid is deducted from the bidder even if the Hitman chooses the other side.
- Fifty percent of the winning bid goes to the Hitman.
- Fifty percent goes into the game pool.

If the Hitman joins Town:
- Coordinates with the Detective according to established rules.
- Receives permitted intelligence.
- Can block a Mafia attack by saving the same victim.
- If the Hitman blocks the attack, the Hitman dies the following day from their injury.

If the Hitman joins Mafia, the Hitman becomes Mafia.

The narrator must report bids and the chosen side. Do not reveal information beyond what each participant is allowed to know.

### Role completeness requirement
Every role must have a functional action flow, correct phase restrictions, target validation, resolution, information privacy, and correct death and victory behavior.

For Granny, Guard, Judge, Mayor and Rebel, obtain exact existing mechanics from supplied original rules or ask the user for missing details. Never invent substitute abilities.

---

## 7. BOTS AND ARTIFICIAL INTELLIGENCE

Bots must behave like individual players, not generic dialogue generators.

Each bot needs its own identity, personality, memory, knowledge, suspicion, relationships, beliefs, evidence, conversation history, role information, and action decisions.

### Information boundaries
A bot only knows what it is permitted to know:
- A Civilian bot must not know Mafia identities.
- A Mafia bot may know information permitted by Mafia coordination.
- A Doctor bot must not know the Mafia target.
- A Detective bot only knows investigation results it received.
- A Vampire must not automatically know about infections before awareness timing.
- A ghost retains only information it legitimately acquired.

Use individual knowledge maps with unique keys. Never use one global omniscient bot-information object.

### Bot movement
Bots physically navigate the hotel. They must:
- Travel to the assembly room during meetings.
- Return to appropriate areas when phases change.
- Travel to role-action destinations.
- Respect room privacy.
- Use the same collision and movement rules as human players.
- Avoid walking through walls.
- Handle blocked paths and unreachable destinations.

### Bot conversations
Bots respond to accusations, repeated accusations, irritation, contradictions, suspicious movement, evidence, failed predictions, previous votes, relationships, and private information they legitimately possess.

Bots must not all speak in the same calm, generic manner. Some should be defensive, aggressive, manipulative, observant, or quiet. Do not make bots self-referential or repeatedly explain that they are bots.

### Ghost bots
Eliminated bots may retain appropriate ghost interactions.

Ghost bots may use observations from private Mafia conversations as evidence only when their role and information permissions allow it. Track ghost communication and grudges individually. Do not give every ghost access to every private conversation.

### Bot role actions
Bots must understand and correctly use their abilities:
- Doctor bots choose protection targets without knowing Mafia's attack.
- Detective bots choose investigation targets based on their evidence.
- Oracle bots select two valid targets.
- Chef bots follow poison restrictions.
- Scapegoat bots select only eligible resurrection targets.
- Vampire Lord bots respect the one-direct-conversion restriction.
- Hitman bots use the auction and faction-selection rules.

Bots must not submit invalid or impossible actions.

---

## 8. MULTIPLAYER AND HOST AUTHORITY

Use an authoritative host model.

The host controls match phase, role assignments, action validation, action resolution, voting, elimination, faction changes, economy events, match results, and shared game state.

Clients must not independently decide authoritative outcomes.

Support:
- Room creation.
- Room joining.
- Room codes.
- Player synchronization.
- Bot synchronization.
- Movement synchronization.
- Private suite privacy.
- Action synchronization.
- Disconnections.
- Rejoining where supported.
- Host migration.
- Duplicate-message protection.
- Stale-action rejection.

Host migration must not create duplicate actions or conflicting match states. Use heartbeat and host-generation validation. A disconnected player must not cause the match to become permanently stuck.

Do not expose private role information through public state updates.

### Solo mode
Solo mode must work independently with bots. A complete solo match must be playable without requiring a second device or network connection.

---

## 9. CHARACTER CREATOR AND CUSTOMIZATION

Build a pixel-art character creator. Support modular appearance components where practical:
- Hair.
- Face.
- Clothing.
- Accessories.
- Colours.
- Other cosmetic layers.

Character appearance must be separate from role identity. A Mafia player must not look different from a Civilian because of faction. Do not use cosmetic appearance to disclose hidden roles.

### Cosmetics
Include unlockable and purchasable cosmetics covering character appearance, clothing, accessories, room decoration, furniture, and other appropriate visual customizations.

Cosmetics must not grant gameplay advantages unless a separate rule explicitly permits them.

---

## 10. CUSTOM PIXEL DRAWER AND HOTEL SHOP

Build a custom drawer inspired by the Pixel-style drawer interaction. It must feel like part of the hotel's interface rather than a generic browser menu.

Provide access to:
- Character customization.
- Cosmetics.
- Furniture.
- Shop.
- Inventory.
- Profile.
- Other implemented hotel features.

Use consistent pixel-art styling. The drawer must work on mobile and must not obscure critical gameplay controls.

### Furniture customization
Players can browse, purchase, own, place, move, remove, and save furniture in their private suite. Reopening the room must restore its layout.

Furniture placement must respect room boundaries and collision rules. Do not allow furniture to block the only usable room exit.

---

## 11. ECONOMY, COINS AND PROFILES

Preserve the established coin system:
- Starting balance: 50 coins.
- Online match entry: 2 coins.
- Offline match entry: 1 coin.
- Offline win reward: 25 coins.
- Online win reward: 100 coins.

If the player does not have enough coins:
- Provide the established one-coin loan mechanism for offline play.
- Track the debt.
- Allow another loan after a loss according to the established rule.
- Repay outstanding debt from future earnings.

Do not accidentally award historical achievement or frame bonuses during old-profile migration. Old-profile migration must not create free coins from previously unlocked achievements or frames.

Profiles must persist correctly. Save player identity, character appearance, owned cosmetics, owned furniture, room layout, coin balance, debt, achievements, and other established profile information.

Avoid accidental data resets. Do not overwrite a valid profile with an empty default profile during loading or migration.

---

## 12. UI AND PRESENTATION

Visual identity: understated noir with luxury hotel styling.

Use consistent typography, borders, pixel-art panels, buttons, icons, colour rules, animation timing, and interaction feedback.

The UI must adapt to mobile portrait, mobile landscape, and desktop.

Avoid oversized panels, excessive popups, generic fantasy styling, unnecessary visual clutter, role-revealing UI, and interfaces that hide the hotel world during ordinary gameplay.

### Role reveal
Use the established role-reveal concept:
- White card.
- Role-colour cutouts.
- Tap to reveal.
- Smoky fill using the role colour.
- Approximately six seconds or until the player continues.

Do not use generic phrases such as "secret society" or "reveal your fate."

---

## 13. AUDIO AND FEEDBACK

Use audio only where it supports gameplay. Provide appropriate feedback for doors, movement, room transitions, meetings, voting, elimination, role actions, successful protection, poison, resurrection, conversion, auctions, victory, and defeat.

Audio must not reveal secret actions to players who should not know about them. Provide sound controls.

---

## 14. GAME STATE AND EDGE CASES

This section is mandatory. The game must not only work in ideal scenarios.

### Player and room situations
- Player dies while travelling.
- Player leaves the match.
- Player disconnects.
- Player rejoins.
- Player is converted.
- Player is resurrected.
- Player changes faction.
- Player's room assignment must remain stable.
- Target room is inaccessible.
- Multiple players arrive at the same room.
- A room's occupant is eliminated.

### Action situations
- Target dies before action arrival.
- Target disconnects before action arrival.
- Two Mafia actions conflict.
- Doctor protects the wrong player.
- Doctor protects the actual Mafia target.
- Multiple protection abilities target the same player.
- Poison and cure happen during the same resolution.
- A player is converted while another action targets them.
- A player is resurrected during a phase transition.
- An action arrives after the night ends.
- An action is submitted twice.
- A bot submits an invalid action.
- A human changes their target during travel.
- A player has no valid target.

### Voting situations
- Tied votes.
- No votes.
- Abstentions.
- Missing players.
- Disconnection during voting.
- Player leaving during voting.
- A role effect changing an elimination result.
- Multiple elimination effects in one phase.

### Match situations
- Mafia eliminated.
- Town eliminated.
- Vampire Lord eliminated.
- Vampire faction eliminated.
- Only Town and Vampires remain.
- Too few players remain.
- A required special role is absent.
- A match ends during a journey.
- A match ends during action resolution.
- A player leaves immediately after winning.
- A match is abandoned.

Every edge case must have a deterministic result. Never let the game become stuck because a player or bot did not complete an action.

---

## 15. SECURITY AND INFORMATION PRIVACY

Keep separate:
- Public game state.
- Private player state.
- Mafia-only information.
- Role-specific information.
- Ghost information.
- Bot-private knowledge.

Never send hidden role data to clients that should not know it.

Never trust a client to decide whether an attack succeeds, whether a player dies, whether a player is protected, whether a conversion succeeds, whether a resurrection is valid, whether a vote is valid, or whether a faction wins.

The authoritative game engine validates these outcomes.

---

## 16. PERFORMANCE AND MOBILE REQUIREMENTS

The game must run smoothly on lower-end Android devices.

Priorities:
- Lightweight pixel rendering.
- Efficient map drawing.
- Avoid unnecessary full-screen redraws where possible.
- Limit expensive pathfinding.
- Reuse sprites and objects.
- Avoid memory leaks.
- Avoid excessive background processing.
- Keep UI responsive.
- Keep movement smooth.
- Avoid large external asset downloads.

Do not sacrifice game correctness for performance. The game must remain playable with multiple bots moving simultaneously.

---

## 17. TESTING AND VALIDATION

Do not declare the game complete because the page loads. Test each system independently and then together.

### World tests
- Every map loads.
- Every door works.
- Collision works.
- Room transitions work.
- Private suites remain private.
- Room assignments remain stable.
- Furniture placement works.

### Movement tests
- Eight directions work.
- Joystick works.
- Tap-to-move works.
- Collision works.
- Characters cannot walk through walls.
- Movement synchronization works.

### Role tests
Test every role individually. For each role, test valid action, invalid action, missing target, dead target, disconnected target, phase ending during action, interactions with other roles, and victory/defeat conditions.

### Special combination tests
At minimum test:
- Mafia attacks a Doctor-protected target.
- Mafia attacks an unprotected target.
- Doctor protects the wrong target.
- Chef poisons a player and Doctor cures them.
- Chef attempts to poison before the previous poison expires.
- Chef changes faction and attempts to poison on the same night.
- Scapegoat has a valid resurrection target.
- Scapegoat has no valid resurrection target.
- Scapegoat resurrects a special-role player and transforms.
- Vampire Lord converts a Mafia player.
- Vampire Lord attempts a second direct conversion.
- Vampire infection occurs at the correct two-day interval.
- Newly infected player remains unaware until the correct time.
- Vampire Lord dies.
- Shapeshifter is voted out.
- Oracle selects two valid players.
- Hitman chooses Town.
- Hitman chooses Mafia.
- Hitman wins an auction but joins the other side.

### Bot tests
- Bots travel to destinations.
- Bots follow role restrictions.
- Bots use only permitted knowledge.
- Bots discuss evidence.
- Bots respond to accusations.
- Bots do not repeat generic dialogue endlessly.
- Ghost bots respect information boundaries.

### Multiplayer tests
- Create room.
- Join room.
- Synchronize movement.
- Synchronize actions.
- Preserve private information.
- Disconnect and reconnect.
- Host disconnects.
- Host migration.
- Duplicate actions.
- Conflicting actions.
- Match completion.

### Full-match tests
Run complete matches with different faction and role combinations. Verify that matches always progress, every phase transitions correctly, every action resolves, victory conditions work, profiles persist, no role becomes permanently unusable, no action executes twice, and no private information leaks.

---

## 18. DEVELOPMENT PROCESS

Build in a controlled sequence. Do not create a huge untested code dump.

### Stage 1 — Foundation
- Game architecture.
- Rendering.
- Input.
- Movement.
- Collision.
- Tile maps.

### Stage 2 — Hotel
- Lobby.
- Reception.
- Lounge.
- Residential corridor.
- Dynamic player rooms.
- Assembly room.
- Private suite instances.

### Stage 3 — Match engine
- Player setup.
- Bots.
- Role distribution.
- Day/night.
- Discussion.
- Voting.
- Elimination.
- Win conditions.

### Stage 4 — Physical role actions
- Room visits.
- Mafia attacks.
- Doctor protection.
- Detective investigations.
- Other role interactions.
- Action validation and resolution.

### Stage 5 — Special roles
- Oracle.
- Shapeshifter.
- Chef.
- Scapegoat.
- Vampire Lord.
- Vampire infection.
- Hitman.
- Remaining established roles.

### Stage 6 — Bot intelligence
- Individual knowledge.
- Personalities.
- Conversations.
- Role-specific decisions.
- Ghost behavior.
- Physical navigation.

### Stage 7 — Multiplayer
- Host authority.
- Synchronization.
- Private information.
- Disconnections.
- Host migration.

### Stage 8 — Customization and progression
- Character creator.
- Pixel drawer.
- Cosmetics.
- Furniture.
- Shop.
- Economy.
- Profiles.
- Persistence.

### Stage 9 — Polish and validation
- Visual effects.
- Audio.
- Mobile optimization.
- Edge cases.
- Full-match testing.

Do not skip testing between stages.

---

## 19. CRITICAL RULES FOR IMPLEMENTATION

1. Do not replace physical hotel gameplay with ordinary menus.
2. Do not simplify established role mechanics.
3. Do not invent missing abilities.
4. Do not expose hidden roles through visuals or movement.
5. Do not make bots omniscient.
6. Do not allow clients to determine authoritative game outcomes.
7. Do not make private suites shared public spaces.
8. Do not use 3D or first-person rendering.
9. Do not remove customization, cosmetics, furniture, or progression.
10. Do not leave buttons as visual placeholders.
11. Do not claim multiplayer works without testing synchronization.
12. Do not claim a role works merely because its button appears.
13. Do not discard profile data during migration.
14. Do not sacrifice game correctness for a quick prototype.

When a mechanic is underspecified, create a clearly documented unresolved-rules list and ask the user for the missing rule before implementing that mechanic. Continue with independent systems that do not depend on that missing decision.

Do not repeatedly ask questions about details already specified here.

---

## 20. FINAL ACCEPTANCE CRITERIA

The game is complete only when:
- The player can enter the hotel.
- The player can move around the hotel.
- The player can enter their private suite.
- Multiple players and bots can occupy the hotel.
- A complete Mafia match can be played.
- Players physically travel to perform role actions.
- Every role has its correct ability.
- Special faction transformations work.
- Bots behave as individual players.
- Bots respect private information.
- Multiplayer is synchronized and authoritative.
- Private rooms remain private.
- Character customization works.
- The custom pixel drawer works.
- Cosmetics and furniture work.
- Coins and profiles persist.
- The game handles edge cases without getting stuck.
- The game runs on mobile.
- A complete match can reach a valid ending.

**The final result must feel like playing Mafia inside a living luxury hotel, not playing ordinary Mafia inside a hotel-themed interface.**

Build the actual game. Do not stop at the prototype.

---

## UNRESOLVED RULES — DO NOT GUESS

The exact abilities for the following roles are not fully specified in this prompt:
- Granny.
- Guard.
- Judge.
- Mayor.
- Rebel.

Before implementing these five roles, obtain their exact existing rules from the user or supplied original game files. Do not create substitute abilities.

Also confirm any unspecified tie-breaking, vote-change, rejoin, and exact role-priority rules against the original game rules before finalizing them.
