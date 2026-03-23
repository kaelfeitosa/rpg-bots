Feature: Match Flow
    As a tactical player
    I want to understand how a match begins, how turns work, and how to win
    So that I can play the game properly

    Background:
        Given a new match is created

    Scenario: A new match begins with Player 1's turn
        Then the current turn belongs to "Player 1"
        And there are no deployed units on the field

    Scenario: A player ends their turn
        Given the current turn belongs to "Player 1"
        When "Player 1" ends their turn
        Then the current turn belongs to "Player 2"
        And the number of turns played becomes 1

    Scenario: Passing the turn refreshes exhausted units
        Given "Player 1" deployed a unit at 0,0 this turn
        When "Player 1" ends their turn
        And "Player 2" ends their turn
        Then the "Player 1" unit at 0,0 is ready to act
        And the "Player 1" unit at 0,0 is no longer suffering from summoning sickness

    Scenario: Winning the match by elimination
        Given "Player 1" has an active unit on the field
        And "Player 2" has exactly one active unit on the field with 1 HP
        When the "Player 2" unit takes 1 damage
        And the field is checked for eliminated units
        Then "Player 1" is declared the winner of the match
