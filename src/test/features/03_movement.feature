Feature: Movement
    As a tactical player
    I want to navigate the battlefield
    So that I can position my units strategically

    Background:
        Given "Player 1" has an active unit on the field at 0,0
        And it is "Player 1"'s turn

    Scenario: A unit can move to an empty cell
        When "Player 1" orders the unit to move to 0,1
        Then the unit should successfully move to 0,1
        And the unit should be exhausted for the rest of the turn

    Scenario: A unit cannot move through or land on occupied cells
        Given there is an obstacle at 0,1
        When "Player 1" orders the unit to move to 0,1
        Then the movement should fail
        And the unit should remain at 0,0
        And the game logs should state "Movimento bloqueado!"

    Scenario: A unit cannot move if it has already acted
        Given the unit at 0,0 has already acted this turn
        When "Player 1" orders the unit to move to 0,1
        Then the movement should fail
        And the unit should remain at 0,0
        And the game logs should state "já agiu este turno!"

    Scenario: A unit cannot move on the turn it was deployed
        Given the unit at 0,0 was just deployed this turn
        When "Player 1" orders the unit to move to 0,1
        Then the movement should fail
        And the unit should remain at 0,0
        And the game logs should state "já agiu este turno!"

    Scenario: A player cannot order an opponent's unit to move
        Given "Player 2" has an active unit on the field at 1,1
        When "Player 1" orders "Player 2"'s unit at 1,1 to move to 1,2
        Then the movement should fail
        And the "Player 2" unit should remain at 1,1
