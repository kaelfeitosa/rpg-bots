Feature: Unit Movement
    As a tactical player
    I want to move my units on the grid
    So that I can position them strategically against the enemy

    Scenario: Moving a unit to an empty cell
        Given a battle has started
        And I have a unit at position 0,0
        When I move the unit to position 0,1
        Then the unit should be at position 0,1
        And the cell 0,0 should be empty

    Scenario: Cannot move to an occupied cell
        Given a battle has started
        And I have a unit at position 0,0
        And another unit is at position 1,1
        When I try to move the unit from 0,0 to 1,1
        Then the unit should still be at position 0,0
        And I should see a message Movimento bloqueado!
