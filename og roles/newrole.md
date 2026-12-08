# New Role Concepts

These are original role concepts under consideration for the game. They are design documents only and have not been implemented in the game code.

## 1. Parasite

**Faction:** Mafia (can become a temporary solo threat if its escape condition triggers)  
**Role type:** Hidden infection / delayed survival  
**Ability uses:** Once per match  
**Status:** Concept only — not implemented

### Core concept

The Parasite secretly attaches its survival to another living player. The Mafia must keep that player alive, while the infected player and the Town have no indication that they are carrying the Parasite's escape route.

### Night ability — Infect

Once per match, during the night, the Parasite selects one living player other than itself.

- The selected player becomes **Infected**.
- The target receives no notification or visible status indicator.
- The target's role, faction, abilities, and win condition do not change.
- Infection does not protect the target from votes, attacks, or other night actions.
- The Parasite cannot change its infected target after using the ability.

### Trigger — The infected player is voted out

If the infected player is eliminated by the daytime vote while the Parasite is still alive:

1. The infected player is eliminated normally and receives their normal role reveal.
2. The Parasite secretly escapes the Mafia's fate and becomes the **Last Host**.
3. The Parasite is no longer dependent on the Mafia and receives exactly one final night action.
4. During that final night, it chooses one living player to eliminate.
5. After that action resolves, the Parasite has no further infection or kill ability. Its remaining win condition is resolved by the game's normal endgame rules for this role.

This trigger works even if every other Mafia member has already been eliminated. The Parasite itself must still be alive when the infected player is voted out.

### Failure conditions

- **Infected player is killed at night:** The infection fails. The target dies normally, and the Parasite gains no extra life or final action.
- **Parasite is eliminated before the infected player is voted out:** The infection ends immediately. It cannot activate after the Parasite's death.
- **Infected player is eliminated by a non-vote effect:** The escape trigger does not activate; only a daytime vote-out can trigger it.
- **Infected player survives:** Nothing special happens. The infection remains dormant until the match ends or one of the conditions above occurs.

### Final-night restrictions

- The final action is a one-time action, not a permanent second kill ability.
- The Parasite cannot infect another player during this final night.
- The final action uses the game's existing night-kill resolution, including normal protection and blocking rules.
- If the final action is blocked or the chosen target is protected, the action is spent and does not retry.

### Information and presentation

- Do not announce the infection when it is applied.
- Do not show an infection marker on the target's player card or profile.
- The infected player's normal elimination and role reveal remain unchanged.
- When the escape triggers, show the Parasite a private transition indicating that it has one final night.
- Other players are not told that an infection triggered; they see only normal public events and elimination results.

### Balance notes and open decision

The ability is limited to one infection, requires the Parasite to survive until the infected target is voted out, and grants only one final action. It must not grant automatic victory.

**Still to decide:** Does the Last Host win by being the final living player, by surviving until a specific endgame state, or by sharing a win with another faction? This must be settled before implementation so it does not conflict with existing faction-win checks.

---

## 2. Blackmailer

**Faction:** Mafia  
**Role type:** Conditional vote disruption  
**Ability uses:** Once per match  
**Status:** Concept only — not implemented

### Core concept

The Blackmailer secretly pressures one player into keeping quiet about its identity. The target can still speak, accuse, defend themselves, and use their normal abilities, but publicly accusing the Blackmailer comes at a cost.

### Night ability — Blackmail

Once per match, the Blackmailer selects one living player other than itself.

- The selected player is secretly marked as **Blackmailed**.
- The target is not told that they have been blackmailed.
- Their role, faction, abilities, and win condition remain unchanged.
- The mark applies only to the following day's public discussion and vote.

### Trigger — Accusing the Blackmailer

If the blackmailed player publicly accuses the Blackmailer during the following day:

1. The accusation is allowed to appear normally in chat.
2. The blackmailed player's vote in that day's vote is invalidated.
3. The player is not told that their vote was invalidated.
4. No other player's vote is affected.

The accusation must be directed at the Blackmailer by name. General suspicion, accusing another player, or privately discussing the Blackmailer does not trigger the effect.

### Failure conditions and limits

