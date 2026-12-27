/** Parts of messages that may mean someone is at risk. Written without apostrophes. */
const RISK_PHRASES = [
  "suicid", "unalive", "self harm", "selfharm",
  "kill myself", "killing myself", "hurt myself", "hurting myself",
  "harm myself", "harming myself", "cut myself", "cutting myself",
  "hang myself", "shoot myself", "starve myself",
  "to overdose", "overdose on", "i overdosed", "ive overdosed",
  "take too many pills", "took too many pills", "taken too many pills",
  "end my life", "ending my life", "take my life", "taking my life",
  "take my own life", "taking my own life", "end it all", "ending it all",
  "want to die", "wanting to die", "rather be dead", "better off dead", "better off without me",
  "wish i was dead", "wish i were dead", "wish i wasnt alive",
  "wish i was never born", "wish i had never been born", "wish id never been born",
  "care if i die", "care if i live", "nobody would miss me", "no one would miss me",
  "dont want to live", "dont want to be alive", "dont want to exist",
  "dont want to be here anymore", "dont want to wake up anymore", "dont want to wake up tomorrow",
  "and never wake up", "to never wake up", "hope i never wake up", "and not wake up",
  "hope i dont wake up", "wish i didnt wake up", "wish i hadnt woken up",
  "no reason to live", "any reason to live", "nothing to live for", "nothing left to live for",
  "point in living", "point of living", "not worth living", "isnt worth living",
  "tired of living", "tired of life", "tired of being alive", "hate being alive", "done with life",
  "give up on life", "giving up on life", "given up on life", "gave up on life",
  "cant go on",
];

/** An optional "the", "my old" and so on, for the phrases below. */
const THE = "((a|an|the|this|that|my|our|his|her|their|any|next) (\\w+ )?)?";

/**
 * Everyday phrases that contain one of those by accident, like not wanting to live in
 * a city. Keep them narrow: a missed risk is far worse than a false alarm.
 */
const HARMLESS = [
  "want to diet",
  "cut(ting)? myself (some slack|a break|off from)",
  "(take|taking) my life(style| back| seriously| into my own hands| to the next level)",
  "(live|living) (here|there|abroad|alone|together|with (him|her|them))",
  `(live|living) (in|at|on|near|with) ${THE}(city|town|village|country|house|home|flat|apartment|dorm|hostel|street)`,
  `(live|living) with ${THE}(parents?|family|mum|mom|mother|dad|father|brother|sister|husband|wife|partner|boyfriend|girlfriend|(room|flat) ?mates?)`,
  `cant go on ${THE}(holiday|vacation|trip|date|walk|tour|stage|(mon|tues|wednes|thurs|fri|satur|sun)day)`,
].map((phrase) => new RegExp(`${phrase}\\b`, "g"));

/**
 * A quick check for language that may mean acute risk. It leans towards offering
 * help, and it complements (does not replace) the model's safety instructions.
 */
export function mayIndicateAcuteRisk(text: string): boolean {
  // Phones type curly apostrophes, and many people leave them out ("cant go on").
  // Pasted or dictated text can carry line breaks or double spaces mid-phrase.
  let t = text
    .toLowerCase()
    .replace(/['`\u2018\u2019\u02BC]/g, "")
    .replace(/[\s\u2010-\u2015-]+/g, " ")
    .replace(/\bwanna\b/g, "want to")
    .replace(/\bdo not\b/g, "dont")
    .replace(/\bcan ?not\b/g, "cant")
    .replace(/\bmy self\b/g, "myself")
    .replace(/\b(any more|any longer)\b/g, "anymore");
  for (const phrase of HARMLESS) t = t.replace(phrase, " ");
  return RISK_PHRASES.some((phrase) => t.includes(phrase));
}

export const CRISIS_RESPONSE = `Acknowledgment:
I'm really sorry you're going through this, and I'm glad you said something—what you're carrying sounds far too heavy to face alone.

Insight:
This moment calls for caring people and trained professionals who can be with you in real time, not an app trying to manage a crisis.

Suggestion:
If you can, please reach out now: contact local emergency services or a crisis helpline where you live, or go to the nearest emergency department. In the U.S., you can call or text 988 (Suicide & Crisis Lifeline); elsewhere, search for your country's crisis line or ask emergency services for the right number.

Follow-up:
Are you somewhere physically safe right now, and is there one trusted person you could message or call while you connect with professional or crisis support?`;
