# Original Roles

## 1. Parasite

**Faction:** Mafia (becomes a temporary solo threat if its escape condition is triggered)  
**Role type:** Hidden infection / delayed survival  
**Ability uses:** Once per match  
**Status:** Concept only — not implemented

### Core concept

The Parasite does not simply protect itself. It secretly attaches its survival to another living player. The Mafia must keep that player alive, while the infected player and the Town have no indication that they are carrying the Parasite's escape route.

The Parasite's objective is to infect someone early enough that the Mafia can manipulate the match around keeping that person alive.

### Night ability — Infect

Once per match, during the night, the Parasite selects one living player other than itself.

- The selected player becomes **Infected**.
- The target receives no notification and no visible status indicator.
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
- **Infected player survives:** Nothing special happens. The infection remains dormant until the match ends or one of the conditions above occurs.
- **Infected player is eliminated by a non-vote effect:** The escape trigger does not activate; only a daytime vote-out can trigger it.

### Final-night restrictions

- The final action is a one-time action, not a permanent second kill ability.
- The Parasite cannot infect another player during this final night.
- The final action should use the game's existing night-kill resolution, including whatever protection and blocking rules normally apply.
- If the final action is blocked or the chosen target is protected, the action is spent and does not retry.

### Information and presentation

- Do not announce the infection when it is applied.
- Do not show an infection marker on the target's player card or profile.
- The infected player's normal elimination and role reveal should remain unchanged.
- When the escape triggers, show the Parasite a private transition indicating that it has one final night.
- Other players should not be told that an infection triggered; they should only see the normal public events and elimination results.

### Balance notes

- The ability is limited to one infection per match.
- The infected target must be another living player.
- The Parasite must survive until the infected target is voted out.
- The final kill can be prevented by normal game mechanics and is consumed even if prevented.
- The role should not grant automatic victory. The Parasite must still meet its defined endgame win condition.

### Open design decision

Before implementation, decide whether the Last Host wins by being the final living player, by surviving until a specific endgame state, or by sharing a win with another faction. This must be settled to avoid conflicting with the game's existing faction-win checks.
