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

---

## 5. Pickpocket

**Faction:** Town  
**Role type:** Ability theft / role-block  
**Ability uses:** Nightly, subject to a successful steal  
**Status:** Concept only — not implemented

### Core concept

The Pickpocket steals another player's night action and carries it out in their place. The victim's action fails, while the Pickpocket unknowingly performs the stolen ability. The Pickpocket discovers the victim's role only after the night action has resolved.

This combines a thief-style ability with a role-block: one player's action is denied and redirected rather than simply cancelled.

### Night ability — Pickpocket

Each night, the Pickpocket selects one living player other than itself.

If the selected player has an active, stealable night ability and submits a valid action:

1. The victim's submitted action is intercepted and does not resolve under the victim's control.
2. The Pickpocket performs that stolen action instead, using the victim's already-submitted target and choices.
3. The Pickpocket is told the stolen player's role name only after the night's actions have resolved.
4. The victim receives a private notification that their ability was interfered with or stolen, but is not told who stole it.
5. The victim's role, faction, and win condition remain unchanged.

The Pickpocket does not choose the stolen ability's target independently. Reusing the victim's submitted choice avoids revealing the stolen role before the action is performed and keeps the action flow compatible with a hidden-role night phase.

### What can be stolen

- Only active night abilities that produce a resolvable action can be stolen.
- Passive traits, faction membership, information already received, and daytime abilities cannot be copied.
- The Pickpocket does not gain the victim's role or permanent access to their ability.
- The stolen action resolves once; it does not also resolve for the original owner.

### Failure conditions and limits

- **Victim has no active night action:** Nothing is stolen. The Pickpocket receives no copied action.
- **Victim submits no action or an invalid action:** There is no valid action to steal.
- **Victim is blocked or eliminated before the theft resolves:** The steal fails according to the normal night-action order.
- **Victim's action is already unavailable that night:** The Pickpocket cannot manufacture or reuse an action.
- **Pickpocket is blocked or eliminated before acting:** The theft does not resolve.
- The Pickpocket cannot target itself.
- The Pickpocket does not steal a second action from the same target in the same night.

### Information and presentation

- The victim should receive a clear private notice after resolution, such as: **"Your action was stolen. It had no effect."**
- The Pickpocket should see the stolen role name only after the action is complete, not while selecting a target or before the stolen action resolves.
- Do not reveal the Pickpocket to the victim or publicly announce the theft.
- Do not expose the victim's role to the Pickpocket before the night resolution.

### Important design constraint

The Pickpocket can only use an ability when the victim's submitted action contains enough information to execute it. If an ability requires a separate choice that the victim did not submit, it is not compatible with this theft system and should not be stolen. The implementation must also define action priority carefully so the stolen action cannot resolve twice or bypass normal protections and blocks.

### Balance notes and open decisions

The Pickpocket can disrupt one player's night action while potentially gaining a useful action, but its result is unpredictable because it does not know the target's role in advance. It should use the existing resolution rules for the stolen ability rather than gaining stronger versions of those abilities.

**Still to decide:** Should the Pickpocket be able to steal from Mafia teammates, and should it receive the exact role name after resolution even when the victim had no stealable action?

---

## 6. Bomb Maker

**Faction:** Independent (provisional; faction and win condition need confirmation)  
**Role type:** Vote-triggered revenge / elimination cost  
**Ability uses:** One-time, triggered on lynching  
**Status:** Concept only — not implemented

### Core concept

The Bomb Maker turns its own daytime elimination into a final threat. If the Town votes it out, it can take one of its voters down with it. The Town must decide whether eliminating the Bomb Maker is worth the risk of losing another player.

### Trigger — Lynched by the vote

When the Bomb Maker is eliminated by the daytime vote:

1. Before the elimination sequence completes, the Bomb Maker is given a private choice of one living player who voted for it.
2. The Bomb Maker selects one eligible voter.
3. The selected voter is eliminated alongside the Bomb Maker.
4. The selected player's faction is then publicly revealed as either **Mafia** or **Not Mafia**.
5. The Bomb Maker's own role is revealed through the normal elimination sequence.

The Bomb Maker can choose only from players whose votes actually counted toward its elimination.

### Restrictions and edge cases

- The revenge effect triggers only when the Bomb Maker is eliminated by a completed daytime vote.
- It does not trigger if the Bomb Maker is killed at night or eliminated by another non-vote effect.
- The Bomb Maker cannot select a player who did not vote for it.
- If no eligible living voter remains when the effect resolves, no additional player is eliminated.
- The selected voter is eliminated once; the effect cannot chain to another player.
- The faction check must use the game's actual faction data, not the player's displayed role name.

### Information and presentation

- The Bomb Maker privately sees the eligible voters and chooses one after the lynch result is determined.
- The chosen player's death is presented as part of the same vote-out event, not as a separate new vote.
- After the second elimination, announce only whether the selected player was **Mafia** or **Not Mafia**. Do not reveal their exact role through this effect.
- The selected player's normal death and role-reveal rules must be reconciled with this special faction announcement so the game does not accidentally reveal more information than intended.

