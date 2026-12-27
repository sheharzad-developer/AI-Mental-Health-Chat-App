/**
 * Turns a companion reply into something the UI can lay out.
 *
 * The system prompt asks for either plain prose or four labelled sections
 * (Acknowledgment, Insight, Suggestion, Follow-up). Models wander, so labels
 * are matched loosely, and replies are parsed while they are still arriving.
 */
export type Heading = "Acknowledgment" | "Insight" | "Suggestion" | "Follow-up";

export type Section = { heading: Heading; body: string };

export type ParsedReply =
  /** Still arriving, and could yet turn out to be a section label. */
  | { kind: "pending" }
  | { kind: "plain"; text: string }
  | { kind: "sections"; intro: string; sections: Section[] };

const LABELS: Heading[] = ["Acknowledgment", "Insight", "Suggestion", "Follow-up"];

// A label must stand alone on its line or be followed by a colon, so that
// "Suggestions for tonight" or "Insightful question" stay ordinary text.
const LABEL_RE =
  /^(acknowledge?ment|insight|suggestion|follow[\s-]?up)s?(?:\s+questions?)?[*_]*\s*(?::[*_]*\s*(.*))?$/i;

const stripMarks = (line: string) => line.trim().replace(/^[#>*_\-\s]+/, "").replace(/[*_]+$/, "");

function matchLabel(line: string): { heading: Heading; rest: string } | null {
  const m = stripMarks(line).match(LABEL_RE);
  if (!m) return null;
  const initial = m[1][0].toUpperCase();
  const heading = LABELS.find((l) => l[0] === initial)!;
  return { heading, rest: (m[2] ?? "").trim() };
}

/** Whether a half-typed line might still become a label. */
function couldBecomeLabel(line: string): boolean {
  const s = stripMarks(line).toLowerCase();
  if (!s) return /^[#>*_\-\s]*$/.test(line) && line.trim() !== "";
  return LABELS.some((l) => l.toLowerCase().startsWith(s));
}

export function parseReply(content: string, streaming = false): ParsedReply {
  const lines = content.split("\n");

  if (streaming) {
    // Hold back a last line that may be the start of a label, so it doesn't
    // flash up as body text and then jump.
    const tail = lines[lines.length - 1];
    if (couldBecomeLabel(tail)) lines.pop();
    if (lines.every((l) => !l.trim())) return { kind: "pending" };
  }

  const intro: string[] = [];
  const sections: Section[] = [];
  let body: string[] | null = null;

  for (const line of lines) {
    const label = matchLabel(line);
    if (label) {
      body = label.rest ? [label.rest] : [];
      sections.push({ heading: label.heading, body: "" });
    } else if (body) {
      body.push(line);
    } else {
      intro.push(line);
    }
    if (body) sections[sections.length - 1].body = body.join("\n").trim();
  }

  const lead = intro.join("\n").trim();
  const opensWithLabel = sections.length > 0 && !lead;
  if (sections.length >= 2 || (streaming && opensWithLabel)) {
    return { kind: "sections", intro: lead, sections };
  }
  return { kind: "plain", text: lines.join("\n").trim() };
}

/** The reply as a screen reader should say it: the same words, without the section labels. */
export function toSpokenText(content: string): string {
  const reply = parseReply(content);
  if (reply.kind === "pending") return "";
  if (reply.kind === "plain") return reply.text;
  return [reply.intro, ...reply.sections.map((s) => s.body)].filter(Boolean).join("\n\n");
}

export type Block =
  | { type: "p"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; start: number; items: string[] };

/** Paragraphs and simple lists. Nothing else is interpreted. */
export function toBlocks(text: string): Block[] {
  const blocks: Block[] = [];
  let open = false;

  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line) {
      open = false;
      continue;
    }
    const last = blocks[blocks.length - 1];
    const numbered = line.match(/^(\d{1,2})[.)]\s+(.+)$/);
    const bullet = line.match(/^[-•*]\s+(.+)$/);

    if (numbered) {
      // Models often leave blank lines between items; keep them in one list.
      if (last?.type === "ol") last.items.push(numbered[2]);
      else blocks.push({ type: "ol", start: Number(numbered[1]), items: [numbered[2]] });
    } else if (bullet) {
      if (last?.type === "ul") last.items.push(bullet[1]);
      else blocks.push({ type: "ul", items: [bullet[1]] });
    } else if (open && last) {
      if (last.type === "p") last.text += `\n${line}`;
      else last.items[last.items.length - 1] += ` ${line}`;
    } else {
      blocks.push({ type: "p", text: line });
    }
    open = true;
  }
  return blocks;
}

/** Splits a follow-up section into the questions it asks and any text around them. */
export function toQuestions(body: string): { lead: string; questions: string[] } {
  const lead: string[] = [];
  const questions: string[] = [];
  for (const block of toBlocks(body)) {
    if (block.type !== "p") questions.push(...block.items);
    else if (block.text.endsWith("?")) questions.push(block.text);
    else lead.push(block.text);
  }
  return { lead: lead.join("\n\n"), questions };
}

// When someone answers one of the companion's questions, the question travels
// with the answer as plain text. That keeps the model's context clear and needs
// no extra column in the database.
const ANSWER_RE = /^Re: “([^”\n]+)”\n\n([\s\S]+)$/;

export function composeAnswer(question: string, answer: string): string {
  return `Re: “${question.replace(/[“”\n]+/g, " ").trim()}”\n\n${answer}`;
}

export function splitAnswer(content: string): { question: string | null; text: string } {
  const m = content.match(ANSWER_RE);
  return m ? { question: m[1], text: m[2] } : { question: null, text: content };
}
