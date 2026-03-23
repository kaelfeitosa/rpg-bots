Feature: Combat Engagement
    As a tactical player
    I want to understand how my units deal damage
    So that I can eliminate enemy forces

    Background:
        Given "Player 1" has an active unit with 3 Power at 0,0
        And "Player 2" has an active unit with 10 Health at 1,0
        And it is "Player 1"'s turn

    Scenario: A unit can attack an enemy and deal damage
        When "Player 1" orders their unit at 0,0 to attack the "Player 2" unit at 1,0
        Then the "Player 2" unit's Health should be reduced to 7
        And the "Player 1" unit should be exhausted for the rest of the turn
        And a battle event of type "ATTACK" should be broadcasted

    Scenario: A unit cannot attack if it has already acted
        Given the "Player 1" unit at 0,0 has already acted this turn
        When "Player 1" orders their unit at 0,0 to attack the "Player 2" unit at 1,0
        Then the attack should fail
        And the "Player 2" unit's Health should remain 10
        And the game logs should state "já agiu este turno!"

    Scenario: A unit cannot attack on the turn it was deployed
        Given the "Player 1" unit at 0,0 was just deployed this turn
        When "Player 1" orders their unit at 0,0 to attack the "Player 2" unit at 1,0
        Then the attack should fail
        And the "Player 2" unit's Health should remain 10
        And the game logs should state "Unidade em repouso não pode atacar!"

    Scenario: A unit is eliminated when its health reaches zero
        Given the "Player 2" unit at 1,0 currently has exactly 3 Health
        When "Player 1" orders their unit at 0,0 to attack the "Player 2" unit at 1,0
        And the battle event is cleared
        Then the "Player 2" unit should be eliminated and removed from the field

    Scenario: A player cannot order an opponent's unit to attack
        Given "Player 2" also has a second unit at 1,1
        When "Player 1" orders the "Player 2" unit at 1,0 to attack the "Player 2" unit at 1,1
        Then the attack should fail
        And the "Player 2" unit at 1,1's Health should remain 10
