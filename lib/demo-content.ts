/** What a demo account starts with, and what it shows when something can't be real. */

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;

type SampleChat = { ago: number; messages: string[] };

/** The visitor speaks first, then the companion, in turns. The first message is the title. */
export const SAMPLE_CHATS: SampleChat[] = [
  {
    ago: 50 * MINUTE,
    messages: [
      "I said something sharp to my sister the other day and we haven’t spoken since. I keep replaying it and I don’t know how to start.",
      `Acknowledgment:
Silence with someone you love is heavy, and going over it again and again usually means the relationship matters to you.

Insight:
When we replay an argument, we’re often searching for the perfect sentence. Most people don’t need a perfect one. They want to know you’ve been thinking about them too.

Suggestion:
If it feels right, send something small that doesn’t reopen the argument. “I’ve been thinking about the other day, and I’m sorry for how I said it” is enough to begin with.

Follow-up:
1. What do you wish she knew about how you were feeling that day?
2. What would make a first message easier to send?`,
      "That she caught me at the end of a terrible week. It wasn’t really about her.",
      "That’s worth telling her, almost word for word. It’s honest, and it leaves her room to answer in her own time. How does it feel to imagine sending it?",
    ],
  },
  {
    ago: DAY + 40 * MINUTE,
    messages: [
      "Big presentation tomorrow and I can’t sleep",
      "The night before can feel louder than the day itself. You don’t have to solve tomorrow from your bed. If it helps, take a few slow breaths, letting each one out for a little longer than you took it in. Which part of tomorrow keeps pulling at you?",
    ],
  },
  {
    ago: 5 * DAY,
    messages: [
      "Went for a walk at lunch every day this week",
      "Five small walks is a real habit taking shape. What have you noticed in the afternoons since you started?",
    ],
  },
];

/** Days from now, the hour, and what was written for the therapist. */
export const SAMPLE_BOOKINGS = [
  { days: 3, hour: 11, doctorId: "james-holloway", notes: "I’d like to talk about sleep before big days." },
  { days: -18, hour: 14, doctorId: "james-holloway", notes: null },
];

/** Shown above the real messages in the community room, and only to demo visitors. */
export const SAMPLE_ROOM = [
  {
    name: "Maya",
    text: "First week back at uni after a term off. Walked in, sat down and stayed the whole lecture. Small thing, but it felt huge.",
  },
  { name: "Tom", text: "That’s not a small thing at all. Well done." },
  {
    name: "Jonas",
    text: "Anyone else find Sunday evenings the hardest? I’ve started going for a short walk at six and it takes the edge off.",
  },
  { name: "Maya", text: "Yes, the Sunday dread is real. Stealing the walk idea." },
];

const SAMPLE_REPLY = `Acknowledgment:
Thank you for writing that. This is a sample reply: the demo can’t reach its AI right now, so nothing here answers what you wrote.

Insight:
This is where I’d normally say back what I heard, in my own words, so you could tell me if I got it wrong.

Suggestion:
Then I’d offer one small thing to try, never an order. This one suits most days: a few slow breaths, letting each one out for a little longer than you took it in.

Follow-up:
1. I’d finish with a question or two you can tap to answer, like this one. What has taken up the most space in your mind today?`;

const SAMPLE_REPLY_AGAIN =
  "This is a sample reply too. The demo still can’t reach its AI, so I can’t answer what you write here. Everything else works: the breathing exercise, the community room, and booking a therapist.";

/** What the companion says in the demo when the AI behind it can't be reached. */
export function sampleReply(earlier: { content: string }[]): string {
  return earlier.some((m) => m.content === SAMPLE_REPLY) ? SAMPLE_REPLY_AGAIN : SAMPLE_REPLY;
}
