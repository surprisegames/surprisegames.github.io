// Reading Expedition: parent questions. Rule (Matt, 10.12): every question must work for ANY few pages of ANY book.
// No question may assume a specific event (brave, funny, new character, problem solved...).
(function(g){
const Q={
young:[ // 6–7: 1 question per check
"Who was in the pages you just read?",
"Tell me one thing that happened.",
"Where were they in these pages?",
"What happened right at the end, before you stopped?",
"How was the main character feeling? Happy, sad, cross or scared?",
"What do you think will happen next?",
"Show me a sentence or a picture you liked.",
"Was this part happy, sad, exciting or quiet?",
"If you were in the story, what would you do now?",
"Tell me what happened. Start with: First…",
"Which character would you like as a friend?",
"Was there a word you didn't know? Let's find it.",
"What did the main character want?",
"Read me one sentence you liked.",
"What was the best bit today?",
"Was anything a surprise?",
"Who talked the most?",
"What do you want to find out next time?",
"Say what happened in three words.",
"Did you like today's pages? Why?"],
mid:[ // 8–9: 2 questions per check, simple words
"What happened just before you stopped reading?",
"What's the biggest thing the main character did in these pages?",
"Tell me what happened: first, then, at the end.",
"What do you think will happen next?",
"Where were the characters in these pages?",
"How was the main character feeling at the end? How do you know?",
"What did the main character want today?",
"Which part would make the best picture?",
"Read me your favourite sentence. Why that one?",
"Was there a word you didn't know? What could it mean?",
"Who was in these pages? What were they doing?",
"What was the most important part today?",
"If you could talk to one character, what would you say?",
"Was something different at the end than at the start?",
"Was today's part exciting, sad, funny or calm?",
"What would you have done if you were the main character?",
"Tell me what happened like a news reporter on TV.",
"Who is your favourite character so far? Why?",
"What would be a good title for today's pages?",
"Which part do you want to tell a friend about?"],
old:[ // 10–12: 2 questions per check, a bit harder, still plain words
"Tell me what happened today in two sentences.",
"What's the biggest thing the main character did or decided in these pages?",
"What does the main character want right now? What's stopping them?",
"How do today's pages follow on from last time?",
"What do you think will happen next? What makes you think that?",
"How did the main character feel? Which words showed you?",
"What was the most important moment today? Why?",
"Was there a word you didn't know? Can you guess it from the sentence?",
"If you could ask one character a question, what would it be?",
"Did you change your mind about any character today?",
"Read me the most important sentence from today.",
"Where and when is this happening? How can you tell?",
"What would you have done in the main character's place?",
"What would be a good title for today's pages?",
"What surprised you today?",
"Give today's pages a score out of 10. Why that score?",
"Which part would look best in a film?",
"Who do you agree with most right now? Why?",
"What do you think will happen tomorrow, from what you read today?",
"Tell me today's pages in one sentence."]};
// After a "re-read 2 pages" answer: one easier follow-up, always the same idea
const REREAD="Read me one sentence from those 2 pages and tell me what it means.";
function bandFor(age){return age<=7?"young":age<=9?"mid":"old"}
function perCheck(age){return age<=7?1:2}
g.RQ_Q={Q,REREAD,bandFor,perCheck};
if(typeof module!=="undefined")module.exports=g.RQ_Q;
})(typeof window!=="undefined"?window:globalThis);
