Feature: Combat and Damage
    As a tactical player
    I want my units to attack enemies
    So that I can win the battle

    Scenario: Attacking an enemy unit
        Given a battle has started
        And p1 has a unit at 0,0
        And p2 has a unit at 1,0
        When p1 unit at 0,0 attacks p2 unit at 1,0
        Then p2 unit should take damage
        And the turn should pass to p2
