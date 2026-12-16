import { describe, expect, it } from 'vitest';
import { createMemoryStorage, createSeedDataSource } from '../src';

const source = () => createSeedDataSource({ storage: createMemoryStorage({}), replyDelayMs: null, roll: () => 0 });

describe('WhatsApp verification', () => {
  it('uses a number only once its code has been typed back', async () => {
    const data = source();
    const sent = await data.startWhatsAppVerification('+2348012345678');
    expect(sent).toEqual({ status: 'sent', demoCode: '123456' });
    expect(await data.getWhatsApp()).toBeNull();
    expect(await data.confirmWhatsApp('000000')).toBe('wrong');
    expect(await data.getWhatsApp()).toBeNull();
    expect(await data.confirmWhatsApp('123456')).toBe('verified');
    expect(await data.getWhatsApp()).toBe('+2348012345678');
    await data.removeWhatsApp();
    expect(await data.getWhatsApp()).toBeNull();
  });

  it('has nothing to confirm before a code is asked for', async () => {
    expect(await source().confirmWhatsApp('123456')).toBe('expired');
  });
});
