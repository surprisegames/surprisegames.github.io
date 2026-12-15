/* The Night Train story. Each chapter: text (the letter), act (one hands-on moment: button, hint, taps, sound words), after (what you find), then a choice. "note" marks the words written in violet ink (shown as a handwritten note). Teasers go on the ticket to that station. */
var NTStory = {
 "title": "The Night Train",
 "premise": "A ticket arrives with your name and one line: Carriage 4. Do not be late. Notes in violet ink follow you across Europe. Three fellow passengers seem to know more than they say. All three knew your grandmother, Margit, who rode this train fifty years ago and never finished her journey. The note-writer wants you to finish it for her.",
 "suspects": {
  "C": "The Conductor: silver moustache, knows every timetable, keeps a violet fountain pen.",
  "V": "The Violinist: plays only after midnight, never in the same carriage twice.",
  "M": "The Cartographer: draws maps of places that are not on any map, carries violet ink for borders."
 },
 "endings": {
  "C": "The conductor waits on the platform. He was the boy who made Margit laugh so hard she missed Gdańsk. He promised her he would keep the second key until someone in her family paid every fare alone. He hands you her gold ticket and finally tells you the joke.",
  "V": "The violinist waits on the platform with her case open. Margit taught her the waltz and left the last bar unwritten, so that someone would have to finish it. She plays it through for you, start to end, and gives you the violin Margit once played.",
  "M": "The cartographer waits with one more map: your own route, all thirty stations, and the extra city now drawn with your name. Margit asked him to keep that space empty until someone made the journey for her. He signs the map with his initial beside her M."
 },
 "chapters": [
  {
   "n": 1,
   "city": "Paris",
   "head": "Gare de l'Est, eleven at night",
   "text": "Gare de l'Est smells of rain, coffee and hot iron. Under the great clock a dark red train waits with every lamp lit, breathing steam like a sleeping animal. Carriage 4 is the last one, and its door is the only one still open. A conductor with a silver moustache steps down to meet you. He does not ask your name. He simply holds out a white-gloved hand for your ticket.",
   "a": [
    "Ask who sent the ticket",
    "C"
   ],
   "b": [
    "Smile and simply board",
    "V"
   ],
   "clue": "The conductor expected you: 'fifty years after the first.'",
   "tease": "The night train leaves Paris.",
   "note": "Carriage 4. Do not be late.",
   "act": {
    "btn": "Hand him your ticket",
    "hint": "Tap the ticket",
    "taps": 1,
    "fx": [
     "click"
    ]
   },
   "after": "He punches it with a neat little click and reads the line in violet ink twice, as if it were a letter from an old friend. Carriage 4. Do not be late. 'You are not late,' he says softly. 'You are right on time. Fifty years after the first.'"
  },
  {
   "n": 2,
   "city": "Brussels",
   "head": "Brussels, a quarter to one",
   "text": "Seat 4B is yours, yet someone got there first. A heavy wool coat lies folded across it, still smelling of rain and pipe smoke. Nobody in the carriage claims it. The conductor walks past, glances at the coat, and says nothing at all, which is somehow worse. When you lift it, something crackles in the inside pocket.",
   "a": [
    "Keep the sketch",
    "M"
   ],
   "b": [
    "Give the coat to the conductor",
    "C"
   ],
   "clue": "A sketch of a station you have never seen. A violet cross by its clock, and 11:55.",
   "tease": "Someone left a coat on your seat.",
   "act": {
    "btn": "Check the pocket",
    "hint": "Tap the coat pocket",
    "taps": 1,
    "fx": [
     "rustle"
    ]
   },
   "after": "A pencil sketch on thick yellowed paper: a station with a clock tower and an iron roof. You have never seen this station. Beside the clock, a tiny cross in violet ink, pressed so hard the pen nearly went through. Someone has written a time next to it: 11:55."
  },
  {
   "n": 3,
   "city": "Amsterdam",
   "head": "Amsterdam, after midnight",
   "text": "Somewhere in the train a violin begins to play, soft as rain on the canals. It is slow and a little sad, and it seems to come from the next carriage. You follow it down the swaying corridor, past drawn blinds and sleeping compartments. Compartment 7. Behind the frosted glass a shadow is playing, bow rising and falling. It does not notice you.",
   "a": [
    "Knock on the next door",
    "V"
   ],
   "b": [
    "Return to your seat and listen",
    "M"
   ],
   "clue": "A violin played in Compartment 7. Nobody was inside.",
   "tease": "Music from an empty compartment.",
   "act": {
    "btn": "Knock",
    "hint": "Tap the door three times",
    "taps": 3,
    "fx": [
     "knock",
     "knock",
     "knock"
    ]
   },
   "after": "The music stops at your third knock. You slide the door open. Nobody is there. The seat is still warm, a cup of tea is still steaming, and on the window ledge lies one long white hair from a violin bow."
  },
  {
   "n": 4,
   "city": "Berlin",
   "head": "Berlin, two in the morning",
   "text": "The dining car is closed for the night, but one lamp still burns at the far table. A man in a tweed jacket sits beneath it, ink on his fingers, drawing on a paper napkin with enormous care. When he hears you, he covers the napkin with his hand. He looks at you for a long moment, the way people look at a photograph they have not seen in years. 'You have her eyes,' he says. Then he stands, bows a little, and leaves the napkin behind.",
   "a": [
    "Ask him whose eyes",
    "M"
   ],
   "b": [
    "Order tea and wait",
    "C"
   ],
   "clue": "Someone on this train knew a woman with your eyes.",
   "tease": "A man draws maps in the dining car.",
   "act": {
    "btn": "Turn the napkin over",
    "hint": "Tap the napkin",
    "taps": 1,
    "fx": [
     ""
    ]
   },
   "after": "It is a map in fine brown lines: a river, a range of hills, and a railway between them. Between the river and the hills sits a small city you are quite sure does not exist. Its name has been rubbed out with a wet thumb."
  },
  {
   "n": 5,
   "city": "Prague",
   "head": "Prague, under a hundred spires",
   "text": "The train reaches Prague just after dawn, while the bridges are still asleep. Back in your compartment a second envelope waits on your pillow. Same violet ink, same careful hand, and nobody saw anyone come in. Inside there are only two lines. The train you are on is the one she never got off. Look at the old timetable.",
   "a": [
    "Photograph the timetable",
    "C"
   ],
   "b": [
    "Ask the violinist about it",
    "V"
   ],
   "clue": "An old timetable. One station crossed out by hand.",
   "tease": "A second note on your pillow.",
   "note": "The train you are on is the one she never got off. Look at the old timetable.",
   "act": {
    "btn": "Find the old timetable",
    "hint": "Tap the frame in the corridor",
    "taps": 1,
    "fx": [
     ""
    ]
   },
   "after": "In the corridor hangs a framed timetable from fifty years ago, yellow behind its glass. You run a finger down the stations: Paris, Brussels, Amsterdam, all the way to Lisbon. One stop near the end of the line has been crossed out by hand, so hard that the ink has torn the paper."
  },
  {
   "n": 6,
   "city": "Salzburg",
   "head": "Salzburg, snow on the windows",
   "text": "Tonight the violin plays in the open, in the lounge car, and at last you see who holds it. She is older than you expected, with silver hair pinned up and a black dress buttoned to the chin. The tune is a waltz, and your heart jumps, because you know it. Your grandmother used to hum it while she cooked, and she always stopped at the same place. When the violinist reaches that place, she stops too.",
   "a": [
    "Hum the rest of the waltz",
    "V"
   ],
   "b": [
    "Ask what Margit kept",
    "M"
   ],
   "clue": "The violinist knows your grandmother's waltz.",
   "tease": "The violin plays in the open.",
   "act": {
    "btn": "Tap along",
    "hint": "Tap the beat: one, two, three",
    "taps": 3,
    "fx": [
     "one",
     "two",
     "three"
    ]
   },
   "after": "She hears you keeping time and lowers the bow. 'You know it,' she says, and it is not a question. 'Then she kept it.' She turns to the dark mountains outside and leaves the rest of the sentence on the platform at Salzburg."
  },
  {
   "n": 7,
   "city": "Vienna",
   "head": "Carriage 4, a quarter past one",
   "text": "The violinist does not play tonight, and the lounge car feels strangely empty without her. You order tea. When the cup arrives, it sits a little crooked on its saucer, as if something were tucked underneath. Across the aisle the conductor is reading a newspaper, and you notice he never turns the page.",
   "a": [
    "Show the note to the conductor",
    "C"
   ],
   "b": [
    "Keep it secret, for now",
    "M"
   ],
   "clue": "Violet ink. The conductor's pen is violet too... but so are the cartographer's fingers.",
   "tease": "Something under your teacup.",
   "note": "Vienna is not where you think it is.",
   "act": {
    "btn": "Lift the cup",
    "hint": "Tap the teacup",
    "taps": 1,
    "fx": [
     ""
    ]
   },
   "after": "Under the cup lies a folded note in violet ink. Vienna is not where you think it is. When you look up, the conductor lowers his newspaper and smiles. In his breast pocket you see a fountain pen with a violet cap. Later, in the corridor, the cartographer passes you, and his fingers are violet too."
  },
  {
   "n": 8,
   "city": "Budapest",
   "head": "Budapest, lights on the river",
   "text": "The cartographer is waiting in the dining car with a long roll of paper under his arm. Without a word he clears the table of cups and crumbs. 'I have drawn Europe four hundred times,' he says. 'Every copy is a little different, except for one thing.' He unties the ribbon and holds the edge down with his palm, waiting for you.",
   "a": [
    "Ask who asked him",
    "M"
   ],
   "b": [
    "Trace the extra city with your finger",
    "V"
   ],
   "clue": "A city that appears on only one man's maps.",
   "tease": "A map with one city too many.",
   "act": {
    "btn": "Unroll the map",
    "hint": "Tap the map",
    "taps": 1,
    "fx": [
     ""
    ]
   },
   "after": "Rivers, mountains and railways in fine brown ink. Between the Danube and the hills sits one extra city, drawn as carefully as Budapest itself, with no name. 'Every map I draw has it,' he says. 'Someone once asked me to keep it there until the right person came.'"
  },
  {
   "n": 9,
   "city": "Kraków",
   "head": "Kraków, a trumpet at midnight",
   "text": "In Kraków the train pulls in just as a trumpet call rings out from a tall church tower. It is a bright, brave melody, and it breaks off sharply in the middle of a note, as if the player stopped to listen. 'Unfinished things wait for us,' says the conductor beside you. He holds out his gloved hand for your ticket, the same way he did in Paris.",
   "a": [
    "Ask about the empty seat",
    "C"
   ],
   "b": [
    "Sit in the empty seat",
    "V"
   ],
   "clue": "Your ticket was punched twice.",
   "tease": "A trumpet call that breaks off.",
   "act": {
    "btn": "Hand over your ticket",
    "hint": "Tap the ticket",
    "taps": 1,
    "fx": [
     "click, click"
    ]
   },
   "after": "He punches it twice. Once for you, and once more, slowly, for the empty seat across from you. 'Some seats are booked a very long time in advance,' he says, and he moves on before you can ask."
  },
  {
   "n": 10,
   "city": "Warsaw",
   "head": "Warsaw, the halfway lamp",
   "text": "On the platform in Warsaw a small boy in a cap runs up to your window and knocks on the glass. He presses an envelope against it, points at you, and disappears into the crowd. The train is already moving when you open the window and catch it. Inside is a photograph, soft at the corners from many hands.",
   "a": [
    "Trust the conductor",
    "C"
   ],
   "b": [
    "Trust the cartographer",
    "M"
   ],
   "clue": "A photo of Margit, young, in Carriage 4.",
   "guess": true,
   "tease": "Halfway: a photograph from long ago.",
   "note": "Who do you think wrote to you? Write it down. You may change your mind.",
   "act": {
    "btn": "Look at the photograph",
    "hint": "Tap the photograph",
    "taps": 1,
    "fx": [
     ""
    ]
   },
   "after": "A young woman laughs on this very train, in Carriage 4, a coin purse in her hand. She has your eyes. On the back, in violet ink: Who do you think wrote to you? Write it down. You may change your mind."
  },
  {
   "n": 11,
   "city": "Gdańsk",
   "head": "Gdańsk, salt in the air",
   "text": "Sea fog rolls over the docks of Gdańsk, so thick that the station lamps turn into soft orange moons. The train cannot leave until it lifts. The violinist stands at the corridor window, drawing little shapes in the mist on the glass. 'Your grandmother missed this stop once,' she says. 'She was laughing too hard at a joke the conductor told her. She laughed until the train left without her.'",
   "a": [
    "Ask the conductor for the joke",
    "C"
   ],
   "b": [
    "Ask the violinist what came after",
    "V"
   ],
   "clue": "Margit missed a stop because she was laughing.",
   "tease": "Sea fog holds the train.",
   "act": {
    "btn": "Wipe the window",
    "hint": "Tap the misty glass twice",
    "taps": 2,
    "fx": [
     "squeak",
     "squeak"
    ]
   },
   "after": "Through the clear glass you see the conductor on the platform, alone in the fog, holding his cap against his chest. 'He has never told that joke since,' the violinist says quietly. 'Not to anyone.'"
  },
  {
   "n": 12,
   "city": "Copenhagen",
   "head": "Copenhagen, the ferry crossing",
   "text": "Here the whole train rolls onto a ferry, carriage by carriage, and the sea takes over from the rails. Up on deck the wind is cold and full of salt. The cartographer stands at the railing with his sketchbook open, trying to hold a dozen loose pages at once. A gust tears one free. It sails across the deck towards the water, turning like a white bird.",
   "a": [
    "Give the page back",
    "M"
   ],
   "b": [
    "Keep it and say nothing",
    "V"
   ],
   "clue": "Station 29 is marked with a key.",
   "tease": "A page flies off the ferry.",
   "act": {
    "btn": "Catch the page",
    "hint": "Tap the page, quick",
    "taps": 1,
    "fx": [
     "got it!"
    ]
   },
   "after": "You catch it an inch from the railing. It is a list of thirty cities in his fine brown hand, the whole route of this train. Next to the twenty-ninth, Porto, someone has drawn a tiny key."
  },
  {
   "n": 13,
   "city": "Stockholm",
   "head": "Stockholm, the long blue night",
   "text": "In Stockholm you come back to your compartment and stop in the doorway. Someone has been here. On the little table by the window sits a wooden music box, dark with age, its lid inlaid with a tiny brass train. There is no note and no name. Only a small keyhole on the side, and no key.",
   "a": [
    "Ask the violinist about the box",
    "V"
   ],
   "b": [
    "Search the corridor for the key",
    "C"
   ],
   "clue": "A music box that needs a key.",
   "tease": "A gift with no name.",
   "act": {
    "btn": "Lift the lid",
    "hint": "Tap the music box",
    "taps": 1,
    "fx": [
     "ting"
    ]
   },
   "after": "Three notes of the waltz float up, the same three your grandmother hummed, and then the box falls silent with a click. It needs winding, and the key is missing. Somebody wants you to find it before the end of the line."
  },
  {
   "n": 14,
   "city": "Oslo",
   "head": "Oslo, the most northern stop",
   "text": "Oslo is as far north as the train ever goes. The air is so cold it squeaks, and the platform is empty except for one wooden bench under a lamp. The conductor walks you to it and brushes off the snow with his glove. 'Your grandmother stood right here,' he says, 'fifty years ago, on a night like this one. She decided to turn back. Nobody ever knew why.'",
   "a": [
    "Sit on the bench",
    "C"
   ],
   "b": [
    "Ask the cartographer why she turned back",
    "M"
   ],
   "clue": "Margit turned back at the northernmost stop.",
   "tease": "As far north as the train goes.",
   "act": {
    "btn": "Look at the bench",
    "hint": "Tap the bench",
    "taps": 1,
    "fx": [
     ""
    ]
   },
   "after": "Carved into the backrest, small and neat, is an M. Beside it someone began a second letter and never finished it. The conductor looks at the carving for a long time and does not say a word."
  },
  {
   "n": 15,
   "city": "Hamburg",
   "head": "Hamburg, cranes like sleeping birds",
   "text": "The train rolls into Hamburg through rain and harbour lights. A third envelope is tucked into the frame of your mirror, and something small and heavy slides around inside it. You sit down at the little table by the window and turn it over in your hands.",
   "a": [
    "Thread the coin on a string",
    "V"
   ],
   "b": [
    "Show the coin to the cartographer",
    "M"
   ],
   "clue": "Margit saved for the trip for three years.",
   "tease": "Halfway home.",
   "note": "Halfway home. She saved for this journey for three years, one coin at a time. You are doing the same.",
   "act": {
    "btn": "Open the envelope",
    "hint": "Tap the envelope",
    "taps": 1,
    "fx": [
     "clink"
    ]
   },
   "after": "Out falls an old coin with a hole through the middle, and a note. Halfway home. She saved for this journey for three years, one coin at a time. You are doing the same. The coin is worn smooth on one side, as if someone held it every day."
  },
  {
   "n": 16,
   "city": "Cologne",
   "head": "Cologne, the cathedral in the window",
   "text": "The cathedral fills the whole window as the train slows, black and enormous against the stars. The violinist comes and sits beside you without asking, her case on her knees. For a while she just looks at the towers. Then she opens the case, and you see that the violin inside is very old, much older than she is.",
   "a": [
    "Ask why she gave it up",
    "V"
   ],
   "b": [
    "Ask who brought her home",
    "C"
   ],
   "clue": "Margit once played the violin.",
   "tease": "The violinist sits beside you.",
   "act": {
    "btn": "Look closer at the violin",
    "hint": "Tap the violin",
    "taps": 1,
    "fx": [
     ""
    ]
   },
   "after": "A small letter M is carved near the scroll. 'I was her pupil,' the violinist says. 'She played better than I ever will. When she came home from this train, she gave the violin to me and never played again.' She closes the case gently, as if a child were sleeping inside."
  },
  {
   "n": 17,
   "city": "Zurich",
   "head": "Zurich, a clock that is never late",
   "text": "The station clock in Zurich is famous for being right to the second. The conductor stands under it, checking his pocket watch with a small frown. You glance over his shoulder. The watch is beautiful, gold and worn smooth, and something about it is wrong.",
   "a": [
    "Ask about the promise",
    "C"
   ],
   "b": [
    "Check your own watch",
    "M"
   ],
   "clue": "The conductor keeps a promise to someone.",
   "tease": "A watch fifty years behind.",
   "act": {
    "btn": "Look at his watch",
    "hint": "Tap the watch",
    "taps": 1,
    "fx": [
     "tick"
    ]
   },
   "after": "The hands show the right hour, but the little date window shows a day exactly fifty years ago. 'I keep it for someone,' he says, and snaps it shut. 'A promise is a kind of timetable. You do not change it just because the world moves on.'"
  },
  {
   "n": 18,
   "city": "Milan",
   "head": "Milan, the glass arcade",
   "text": "Through the window you see a great glass roof shining like a lantern. The cartographer knocks at your door with a flat leather case under his arm. 'My oldest map,' he says. 'I have never shown it to anyone on this train.' He sets the case on your knees, and you notice that his hands are not quite steady.",
   "a": [
    "Ask what they drew",
    "M"
   ],
   "b": [
    "Compare the M with your photo",
    "V"
   ],
   "clue": "A map signed with an M.",
   "tease": "The cartographer's oldest map.",
   "act": {
    "btn": "Open the case",
    "hint": "Tap the leather case",
    "taps": 1,
    "fx": [
     ""
    ]
   },
   "after": "The map is faded and soft as cloth. In the corner it is signed by two hands: his own small initials, and beside them an elegant, looping M. 'We drew it together,' he says, 'on the night she turned back.'"
  },
  {
   "n": 19,
   "city": "Venice",
   "head": "Venice, water instead of streets",
   "text": "The train crosses the lagoon at sunset, and for a few minutes it seems to float on the water. On the platform in Venice a gondolier in a striped shirt is waiting with a violet envelope, and he will give it to nobody but you. On the front, in violet ink, two words: Almost there. That evening the violinist plays in the lounge car again, just for you.",
   "a": [
    "Thank the violinist",
    "V"
   ],
   "b": [
    "Open the envelope at once",
    "M"
   ],
   "clue": "The waltz has an ending after all.",
   "tease": "A gondolier with an envelope.",
   "note": "Almost there.",
   "act": {
    "btn": "Listen",
    "hint": "Tap the violinist",
    "taps": 1,
    "fx": [
     "♪"
    ]
   },
   "after": "Tonight, for the first time, she does not stop at the usual place. She plays the waltz all the way to its last note, and when she lowers the bow her eyes are wet. The violet envelope is still lying unopened on your knee."
  },
  {
   "n": 20,
   "city": "Florence",
   "head": "Florence, the red dome",
   "text": "The great dome glows above the rooftops of Florence like a second moon. In your compartment, propped against the window, there is another photograph. You recognise the platform at once: the one from the sketch, with the clock tower and the iron roof. Four young people stand in front of it, squinting into the sun.",
   "a": [
    "Still the conductor",
    "C"
   ],
   "b": [
    "Now the violinist",
    "V"
   ],
   "clue": "All three suspects travelled with Margit long ago.",
   "guess": true,
   "tease": "One more photograph.",
   "note": "Who wrote to you? Change your answer if you like.",
   "act": {
    "btn": "Look closer",
    "hint": "Tap the photograph",
    "taps": 1,
    "fx": [
     ""
    ]
   },
   "after": "Margit is in the middle, laughing. Beside her stand a young conductor in an oversized cap, a girl with a violin case and a boy with rolled maps under his arm. On the back, in violet ink: Who wrote to you? Change your answer if you like."
  },
  {
   "n": 21,
   "city": "Rome",
   "head": "Rome, fountains at three in the morning",
   "text": "In Rome the train waits for an hour, and the conductor takes you to a small fountain just outside the station. The water is full of coins, thousands of them, shining like fish. 'Your grandmother threw a coin into every fountain on her journey,' he says. 'Every single one. Except one coin.' He nods at your pocket.",
   "a": [
    "Toss a coin of your own",
    "C"
   ],
   "b": [
    "Keep yours, like she did",
    "M"
   ],
   "clue": "The holed coin was Margit's way back.",
   "tease": "A fountain full of coins.",
   "act": {
    "btn": "Take out the coin",
    "hint": "Tap your coin",
    "taps": 1,
    "fx": [
     ""
    ]
   },
   "after": "You hold up the coin with the hole in it, and the sunlight shines through the middle. 'She kept that one to remember the way back,' he says. 'People who plan to return always keep one coin.'"
  },
  {
   "n": 22,
   "city": "Naples",
   "head": "Naples, the volcano asleep",
   "text": "The train runs along the bay beneath the sleeping volcano, and the sea is so blue it almost hurts to look at. The cartographer sits opposite you with his map across his knees, the one with the extra city. He keeps touching the empty space where its name should be. At last he takes a magnifying glass from his pocket and hands it to you.",
   "a": [
    "Ask where she wanted to go",
    "M"
   ],
   "b": [
    "Ask the violinist if she knew",
    "V"
   ],
   "clue": "The extra city is a promise, not a place.",
   "tease": "The volcano sleeps.",
   "act": {
    "btn": "Look through the glass",
    "hint": "Tap the magnifying glass",
    "taps": 1,
    "fx": [
     ""
    ]
   },
   "after": "Under the glass the little city is not made of streets at all. It is made of words, written so small you can barely read them: next time, together. 'It was never a city,' he says. 'It was a promise, drawn where Margit wanted to go next.'"
  },
  {
   "n": 23,
   "city": "Nice",
   "head": "Nice, a promenade of lamps",
   "text": "Palm trees sway outside the window and the air smells of salt and oranges. You are almost asleep when you hear a soft sound at the door, like paper sliding over carpet. By the time you reach the corridor it is empty in both directions. Only the lamps sway with the train.",
   "a": [
    "Check your pocket",
    "C"
   ],
   "b": [
    "Ask the violinist to read it",
    "V"
   ],
   "clue": "Margit wanted to come back with someone.",
   "tease": "Paper under the door.",
   "note": "She did not stop because she was afraid. She stopped because she wanted to come back with someone. Look in your own pocket.",
   "act": {
    "btn": "Pick up the note",
    "hint": "Tap the note by the door",
    "taps": 1,
    "fx": [
     ""
    ]
   },
   "after": "It is the longest note yet, and the violet ink is a little shaky. She did not stop because she was afraid. She stopped because she wanted to come back with someone. Look in your own pocket."
  },
  {
   "n": 24,
   "city": "Marseille",
   "head": "Marseille, the old harbour",
   "text": "In Marseille you put your hand in your pocket and your fingers close around something small and cold. A brass key, no longer than your little finger. You are certain it was not there this morning. Back in the compartment the music box is waiting on its table, silent since Stockholm.",
   "a": [
    "Ask the conductor about keys",
    "C"
   ],
   "b": [
    "Ask the cartographer about the second lock",
    "M"
   ],
   "clue": "The music box has a second lock.",
   "tease": "Something cold in your pocket.",
   "act": {
    "btn": "Wind the music box",
    "hint": "Tap the key three times",
    "taps": 3,
    "fx": [
     "click",
     "click",
     "click"
    ]
   },
   "after": "The key fits. The box plays a little more of the waltz than before, then its lid springs open wider and shows a second, smaller lid inside, with a second, smaller keyhole. Two keys, then. One is still missing."
  },
  {
   "n": 25,
   "city": "Barcelona",
   "head": "Barcelona, towers like candles",
   "text": "The unfinished towers of the great church rise into the dawn, with cranes still standing beside them. The violinist leans on the window next to you. 'Some buildings take a hundred years,' she says. 'Some journeys take fifty. Neither one is late.' Then she takes a folded page from her violin case and puts it in your hand.",
   "a": [
    "Keep the sheet music",
    "V"
   ],
   "b": [
    "Show it to the conductor",
    "C"
   ],
   "clue": "The waltz's last bar, written in violet ink.",
   "tease": "Unfinished towers at dawn.",
   "act": {
    "btn": "Unfold the page",
    "hint": "Tap the folded page",
    "taps": 1,
    "fx": [
     ""
    ]
   },
   "after": "It is old sheet music, and at the very end one bar has been added in fresh violet ink. The last bar of the waltz. 'Margit never wrote the ending,' the violinist says. 'Someone finally did.'"
  },
  {
   "n": 26,
   "city": "Madrid",
   "head": "Madrid, the long plain",
   "text": "For the first time all three of them sit with you at one table in the dining car: the conductor, the violinist and the cartographer. Nobody mentions notes, or keys, or violet ink. They talk about Margit as she was at twenty: stubborn, funny, always counting coins for the next ticket. Over dessert the conductor slides an old leather wallet across the table.",
   "a": [
    "Tell them about Margit at eighty",
    "C"
   ],
   "b": [
    "Just listen",
    "V"
   ],
   "clue": "All three loved her in their own way.",
   "tease": "All three at one table.",
   "act": {
    "btn": "Open the wallet",
    "hint": "Tap the wallet",
    "taps": 1,
    "fx": [
     ""
    ]
   },
   "after": "Inside are fourteen old tickets, each punched once: every fare Margit paid, from Paris all the way to Oslo, and not one after. 'Three years of coins,' the conductor says. The other two laugh with him, and then, quite suddenly, nobody is laughing."
  },
  {
   "n": 27,
   "city": "Seville",
   "head": "Seville, orange trees",
   "text": "The scent of orange blossom fills the whole carriage as the train crosses the plain. The cartographer spreads a new map on your bed, showing only the last few stations. He has drawn the extra city again, this time between Granada and the sea, with no railway leading to it. Then he holds out a pencil.",
   "a": [
    "Study the map",
    "M"
   ],
   "b": [
    "Ask the violinist to play",
    "V"
   ],
   "clue": "The extra city lies between Granada and the sea.",
   "tease": "Orange blossom and a pencil.",
   "act": {
    "btn": "Draw the missing line",
    "hint": "Tap the map",
    "taps": 1,
    "fx": [
     ""
    ]
   },
   "after": "Your pencil runs from Granada towards the coast and stops exactly at the extra city, as if the railway had always meant to go there. 'Tomorrow,' the cartographer says, 'you will see why it was never on the timetable.'"
  },
  {
   "n": 28,
   "city": "Granada",
   "head": "Granada, the red palace",
   "text": "Under the red palace on the hill the train stops longer than it should. Ten minutes. Twenty. Passengers begin to look at their watches. Then the conductor comes down the corridor with his cap in his hands, and you see something you have never seen before: he is nervous. He sits down opposite you.",
   "a": [
    "Take the key with both hands",
    "C"
   ],
   "b": [
    "Ask who made him promise",
    "M"
   ],
   "clue": "The second key, kept for fifty years.",
   "tease": "The train stops too long.",
   "act": {
    "btn": "Look inside his cap",
    "hint": "Tap the cap",
    "taps": 1,
    "fx": [
     ""
    ]
   },
   "after": "Pinned inside the lining is a small brass key, the twin of yours. He unpins it and places it beside yours on the table. 'I promised to hand it over,' he says, 'only to someone who paid every fare themselves.'"
  },
  {
   "n": 29,
   "city": "Porto",
   "head": "Porto, the last bridge",
   "text": "Porto tumbles down to the river in orange roofs and blue tiles. You set both keys beside the music box, and your hands are shaking a little. The first key turns the outer lock, just as before. The second key slides into the small lock inside as if it had been made yesterday.",
   "a": [
    "Read the letter now",
    "V"
   ],
   "b": [
    "Save it for the last station",
    "M"
   ],
   "clue": "A letter from Margit, and one last ticket.",
   "tease": "Both keys.",
   "note": "For whoever finishes my journey.",
   "act": {
    "btn": "Turn the second key",
    "hint": "Tap the key",
    "taps": 1,
    "fx": [
     "click"
    ]
   },
   "after": "The box opens fully and plays the whole waltz, start to end. Inside lies a folded ticket for one more stop, the one crossed out on the old timetable, and a letter in your grandmother's handwriting. It begins: For whoever finishes my journey."
  },
  {
   "n": 30,
   "city": "Lisbon",
   "head": "Lisbon, end of the line",
   "text": "Morning light pours over the river as the night train makes its last slow curve into Lisbon. The brakes sigh. Through the window you see someone waiting alone on the platform, right where Carriage 4 always stops. You do not look yet. First you take out Margit's letter and read it to the end.",
   "a": [
    "Step onto the platform",
    "C"
   ],
   "b": [
    "Turn back to wave at the train",
    "V"
   ],
   "clue": "The journey is finished. So is your goal.",
   "final": true,
   "tease": "The end of the line.",
   "note": "I saved for this one coin at a time, and so did you. The journey was never about the last station. It was about the one who keeps going.",
   "act": {
    "btn": "Unfold the letter",
    "hint": "Tap the letter",
    "taps": 1,
    "fx": [
     ""
    ]
   },
   "after": "Her handwriting is small and steady. I saved for this one coin at a time, and so did you. The journey was never about the last station. It was about the one who keeps going. You fold the letter, and the doors of the train slide open."
  }
 ]
};
if (typeof module !== "undefined" && module.exports) module.exports = NTStory; else window.NTStory = NTStory;