### Balance notes and open decisions

The Bomb Maker creates a real cost for voting it out, but its revenge is limited to one voter and cannot chain. The Mafia-status reveal gives the Town some information in exchange for the additional death.

**Still to decide:** Is the Bomb Maker an Independent role with its own win condition, or does it belong to Town? Also decide whether the selected player's normal role reveal is suppressed so that the special **Mafia / Not Mafia** result is the only extra information provided.


---

## 7. Chef

**Faction:** Independent (Neutral)  
**Role type:** Delayed poison / survival  
**Ability uses:** Four poison vials per match; may poison up to two players per night  
**Status:** Concept only — not implemented

### Core concept

The Chef serves a meal to the whole town every night, but secretly poisons selected diners. The Chef also eats the meal and is immune to their own poison. Poisoned players receive a private warning and have a limited number of days to identify the threat before the poison takes effect.

The Chef is not trying to win through immediate kills. Its goal is to stay alive while the town gradually becomes less certain about who is healthy, who is poisoned, and who can be trusted.

### Night ability — Serve and poison

Every night, the Chef serves the town its meal. This is atmospheric framing; it does not itself apply an effect to every player.

- The Chef secretly selects up to two living players to poison.
- The Chef has **four poison vials for the entire match**. Each poisoned target consumes one vial.
- The Chef may choose to use fewer than two vials, or none, on a given night.
- The Chef also eats the meal and is immune to its poison.
- The Chef may poison players from any faction, including Mafia and Town.
- The Chef cannot poison itself or spend more vials than remain.

### Poison effect — Delayed sickness

When a player is poisoned:

1. They privately receive the message: **"You feel sick."**
2. No other player receives a notification or visible status indicator.
3. The poisoned player dies at the **second dawn after being poisoned**, unless cured or the Chef is eliminated first.
4. The poison does not immediately prevent the player from speaking, voting, or using otherwise available abilities.
5. Other players receive no public indication that anyone has been poisoned or how many poisoned players are still alive.

The exact dawn counter must be consistent: a player poisoned during Night N receives the warning after that night and is due to die at the second dawn following the poisoning night. The implementation should display the warning and resolve the delayed death in a predictable order, without accidentally shortening the two-day investigation window.

### Counterplay

- **Doctor's save:** A successful Doctor save on a sick player cures the poison and prevents its delayed death. The cure should be explicit in the player's private feedback.
- **Public claim:** A sick player may tell the town that they are poisoned. The claim is not automatically verified, so the town must decide whether to believe it. Mafia may see the claimant as a potential target, whether they believe the claim or suspect a bluff.
- **Chef eliminated:** If the Chef is lynched or killed, every living poisoned player is cured at the next dawn. The Chef's death therefore ends all active poison effects.
- **No automatic confirmation:** The game should not publicly announce that a claim is true, reveal the number of poisoned players, or identify the Chef through a status message.

### Win condition

The Chef wins if it is alive when **only two players remain**.

This is a survival-based Independent win condition. The game must define how this check interacts with simultaneous dawn deaths and faction victory checks: resolve all deaths and cures for that dawn first, then evaluate whether exactly two living players remain and whether the Chef is one of them. The Chef should not win merely because the match reaches two players if the Chef has already been eliminated.

### Timing and edge cases to settle

- **Poisoned player dies before the timer:** If a poisoned player is eliminated by a vote or another kill before the poison timer expires, they die normally; their poison has no further effect.
- **Doctor acts on the due dawn:** Define action priority so a valid Doctor save on the due night can cure the player before the poison death resolves.
- **Chef dies during the night:** All living poisoned players must be cured at the next dawn, before delayed poison deaths are processed.
- **Chef is voted out during the day:** The cure should take effect before the next dawn's poison resolution.
- **Multiple poisonings:** A player should not accumulate multiple independent poison timers. Decide whether an already-sick player is an invalid target or whether a further vial is simply wasted; the safer default is that already-sick players cannot be selected.
- **Chef's own immunity:** The Chef cannot be poisoned by its own meal, but this should not imply immunity to ordinary Mafia attacks, votes, or other roles' effects.
- **Endgame order:** Resolve protection, cures, and scheduled poison deaths before checking the Chef's two-player win condition and other faction wins.

### Balance notes

The Chef has a limited supply of four vials, can poison no more than two players in a night, and must survive until the game reaches two living players. The delayed effect gives targets time to investigate, claim, or seek a Doctor's help, while the secrecy prevents the town from knowing the scale of the threat.

Possible tuning options:

- **If too strong:** Reduce the supply to three vials, or limit the Chef to poisoning one player per night.
- **If too weak:** Extend the delay to three days, giving the Chef more time to remain hidden. This also gives poisoned players a longer investigation window, so it should be playtested rather than assumed to be a direct buff.

### Implementation cautions

The poison needs a persistent per-player status and a reliable dawn countdown. The game must not depend on chat text to determine whether someone is sick. The Doctor's cure, Chef's elimination-wide cure, ordinary death, and the delayed poison resolution need a single explicit priority order to prevent a player from being killed after already being cured.

