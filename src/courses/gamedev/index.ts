import type { Course } from '../../types'
import { unit as U } from '../author'
import { ask, cards as L, order } from '../cards'

/**
 * Game development from zero, engine-neutral until the last unit, which introduces Unreal's words.
 * 4-12 cards per lesson; lessons are cut into short parts automatically.
 */
export const gamedev: Course = {
  id: 'gamedev',
  title: 'Game dev basics',
  noun: ['card', 'cards'],
  units: [
    U('d1', 'What a game is', [
      L('d-parts', 'The parts of a game', 'Every game is a few things working together: **code** (the rules), **art**, **audio** and **design** (what the player does and why it is fun).\n\nA **game engine** such as Unreal gives you the common machinery, like drawing, physics and sound, so you only build what is special about your game.', [
        ask('What is a game engine?', 'Software with the common tools for building games', ['The computer chip that runs games', 'The story of a game', 'An online shop for games']),
        ask('What is an "asset"?', 'A file used in the game, such as a model or sound', ['Money earned by the game', 'A bug in the code', 'A player account']),
        ask('What is a "game mechanic"?', 'A rule or action, such as jumping', ['A person who repairs game consoles', 'The menu screen', 'The game’s price']),
        ask('Which of these does an engine usually give you ready-made?', 'Physics and drawing on screen', ['Your game idea', 'A finished story', 'Players']),
        ask('What is a "prototype"?', 'A rough early version to test an idea', ['The final release', 'The first level of a finished game', 'A trailer']),
      ]),
      L('d-start-small', 'Start small', 'The most common beginner mistake is a first game that is far too big. A **tiny finished game** teaches you more than a huge unfinished one.\n\n**Scope** means how much you plan to build. Cut it until it feels almost too easy.', [
        ask('What does "scope" mean?', 'How much you plan to build', ['How far the camera sees', 'How many players can join', 'The zoom on a weapon']),
        ask('Which is the best first project?', 'A one-screen game where you dodge falling blocks', ['An online open-world RPG', 'A realistic football game', 'A shooter with 50 weapons']),
        ask('What is "greyboxing"?', 'Building a level from plain shapes to test how it plays', ['Removing colour for a sad mood', 'Packaging the game in a box', 'Hiding unfinished menus']),
        ask('When should you add polished art?', 'After the game is fun with simple shapes', ['Before writing any code', 'Never', 'Before deciding what the player does']),
        order('Order the stages of a small project', ['Idea', 'Prototype', 'Build', 'Polish', 'Release']),
      ]),
    ]),

    U('d2', 'Programming basics', [
      L('d-variables', 'Variables', 'A **variable** is a named box that holds a value, such as health or score.\n\nCommon **types**: **integer** (whole number), **float** (decimal number), **boolean** (true or false) and **string** (text). In code, **=** means "put this value in the box".', [
        ask('What is a variable?', 'A named place that stores a value', ['A rule that never changes', 'A kind of level', 'A 3D shape']),
        ask('Which type fits "is the door open?"', 'Boolean', ['Integer', 'Float', 'String']),
        ask('Which type fits the player’s name?', 'String', ['Boolean', 'Integer', 'Float']),
        ask('Which type fits a speed of 3.5?', 'Float', ['Integer', 'Boolean', 'String']),
        ask('health = 100, then health = health - 30. What is health?', '70', ['100', '30', '130']),
        ask('score = 5, then score = score * 2. What is score?', '10', ['5', '7', '52']),
      ]),
      L('d-conditions', 'Decisions', 'An **if** runs something only when a condition is true. **else** covers the other case.\n\n**==** asks "are these equal?". **and** needs both sides true, **or** needs at least one.', [
        ask('if health <= 0: game over. When does the game end?', 'When health is zero or less', ['Only when health is exactly zero', 'When health is above zero', 'Immediately']),
        ask('What is the difference between = and ==?', '= stores a value, == compares two values', ['They are the same', '= compares, == stores', '== means "twice as much"']),
        ask('hasKey is true, doorLocked is false. What is hasKey and doorLocked?', 'false', ['true']),
        ask('hasKey is true, doorLocked is false. What is hasKey or doorLocked?', 'true', ['false']),
        ask('if coins >= 10: buy. else: refuse. You have 10 coins.', 'You buy', ['You are refused', 'Both happen', 'Nothing happens']),
      ]),
      L('d-loops', 'Loops and functions', 'A **loop** repeats steps. A **function** is a named set of steps you can run whenever you need it; values you hand to it are **parameters**, and it may **return** a result.\n\nAn **array** (list) holds many values. Counting usually starts at **0**.', [
        ask('What is a loop for?', 'Repeating steps', ['Storing text', 'Drawing circles', 'Ending the game']),
        ask('What is a function?', 'A named, reusable set of steps', ['A type of number', 'A game menu', 'A broken line of code']),
        ask('TakeDamage(25). What is 25 here?', 'A parameter', ['A function', 'A loop', 'A boolean']),
        ask('A loop runs "add 2 to score" 3 times, starting from 0. Score?', '6', ['2', '3', '5']),
        ask('items = [sword, key, map]. What is items[0]?', 'sword', ['key', 'map', 'Nothing'], { tip: 'Counting starts at 0' }),
        ask('What is a bug?', 'A mistake that makes the program misbehave', ['A small enemy', 'A kind of variable', 'A saved game']),
      ]),
      L('d-events', 'Events and objects', 'Games mostly react to **events**: a button is pressed, two things touch, a timer ends.\n\nA **class** is a blueprint (for example "Enemy"), and each enemy made from it is an **object**, or **instance**, with its own values.', [
        ask('What is an event?', 'Something that happens that code can react to', ['A variable that never changes', 'A scheduled release', 'A type of texture']),
        ask('What is a class?', 'A template for making objects', ['A difficulty level', 'A list of bugs', 'A single enemy in the level']),
        ask('Ten goblins are made from one Goblin class. If one is hurt…', 'Only that goblin loses health', ['All goblins lose health', 'The class is deleted', 'No goblin can be hurt']),
        ask('Which is an event?', 'The player touches a coin', ['The player’s health value', 'The colour red', 'The number 10']),
        ask('What does "debugging" mean?', 'Finding and fixing mistakes', ['Adding enemies', 'Deleting the project', 'Testing the speakers']),
      ]),
    ]),

    U('d3', 'How a game runs', [
      L('d-loop', 'The game loop', 'A running game repeats one cycle many times a second: **read input**, **update** the world, **render** (draw) the picture.\n\nEach picture is a **frame**. **60 FPS** means 60 frames per second.', [
        order('Order one turn of the game loop', ['Read input', 'Update the world', 'Draw the frame']),
        ask('What does FPS stand for in performance?', 'Frames per second', ['First person shooter speed', 'Files per save', 'Forces per step']),
        ask('What does "render" mean?', 'Draw the picture', ['Read the controller', 'Save the game', 'Compose music']),
        ask('At 60 FPS, about how long is one frame?', '17 milliseconds', ['60 milliseconds', '1 second', '6 milliseconds']),
        ask('What is "input"?', 'What the player does with keys, mouse or controller', ['The picture on screen', 'The game’s music', 'The install size']),
      ]),
      L('d-delta', 'Delta time', 'Computers run at different speeds. If a character moves a fixed amount **each frame**, it goes faster on a faster computer.\n\n**Delta time** is the seconds since the last frame. Multiply speed by it and movement is the same everywhere.', [
        ask('What is delta time?', 'Time since the previous frame', ['Time since the game started', 'The time limit of a level', 'The clock on your computer']),
        ask('A character moves 1 unit per frame. On a PC with higher FPS it moves…', 'Faster', ['Slower', 'The same', 'Backwards']),
        ask('Speed is 200 units per second, delta time is 0.5 s. Distance?', '100', ['200', '400', '0.5']),
        ask('Which line moves at the same speed on any computer?', 'x = x + speed * deltaTime', ['x = x + speed', 'x = speed', 'x = x + deltaTime']),
      ]),
    ]),

    U('d4', 'Maths you will use', [
      L('d-coordinates', 'Coordinates and vectors', 'A position is a set of numbers: **(x, y)** in 2D, **(x, y, z)** in 3D.\n\nA **vector** is an arrow: it has a direction and a length. It can describe a movement or a velocity. To move, add the vector to the position.', [
        ask('How many numbers describe a position in 3D?', '3', ['1', '2', '4']),
        ask('Position (2, 3) plus movement (4, 1) gives…', '(6, 4)', ['(8, 3)', '(2, 4)', '(5, 5)']),
        ask('What does a vector have?', 'Direction and length', ['Only a colour', 'Only a name', 'Weight and temperature']),
        ask('Which vector points from A (1, 1) to B (4, 3)?', '(3, 2)', ['(5, 4)', '(-3, -2)', '(4, 3)'], { tip: 'Destination minus start' }),
        ask('What is velocity?', 'Speed in a particular direction', ['The weight of an object', 'The size of a level', 'Frames per second']),
      ]),
      L('d-distance', 'Length, direction and turning', 'The length of (x, y) comes from Pythagoras: **√(x² + y²)**.\n\nA **normalised** vector has length 1, so it says only "which way". **Rotation** is measured in degrees; 360 is a full turn.', [
        ask('How long is the vector (3, 4)?', '5', ['7', '12', '25']),
        ask('What is a normalised vector?', 'A vector with length 1', ['A vector pointing up', 'A vector with no direction', 'The longest vector']),
        ask('Why normalise diagonal movement?', 'So diagonal is not faster than straight', ['So the character can jump', 'To save memory', 'To change the colour']),
        ask('How many degrees is a half turn?', '180', ['90', '270', '360']),
        ask('An enemy should chase the player. Which direction?', 'Player position minus enemy position', ['Enemy position minus player position', 'Player position plus enemy position', 'Always to the right']),
      ]),
    ]),

    U('d5', 'Building a world', [
      L('d-objects', 'Objects and components', 'A level is full of **objects**. Each has a **transform**: its **position, rotation and scale**.\n\nBehaviour is often added as **components**, small building blocks such as a mesh, a light or a collision shape.', [
        ask('Which three things make up a transform?', 'Position, rotation, scale', ['Colour, sound, speed', 'Health, score, time', 'Mesh, texture, light']),
        ask('What is a component?', 'A building block that gives an object a feature', ['A whole game', 'A type of controller', 'A save file']),
        ask('You want a lamp to give off light. You add…', 'A light component', ['A second level', 'A string variable', 'A new engine']),
        ask('Scale (2, 2, 2) makes an object…', 'Twice as big in every direction', ['Twice as fast', 'Move 2 units', 'Turn 2 degrees']),
        ask('What is a "level" or "map"?', 'A space containing the objects you play in', ['The player’s score', 'A list of controls', 'A difficulty number']),
      ]),
      L('d-physics', 'Collision and physics', '**Collision** detects when things touch. Engines use simple invisible shapes (boxes, spheres, capsules) because they are fast to check.\n\n**Physics** applies gravity and forces. A **trigger** notices something entering it but does not block it.', [
        ask('Why use simple shapes for collision?', 'They are much faster to check', ['They look nicer', 'Players can see them', 'They make sound']),
        ask('What is a trigger?', 'An area that detects entry without blocking', ['A wall you cannot pass', 'A gun only', 'A kind of light']),
        ask('A door opens when you walk near it. What would you use?', 'A trigger', ['A texture', 'A font', 'A particle']),
        ask('What pulls a jumping character back down?', 'Gravity', ['Rendering', 'Scale', 'Input']),
        ask('Which shape is commonly used around a standing character?', 'Capsule', ['Flat square', 'Cone', 'Donut']),
      ]),
    ]),

    U('d6', 'Picture and sound', [
      L('d-art', 'What you see', 'A 3D **mesh** is a shape made of triangles. A **texture** is an image wrapped onto it, and a **material** says how the surface looks: shiny, rough, glowing.\n\nThe **camera** decides what the player sees; **lights** decide how it is lit. 2D games use flat images called **sprites**.', [
        ask('What is a mesh made of?', 'Triangles', ['Pixels only', 'Sound waves', 'Text']),
        ask('What is a texture?', 'An image applied to a surface', ['The shape of a model', 'A sound effect', 'A programming error']),
        ask('What decides whether a surface looks like metal or wood?', 'Its material', ['Its collision shape', 'Its position', 'The controller']),
        ask('What is a sprite?', 'A 2D image used in a game', ['A 3D light', 'A network message', 'A kind of loop']),
        ask('A first-person game puts the camera…', 'At the character’s eyes', ['Behind the character', 'Straight above the map', 'At the enemy']),
      ]),
      L('d-motion', 'Movement and sound', 'Characters are **animated** with a hidden **skeleton** (rig) that bends the mesh.\n\n**Sound effects** and **music** are feedback too: they tell the player that something happened.', [
        ask('What is a rig or skeleton?', 'Bones used to pose and animate a mesh', ['An enemy type', 'The game’s menu', 'A list of textures']),
        ask('What is a particle effect used for?', 'Smoke, sparks and fire', ['Saving progress', 'Reading input', 'Storing names']),
        ask('Why play a sound when a coin is picked up?', 'To confirm to the player that it happened', ['To slow the game', 'To fill memory', 'Because collision requires it']),
        ask('What is the UI?', 'On-screen menus, health bars and text', ['The 3D terrain', 'The physics system', 'The source code']),
      ]),
    ]),

    U('d7', 'Game design', [
      L('d-design', 'What makes it fun', 'The **core loop** is what the player does again and again, such as fight, collect, upgrade.\n\nGood games give clear **feedback** and a challenge that grows with the player’s skill: too easy is boring, too hard is frustrating.', [
        ask('What is the core loop?', 'The activity the player repeats', ['The code that draws frames', 'The first level', 'The menu music']),
        ask('A game that is far too easy tends to feel…', 'Boring', ['Frustrating', 'Scary', 'Broken']),
        ask('What is feedback in a game?', 'The game showing the result of what you did', ['Only reviews from players', 'The price', 'The loading screen']),
        ask('How should difficulty usually change?', 'Rise gradually as the player learns', ['Start at maximum', 'Change at random', 'Drop to zero']),
        order('Order a typical action game core loop', ['Fight enemies', 'Collect loot', 'Upgrade gear']),
      ]),
      L('d-testing', 'Playtesting', 'You know your own game too well to judge it. Let someone else play, **watch quietly**, and note where they get stuck.\n\nThen change one thing and test again. This is **iteration**.', [
        ask('What is playtesting?', 'Watching people play to find problems', ['Playing other games', 'Checking the graphics card', 'Writing the story']),
        ask('A tester is stuck. What is best at first?', 'Watch and take notes', ['Take the controller', 'Explain everything', 'End the test']),
        ask('What is iteration?', 'Improving in repeated small rounds', ['Making it perfect on the first try', 'Copying another game', 'Releasing without testing']),
        ask('Why keep old versions with version control such as Git?', 'So you can go back when something breaks', ['To make the game run faster', 'To draw textures', 'To find players']),
      ]),
    ]),

    U('d8', 'First look at Unreal', [
      L('d-ue-words', 'Unreal’s words', 'You now know the ideas; Unreal has its own names for them. Anything placed in a level is an **Actor**, and Actors are built from **Components**.\n\nA **Pawn** is an Actor that can be controlled, a **Character** is a Pawn that can walk and jump, and a **Player Controller** turns your input into its actions.', [
        ask('In Unreal, what is an Actor?', 'Any object that can be placed in a level', ['Only a human character', 'A voice performer', 'A menu']),
        ask('Which is a Pawn that walks and jumps out of the box?', 'Character', ['Component', 'Level', 'Material']),
        ask('What does a Player Controller do?', 'Turns player input into actions', ['Draws textures', 'Stores sound files', 'Builds the level']),
        ask('A still 3D object such as a rock is usually a…', 'Static Mesh', ['Skeletal Mesh', 'Pawn', 'Blueprint Interface']),
        ask('A mesh with bones for animation is a…', 'Skeletal Mesh', ['Static Mesh', 'Level', 'Widget']),
        ask('Where do you browse your project’s assets?', 'Content Browser', ['Outliner', 'Details panel', 'Viewport']),
      ]),
      L('d-ue-editor', 'Editor and Blueprints', 'The **Viewport** shows your level, the **Outliner** lists what is in it and the **Details** panel shows settings of the selected thing.\n\n**Blueprints** are Unreal’s visual programming: you connect boxes instead of typing. You can also use **C++**. Beginners usually start with Blueprints.', [
        ask('What are Blueprints?', 'Visual programming by connecting nodes', ['Drawings of levels only', 'A kind of texture', 'The installer']),
        ask('Which typed language does Unreal use?', 'C++', ['Python only', 'JavaScript', 'HTML']),
        ask('Which event runs once when an Actor starts playing?', 'Event BeginPlay', ['Event Tick', 'On Component Hit', 'Print String']),
        ask('Which event runs every frame?', 'Event Tick', ['Event BeginPlay', 'Spawn Actor', 'Open Level'], { tip: 'It gives you Delta Seconds, your delta time' }),
        ask('Where do you change the settings of the selected Actor?', 'Details panel', ['Content Browser', 'Outliner', 'Output Log']),
        ask('In Unreal, which axis points up?', 'Z', ['X', 'Y', 'W']),
        ask('By default, one Unreal unit is…', '1 centimetre', ['1 metre', '1 inch', '1 pixel']),
      ]),
    ]),
  ],
}
