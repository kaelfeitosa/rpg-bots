Feature: Unit Deployment
    As a tactical player
    I want to understand how to deploy my units to the battlefield
    So that I can position my army effectively

    Background:
        Given a new match is created
        And "Player 1" has an undeployed unit on their bench

    Scenario: Deploying an available unit to an empty cell
        Given the current turn belongs to "Player 1"
        When "Player 1" deploys the unit to 0,0
        Then the unit should appear on the field at 0,0
        And the unit should suffer from summoning sickness
        And the unit should be exhausted for the rest of the turn

    Scenario: A player can only deploy one unit per turn
        Given the current turn belongs to "Player 1"
        And "Player 1" has a second undeployed unit on their bench
        When "Player 1" deploys the first unit to 0,0
        And "Player 1" attempts to deploy the second unit to 0,1
        Then the second deployment should fail
        And the game logs should state "Apenas uma inserção permitida por turno!"

    Scenario: A player cannot deploy on top of another unit
        Given the current turn belongs to "Player 1"
        And there is already a unit on the field at 0,0
        When "Player 1" deploys the unit to 0,0
        Then the deployment should fail
        And the game logs should state "Posição inválida!"
        And the unit should remain on the bench
