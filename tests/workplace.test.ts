import { test } from 'node:test';
import assert from 'node:assert/strict';
import { workplacePreview } from '../src/workplace.ts';
test('有姓氏的邮箱与签名', () => {
  const w = workplacePreview('William', 'Chen');
  assert.equal(w.fullName, 'William Chen');
  assert.deepEqual(w.emails, ['william.chen@example.com', 'wchen@example.com', 'william@example.com']);
  assert.deepEqual(w.resume, ['William Chen', 'william.chen@example.com']);
  assert.deepEqual(w.signature, ['Best regards,', 'William Chen', 'william.chen@example.com']);
});
test('复姓与大小写', () => {
  const w = workplacePreview('WILLIAM', 'Ou Yang');
  assert.ok(w.emails.includes('william.ouyang@example.com'));
  assert.equal(w.fullName, 'WILLIAM Ou Yang');
  assert.ok(workplacePreview('Lü', 'Chen').emails.every(e => /^[a-z.]+@example\.com$/.test(e)));
});
test('无姓氏', () => {
  const w = workplacePreview('Elizabeth', '');
  assert.equal(w.fullName, 'Elizabeth');
  assert.deepEqual(w.emails, ['elizabeth@example.com']);
  assert.deepEqual(w.signature, ['Best regards,', 'Elizabeth', 'elizabeth@example.com']);
});
