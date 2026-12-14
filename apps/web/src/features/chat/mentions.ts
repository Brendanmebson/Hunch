const TAG = /(@[\p{L}\p{N}_]+)/u;

/** The message cut into plain words and the @names of people in this group. */
export const splitMentions = (
  text: string,
  names: ReadonlySet<string>,
): readonly { readonly text: string; readonly name: string | null }[] =>
  text
    .split(TAG)
    .filter(Boolean)
    .map((part) => {
      const name = part.startsWith('@') && names.has(part.slice(1).toLowerCase()) ? part.slice(1) : null;
      return { text: part, name };
    });

/** What's being typed after an "@" at the end of the box, or null if no tag is being written. */
export const tagBeingTyped = (text: string): string | null =>
  /(?:^|\s)@([\p{L}\p{N}_]*)$/u.exec(text)?.[1] ?? null;

export const completeTag = (text: string, name: string): string =>
  text.replace(/@[\p{L}\p{N}_]*$/u, `@${name} `);