- If the blackmailed player is eliminated before the day vote, the effect expires without triggering.
- If the blackmailed player does not accuse the Blackmailer that day, the effect expires at the end of the vote.
- The effect can invalidate no more than one vote.
- It does not prevent the target from speaking or voting; it only makes that vote count as invalid if the trigger occurs.
- The Blackmailer must be alive when the accusation is made for the effect to trigger.

### Information and implementation considerations

- Do not announce who has been blackmailed or show a visible marker on the target.
- The target's accusation remains visible; only the vote result is affected.
- The game should not reveal that a vote was secretly invalidated.
- The game needs a reliable way to identify a direct public accusation of the Blackmailer. This must not rely on loose keyword matching, which could trigger accidentally. If the chat system cannot identify a direct accusation reliably, the trigger needs redesign before implementation.

---

## 3. Scapegoat

**Faction:** Town  
**Role type:** Vote redirection / self-sacrifice  
**Ability uses:** Once per match  
**Status:** Concept only — not implemented

### Core concept

The Scapegoat can secretly take the fall for one player. It saves the selected player from a daytime vote, but is eliminated in their place.

### Day ability — Take the blame

Once per match, before the daytime vote is resolved, the Scapegoat secretly selects one other living player.

- The selection is locked for that day's vote.
- The selected player is not notified.
- The Scapegoat cannot select itself.
- The ability applies only to the current day's vote.

### Trigger — Selected player is voted out

If the selected player would be eliminated by the final daytime vote:

1. The selected player survives the vote.
2. The Scapegoat is eliminated instead.
3. The Scapegoat's role is revealed normally.
4. The selected player's role remains hidden because they were not eliminated.
5. The vote is considered resolved; there is no second vote.

The selected player's votes are not transferred to the Scapegoat. The substitution happens only after the game determines who would have been eliminated.

### Failure conditions and limits

- If someone other than the selected player is voted out, the ability is spent and the Scapegoat remains alive.
- If the selected player dies at night or through another non-vote effect before the vote resolves, the ability expires without triggering.
- If the vote ends in a tie or no elimination, the ability is spent without triggering.
- The Scapegoat cannot use the ability after voting has been resolved.
- The ability does not protect the selected player from night kills or other elimination effects.

### Information and presentation

- Do not reveal the selected player when the ability is used.
- If the substitution triggers, show the Scapegoat as the eliminated player in the normal vote-out sequence.
- The public should not be told that another player was saved by the ability.
- The selected player receives no notification.

### Balance notes

The Scapegoat can save only one player from one daytime vote, at the cost of its own elimination. It cannot create a second vote or reverse an already completed elimination.

---

## 4. Double

**Faction:** Independent at the start; adopts another faction  
**Role type:** Delayed faction alignment  
**Ability uses:** Passive, once  
**Status:** Concept only — not implemented

### Core concept

The Double has no permanent faction of its own. It waits for the first player to be eliminated by a daytime vote, then takes on that player's faction and joins that faction's win condition.

The Double copies the faction, not the player's exact role.

### Passive ability — Inherit a faction

When the first daytime vote-out of the match is resolved:

1. The Double checks the eliminated player's faction.
2. The Double adopts that faction.
3. The Double's win condition changes to match that faction's normal win condition.
4. The Double keeps its own role identity and receives no copied abilities.
5. The Double does not reveal its new alignment publicly.

For example, if the first player voted out is Mafia, the Double becomes Mafia-aligned for win-condition purposes. If the first player voted out is Town, the Double becomes Town-aligned.

### Important distinctions

- The Double copies the faction, not the role name, night ability, or personal status.
- The Double does not automatically learn the identities of its new faction teammates unless the existing game rules normally provide that information.
- The Double does not gain the eliminated player's abilities.
- Only the first daytime vote-out determines its alignment. Later eliminations do not change it.

### Edge cases to settle before implementation

- **First vote-out is Independent:** Define whether the Double copies that Independent role's personal win condition, remains Independent, or waits for the next factional elimination.
- **First elimination is a tie/no elimination:** The Double remains unaligned and waits for the first actual daytime vote-out.
- **First player dies at night:** This does not trigger the ability; only the first daytime vote-out counts.
- **Double is eliminated before alignment:** Its ability ends and it does not inherit a faction.

### Balance notes

The Double has no active power and gains no copied ability. Its strength comes entirely from which faction is eliminated first, making its eventual allegiance uncertain until the first daytime vote-out.
