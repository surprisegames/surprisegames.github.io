/* The Night Train story: generated from design/night-train/chapters.json (approved). Teasers are the short ticket lines. "note" marks the words written in violet ink (shown as a handwritten note). */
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
"text": "The ticket arrived in a plain envelope: your name, and one line in violet ink. Carriage 4. Do not be late. Now the train breathes beside you like a sleeping animal, and a conductor with a silver moustache bows as if he has been expecting you for years.",
"a": [
"Ask who sent the ticket",
"C"
],
"b": [
"Smile and simply board",
"V"
],
"clue": "The conductor knew your name before you said it.",
"tease": "a ticket you never bought",
"note": "Carriage 4. Do not be late."
},
{
"n": 2,
"city": "Brussels",
"head": "Brussels, a quarter to one",
"text": "Seat 4B is yours, yet a folded coat already lies across it. Nobody claims it. In the pocket you find a pencil sketch of a station you have never seen, with a tiny cross drawn beside the clock.",
"a": [
"Keep the sketch",
"M"
],
"b": [
"Give the coat to the conductor",
"C"
],
"clue": "A sketch of a station that does not exist. A cross beside its clock.",
"tease": "a seat that is always taken"
},
{
"n": 3,
"city": "Amsterdam",
"head": "Amsterdam, after midnight",
"text": "Somewhere in the train a violin begins, soft as rain on the canals. You follow the sound down the corridor. The music stops the moment you reach the door, and the compartment behind it is empty, still warm.",
"a": [
"Knock on the next door",
"V"
],
"b": [
"Return to your seat and listen",
"M"
],
"clue": "The violin only plays while the train is moving.",
"tease": "music after midnight"
},
{
"n": 4,
"city": "Berlin",
"head": "Berlin, two in the morning",
"text": "The dining car is closed, but one lamp is lit. A man with ink on his fingers is drawing a map on a napkin. He looks up. 'You have her eyes,' he says, then folds the napkin away before you can ask whose.",
"a": [
"Ask him whose eyes",
"M"
],
"b": [
"Order tea and wait",
"C"
],
"clue": "Someone on this train knew a woman with your eyes.",
"tease": "a map on a napkin"
},
{
"n": 5,
"city": "Prague",
"head": "Prague, under a hundred spires",
"text": "A second note waits on your pillow. The train you are on is the one she never got off. Look at the old timetable. In the corridor hangs a framed timetable from fifty years ago. One stop has been crossed out by hand.",
"a": [
"Photograph the timetable",
"C"
],
"b": [
"Ask the violinist about it",
"V"
],
"clue": "An old timetable. One station crossed out by hand.",
"tease": "an old timetable",
"note": "The train you are on is the one she never got off. Look at the old timetable."
},
{
"n": 6,
"city": "Salzburg",
"head": "Salzburg, snow on the windows",
"text": "The violinist plays a waltz you somehow know. Your grandmother used to hum it while she cooked. When you tell her, she lowers the bow. 'Then she kept it,' she whispers, and leaves the rest of the sentence on the platform.",
"a": [
"Hum the rest of the waltz",
"V"
],
"b": [
"Ask what Margit kept",
"M"
],
"clue": "The violinist knows your grandmother's waltz.",
"tease": "a waltz you know"
},
{
"n": 7,
"city": "Vienna",
"head": "Carriage 4, a quarter past one",
"text": "The violinist did not play tonight. Instead, a folded note waited under your teacup, written in violet ink: Vienna is not where you think it is. Across the aisle, the conductor watches you read it.",
"a": [
"Show the note to the conductor",
"C"
],
"b": [
"Keep it secret, for now",
"M"
],
"clue": "Violet ink. The conductor's pen is violet too... but so is the cartographer's.",
"tease": "violet ink",
"note": "Vienna is not where you think it is."
},
{
"n": 8,
"city": "Budapest",
"head": "Budapest, lights on the river",
"text": "The cartographer unrolls a map of Europe with one extra city between the Danube and the hills. 'Every map I draw has it,' he says. 'Someone once asked me to keep it there until the right person came.'",
"a": [
"Ask who asked him",
"M"
],
"b": [
"Trace the extra city with your finger",
"V"
],
"clue": "A city that appears on only one man's maps.",
"tease": "a city on no map"
},
{
"n": 9,
"city": "Kraków",
"head": "Kraków, a trumpet at midnight",
"text": "From the station you hear a trumpet call that breaks off in the middle. The conductor smiles. 'Unfinished things wait for us,' he says, and punches your ticket twice, once for you and once for an empty seat.",
"a": [
"Ask about the empty seat",
"C"
],
"b": [
"Sit in the empty seat",
"V"
],
"clue": "Your ticket was punched twice.",
"tease": "a ticket punched twice"
},
{
"n": 10,
"city": "Warsaw",
"head": "Warsaw, the halfway lamp",
"text": "At the station a boy hands you an envelope and runs. Inside: a photograph of a young woman on this very train, laughing, in Carriage 4. On the back, in violet ink: Who do you think wrote to you? Write it down. You may change your mind.",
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
"tease": "who is the stranger?",
"note": "Who do you think wrote to you? Write it down. You may change your mind."
},
{
"n": 11,
"city": "Gdańsk",
"head": "Gdańsk, salt in the air",
"text": "The train waits for the sea fog to lift. The violinist stands at the window and says your grandmother once missed this stop because she was laughing too hard at a joke the conductor told. 'He has never told it since.'",
"a": [
"Ask the conductor for the joke",
"C"
],
"b": [
"Ask the violinist what came after",
"V"
],
"clue": "Margit missed a stop because she was laughing.",
"tease": "fog over the sea"
},
{
"n": 12,
"city": "Copenhagen",
"head": "Copenhagen, the ferry crossing",
"text": "The whole train rolls onto a ferry. On deck, the cartographer drops a page into the wind. You catch it: a list of thirty cities, and next to the twenty-ninth, a tiny drawing of a key.",
"a": [
"Give the page back",
"M"
],
"b": [
"Keep it and say nothing",
"V"
],
"clue": "Station 29 is marked with a key.",
"tease": "a page in the wind"
},
{
"n": 13,
"city": "Stockholm",
"head": "Stockholm, the long blue night",
"text": "In your compartment you find a music box with a missing key. When you lift the lid it plays three notes of the waltz and stops. Somebody wants you to find the key before the end of the line.",
"a": [
"Ask the violinist about the box",
"V"
],
"b": [
"Search the corridor for the key",
"C"
],
"clue": "A music box that needs a key.",
"tease": "a music box"
},
{
"n": 14,
"city": "Oslo",
"head": "Oslo, the most northern stop",
"text": "The conductor tells you this is as far north as the train ever goes. 'Your grandmother stood right there,' he says, pointing at a bench on the platform, 'and decided to turn back. Nobody ever knew why.'",
"a": [
"Sit on the bench",
"C"
],
"b": [
"Ask the cartographer why she turned back",
"M"
],
"clue": "Margit turned back at the northernmost stop.",
"tease": "the most northern stop"
},
{
"n": 15,
"city": "Hamburg",
"head": "Hamburg, cranes like sleeping birds",
"text": "A third note: Halfway home. She saved for this journey for three years, one coin at a time. You are doing the same. Under the note lies one old coin with a hole through the middle.",
"a": [
"Thread the coin on a string",
"V"
],
"b": [
"Show the coin to the cartographer",
"M"
],
"clue": "Margit saved for the trip for three years.",
"tease": "a coin with a hole",
"note": "Halfway home. She saved for this journey for three years, one coin at a time. You are doing the same."
},
{
"n": 16,
"city": "Cologne",
"head": "Cologne, the cathedral in the window",
"text": "The cathedral fills the whole window, black against the stars. The violinist joins you and confesses she was once Margit's pupil. 'She played better than I do,' she says. 'She gave it up when she came home.'",
"a": [
"Ask why she gave it up",
"V"
],
"b": [
"Ask who brought her home",
"C"
],
"clue": "Margit once played the violin.",
"tease": "the cathedral window"
},
{
"n": 17,
"city": "Zurich",
"head": "Zurich, a clock that is never late",
"text": "The station clock shows the right time, but the conductor's watch is exactly fifty years behind. 'I keep it for someone,' he says. 'A promise is a kind of timetable.'",
"a": [
"Ask about the promise",
"C"
],
"b": [
"Check your own watch",
"M"
],
"clue": "The conductor keeps a promise to someone.",
"tease": "a watch fifty years slow"
},
{
"n": 18,
"city": "Milan",
"head": "Milan, the glass arcade",
"text": "Through the window you see a glass roof shining like a lantern. The cartographer shows you his oldest map, signed in two hands: his own, and an elegant M. 'We drew it together,' he says, 'on the night she turned back.'",
"a": [
"Ask what they drew",
"M"
],
"b": [
"Compare the M with your photo",
"V"
],
"clue": "A map signed with an M.",
"tease": "a map signed M"
},
{
"n": 19,
"city": "Venice",
"head": "Venice, water instead of streets",
"text": "The train crosses the lagoon as if it were floating. A gondolier on the platform hands you a violet envelope: Almost there. The violinist plays tonight for you alone, and for the first time she finishes the waltz.",
"a": [
"Thank the violinist",
"V"
],
"b": [
"Open the envelope at once",
"M"
],
"clue": "The waltz has an ending after all.",
"tease": "an envelope on the water",
"note": "Almost there."
},
{
"n": 20,
"city": "Florence",
"head": "Florence, the red dome",
"text": "The dome glows above the rooftops. A second photograph waits for you: Margit with three young friends on a platform. A conductor, a girl with a violin case, a boy with rolled maps. On the back: Who wrote to you? Change your answer if you like.",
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
"tease": "who is the stranger now?",
"note": "Who wrote to you? Change your answer if you like."
},
{
"n": 21,
"city": "Rome",
"head": "Rome, fountains at three in the morning",
"text": "The conductor tells you why the coin has a hole: Margit tossed coins in every fountain, but kept one to remember the way back. 'People who plan to return,' he says, 'always keep one coin.'",
"a": [
"Toss a coin of your own",
"C"
],
"b": [
"Keep yours, like she did",
"M"
],
"clue": "The holed coin was Margit's way back.",
"tease": "the coin she kept"
},
{
"n": 22,
"city": "Naples",
"head": "Naples, the volcano asleep",
"text": "The train runs along the bay under a sleeping volcano. The cartographer admits the extra city on his maps is not a city at all. It is a promise, drawn where Margit wanted to go next.",
"a": [
"Ask where she wanted to go",
"M"
],
"b": [
"Ask the violinist if she knew",
"V"
],
"clue": "The extra city is a promise, not a place.",
"tease": "a sleeping volcano"
},
{
"n": 23,
"city": "Nice",
"head": "Nice, a promenade of lamps",
"text": "Palm trees sway outside. A note slides under your door: She did not stop because she was afraid. She stopped because she wanted to come back with someone. Look in your own pocket.",
"a": [
"Check your pocket",
"C"
],
"b": [
"Ask the violinist to read it",
"V"
],
"clue": "Margit wanted to come back with someone.",
"tease": "look in your pocket",
"note": "She did not stop because she was afraid. She stopped because she wanted to come back with someone. Look in your own pocket."
},
{
"n": 24,
"city": "Marseille",
"head": "Marseille, the old harbour",
"text": "In your pocket: a tiny brass key you are certain was not there before. The music box in your compartment opens wider with it, but there is a second lock inside. Two keys, then. One is still missing.",
"a": [
"Ask the conductor about keys",
"C"
],
"b": [
"Ask the cartographer about the second lock",
"M"
],
"clue": "The music box has a second lock.",
"tease": "a tiny brass key"
},
{
"n": 25,
"city": "Barcelona",
"head": "Barcelona, towers like candles",
"text": "The unfinished towers rise in the dawn light. The violinist laughs: 'Some buildings take a hundred years. Some journeys take fifty. Neither is late.' She gives you a page of sheet music with the waltz's final bar.",
"a": [
"Keep the sheet music",
"V"
],
"b": [
"Show it to the conductor",
"C"
],
"clue": "The waltz's last bar, written in violet ink.",
"tease": "the last bar of a waltz"
},
{
"n": 26,
"city": "Madrid",
"head": "Madrid, the long plain",
"text": "The three of them sit with you in the dining car for the first time. Nobody says anything about notes. They talk about Margit as she was at twenty: stubborn, funny, always counting coins for the next ticket.",
"a": [
"Tell them about Margit at eighty",
"C"
],
"b": [
"Just listen",
"V"
],
"clue": "All three loved her in their own way.",
"tease": "dinner with three friends"
},
{
"n": 27,
"city": "Seville",
"head": "Seville, orange trees",
"text": "The scent of oranges fills the carriage. The cartographer gives you a map of the last three stations, with the extra city drawn between Granada and the sea. 'Tomorrow,' he says, 'you will see why it was never on the timetable.'",
"a": [
"Study the map",
"M"
],
"b": [
"Ask the violinist to play",
"V"
],
"clue": "The extra city lies between Granada and the sea.",
"tease": "the scent of oranges"
},
{
"n": 28,
"city": "Granada",
"head": "Granada, the red palace",
"text": "Under the red palace the train stops longer than it should. The conductor unpins a small brass key from inside his cap and places it beside yours. 'I promised to hand it over,' he says, 'only to someone who paid every fare themselves.'",
"a": [
"Take the key with both hands",
"C"
],
"b": [
"Ask who made him promise",
"M"
],
"clue": "The second key, kept for fifty years.",
"tease": "the second key"
},
{
"n": 29,
"city": "Porto",
"head": "Porto, the last bridge",
"text": "Both keys turn. The music box opens fully and plays the whole waltz. Inside is a folded ticket for one more stop, the stop that was crossed out, and a letter in your grandmother's handwriting that begins: For whoever finishes my journey.",
"a": [
"Read the letter now",
"V"
],
"b": [
"Save it for the last station",
"M"
],
"clue": "A letter from Margit, and one last ticket.",
"tease": "both keys turn",
"note": "For whoever finishes my journey."
},
{
"n": 30,
"city": "Lisbon",
"head": "Lisbon, end of the line",
"text": "Morning light pours over the river as the train arrives. The note-writer is waiting on the platform. Margit's letter ends: I saved for this one coin at a time, and so did you. The journey was never about the last station. It was about the one who keeps going.",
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
"tease": "the end of the line",
"note": "I saved for this one coin at a time, and so did you. The journey was never about the last station. It was about the one who keeps going."
}
]
};
if (typeof module !== "undefined" && module.exports) module.exports = NTStory; else window.NTStory = NTStory;
