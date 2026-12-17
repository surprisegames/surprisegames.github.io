/* The Time Train story (second journey), Matt's concept + plot A "the catcher".
   Each station: d1 = day 1 (someone boards, what they save for, what is in lost property and its glitch),
   d2 = day 2 (set-up of the choice), ch = 3 choices: t button, k suspect point (K Klara, P Pavel, S Silas),
   r reply, m marks added to the black notebook, give = the office item is given away,
   need = only if you still have that item, otherwise alt is shown instead.
   Kept-for-later items: torch (7 -> 22), glasses (13 -> 25), map (16 -> 23). The game never blocks.
   {marks} = the engine writes "no marks", "1 mark" or "N marks". Guesses at 10 and 20. Ending = most points. */
var NTTime = (function (D) {
 /* station data below; the game reads it as chapters (same shape as story.js, plus option c, items and marks) */
 const TEASE = ["A ticket that runs back.", "Someone twelve short.", "Piano at night.", "A watchmaker's tired eyes.", "Pavel's own saving.", "A first phone.", "Dark at four.", "Klara sits down.", "A leaking heel.", "A paper round, and your first guess.",
  "A memory key.", "Sandstone hands.", "Forty stitches.", "One ball for two.", "Halfway.", "Paper for the coast.", "The lighthouse clock.", "Football at sea.", "Someone is late.", "The hill route, and your second guess.",
  "White shoes.", "The long tunnel.", "Where the big ones are.", "Three strings.", "Small print.", "Dinner for four.", "Brass buttons.", "The last shelf.", "Tickets, please.", "The last stop: Istanbul."];
 /* the short words on the picture, next to the thing from the future */
 const TAG = { 1: "for whoever is saving", 2: "valid to 2027", 3: "03.2026", 4: "11.2025", 5: "No. 2026", 6: "no buttons", 7: "charging port", 9: "made in 2024", 10: "since 2022", 11: "charging port", 12: "for screens", 13: "blue light filter",
  14: "no stitches", 16: "a square of dots", 17: "magnet clasp", 18: "Connected", 20: "no valve", 21: "machine wash", 23: "no sound", 24: "synthetic core", 25: "won't break", 27: "phone", 28: "battery not included" };
 const ACT = { 1: ["Turn the key", "Tap the key"], 8: ["Take the cup", "Tap the teapot"], 15: ["Open the notebook", "Tap the notebook"], 19: ["Look out of the window", "Tap the kiosk"], 22: ["Feel your way", "Tap the dark"],
  26: ["Sit down to dinner", "Tap the table"], 29: ["Show your ticket", "Tap the ticket"], 30: ["Open the notebook", "Tap the notebook"] };
 D.chapters = D.stations.map(s => {
  const a = ACT[s.n] || ["Open lost property", "Tap the shelf"];
  const ch = { n: s.n, city: s.city, year: s.year, head: s.head, text: s.d1, after: s.d2, item: s.item, tease: TEASE[s.n - 1], clue: s.head + ".",
   act: { btn: a[0], hint: a[1], taps: 1, fx: ["click"] }, guess: !!s.guess, opts: [] };
  if (s.item) s.item.tag = TAG[s.n] || "";
  s.ch.forEach((o, i) => { const k = "abc"[i]; ch[k] = [o.t, o.k]; if (o.alt) ch[k + "x"] = [o.alt.t, o.alt.k]; ch.opts.push(Object.assign({ key: k }, o)); });
  return ch;
 });
 return D;
})({
 title: "The Time Train",
 story: "time",
 premise: "A train that runs back, from 2026 to 1925. At every station someone boards who is saving for something, and in the lost property office there is a thing that, to them, looks like exactly that. Almost: something small always stays from its own year. Whoever is caught with a thing from the wrong year gets off in that year, and one of your three fellow passengers does the catching.",
 suspects: {
  K: "Klara, with the tea trolley: never needs to ask anyone their year.",
  P: "Pavel, with the old camera: photographs every station, and every passenger.",
  S: "Silas, with the timetable: counts minutes and writes in the margins."
 },
 guess: "Who do you think does the catching?",
 endings: {
  K: "Klara takes the notebook and stamps your ticket with the dent of her teapot. She has caught people from the wrong years since the line began, she says, and she let you stay because you gave more than you took. The tea in the notebook's pages was hers; the photo corner was Pavel's and the ruled columns were Silas's, because friends help. And the coins she kept, if you noticed, were only ever the ones minted in years that had not happened yet. With {marks} next to your name, she pours one last tea and gives you the teapot: for the next thing you save for. The train will have you home in 2026 by morning.",
  P: "Pavel opens his camera bag. Every mark in the notebook was copied from the back of a photograph, one for each time someone noticed you. He catches people on film; Klara's tea stained the pages, and Silas ruled the columns for him. Yours are the only pictures he has never handed in. He gives you the photo from Bilbao: you, and the empty seat beside you, which, you see now, was waiting for him. The train will have you home in 2026 by morning.",
  S: "Silas takes out his ticket punch and at last stamps your ticket: a small round hole, the size of a minute. He checks years for a living, and saves the minutes he takes from timetables for people who would otherwise miss the train. The ruled columns are his, and the margins of his timetable were their first draft; Klara's tea and Pavel's photo corner only kept him company. With {marks} next to your name, he gives you his watch. It runs forward, toward home, and it will have you in 2026 by morning."
 },
 stations: [
 {n:1, city:"Bilbao", year:2026, head:"Bilbao, a ticket that runs back", item:{name:"brass key", glitch:"a paper tag: For whoever is saving"},
  d1:"You came to the station with your savings and nowhere in particular to go. The machine on platform 3 prints a card ticket: Carriage 9. Runs back. Klara, with a tea trolley, pours you a cup before you ask. Pavel, with an old camera, photographs the empty seat beside you. Silas checks his watch against the timetable and frowns. On your seat lies a brass key on a paper tag: Lost property. For whoever is saving.",
  d2:"The brass key opens the door at the end of the carriage. Behind it, the shelves run further back than the train is long. A bus pass, earbuds, a cheap watch, a torch: ordinary things. Klara leans in the doorway. \"They take the shape of whoever holds them,\" she says. \"Almost. Something small always stays from its own year. And mind the rule: whoever is caught with a thing from the wrong year gets off in that year. Someone on this train does the catching.\"",
  ch:[
   {t:"Ask Klara who does the catching", k:"K", r:"\"Why, dear,\" Klara says, \"are you planning to be caught?\" She smiles and pushes the trolley on, and you realise she never asked which station you got on at."},
   {t:"Let Pavel take your photo", k:"P", r:"\"For the record,\" Pavel says, and the shutter clicks. \"Let's see what comes out.\" He puts the camera away without looking at the picture."},
   {t:"Ask Silas when the train stops", k:"S", r:"\"1925,\" Silas says, without opening the timetable. \"After that, nowhere.\" He turns a page anyway, as if checking you are on it."}]},
 {n:2, city:"Bordeaux", year:2023, head:"Bordeaux, twelve short", item:{name:"monthly pass", glitch:"valid to 2027"},
  d1:"The brass plate above the door turns from 2026 to 2023. Inès sits down opposite with a jar of coins. She walks an hour to lectures and is saving for a monthly pass. It costs 30. She has 18. \"Twelve more,\" she says. On the office shelf lies a monthly pass with no name. A plain blue card, but in the corner, small: valid to 2027.",
  d2:"Whatever you do, Inès will reach the university this spring. The only question is how, and who on this train watches you help.",
  ch:[
   {t:"Give her the pass", k:"S", m:1, give:1, r:"Inès reads the corner and laughs: \"2027. A misprint. Lucky me.\" Across the aisle, Silas writes one line in the margin of his timetable."},
   {t:"Give her the 12 and say you won a raffle", k:"P", r:"She counts it twice. Pavel photographs the coins in her open hand. \"Saving pays,\" he says, \"one way or another.\""},
   {t:"Keep the pass for later", k:"K", r:"Klara gives Inès a paper cup of tea for the walk and tells her spring is closer than it looks. Then she watches you slip the pass into your pocket."}]},
 {n:3, city:"Lyon", year:2019, head:"Lyon, piano at night", item:{name:"earbuds", glitch:"a receipt dated March 2026"},
  d1:"2019. Maëlle practises piano at night, while her brother sleeps in the same room. She is saving for headphones. They cost 60. She has 52. In the office, white earbuds in a small case: to her, a good pair of headphones. Folded under the case, a receipt dated March 2026.",
  d2:"Pavel has his camera up before you even stand. Silas pretends to read. Klara pours tea very slowly.",
  ch:[
   {t:"Give her the box, receipt and all", k:"P", m:2, give:1, r:"Maëlle unfolds the receipt, reads the date and looks at you for a long second. Pavel takes a picture of exactly that second."},
   {t:"Slip out the receipt, give her the earbuds", k:"S", m:1, give:1, r:"She plays a scale on her knees and hears every note. Safer, but Silas saw the receipt go into your pocket, and he turns a page very quietly."},
   {t:"Give her the 8 and say a refund came through", k:"K", r:"A coin drops. Klara picks it up and reads the year it was minted: 2025. She hands it back without a word, and you know she knows."}]},
 {n:4, city:"Geneva", year:2015, head:"Geneva, a tired eye", item:{name:"watchmaker's loupe", glitch:"a tag: calibrated 11.2025"},
  d1:"2015. Ruedi has repaired watches for forty years and his eyes are tired. He is saving for a better loupe. It costs 40. He has 31. His old one is scratched across the middle. In the office lies a loupe in a leather pouch, exactly the model he wants. Tucked in the pouch, a tag: calibrated 11.2025.",
  d2:"Ruedi holds his old loupe to the light and sighs at the scratch. Across the aisle, Silas has stopped reading.",
  ch:[
   {t:"Give him the loupe, pouch and all", k:"S", m:1, give:1, r:"Ruedi finds the tag, reads it twice and laughs: \"Swiss precision. Now they calibrate the future.\" Silas writes one line in his margin."},
   {t:"Give him the 9 in folded notes", k:"K", r:"He tucks the notes into his waistcoat without looking at them. Klara watches your hands, not his, and refills your cup."},
   {t:"Keep it and ask Pavel to lend him a lens", k:"P", r:"Pavel unscrews a lens from his camera. \"Through this you can see a hair split in two.\" Ruedi borrows it to the next station, finishes the repair that pays his last 9, and gives it back polished."}]},
 {n:5, city:"Strasbourg", year:2011, head:"Strasbourg, Pavel's own saving", item:{name:"wide lens", glitch:"a serial number that starts with 2026"},
  d1:"2011. For once Pavel puts his camera down. He is saving for a wide lens, to fit a whole station into one picture. It costs 120. He has 104. He says it as if it were a joke. In the office lies a wide lens in a grey box. Engraved on the rim, a serial number that starts with 2026.",
  d2:"Pavel turns the camera over in his hands. \"Sixteen,\" he says. \"Two months of film I don't buy.\" Klara and Silas both pretend not to listen.",
  ch:[
   {t:"Give him the lens", k:"P", m:1, give:1, r:"Pavel fits it at once and reads the rim. He says nothing about the number. He takes your picture through it, and for the first time he does not tell you how it came out."},
   {t:"Give him 16 and say you owe him for the photo", k:"S", r:"\"You don't owe me,\" Pavel says, but keeps it. Silas looks up: \"Sixteen exactly. You count well, for someone whose ticket has no stamp.\""},
   {t:"Keep it and hold the door so he can step back", k:"K", r:"From the doorway Pavel gets the whole platform in. Klara holds the trolley still so it won't roll into the shot. \"Some things you don't need to buy,\" she says."}]},
 {n:6, city:"Luxembourg", year:2007, head:"Luxembourg, a first phone", item:{name:"phone", glitch:"no buttons at all, and it wakes when you lift it"},
  d1:"2007. Tom is fourteen and the only one in his class without a phone. He is saving for a simple one that slides open. It costs 50. He has 41. The office has a phone too. This one would never pass: no buttons at all, and the screen wakes the moment you lift it.",
  d2:"The phone stays on the shelf. Tom stacks his coins on the seat by size. Pavel's camera rests on his knee, pointed nowhere in particular.",
  ch:[
   {t:"Give him 9 in coins", k:"K", m:1, r:"Tom pockets the stack and runs for the shop. Afterwards Klara picks up a coin he dropped, turns it over, and puts it back on the seat face down."},
   {t:"Give him 9 in notes, folded tight", k:"S", r:"Tom unfolds them only on the platform. Silas watches the notes go. \"You keep your coins very carefully,\" he says."},
   {t:"Tell him how you save: a little every day", k:"P", r:"Tom laughs, but writes 9 on his hand in pen. Pavel photographs the hand. \"Two weeks,\" Pavel says. \"I'd bet my film on it.\""}]},
 {n:7, city:"Bruges", year:2003, head:"Bruges, dark at four", item:{name:"torch", glitch:"a small flat oval charging port in its tail", keep:"torch"},
  d1:"2003. Marieke makes lace by a window that is dark at four in winter. She is saving for a work lamp. It costs 25. She has 19. In the office, a small torch: to her, a fine little lamp. It lights a whole street, and in its tail is a small flat oval port.",
  d2:"Marieke shows you a strip of lace no wider than a finger: three evenings of work. Klara says the tunnels further back are long and dark.",
  ch:[
   {t:"Give her the torch", k:"P", m:1, give:1, r:"Marieke clicks it on and the whole platform goes white. She turns it over to the little port in its tail. \"Where do the batteries go?\" Pavel photographs her face, lit from below."},
   {t:"Give her 6 and say a lace lover sent it", k:"K", r:"She will buy the lamp in town tomorrow and think of you at four o'clock. Klara nods at the torch in your bag, as if to say: keep that."},
   {t:"Keep the torch and give her your window seat", k:"S", r:"Silas moves first, giving up his own seat by the brighter window. Marieke works the whole way and finishes a strip she can sell tomorrow. That strip, she works out, pays the rest of the lamp."}]},
 {n:8, city:"Ghent", year:1999, head:"Ghent, Klara sits down", item:null,
  d1:"1999. No one boards at Ghent. Klara parks the trolley and sits with you for the first time. When she was young she saved for a ticket on this very train. \"One coin a day,\" she says. \"It took me a year.\" She does not say which year. Her teapot has a dent the shape of a thumb.",
  d2:"Klara looks out at a city she seems to know. \"Everyone on this train is saving for something,\" she says. \"Even the one who does the catching.\"",
  ch:[
   {t:"Ask her which year she got on", k:"K", r:"\"A year when tea was cheap,\" Klara says, and laughs. But you notice again that she never has to ask anyone their year."},
   {t:"Ask what the catcher is saving for", k:"S", r:"\"Time,\" Klara says. \"Ask Silas, he counts it.\" Across the carriage, Silas closes his timetable a little too fast."},
   {t:"Ask if Pavel was here before her", k:"P", r:"\"Pavel was here before me,\" she says. \"He has a photograph of every station. Some of them from years the train hasn't reached yet.\""}]},
 {n:9, city:"Rotterdam", year:1995, head:"Rotterdam, a leaking heel", item:{name:"rubber boots", glitch:"a label inside: made in 2024"},
  d1:"1995. Joost fishes from the harbour wall before work, and his boots leak at the heel. He is saving for new ones. They cost 35. He has 27. In the office: rubber boots in his size, solid and plain. Inside the left one, a label: made in 2024.",
  d2:"Joost hands his ticket to Silas to hold while he unlaces his old boots. Silas copies something from it into his timetable before he gives it back.",
  ch:[
   {t:"Give him the boots", k:"S", m:1, give:1, r:"Joost reads the label, frowns at the year, then shrugs: \"Factories print anything.\" Silas closes his timetable on a pencil, marking the page."},
   {t:"Give him 8 and say a friend paid you back", k:"K", r:"Klara asks Joost which harbour he fishes from and since what year. She asks you nothing at all, which is somehow worse."},
   {t:"Keep them and patch his heel with Pavel's tape", k:"P", r:"Pavel tears off black film tape and wraps the heel twice. \"Dry till payday,\" says Joost. Pavel photographs the boot, not the man."}]},
 {n:10, city:"Bremen", year:1991, head:"Bremen, a paper round", guess:1, item:{name:"bicycle", glitch:"a shop sticker: since 2022"},
  d1:"1991. Lena could deliver newspapers before school, but the round needs a bike. It costs 90. She has 70, saved since summer. In the office leans a bicycle, a little rusty, just right for her. On the frame, a sticker from a bike shop: since 2022.",
  d2:"Lena walks the length of the carriage twice, looking at the bike through the office door. Before she gets off, you decide, and then you make your first guess.",
  ch:[
   {t:"Give her the bike", k:"P", m:1, give:1, r:"Lena peels off the sticker without reading it and sticks it on her school bag. Pavel photographs the bag."},
   {t:"Give her 20 and say you got an inheritance", k:"K", r:"\"An inheritance?\" Klara asks afterwards. \"From whom, dear? And in which year?\" She smiles, and waits for an answer."},
   {t:"Keep it and tell her to start the round on foot", k:"S", r:"Silas checks the timetable: \"The round starts in eleven weeks.\" Lena says she can walk eleven weeks. The bike stays in the office."}]},
 {n:11, city:"Leipzig", year:1987, head:"Leipzig, a memory key", item:{name:"calculator", glitch:"a charging port of a shape he has never seen"},
  d1:"1987. Uwe has his final exams in spring and is saving for a calculator with a memory key. It costs 18. He has 14.50. In the office lies a calculator that looks just like the one he wants. On its side, a small charging port of a shape he has never seen.",
  d2:"Uwe works out sums in pencil on the back of his ticket. He gets every one right, very slowly.",
  ch:[
   {t:"Give him the calculator", k:"S", m:1, give:1, r:"Uwe finds the port at once and pushes a pencil tip into it. \"What goes in here?\" Silas leans over to look, then writes."},
   {t:"Give him 3.50 in coins", k:"K", m:1, r:"The half coin rolls under the seat. Klara finds it, reads it, and drops it into her apron pocket instead of giving it back."},
   {t:"Keep it and show him how to check sums by nines", k:"P", r:"Uwe tries it on three sums and grins. Pavel photographs the page of numbers. \"Better than a calculator,\" Uwe says, not quite meaning it."}]},
 {n:12, city:"Dresden", year:1983, head:"Dresden, sandstone hands", item:{name:"work gloves", glitch:"fingertips woven with silver thread, marked: for screens"},
  d1:"1983. Katrin is a stonemason's apprentice, and the sandstone has cut her hands. She is saving for leather work gloves. They cost 12. She has 9. In the office, a thick grey pair. The fingertips are woven with silver thread, and a tiny label says: for screens.",
  d2:"Katrin keeps her hands in her pockets the whole way. Pavel asks to photograph them and she says no.",
  ch:[
   {t:"Give her the gloves", k:"K", m:1, give:1, r:"Katrin reads the label twice. \"For screens? Which screens?\" Klara stops the trolley to look at the silver fingertips."},
   {t:"Give her 3 and say it's pay for a day's work", k:"P", r:"\"For which work?\" Katrin asks, looking at your soft hands. Pavel lifts the camera, then lowers it."},
   {t:"Keep them and give her your scarf for her hands", k:"S", r:"Silas says the scarf is wool from the right decade, and you are not sure how he knows. Katrin wraps her hands and at last takes them out of her pockets."}]},
 {n:13, city:"Wrocław", year:1979, head:"Wrocław, forty stitches", item:{name:"reading glasses", glitch:"a label etched on the lens: blue light filter", keep:"glasses"},
  d1:"1979. Halina knits for her grandchildren but can no longer see the stitches. She is saving for reading glasses. They cost 15. She has 11. In the office, a pair with brown frames in a hard case. Etched faintly on one lens, a word she can almost read: blue light filter.",
  d2:"Halina holds her knitting at arm's length and counts stitches out loud. Silas glances at the glasses case. \"Small print gets smaller further back,\" he says to no one.",
  ch:[
   {t:"Give her the glasses", k:"K", m:1, give:1, r:"Halina finds the etched words and squints at them. \"Blue light? What blue light?\" She looks at you over the frames. \"Very modern,\" she says, and keeps them. Klara pours her a second cup."},
   {t:"Give her 4, coin by coin", k:"P", r:"She counts the coins slowly, close to her eyes. Pavel photographs her hands. The glasses stay in your bag."},
   {t:"Keep them and count the stitches with her", k:"S", r:"You count forty stitches together. Silas counts with you under his breath, and gets there first. Counting out loud will do, Halina says, until she has saved the last 4."}]},
 {n:14, city:"Poznań", year:1975, head:"Poznań, one ball for two", item:{name:"football", glitch:"seams pressed, not stitched, smooth as glass"},
  d1:"1975. The twins Marek and Ewa are saving for a leather football together. It costs 22. They have 17 between them and argue about whose 17 it is. In the office, a black and white ball, just right. Its seams are not stitched but pressed, smooth as glass.",
  d2:"Pavel photographs the twins on the platform, and the picture slides out of the camera like a card. Everyone in it is sharp except you. You are a little blurred, as if you were moving faster than the year.",
  ch:[
   {t:"Give them the ball", k:"P", m:1, give:1, r:"Ewa runs her thumb along a seam. \"No stitches,\" she says. Marek says it must be foreign. Pavel takes another picture and gives it to the twins."},
   {t:"Give them 5, half each", k:"S", r:"2.50 each, so no one argues. Silas approves of the arithmetic. \"Exact,\" he says, and it sounds like a verdict."},
   {t:"Keep it and let them use your bag as a goal", k:"K", r:"They play in the corridor with a rolled-up scarf until Klara declares a draw. \"Seventeen is enough to start,\" she tells them."}]},
 {n:15, city:"Vilnius", year:1971, head:"Vilnius, halfway", item:null,
  d1:"1971, halfway. Under your seat you find a notebook bound in black card: passengers, years, and small marks next to some names. Your name is on the last page, with {marks}. The pages smell faintly of black tea, a photo corner is glued inside the cover, and the columns are ruled like a timetable.",
  d2:"Whoever owns it will miss it soon. You have time to do one thing before they do.",
  ch:[
   {t:"Put it on Klara's trolley", k:"K", r:"Klara finds it under a teapot, opens it, and closes it again. \"You've been reading other people's things,\" she says, kindly, and keeps it."},
   {t:"Leave it on Pavel's seat", k:"P", r:"Pavel picks it up, photographs the cover, and slides it into his camera bag without a word."},
   {t:"Hand it to Silas", k:"S", r:"Silas takes it and checks the last page. \"Your column is short,\" he says. \"Keep it short.\""}]},
 {n:16, city:"Riga", year:1967, head:"Riga, paper for the coast", item:{name:"map of the line", glitch:"a printed square of black dots in the corner", keep:"map"},
  d1:"1967. Andris draws maps of the coast for fishermen and is saving for good drawing paper. A roll costs 14. He has 10. In the office lies a folded map of this whole line, every station to the end. To him it looks hand-drawn. In the corner is a printed square of black dots his eyes slide over.",
  d2:"Andris unrolls his last sheet: the coast, drawn so carefully it could be a photograph. Silas leans across to check a station name.",
  ch:[
   {t:"Give him the map", k:"S", m:1, give:1, r:"Andris turns it over and over. \"Who drew this? It shows stations I have never heard of.\" Silas writes down his name."},
   {t:"Give him 4 for the paper", k:"K", r:"He buys the roll at the next stop. Klara wraps it in a tea towel to keep it dry. The map stays folded in your bag."},
   {t:"Keep it and give him the blank pages from your ticket wallet", k:"P", r:"Pavel says paper is paper and adds three of his photo envelopes. Andris draws the carriage on one, with you in it."}]},
 {n:17, city:"Tallinn", year:1963, head:"Tallinn, the lighthouse clock", item:{name:"wristwatch", glitch:"a lime green strap that closes with a magnet"},
  d1:"1963. Liis is the lighthouse keeper's daughter and winds the lamp at set times. She is saving for a wristwatch, so she never has to run to the kitchen clock. It costs 30. She has 24. In the office lies a small steel watch, perfect for her year, except the strap: lime green, soft, and it closes with a magnet.",
  d2:"Liis checks the station clock against the sun. Silas checks his watch against hers.",
  ch:[
   {t:"Give her the watch", k:"K", m:1, give:1, r:"Liis lets the strap close by itself, click, again and again. \"It's the colour of a frog,\" she says. Klara laughs too loudly, as if to cover it."},
   {t:"Give the watch on Pavel's leather strap", k:"P", give:1, r:"Pavel unbuckles the strap from his camera without a word. Now the watch looks right. He photographs the green strap you took off."},
   {t:"Give her 6 in coins", k:"S", m:1, r:"Silas counts the coins into her hand. He turns one over. \"Minted a long way from here,\" he says. That is all he says."}]},
 {n:18, city:"Helsinki", year:1959, head:"Helsinki, football at sea", item:{name:"small speaker", glitch:"switched on, a calm voice says: Connected"},
  d1:"1959. Ilmari works on a cargo ship and wants to hear the football at sea. He is saving for a transistor radio. It costs 45. He has 38. In the office, a small round speaker: to him, a radio with a fine grille. Switched on, a calm voice says one word: Connected.",
  d2:"Ilmari taps the window: his ship is in the harbour and sails at dawn. He has one night to find 7.",
  ch:[
   {t:"Give him the speaker", k:"P", m:1, give:1, r:"Ilmari switches it on. \"Connected,\" says the voice. He stares at it. Pavel photographs his face, the speaker, and you."},
   {t:"Give him 7 and say you won a bet", k:"S", r:"Ilmari buys the radio at the harbour kiosk before it shuts. Silas notes the kiosk's closing time, as if it mattered."},
   {t:"Keep it and ask Klara for the carriage wireless", k:"K", r:"Klara brings a battered wireless from under the trolley. \"It only gets one station,\" she says. \"Tonight that's the football.\" Ilmari stays until the whistle."}]},
 {n:19, city:"Bratislava", year:1955, head:"Bratislava, Silas is late", item:null,
  d1:"1955. At Bratislava, Silas gets off to buy a newspaper and does not come back. The whistle blows. Through the window you see him at the kiosk, counting coins, unhurried. No one else boards tonight.",
  d2:"The train will leave without him unless someone holds it.",
  ch:[
   {t:"Hold the door for him", k:"S", r:"Silas steps on with the paper under his arm. \"One minute and forty seconds,\" he says. \"Thank you.\" He does not say why he was so calm."},
   {t:"Ask Klara to hold the train", k:"K", r:"Klara has a word with the driver and the train waits. Silas owes her a cup of tea, she says. He pays in coins she looks at very closely."},
   {t:"Ask Pavel to photograph him", k:"P", r:"Silas makes it on the last step. In Pavel's picture he is looking straight at the camera, and the kiosk clock behind him shows a different time from the station's."}]},
 {n:20, city:"Ljubljana", year:1951, head:"Ljubljana, the hill route", guess:1, item:{name:"black bicycle", glitch:"tyres with no valve that never need pumping"},
  d1:"1951. Jože has delivered post on foot for twenty years. His new route climbs into the hills, and he is saving for a bicycle. It costs 60. He has 48. In the office leans a black bicycle, heavy and honest. Its brakes squeal like any brakes. Its tyres have no valve and never need pumping.",
  d2:"Jože has walked so far that his shoes have taken the shape of his feet. Before he gets off, you decide, and then you make your second guess.",
  ch:[
   {t:"Give him the bicycle", k:"K", m:1, give:1, r:"Jože presses a tyre with his thumb. It gives, comes back, and has no valve at all. Klara asks which villages he delivers to, and remembers every one."},
   {t:"Give him 12 and say it's back pay from abroad", k:"S", r:"\"Abroad,\" Silas repeats later, quietly. \"Which abroad, and when?\""},
   {t:"Keep it and sort his letters by street", k:"P", r:"You sort the bag together. Pavel photographs the neat bundles. Jože says he will save an hour a day, and an hour is worth saving too."}]},
 {n:21, city:"Zagreb", year:1947, head:"Zagreb, white shoes", item:{name:"white shoes", glitch:"a washing symbol inside the heel"},
  d1:"1947. Ana marries on Saturday and her only shoes are work shoes. She is saving for white ones. They cost 8. She has 6.50. In the office, plain pretty white shoes in her size. Inside the heel is a little printed symbol: these shoes go in a washing machine.",
  d2:"Ana practises walking slowly down the corridor, as if down an aisle. Klara is crying a little and says it's the tea.",
  ch:[
   {t:"Give her the shoes", k:"P", m:1, give:1, r:"Ana finds the symbol. \"A shoe you wash in a machine?\" she says. \"What machine?\" Pavel takes her picture anyway, for the wedding."},
   {t:"Give her 1.50", k:"K", r:"Klara slips her a paper bag of sugared almonds as well. \"For the guests,\" she says, and looks at your coins only once."},
   {t:"Keep them and whiten her shoes with chalk", k:"S", r:"Silas finds a piece of chalk in a pocket full of timetables. By the last bridge the shoes are white enough for Saturday."}]},
 {n:22, city:"Split", year:1943, head:"Split, the long tunnel", item:null,
  d1:"1943. Past Split the train enters a long tunnel and every light in the carriage goes out. Somewhere a child starts to cry. A bag of letters has fallen, and you hear them slide under the seats. This is the dark Klara meant at Bruges.",
  d2:"Nobody is saving for anything here. There is only a dark carriage and a child who wants to see. Everyone will remember what you do now.",
  ch:[
   {t:"Switch on the torch", need:"torch", k:"P", m:1, r:"Cold white light fills the carriage. The child stops crying. Everyone stares at the torch, and Pavel, of course, takes a picture.",
    alt:{t:"Ask Pavel to fire his flash", k:"P", r:"Pavel fires his flash again and again. In each white second you find another letter, and then the child's hand."}},
   {t:"Hold the child's hand and count out loud", k:"S", r:"You count to two hundred and twelve. Silas counts with you, and he knows exactly when the tunnel ends."},
   {t:"Ask Klara to guide you", k:"K", r:"Klara knows the carriage blind. She leads you seat by seat to the child and back, and picks up every letter on the way."}]},
 {n:23, city:"Dubrovnik", year:1939, head:"Dubrovnik, where the big ones are", item:{name:"fishing rod", glitch:"a reel that spins without a sound"},
  d1:"1939. Niko is ten and saving for a fishing rod. It costs 6. He has 4.50. He wants to fish where the big ones are, but nobody tells a boy that. In the office lies a short green rod, light as a reed. Its reel spins without a sound.",
  d2:"Niko points to the old harbour wall, where the boys catch tiny fish. The big ones, the men say, are further out. No one will say where.",
  ch:[
   {t:"Give him the rod", k:"S", m:1, give:1, r:"Niko winds the reel and hears nothing. \"It's broken,\" he says, then casts, and it isn't. Silas notes the length of the cast."},
   {t:"Find the deep water on your map", need:"map", k:"P", r:"The map shows a bay past the second headland, with a tiny fish drawn in the corner. Niko learns it by heart. Pavel photographs the map over your shoulder.",
    alt:{t:"Ask Pavel for his harbour photos", k:"P", r:"Pavel finds a picture of this harbour with a boat far out, past the second headland. Niko learns the spot by heart."}},
   {t:"Give him 1.50", k:"K", m:1, r:"Niko bites the coin, as he has seen men do. \"It's new,\" he says. \"Newer than new.\" Klara swaps it for one of hers and keeps yours."}]},
 {n:24, city:"Belgrade", year:1935, head:"Belgrade, three strings", item:{name:"violin strings", glitch:"a label on each coil: synthetic core"},
  d1:"1935. Branko plays violin in a café band and has played on three strings since winter. A set costs 5. He has 3. In the office, an envelope of strings for his violin. The envelope is ordinary. On each coiled string, a tiny printed label: synthetic core.",
  d2:"While Branko waits, Pavel lays out photographs, one from every station. You are in all of them, a little blurred. On the back of each, in pencil: a year, and a small mark.",
  ch:[
   {t:"Give him the strings", k:"P", m:1, give:1, r:"Branko tunes once and the strings stay put. He plays a waltz for the whole carriage. Pavel photographs the violin, then asks, for the first time, to photograph you properly."},
   {t:"Give him 2", k:"K", r:"Branko buys strings at the next stop and plays a waltz for the carriage. Klara dances with Silas, badly, and laughs the whole time."},
   {t:"Keep them and ask him to play on three", k:"S", r:"He plays a tune written for three strings, he says, by someone who also couldn't afford the fourth. Silas knows every note of it."}]},
 {n:25, city:"Bucharest", year:1932, head:"Bucharest, two and one and a half", item:{name:"sewing kit", glitch:"thread she can't break with her teeth"},
  d1:"1932. Elena sews dresses for other people's weddings and needs thread and needles for a big order. They cost 2. She has 1.50. In the office, a sewing kit in a tin. The thread is so strong she can't break it with her teeth.",
  d2:"While Elena threads a needle, you see the black notebook again, open on the trolley. The last page has a rule written in letters too small to read without help.",
  ch:[
   {t:"Read it through the reading glasses", need:"glasses", k:"S", r:"Through the thin lenses the tiny letters grow: Catch no one who gives more than they take. Silas watches you read it, as if checking you got it right.",
    alt:{t:"Ask Silas to read it", k:"S", r:"Silas reads it out without bending close: Catch no one who gives more than they take. You have the feeling he has read it before."}},
   {t:"Give her the sewing kit", k:"K", m:1, give:1, r:"Elena tries to bite the thread and can't. \"What is this made of?\" Klara takes the tin, looks at it for a long moment, and hands it back."},
   {t:"Give her 0.50", k:"P", r:"Elena sews a tiny loop into the lining of your coat, \"for the next coin you save\". Pavel photographs the stitch."}]},
 {n:26, city:"Sofia", year:1929, head:"Sofia, dinner for four", item:null,
  d1:"1929. The train waits all evening in Sofia, and Klara lays a table in the carriage: bread, soup, four cups. For once nobody is short of anything. Pavel takes no pictures. Silas leaves his timetable closed. Each of them says what they have saved for all their life.",
  d2:"Klara saved for a second ticket, home to her own year, and never used it. Pavel saved film for one last day. Silas saved minutes, a few each journey, and doesn't say what for. Then they all look at you.",
  ch:[
   {t:"Tell them what you are really saving for", k:"K", r:"Klara raises her cup. \"Then you'll get there,\" she says. \"The slow way. It's the only way that lasts.\""},
   {t:"Ask Pavel what the last day is for", k:"P", r:"\"For a picture I haven't taken yet,\" Pavel says, and looks at you through a frame made of his fingers."},
   {t:"Ask Silas what the minutes are for", k:"S", r:"\"For someone who misses a train,\" Silas says, \"so they can still catch it.\""}]},
 {n:27, city:"Plovdiv", year:1927, head:"Plovdiv, a coat with brass buttons", item:{name:"stage coat", glitch:"an inside pocket labelled: phone"},
  d1:"1927. Stefan plays the lead at the old theatre and has no costume. He is saving for a dark coat with brass buttons. It costs 16. He has 12. In the office hangs exactly that coat. The buttons are perfect. Inside is a flat pocket with a tiny label: phone.",
  d2:"Stefan rehearses in the corridor. The play, he says, is about a man who comes back from a long journey, and no one recognises him. Silas copies the cast list into a ruled column, one name per line.",
  ch:[
   {t:"Give him the coat", k:"S", m:1, give:1, r:"Stefan finds the pocket and reads the label. \"A pocket for a telephone?\" he says, delighted. \"My character would love that.\" Silas writes down its size."},
   {t:"Give him 4", k:"P", r:"Stefan bows, a full stage bow. Pavel photographs it. \"Come to the opening night,\" Stefan says, \"in whatever year you can.\""},
   {t:"Keep it and rehearse his lines with him", k:"K", r:"You read the part of everyone who doesn't recognise him. Klara says you are very convincing as a stranger."}]},
 {n:28, city:"Thessaloniki", year:1926, head:"Thessaloniki, the last shelf", item:{name:"doll", glitch:"a tag on her foot: battery not included"},
  d1:"1926. Giorgos collects tram fares all day and is saving for a gift for his daughter, who turns seven. A doll costs 10. He has 7. The office is nearly empty now. On the last shelf sits a doll in a blue dress. A tag on her foot says: battery not included.",
  d2:"Out of habit, Giorgos punches your ticket, then apologises. \"I count other people's journeys all day,\" he says. \"This one is for her.\"",
  ch:[
   {t:"Give him the doll", k:"K", m:1, give:1, r:"Giorgos reads the tag and laughs: \"A battery? For a doll?\" Klara laughs with him, pretends to write something down, and winks."},
   {t:"Give him 3", k:"S", r:"He folds the money into his fare bag, apart from the fares. Silas nods. \"Keep them apart,\" he says. \"Always.\""},
   {t:"Cut off the tag, then give him the doll", k:"P", give:1, r:"Without the tag she is just a doll. Afterwards Pavel hands you the little tag. \"Evidence,\" he says, and you can't tell if he's joking."}]},
 {n:29, city:"Edirne", year:1925, head:"Edirne, tickets please", item:null,
  d1:"1925. At Edirne a bell rings down the whole train: tickets, please. Your ticket has a hole from Giorgos, but no stamp. On the platform, at the windows, stand the people who boarded on the way, in coats from every year: the student, the watchmaker, the twins, the bride.",
  d2:"Klara, Pavel and Silas stand up at the same moment. One of them is the one who checks. Before they reach you, you can hold your ticket out to one of them.",
  ch:[
   {t:"Hold your ticket out to Klara", k:"K", r:"Klara doesn't take it. \"Not yet,\" she says. \"Istanbul.\" She pours you a tea for the last stretch."},
   {t:"Hold your ticket out to Pavel", k:"P", r:"Pavel photographs the ticket instead of taking it. \"Istanbul,\" he says. \"Everything gets checked in Istanbul.\""},
   {t:"Hold your ticket out to Silas", k:"S", r:"Silas looks at the hole and then at his watch. \"Istanbul,\" he says. \"We are four minutes early.\""}]},
 {n:30, city:"Istanbul", year:1925, head:"Istanbul, the end of the line", item:null,
  d1:"Istanbul, 1925. The line ends at a station of stone and glass. The black notebook lies on your seat, open at your page. Next to your name: {marks}, and under it, in fresh ink: gave more than they took.",
  d2:"The carriage is quiet. Klara, Pavel and Silas sit facing you, and one of them has the stamp for your ticket.",
  ch:[
   {t:"Close the notebook and give it to Klara", k:"K", r:"Klara takes it in both hands, like a full cup."},
   {t:"Close the notebook and give it to Pavel", k:"P", r:"Pavel takes it without looking down, his eyes on you."},
   {t:"Close the notebook and give it to Silas", k:"S", r:"Silas takes it and checks the time before he opens it."}]}
 ]
});


if (typeof module !== "undefined" && module.exports) module.exports = NTTime;
