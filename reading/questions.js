// Reading Quest: parent questions. Rule (Matt, 10.12): every question must work for ANY few pages of ANY book.
// No question may assume a specific event (brave, funny, new character, problem solved...).
(function(g){
const Q={
young:[ // 6–7: 1 question per check
"Who was in the pages you just read?",
"Tell me one thing that happened.",
"Where were the characters in these pages?",
"What was the last thing that happened before you stopped?",
"How was the main character feeling? How do you know?",
"What do you think will happen next?",
"Show me a sentence or a picture you liked. Why that one?",
"Was this part happy, sad, exciting or quiet?",
"If you were in the story right now, what would you do?",
"Tell me what happened, starting with 'First…'",
"Which character would you like to be friends with? Why?",
"Was there a word you didn't know? Let's guess what it means.",
"What did the main character want in these pages?",
"Read me one sentence you liked.",
"What is the most important thing you read today?",
"Did anything surprise you, or was it what you expected?",
"Draw it in the air: where were they and what was happening?",
"Who talked the most in these pages?",
"What do you want to find out tomorrow?",
"Tell me today's pages in three words."],
mid:[ // 8–9: 2 questions per check
"What happened just before you stopped reading?",
"What's the biggest thing the main character did in these pages?",
"Tell me what happened today in three sentences: beginning, middle, end.",
"What do you think happens next? Why?",
"Where and when were these pages happening?",
"How was the main character feeling at the end of today's pages?",
"What did the main character want today? Did they get it?",
"Which part of today's pages would make the best picture?",
"Read me your favourite sentence and tell me why you picked it.",
"Was there a word you didn't know? What do you think it means?",
"Who was in these pages, and what was each of them doing?",
"What was the most important moment today? Why does it matter?",
"If you could talk to one character right now, what would you say?",
"Did anything change between the first page and the last page today?",
"Was today's part more exciting, sadder or calmer than yesterday's?",
"What would you have done differently than the main character?",
"Tell me today's pages as if you were a news reporter.",
"Which character do you like most so far? Did today change that?",
"What question do you hope the book answers tomorrow?",
"Give today's pages a chapter title."],
old:[ // 10–12: 2 harder questions per check
"Summarise today's pages in two sentences.",
"What's the biggest thing the main character did or decided in these pages?",
"What does the main character want right now, and what's in the way?",
"How did today's pages connect to what you read last time?",
"What do you predict will happen next? What clues did you use?",
"How did the main character feel, and which words showed you that?",
"Pick one moment from today. Why do you think the author put it there?",
"Was there a word or phrase you didn't know? Work out its meaning from the sentence.",
"If you could ask one character a question, what would it be?",
"Did your opinion of any character change today? Why or why not?",
"What's the most important sentence in today's pages? Read it to me.",
"Where and when are these pages happening? How do you know?",
"Whose point of view are we reading from? What don't they know?",
"What would you have done in the main character's place?",
"Give today's pages a title that doesn't give away the ending.",
"What's one thing you learned or noticed that you didn't expect?",
"Rate today's pages out of 10 and explain your score.",
"Which part would be hardest to film for a movie? Why?",
"What question do you have now that you didn't have before reading?",
"Retell today's pages in exactly 20 words."]};
// After a "re-read 2 pages" answer: one easier follow-up, always the same idea
const REREAD="Read me one sentence from those 2 pages and tell me what it means.";
function bandFor(age){return age<=7?"young":age<=9?"mid":"old"}
function perCheck(age){return age<=7?1:2}
g.RQ_Q={Q,REREAD,bandFor,perCheck};
if(typeof module!=="undefined")module.exports=g.RQ_Q;
})(typeof window!=="undefined"?window:globalThis);
