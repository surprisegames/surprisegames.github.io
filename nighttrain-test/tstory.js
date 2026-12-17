/* The Time Train story (second journey). Same chapter format as story.js, plus "year" (on the ticket and above the door)
   and "diff" (the one thing that changed between then and now, tapped on the arrival picture). */
var NTTime = {
 "title": "The Time Train",
 "story": "time",
 "premise": "A letter postmarked 1925 arrives at your door with a ticket: Night train, Carriage 9. The train runs back. Each night the train goes one step further into the past, from today to 1925, and you see each city as it was then. Three friends, Ilona the clockmaker, Teodor the postman and Vera the singer, once saved one coin a day for one ticket. Who wrote to you, and why?",
 "suspects": {
  "K": "Ilona, the clockmaker: fixes station clocks in every year, carries a brass key on a faded ribbon.",
  "P": "Teodor, the postman: carries a satchel of letters that were never delivered.",
  "S": "Vera, the singer: sings the song about one coin a day in station cafés."
 },
 "endings": {
  "K": "Ilona waits under the clock. She wrote the letter in 1932, the year the second ticket was bought, and posted it to whoever would one day finish saving. She winds the clock, takes your hand, and puts the brass key on its faded ribbon around your neck: the key to every station clock on the line.",
  "P": "Teodor waits under the clock with his satchel finally empty. He wrote the letter to say sorry for taking the first ticket, and carried it for a hundred years until someone saved enough to deserve it. He gives you his cap and the last stamp, still unused.",
  "S": "Vera waits under the clock and sings the whole song, every verse. She wrote the letter so the song would have an ending, and the ending is you. She gives you the record from Riga, with a new line on the sleeve: For the 9.15, and the one who came back."
 },
 "rules_for_engine": "Same engine as story 1: 30 chapters, Express 15 = 2 chapters per station, Classic 30 = 1, Grand Tour 60 = chapters split in two halves (text+act / after+choice). Choices add points to K, P or S; ending = most points (tie: most recent). Guesses at chapters 10 and 20. NEW: each chapter has 'year' (shown on the ticket and above the door) and 'diff' (then/now): the arrival scene shows the city split in two, left half 'then' (sepia #e9c9a6 sky, brown #7a4a3a buildings), right half 'now' (night, style C), with ONE visible difference the player taps. Never blocks: after 2 wrong taps the difference glows.",
 "chapters": [
  {
   "n": 1,
   "city": "Bilbao",
   "year": 2026,
   "head": "Bilbao, rain on silver walls",
   "text": "The letter was waiting on your doormat this morning, its stamp so old the colours had faded to tea. The postmark says 1925. The address is yours, written in careful copperplate. Inside, one line and a ticket printed on card as thick as a playing card: Night train, Carriage 9. The train runs back. Now you stand on a platform of silver walls, and a train you have never seen pulls in without a sound.",
   "a": [
    "Read the letter once more",
    "P"
   ],
   "b": [
    "Look at the station clock",
    "K"
   ],
   "clue": "A letter from 1925, addressed to you, and a ticket for a train that runs back.",
   "tease": "A letter posted a hundred years ago.",
   "act": {
    "btn": "Show your ticket",
    "hint": "Tap the ticket",
    "taps": 1,
    "fx": [
     "click"
    ]
   },
   "after": "No conductor comes. The card simply warms in your hand, and the door of Carriage 9 slides open by itself. Above it, a small brass sign you could swear was blank a second ago now reads: 2026.",
   "reply": [
    "You unfold the letter again. On the back, so faint you missed it at home, someone has written in pencil: Delivered late. So sorry. T.",
    "The station clock says 23:59 and refuses to move. A woman with a leather tool bag glances at it, then at you, and smiles as if you share a secret."
   ],
   "ev": [
    "Someone signed T. apologised on the back of the letter for delivering it late.",
    "A woman with a tool bag smiled at the frozen clock as if she knew why it stopped."
   ],
   "diff": {
    "then": "2026: the clock stops at 23:59",
    "now": "the clock is running"
   },
   "note": "Night train, Carriage 9. The train runs back."
  },
  {
   "n": 2,
   "city": "Bordeaux",
   "year": 2023,
   "head": "Bordeaux, three years ago",
   "text": "You wake to a gentle jolt. The sign above the door now says 2023, and the city outside looks almost the same, only younger somehow: a crane where a new tower should be, a café you remember closing still open and bright. In the corridor a man in a postman's cap sorts envelopes into a battered satchel, each one yellowed at the edges.",
   "a": [
    "Offer to help sort the post",
    "P"
   ],
   "b": [
    "Ask the woman with the tool bag",
    "K"
   ],
   "clue": "Each night the train goes back in time. Tonight: 2023.",
   "tease": "The window shows 2023.",
   "act": {
    "btn": "Find what changed",
    "hint": "Tap the crane on the skyline",
    "taps": 1,
    "fx": [
     "tick"
    ]
   },
   "after": "The tower you know is not built yet. Only its crane stands there, lit red at the top. You are not dreaming. Each night, this train goes back in time.",
   "reply": [
    "He lets you help. Every envelope has a different year on its stamp, and none of them has ever been delivered. 'I am behind,' he says. 'A little.'",
    "The clockmaker, as she calls herself, says only: 'Watch the clocks, not the calendars. Calendars lie. Clocks just forget.'"
   ],
   "ev": [
    "The postman carries letters from many years, none of them delivered.",
    "The clockmaker says calendars lie, but clocks only forget."
   ],
   "diff": {
    "then": "2023: a crane, no tower",
    "now": "the new tower stands"
   }
  },
  {
   "n": 3,
   "city": "Lyon",
   "year": 2019,
   "head": "Lyon, where two rivers meet",
   "text": "In 2019 the station at Lyon is crowded and loud. Through the steam you hear a woman singing in a little café on the platform, an old song about saving one coin each day until the coins become a journey. The people at the tables keep talking, but you cannot stop listening.",
   "a": [
    "Ask the postman about the song",
    "P"
   ],
   "b": [
    "Hum the tune back",
    "S"
   ],
   "clue": "A song about saving one coin a day until the coins become a journey.",
   "tease": "Music from a station café.",
   "act": {
    "btn": "Listen closely",
    "hint": "Tap the café window",
    "taps": 1,
    "fx": [
     "♪"
    ]
   },
   "after": "The singer catches your eye through the glass and sings one line straight to you: One coin a day, and one day you go. Then the whistle blows and she is gone from the window.",
   "reply": [
    "The postman goes pale. 'That song,' he says. 'I have heard it in every year I have stopped in. Always the same voice.'",
    "You hum it under your breath. From the next carriage the same tune answers you, faint, as if the singer is somewhere on board."
   ],
   "ev": [
    "The postman has heard the same voice sing that song in every year.",
    "The singer seems to be on board: she answered your humming from the next carriage."
   ],
   "diff": {
    "then": "2019: a café on the platform",
    "now": "the café is gone"
   },
   "note": "One coin a day, and one day you go."
  },
  {
   "n": 4,
   "city": "Geneva",
   "year": 2015,
   "head": "Geneva, a lake full of stars",
   "text": "The lake is black glass full of reflected stars. The clockmaker kneels by the station clock with her tools spread on a cloth. She is not repairing it. She is setting it, carefully, to a time ten years ahead. 'So it remembers you were here,' she says, without looking up.",
   "a": [
    "Ask who carved your initials",
    "K"
   ],
   "b": [
    "Ask about the singer",
    "S"
   ],
   "clue": "Your initials and today's date are carved under the clock, in someone else's hand.",
   "tease": "A clock that is ten years fast.",
   "act": {
    "btn": "Hold the lamp for her",
    "hint": "Tap the lantern",
    "taps": 2,
    "fx": [
     "tick",
     "click"
    ]
   },
   "after": "Under the clock face you see a scratched row of tiny initials and dates. One of them is yours, today's date, in handwriting that is not yours.",
   "reply": [
    "'Someone who wanted you to be expected,' she says. Her brass key slips back into her pocket on a ribbon of faded violet.",
    "'Vera,' she says. 'She sings for the trains. She has sung on this line longer than I have fixed clocks.' She looks away quickly."
   ],
   "ev": [
    "The clockmaker carries a brass key on an old ribbon.",
    "The singer's name is Vera. She has sung on this line for a very long time."
   ],
   "diff": {
    "then": "2015: the clock face is white",
    "now": "the clock face is black"
   }
  },
  {
   "n": 5,
   "city": "Strasbourg",
   "year": 2011,
   "head": "Strasbourg, a pink cathedral",
   "text": "In 2011 the cathedral glows pink above the roofs. On your seat lies a coin you did not leave there, an old one with a neat round hole through the middle, threaded on a string. A small label is tied to it: The first coin. Keep it until the last station.",
   "a": [
    "Show it to the postman",
    "P"
   ],
   "b": [
    "Ask Vera about the coin",
    "S"
   ],
   "clue": "An old coin with a hole, marked TOGETHER: the first coin.",
   "tease": "A coin with a hole.",
   "act": {
    "btn": "Pick up the coin",
    "hint": "Tap the coin",
    "taps": 1,
    "fx": [
     "clink"
    ]
   },
   "after": "It is warm, as if someone held it a long time. The year on it is worn away. Only one word is still clear around the edge: TOGETHER.",
   "reply": [
    "The postman turns it over. 'This came in a letter once,' he says slowly, 'but the letter was too heavy to send, so I kept the coin to post later.'",
    "Vera laughs softly. 'Oh, I know this coin,' she says. 'We all had one. The holes were so we could thread them together.'"
   ],
   "ev": [
    "The postman once kept a coin from a letter too heavy to send.",
    "Vera says 'we all' had a coin like this, threaded together."
   ],
   "diff": {
    "then": "2011: tram lines in the square",
    "now": "no tram lines"
   },
   "note": "The first coin. Keep it until the last station."
  },
  {
   "n": 6,
   "city": "Luxembourg",
   "year": 2007,
   "head": "Luxembourg, bridges over a gorge",
   "text": "The station hotel in 2007 keeps an old guestbook open on a stand. You turn back the pages: 1990, 1970, 1950. The same three first names appear again and again, decade after decade, always on the same night of the year: Ilona, Teodor, Vera.",
   "a": [
    "Write your name in the blank",
    "K"
   ],
   "b": [
    "Leave the blank line empty",
    "P"
   ],
   "clue": "Ilona, Teodor and Vera: three names, every decade, and a blank place beside them.",
   "tease": "Three names in a guestbook.",
   "act": {
    "btn": "Turn back the pages",
    "hint": "Swipe the guestbook",
    "taps": 3,
    "fx": [
     "rustle",
     "rustle",
     "rustle"
    ]
   },
   "after": "On the oldest page you can reach, 1931, the three names are written together, and beside them a fourth line has been left blank, as if they were saving a place.",
   "reply": [
    "You write your name. The ink dries at once, as if the page was waiting. Across the lobby the clockmaker's watch begins to tick again.",
    "You close the book gently. The postman, passing, touches the cover with two fingers, like a man greeting an old friend."
   ],
   "ev": [
    "The clockmaker's stopped watch started again when you wrote your name.",
    "The postman greeted the old guestbook like a friend."
   ],
   "diff": {
    "then": "2007: a red bridge",
    "now": "the bridge is grey"
   }
  },
  {
   "n": 7,
   "city": "Bruges",
   "year": 2003,
   "head": "Bruges, bells over canals",
   "text": "The bells of Bruges ring as the train stops: you count, and they ring thirteen times. Nobody else seems to notice. On the platform a boy sells paper boats, and he gives you one for free. On its sail someone has drawn a tiny clock with no hands.",
   "a": [
    "Ask the clockmaker about thirteen bells",
    "K"
   ],
   "b": [
    "Ask Vera about the boat",
    "S"
   ],
   "clue": "A ticket stub from 1925, Carriage 9, with the date punched out.",
   "tease": "The bells ring thirteen.",
   "act": {
    "btn": "Count the bells",
    "hint": "Tap each bell",
    "taps": 4,
    "fx": [
     "ting",
     "ting",
     "ting",
     "ting"
    ]
   },
   "after": "Thirteen. Inside the paper boat, folded small, is a train ticket stub from 1925, Carriage 9, with a hole punched where the date should be.",
   "reply": [
    "'Thirteen is the hour that is not on any clock,' she says. 'It is the hour for people who missed their train.'",
    "Vera turns the boat in her fingers. 'I made these once,' she says, 'when I was a girl, to sell at stations. For the ticket money.'"
   ],
   "ev": [
    "The clockmaker says the thirteenth hour is for people who missed their train.",
    "Vera once folded paper boats to save money for a ticket."
   ],
   "diff": {
    "then": "2003: a windmill by the canal",
    "now": "no windmill"
   }
  },
  {
   "n": 8,
   "city": "Ghent",
   "year": 1999,
   "head": "Ghent, a castle by the water",
   "text": "It is 1999, and fireworks are being tested over the castle for the new year still to come. The postman sits alone with his satchel open. However many letters he takes out, it never seems emptier. 'Every year I deliver some,' he says. 'Every year more arrive.'",
   "a": [
    "Offer to carry it to Istanbul",
    "P"
   ],
   "b": [
    "Take it to Vera",
    "S"
   ],
   "clue": "A letter for a café in Istanbul, 1925. The sender's initial: V.",
   "tease": "A satchel that never empties.",
   "act": {
    "btn": "Help him read one address",
    "hint": "Tap an envelope",
    "taps": 1,
    "fx": [
     "rustle"
    ]
   },
   "after": "The envelope is addressed to a café in Istanbul, 1925. The sender's name has been smudged by rain, but the first letter is clear: V.",
   "reply": [
    "He hands it to you with both hands, like something fragile. 'Then you are the second person to try,' he says.",
    "Vera reads the address and goes very still. 'I wrote to that café once,' she says. 'I never knew if it arrived.'"
   ],
   "ev": [
    "The postman says you are the second person who has tried to carry this letter.",
    "Vera wrote to the café in Istanbul once, and never knew if it arrived."
   ],
   "diff": {
    "then": "1999: fireworks over the castle",
    "now": "a dark sky"
   }
  },
  {
   "n": 9,
   "city": "Rotterdam",
   "year": 1995,
   "head": "Rotterdam, a bridge like a swan",
   "text": "You look for the white bridge shaped like a swan and it is not there. In 1995 it is still only a plan. The clockmaker stands beside you at the window. 'Things get built,' she says. 'People get older. Only promises stay the same size.'",
   "a": [
    "Ask about the photograph",
    "K"
   ],
   "b": [
    "Ask what promise she means",
    "P"
   ],
   "clue": "Three friends, one ticket, and a promise to meet at the beginning.",
   "tease": "The swan bridge is missing.",
   "act": {
    "btn": "Find the missing bridge",
    "hint": "Tap the empty river",
    "taps": 1,
    "fx": [
     "tick"
    ]
   },
   "after": "Where the bridge will be there is only dark water. The clockmaker opens her pocket watch. Inside the lid is a tiny photograph of three young friends on a platform, all laughing.",
   "reply": [
    "'We were nineteen,' she says. 'Two of us were going to leave, and one was going to stay. We never agreed who.'",
    "'To meet again at the beginning,' she says, 'whoever got the ticket.' She snaps the watch shut before you can ask more."
   ],
   "ev": [
    "The clockmaker keeps a photo of three young friends inside her watch.",
    "The three friends promised to meet again 'at the beginning', whoever got the ticket."
   ],
   "diff": {
    "then": "1995: no swan bridge",
    "now": "the swan bridge"
   }
  },
  {
   "n": 10,
   "city": "Bremen",
   "year": 1991,
   "head": "Bremen, four musicians in bronze",
   "text": "In 1991 the walls are new news, and the station hums with people going home. A note in pencil waits on your seat, the same hand as the back of your letter: You have met all three of us now. Who wrote to you? Choose. You can change it later.",
   "a": [
    "The clockmaker wrote it",
    "K"
   ],
   "b": [
    "The singer wrote it",
    "S"
   ],
   "clue": "A second holed coin, which clicks against the first.",
   "tease": "Who wrote your letter?",
   "act": {
    "btn": "Read the note",
    "hint": "Tap the note",
    "taps": 1,
    "fx": [
     "rustle"
    ]
   },
   "after": "Under the note lies a second coin with a hole, threaded on a string like yours. When you hold the two together, they click as if they were made to fit.",
   "reply": [
    "You write Ilona, the clockmaker, in your notebook and underline it twice. It is only a guess. You can change it later.",
    "You write Vera, the singer, in your notebook and underline it twice. It is only a guess. You can change it later."
   ],
   "ev": [
    "You guessed the clockmaker.",
    "You guessed the singer."
   ],
   "diff": {
    "then": "1991: a wall of posters",
    "now": "a plain wall"
   },
   "note": "You have met all three of us now. Who wrote to you? Choose. You can change it later.",
   "guess": true
  },
  {
   "n": 11,
   "city": "Leipzig",
   "year": 1987,
   "head": "Leipzig, an organ at dawn",
   "text": "It is 1987. Every window along the street holds a small candle, and an organ is playing somewhere in the dark. Vera sits on a bench on the platform, wrapped in a coat too big for her. 'I sang here the night everything was about to change,' she says. 'I did not know it yet.'",
   "a": [
    "Ask Vera why she sings for trains",
    "S"
   ],
   "b": [
    "Ask the postman about this year",
    "P"
   ],
   "clue": "Three candles together in one window.",
   "tease": "Candles in the windows.",
   "act": {
    "btn": "Count the candles",
    "hint": "Tap three windows",
    "taps": 3,
    "fx": [
     "one",
     "two",
     "three"
    ]
   },
   "after": "Three candles stand together in one window, close as old friends. The rest stand alone.",
   "reply": [
    "'Because trains go, and songs stay,' she says. 'Someone has to remember the people who left.'",
    "'I delivered one letter here,' he says, 'to a woman who had waited thirty years for it. She read it and laughed.'"
   ],
   "ev": [
    "Vera sings to remember the people who left.",
    "The postman once delivered a letter thirty years late and saw it make someone laugh."
   ],
   "diff": {
    "then": "1987: candles in every window",
    "now": "bright electric lights"
   }
  },
  {
   "n": 12,
   "city": "Dresden",
   "year": 1983,
   "head": "Dresden, a city rebuilt",
   "text": "In 1983 the great church is still a heap of black stones in the square. Each one, the clockmaker tells you, will one day be numbered and put back exactly where it belongs. She holds out her hand. In it is a small stone with a number painted on it: 9.",
   "a": [
    "Ask why she kept it",
    "K"
   ],
   "b": [
    "Ask Vera if she knows the stone",
    "S"
   ],
   "clue": "A stone numbered 9: for the one who comes back.",
   "tease": "Numbered stones.",
   "act": {
    "btn": "Take the stone",
    "hint": "Tap the stone",
    "taps": 1,
    "fx": [
     "clink"
    ]
   },
   "after": "Carriage 9. The same number as your ticket. On the other side, scratched very small: for the one who comes back.",
   "reply": [
    "'Because some things are only lost until someone puts them back,' she says. 'That is all I do. I put clocks back.'",
    "Vera turns pale. 'That was mine,' she says. 'I gave it to someone who promised to come back. I did not know she kept it.'"
   ],
   "ev": [
    "The clockmaker kept a stone marked 9 'for the one who comes back'.",
    "Vera once gave the stone to a friend who promised to come back."
   ],
   "diff": {
    "then": "1983: a heap of stones",
    "now": "the church stands"
   }
  },
  {
   "n": 13,
   "city": "Wrocław",
   "year": 1979,
   "head": "Wrocław, a market square",
   "text": "In 1979 the postman leads you to the luggage van. Behind the trunks, wrapped in a tablecloth, is a biscuit tin, dented and painted with flowers. It rattles when you lift it. 'It has been riding this train for longer than I have,' he says. 'Nobody ever claims it.'",
   "a": [
    "Ask the postman who packed it",
    "P"
   ],
   "b": [
    "Count the coins",
    "K"
   ],
   "clue": "A tin of coins saved one a day from 1922 until it suddenly stops in 1925.",
   "tease": "A tin of coins.",
   "act": {
    "btn": "Shake the tin",
    "hint": "Tap the tin",
    "taps": 2,
    "fx": [
     "clink",
     "clink"
    ]
   },
   "after": "It is heavy with coins, many with holes in the middle. Taped inside the lid is a list of dates, one coin a day, starting in 1922 and stopping suddenly in 1925.",
   "reply": [
    "'A girl in Istanbul,' he says. 'She gave it to me to deliver with a letter. But the address was a ticket office, and it had closed.'",
    "You stop at three hundred. 'One coin a day,' the clockmaker says behind you. 'For three years. That was the price of a ticket then.'"
   ],
   "ev": [
    "The postman was given the tin to deliver by a girl in Istanbul.",
    "The clockmaker knows exactly how long it took to save the coins: three years."
   ],
   "diff": {
    "then": "1979: a horse and cart",
    "now": "a car"
   }
  },
  {
   "n": 14,
   "city": "Poznań",
   "year": 1975,
   "head": "Poznań, two goats at noon",
   "text": "In 1975 the town hall clock is stuck at noon, and the two little mechanical goats that should come out and butt heads are frozen half way. The clockmaker frowns. 'This one I promised to fix,' she says. 'Hold the ladder?'",
   "a": [
    "Ask who she promised",
    "K"
   ],
   "b": [
    "Ask the postman why the goats matter",
    "P"
   ],
   "clue": "Ilona promised a singer that she would keep the city clocks alive.",
   "tease": "The clock is stuck at noon.",
   "act": {
    "btn": "Steady the ladder",
    "hint": "Tap the ladder twice",
    "taps": 2,
    "fx": [
     "squeak",
     "squeak"
    ]
   },
   "after": "She opens a tiny door in the clock and the goats spring free and clash horns. Everyone on the platform claps. She climbs down with oil on her cheek, grinning like a girl.",
   "reply": [
    "'Someone who said a city is not alive until its clocks are,' she says. 'She was a singer. She was right.'",
    "'There was a letter about these goats,' he says. 'A child asked who would fix them. I never found who to give the answer to.'"
   ],
   "ev": [
    "The clockmaker made a promise to a singer to keep clocks alive.",
    "The postman carries a child's letter asking who would fix the goats."
   ],
   "diff": {
    "then": "1975: the goats are stuck",
    "now": "the goats come out"
   }
  },
  {
   "n": 15,
   "city": "Vilnius",
   "year": 1971,
   "head": "Vilnius, halfway back",
   "text": "Halfway. The sign above the door says 1971, and the coin on your string has grown heavier. A new pencil note lies in the tin: She saved for three years. Then she gave the tin away. Why would anyone give away a ticket?",
   "a": [
    "Add a coin of your own",
    "P"
   ],
   "b": [
    "Ask Vera if she knows why",
    "S"
   ],
   "clue": "The saver gave the tin away. Strangers kept adding coins.",
   "tease": "Halfway back in time.",
   "act": {
    "btn": "Open the tin lid",
    "hint": "Tap the lid",
    "taps": 1,
    "fx": [
     "click"
    ]
   },
   "after": "Under the list of dates there is a second list, shorter, in a different hand: names of people who added a coin as the tin travelled. Strangers, all of them, in every decade.",
   "reply": [
    "You add a coin. It lands with a sound like a door closing softly. The postman nods. 'That is how it always grew,' he says.",
    "'Because the one who saved it was not the one who needed to go,' Vera says, and then says nothing more for a long time."
   ],
   "ev": [
    "Strangers added coins to the tin as the postman carried it.",
    "Vera says the person who saved was not the one who needed to go."
   ],
   "diff": {
    "then": "1971: a stone gate, no flag",
    "now": "a flag on the gate"
   },
   "note": "Why would anyone give away a ticket?"
  },
  {
   "n": 16,
   "city": "Riga",
   "year": 1967,
   "head": "Riga, cats on the rooftops",
   "text": "In 1967 a gramophone plays in the station waiting room. The record has no label, only a handwritten sleeve: V. sings for the 9.15. When the needle drops, the song about the coins fills the room, but this time there is a second voice humming the harmony.",
   "a": [
    "Ask Vera about the duet",
    "S"
   ],
   "b": [
    "Ask Ilona about the duet",
    "K"
   ],
   "clue": "A record: V. sings for the 9.15, with a second voice humming along.",
   "tease": "A record in a sleeve.",
   "act": {
    "btn": "Lower the needle",
    "hint": "Tap the record",
    "taps": 1,
    "fx": [
     "♪"
    ]
   },
   "after": "The second voice is the clockmaker's. You would know it anywhere now. They sang this together, long ago, in a station café.",
   "reply": [
    "'She always came in late on the second verse,' Vera says, laughing. 'Clockmakers are never on time for themselves.'",
    "Ilona's ears go pink. 'I could not sing,' she says. 'Vera said it did not matter. Friends hum.'"
   ],
   "ev": [
    "Vera and Ilona once sang the coin song together.",
    "Ilona hummed the harmony because Vera said friends hum."
   ],
   "diff": {
    "then": "1967: a cat on every roof",
    "now": "one cat on one roof"
   }
  },
  {
   "n": 17,
   "city": "Tallinn",
   "year": 1963,
   "head": "Tallinn, walls and towers",
   "text": "In 1963 the old walls are white with snow. The postman finds a postcard stuck in the lining of his satchel, so old it has gone soft as cloth. The picture is of a lighthouse. The message says only: I went. Please do not be angry. I will send the ticket back. T.",
   "a": [
    "Ask Teodor where he went",
    "P"
   ],
   "b": [
    "Ask Ilona if she was angry",
    "K"
   ],
   "clue": "A postcard from T.: I went. I will send the ticket back.",
   "tease": "A postcard never sent.",
   "act": {
    "btn": "Free the postcard",
    "hint": "Tap the satchel lining",
    "taps": 2,
    "fx": [
     "rustle",
     "rustle"
    ]
   },
   "after": "T. You look at the postman. His name is Teodor. He reads his own handwriting from forty years before and sits down very slowly.",
   "reply": [
    "'To sea,' he says. 'I used the ticket. It was not meant for me. I meant to pay it back. I have been paying it back ever since.'",
    "'Angry? For a week,' Ilona says. 'Then I missed him for forty years. That is the trouble with friends.'"
   ],
   "ev": [
    "Teodor used a ticket that was not meant for him, and never stopped paying it back.",
    "Ilona was angry with Teodor for a week and missed him for forty years."
   ],
   "diff": {
    "then": "1963: a lighthouse lamp is lit",
    "now": "the lamp is dark"
   },
   "note": "I went. Please do not be angry. I will send the ticket back. T."
  },
  {
   "n": 18,
   "city": "Helsinki",
   "year": 1959,
   "head": "Helsinki, the night ferry",
   "text": "In 1959 the whole train rolls into the belly of a ferry and the sea rocks it like a cradle. On deck the three of them stand together for the first time, Ilona, Teodor and Vera, not speaking, watching the same dark water.",
   "a": [
    "Ask what happened in 1925",
    "S"
   ],
   "b": [
    "Ask whose coins were in the tin",
    "K"
   ],
   "clue": "One ticket, three savers: whoever needed it most would go.",
   "tease": "The train sleeps on a ship.",
   "act": {
    "btn": "Join them at the rail",
    "hint": "Tap the railing",
    "taps": 1,
    "fx": [
     "knock"
    ]
   },
   "after": "Nobody says anything for a long while. Then Vera starts to hum the coin song, very quietly, and one by one the other two join in, badly, kindly.",
   "reply": [
    "'We each saved a third,' Vera says. 'One ticket, three savers. Whoever had the greatest need would go. We argued for a whole winter.'",
    "'All three of ours,' Ilona says. 'One coin a day each, turn and turn about, three years. The tin was the three of us.'"
   ],
   "ev": [
    "Each of the three saved a third of the ticket money.",
    "The coins in the tin came from all three friends, one a day each."
   ],
   "diff": {
    "then": "1959: a steam funnel",
    "now": "a modern ship"
   }
  },
  {
   "n": 19,
   "city": "Bratislava",
   "year": 1955,
   "head": "Bratislava, a castle like a table",
   "text": "The castle on the hill is a ruin in 1955, its roof gone. Ilona shows you a broken wristwatch, a girl's watch, the glass cracked across. 'This stopped the day the tin went missing,' she says. 'I never fixed it. I fix everything else.'",
   "a": [
    "Offer to have it fixed",
    "K"
   ],
   "b": [
    "Ask Teodor about 9:15",
    "P"
   ],
   "clue": "A girl's watch, stopped at 9:15 on the day the tin went missing.",
   "tease": "A broken watch.",
   "act": {
    "btn": "Look at the time",
    "hint": "Tap the watch face",
    "taps": 1,
    "fx": [
     "tick"
    ]
   },
   "after": "It stopped at 9:15. The time of the train in the song. The time of Carriage 9.",
   "reply": [
    "'Not yet,' she says gently. 'It gets fixed at the last station. Or never.'",
    "Teodor closes his eyes. 'The 9.15 from Istanbul,' he says. 'I was on it with the tin. And I did not get off where I promised.'"
   ],
   "ev": [
    "Ilona will only fix the watch at the last station.",
    "Teodor was on the 9.15 with the tin and did not get off where he promised."
   ],
   "diff": {
    "then": "1955: a castle with no roof",
    "now": "a roof on the castle"
   }
  },
  {
   "n": 20,
   "city": "Ljubljana",
   "year": 1951,
   "head": "Ljubljana, dragons on a bridge",
   "text": "The bronze dragons on the bridge look almost new in 1951. A second pencil note waits in the tin: You know more now. Who wrote to you? You may keep your answer or change it. Beside it, wrapped in tissue, is a train ticket from 1925, never punched.",
   "a": [
    "The postman wrote it",
    "P"
   ],
   "b": [
    "It was Vera after all",
    "S"
   ],
   "clue": "The unused ticket, signed by all three: Whoever needs it most.",
   "tease": "Who wrote to you? Again.",
   "act": {
    "btn": "Unwrap the ticket",
    "hint": "Tap the tissue paper",
    "taps": 1,
    "fx": [
     "rustle"
    ]
   },
   "after": "The ticket is for one passenger, Carriage 9, the 9.15 from Istanbul. On the back, three signatures, and under them in pencil: Whoever needs it most.",
   "reply": [
    "You write Teodor, the postman, in your notebook and underline it twice. You can still change your mind at the end.",
    "You write Vera, the singer, in your notebook and underline it twice. You can still change your mind at the end."
   ],
   "ev": [
    "Your second guess: the postman.",
    "Your second guess: the singer."
   ],
   "diff": {
    "then": "1951: gas lamps on the bridge",
    "now": "electric lamps"
   },
   "note": "You know more now. Who wrote to you? You may keep your answer or change it.",
   "guess": true
  },
  {
   "n": 21,
   "city": "Zagreb",
   "year": 1947,
   "head": "Zagreb, a roof of tiles",
   "text": "In 1947 the tiled roof of the old church shines red and blue in the rain. You hold the unused ticket. But Teodor said he used the ticket. You frown. If he used it, why is this one never punched? Ilona sees your face. 'Ah,' she says. 'You found the second one.'",
   "a": [
    "Ask Ilona about the second ticket",
    "K"
   ],
   "b": [
    "Ask Teodor about the second ticket",
    "P"
   ],
   "clue": "Two tickets, one number. One was used, one was saved.",
   "tease": "Two tickets?",
   "act": {
    "btn": "Compare the tickets",
    "hint": "Tap both tickets",
    "taps": 2,
    "fx": [
     "click",
     "click"
    ]
   },
   "after": "The stub from Bruges and the whole ticket from Ljubljana have the same number. Two tickets, one number. One was used. One was saved.",
   "reply": [
    "'We bought two in the end,' she says. 'It took one more year. He took the first. The second was meant for the one who stayed.'",
    "'I sent the money back,' Teodor says. 'Coin by coin, year by year, so she could buy a second ticket. I never knew if it reached her.'"
   ],
   "ev": [
    "A second ticket was bought for the friend who stayed.",
    "Teodor sent his share back coin by coin so a second ticket could be bought."
   ],
   "diff": {
    "then": "1947: rain on red tiles",
    "now": "dry tiles"
   }
  },
  {
   "n": 22,
   "city": "Split",
   "year": 1943,
   "head": "Split, a palace by the sea",
   "text": "In 1943 people hang their washing between the columns of an old palace. A little girl sells lemons from a basket on the platform. Vera buys three and gives you one. 'We used to share everything in threes,' she says. 'Lemons. Coins. Songs.'",
   "a": [
    "Ask Vera about the last verse",
    "S"
   ],
   "b": [
    "Ask who leaves a coin behind",
    "P"
   ],
   "clue": "The last verse: leave one behind, so the next one knows the way.",
   "tease": "Washing between columns.",
   "act": {
    "btn": "Smell the lemon",
    "hint": "Tap the lemon",
    "taps": 1,
    "fx": [
     "got it!"
    ]
   },
   "after": "Inside the lemon's wrapping paper someone has written the coin song's last verse, the one you have never heard: And when you go, leave one behind, so the next one knows the way.",
   "reply": [
    "'I wrote that verse the night he left,' Vera says. 'So I would not be angry. It worked, mostly.'",
    "Teodor smiles. 'Everyone who carried the tin left one coin behind,' he says. 'That is how it got so heavy.'"
   ],
   "ev": [
    "Vera wrote the last verse the night Teodor left.",
    "Everyone who carried the tin left one coin behind."
   ],
   "diff": {
    "then": "1943: washing between columns",
    "now": "no washing"
   },
   "note": "And when you go, leave one behind, so the next one knows the way."
  },
  {
   "n": 23,
   "city": "Dubrovnik",
   "year": 1939,
   "head": "Dubrovnik, walls above the sea",
   "text": "In 1939 you walk the old walls above the sea during a long stop. Halfway round you find chalk marks on the stones, a small circle with a hole in it, drawn every few steps, like a trail. Teodor laughs out loud. 'Ilona's coins,' he says. 'She drew them so I would find my way back.'",
   "a": [
    "Ask Ilona about the chalk",
    "K"
   ],
   "b": [
    "Ask Teodor if he followed them",
    "P"
   ],
   "clue": "I, T, V, and a fourth space carved on a bench.",
   "tease": "Footsteps on the wall.",
   "act": {
    "btn": "Follow the chalk coins",
    "hint": "Tap three chalk marks",
    "taps": 3,
    "fx": [
     "one",
     "two",
     "three"
    ]
   },
   "after": "The trail ends at a stone bench, and carved into it are three initials, I, T and V, and a fourth space, empty.",
   "reply": [
    "'He was always getting lost,' she says. 'Postmen. They know every road but their own.'",
    "'Every time,' he says. 'I came back on this train every year. I just never got off at the right station.'"
   ],
   "ev": [
    "Ilona drew chalk coins so Teodor could find his way back.",
    "Teodor came back every year but never got off at the right station."
   ],
   "diff": {
    "then": "1939: a sailing ship in the harbour",
    "now": "a motor boat"
   }
  },
  {
   "n": 24,
   "city": "Belgrade",
   "year": 1935,
   "head": "Belgrade, where two rivers meet",
   "text": "In 1935 the platform is full of hats and steam. And there they are: three young people, nineteen at most, waving goodbye to someone on the train. A girl with a tool bag, a boy with a satchel, a girl with a song half sung. The real ones beside you watch them through the glass.",
   "a": [
    "Ask Vera what she remembers",
    "S"
   ],
   "b": [
    "Ask Ilona who they were waving to",
    "K"
   ],
   "clue": "The young friends, waving on a platform in 1935.",
   "tease": "Three young faces.",
   "act": {
    "btn": "Wave back to them",
    "hint": "Tap the window",
    "taps": 1,
    "fx": [
     "knock"
    ]
   },
   "after": "The young Vera sees you and waves harder. The old Vera, beside you, lifts her hand at exactly the same moment, as if she remembers being waved at by a stranger long ago.",
   "reply": [
    "'A stranger in Carriage 9,' she says softly. 'I always wondered who that was. It was you.'",
    "'A friend who was leaving for a while,' Ilona says. 'We always waved, even when we were cross.'"
   ],
   "ev": [
    "Vera remembers being waved at by a stranger in Carriage 9: you.",
    "Ilona says they always waved, even when they were cross."
   ],
   "diff": {
    "then": "1935: everyone wears a hat",
    "now": "no hats"
   }
  },
  {
   "n": 25,
   "city": "Bucharest",
   "year": 1932,
   "head": "Bucharest, a palace of rooms",
   "text": "In 1932 you find a letter half finished on a café table on the platform, the ink still wet. It is the same copperplate as your letter. Dear whoever finishes saving, it begins, and then it stops, as if the writer was called away.",
   "a": [
    "Wait to see who comes back",
    "K"
   ],
   "b": [
    "Ask Teodor whose writing it is",
    "P"
   ],
   "clue": "Your letter, half written, in 1932.",
   "tease": "A letter half written.",
   "act": {
    "btn": "Finish reading",
    "hint": "Tap the letter",
    "taps": 1,
    "fx": [
     "rustle"
    ]
   },
   "after": "Your letter, the one that reached your doormat a hundred years later, is the finished version of this page. Someone sat here and started writing it.",
   "reply": [
    "Ilona's young self hurries back, sees you, and covers the page with her hand. Then she smiles and lets you look.",
    "'It is not my hand,' Teodor says. 'Mine is all loops. This is a hand that learned to write numbers on clock faces.' He glances at Ilona."
   ],
   "ev": [
    "Young Ilona came back to the half-written letter and let you see it.",
    "Teodor says the writing belongs to someone who writes numbers on clock faces."
   ],
   "diff": {
    "then": "1932: ink still wet",
    "now": "ink long dry"
   },
   "note": "Dear whoever finishes saving,"
  },
  {
   "n": 26,
   "city": "Sofia",
   "year": 1929,
   "head": "Sofia, golden domes",
   "text": "In 1929 the dining car is set for four. Ilona, Teodor and Vera sit down, older now than you have ever seen them, and leave the fourth chair for you. Nobody talks about letters. They talk about the year they saved, about lemons and paper boats and a goat clock, and they laugh until the waiter laughs too.",
   "a": [
    "Tell them about your own savings",
    "P"
   ],
   "b": [
    "Just listen to them",
    "S"
   ],
   "clue": "Four places at dinner. One of them was always yours.",
   "tease": "Dinner for four.",
   "act": {
    "btn": "Raise a glass",
    "hint": "Tap your glass",
    "taps": 1,
    "fx": [
     "ting"
    ]
   },
   "after": "The glasses ring. For a moment all three look exactly as they did at nineteen.",
   "reply": [
    "You tell them what you are saving for. Teodor nods seriously. 'Then you understand the tin,' he says.",
    "You listen. Vera reaches across and squeezes your hand once, the way you squeeze a friend's hand at the cinema."
   ],
   "ev": [
    "Teodor says your own saving means you understand the tin.",
    "Vera squeezed your hand like an old friend."
   ],
   "diff": {
    "then": "1929: candlelight",
    "now": "lamps"
   }
  },
  {
   "n": 27,
   "city": "Plovdiv",
   "year": 1927,
   "head": "Plovdiv, a theatre two thousand years old",
   "text": "In 1927 the train stops beside an ancient stone theatre. Ilona fixes the broken watch at last on the theatre steps, and it starts ticking. 'Two more stations,' she says. 'Then the beginning.' She hands you a ticket for a station that is not on the timetable: The Beginning, 1925.",
   "a": [
    "Thank Ilona",
    "K"
   ],
   "b": [
    "Ask what is at the beginning",
    "S"
   ],
   "clue": "A ticket to The Beginning, 1925.",
   "tease": "A ticket for the beginning.",
   "act": {
    "btn": "Wind the watch",
    "hint": "Tap the watch crown",
    "taps": 3,
    "fx": [
     "tick",
     "tick",
     "tick"
    ]
   },
   "after": "The watch ticks in time with your heart. On its back a new engraving appears, as if it had always been there: For the one who comes back.",
   "reply": [
    "'Do not thank me yet,' she says. 'Thank me when the tin is home.'",
    "'The day we decided who would go,' Vera says. 'We could not choose. Maybe you can.'"
   ],
   "ev": [
    "Ilona fixed the watch and gave you a ticket for The Beginning.",
    "Vera says at the beginning you will have to choose who goes."
   ],
   "diff": {
    "then": "1927: a stage full of actors",
    "now": "an empty stage"
   }
  },
  {
   "n": 28,
   "city": "Thessaloniki",
   "year": 1926,
   "head": "Thessaloniki, a white tower",
   "text": "In 1926 the white tower glows by the sea. The tin in your lap is so heavy now you need both hands. Every coin anyone added in a hundred years is in it, and your own coins too, the ones you set aside each day of this journey.",
   "a": [
    "Ask Teodor to carry it with you",
    "P"
   ],
   "b": [
    "Ask Vera to sing it home",
    "S"
   ],
   "clue": "Your own line on the tin, with your goal.",
   "tease": "The tin grows heavier.",
   "act": {
    "btn": "Lift the tin",
    "hint": "Tap the tin with both hands",
    "taps": 2,
    "fx": [
     "clink",
     "clink"
    ]
   },
   "after": "On the lid, under the old list of dates, a new line has appeared in your own handwriting, with today's date and your goal.",
   "reply": [
    "Teodor takes one handle and you take the other. 'Delivered late,' he says. 'But delivered.'",
    "Vera sings the whole song, all the verses, and the coins seem to rattle along in time."
   ],
   "ev": [
    "Teodor offered to carry the tin home with you.",
    "Vera sang the whole song as the tin went home."
   ],
   "diff": {
    "then": "1926: a tram by the tower",
    "now": "no tram"
   }
  },
  {
   "n": 29,
   "city": "Edirne",
   "year": 1925,
   "head": "Edirne, the last border",
   "text": "In the autumn of 1925 the train stops at the last border before Istanbul. On the platform three nineteen year olds argue in the lamplight over a biscuit tin. Who should go. Who should stay. You step down. They fall silent and look at you, the stranger with their tin.",
   "a": [
    "Give the tin to the girl with the tools",
    "K"
   ],
   "b": [
    "Give the tin to the girl who sings",
    "S"
   ],
   "clue": "The night before the beginning, you hand the friends their own tin.",
   "tease": "The night before the beginning.",
   "act": {
    "btn": "Step onto the platform",
    "hint": "Tap the platform",
    "taps": 1,
    "fx": [
     "knock"
    ]
   },
   "after": "You hold out the tin. The young friends stare at it, and at the holed coin on your string, and slowly understand that the journey has already happened, all of it, every year.",
   "reply": [
    "Young Ilona takes it. 'Then we buy two,' she says, decided at once. 'One now, one later. Nobody has to stay forever.'",
    "Young Vera takes it. 'Then I will sing for every train until we are all on one,' she says, and the others laugh."
   ],
   "ev": [
    "You gave the tin to young Ilona, who decided they would buy two tickets.",
    "You gave the tin to young Vera, who promised to sing for every train."
   ],
   "diff": {
    "then": "1925: a gas lamp",
    "now": "an electric lamp"
   }
  },
  {
   "n": 30,
   "city": "Istanbul",
   "year": 1925,
   "head": "Istanbul, the beginning",
   "text": "The train arrives where it all began, at the 9.15 platform in 1925, at dawn. Your letter is in your hand, and now you know why it found you: someone had to finish the saving, so that three friends could stop waiting. The writer is waiting under the station clock.",
   "a": [
    "Read the letter aloud",
    "P"
   ],
   "b": [
    "Hand the letter to the writer",
    "K"
   ],
   "clue": "The clock strikes 9:15 at last. Your journey and your goal are complete.",
   "tease": "The end is the beginning.",
   "act": {
    "btn": "Walk to the clock",
    "hint": "Tap the station clock",
    "taps": 1,
    "fx": [
     "ting"
    ]
   },
   "after": "The hands move to 9:15, and the clock, for the first time in a hundred years, strikes the hour. Your goal is complete. So is theirs.",
   "reply": [
    "You read it aloud: I saved for this one coin at a time. So did you. Thank you for bringing us home.",
    "You hand it over. The writer reads their own words, a hundred years old, and smiles like someone who has been waiting a very long time."
   ],
   "ev": [
    "You read the letter aloud on the 9.15 platform.",
    "You handed the letter back to its writer under the clock."
   ],
   "diff": {
    "then": "1925: the clock strikes",
    "now": "the clock is quiet"
   },
   "final": true
  }
 ]
};
if (typeof module !== "undefined" && module.exports) module.exports = NTTime; else window.NTTime = NTTime;
