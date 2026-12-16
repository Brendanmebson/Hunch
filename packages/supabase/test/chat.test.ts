import { beforeEach, describe, expect, it } from 'vitest';
import { createSeedDataSource, createMemoryStorage } from '../src';

const GROUP = 'bab';

describe('chat', () => {
  let storage = createMemoryStorage();
  const source = () => createSeedDataSource({ storage, replyDelayMs: null, roll: () => 0 });
  beforeEach(() => {
    storage = createMemoryStorage();
  });

  const say = (text: string, replyTo?: string) =>
    source().sendMessage(GROUP, { kind: 'text', text }, replyTo);
  const find = async (id: string) =>
    (await source().listMessages(GROUP)).find((message) => message.id === id);

  it('keeps what a message answers', async () => {
    const [first] = await source().listMessages(GROUP);
    const answer = await say('You don start', first?.id);
    expect((await find(answer.id))?.replyTo).toBe(first?.id);
  });

  it('edits your own words and marks them edited', async () => {
    const sent = await say('Arsenal go win');
    await source().editMessage(GROUP, sent.id, '  Arsenal go draw  ');
    expect(await find(sent.id)).toMatchObject({ body: { kind: 'text', text: 'Arsenal go draw' } });
    expect((await find(sent.id))?.editedAt).toBeDefined();
  });

  it('takes the words away when you delete', async () => {
    const sent = await say('Screenshot this');
    await source().deleteMessage(GROUP, sent.id);
    expect((await find(sent.id))?.body).toEqual({ kind: 'deleted' });
    await expect(source().editMessage(GROUP, sent.id, 'again')).rejects.toThrow();
  });

  it('leaves other people’s messages alone', async () => {
    const [theirs] = await source().listMessages(GROUP);
    await expect(source().deleteMessage(GROUP, theirs?.id ?? '')).rejects.toThrow();
    await expect(source().editMessage(GROUP, theirs?.id ?? '', 'mine now')).rejects.toThrow();
  });

  it('holds one reaction from you, and lets you take it off', async () => {
    const [theirs] = await source().listMessages(GROUP);
    const id = theirs?.id ?? '';
    await source().reactToMessage(GROUP, id, '😂');
    await source().reactToMessage(GROUP, id, '🔥');
    expect((await find(id))?.reactions).toEqual({ You: '🔥' });
    await source().reactToMessage(GROUP, id, null);
    expect((await find(id))?.reactions).toBeUndefined();
  });
});
