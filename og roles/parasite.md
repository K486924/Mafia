# Parasite

**Faction:** Mafia  
**Status:** Original role concept — not implemented

## Ability: Infection

Once per match, the Parasite secretly infects one living player during the night.

- The infected player is not told that they have been infected.
- If the infected player is eliminated by a daytime vote, the Parasite survives even if the rest of the Mafia has been eliminated.
- The Parasite receives one final night action to eliminate one player.
- If the infected player is killed at night before being voted out, the infection fails and grants no extra life or action.

## Design intent

The Mafia must secretly keep the infected player alive. The town may unknowingly protect the Parasite's escape route.

## Implementation notes

- This is a design document only; no game code or role-selection logic has been changed.
- The exact timing of the final night, and what happens if the Parasite is blocked or its target is protected, still need to be decided before implementation.
