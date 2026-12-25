import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lookupNicknames, nicknameCount } from '../src/nicknames.ts';
test('常见昵称', () => {
  const w = lookupNicknames('William')!;
  assert.ok(w.includes('Will') && w.includes('Liam'));
  assert.deepEqual(lookupNicknames('william'), w);
  assert.deepEqual(lookupNicknames(' WILLIAM '), w);
  assert.ok(lookupNicknames('Elizabeth')!.includes('Liz'));
});
test('未收录的名字没有常见昵称', () => {
  assert.equal(lookupNicknames('Kai'), null);
  assert.equal(lookupNicknames('Xyzzy'), null);
  assert.equal(lookupNicknames(''), null);
  assert.ok(nicknameCount() > 60);
});
