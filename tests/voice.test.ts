import { test } from 'node:test';
import assert from 'node:assert/strict';
import { accentFromLang, accentLang, hasAccentVoice, missingAccentMessage, pickVoice, speechRate, spokenText } from '../src/voice.ts';
const v = (name: string, lang: string) => ({ name, lang, voiceURI: name });
const voices = [v('Samantha', 'en-US'), v('Daniel', 'en-GB'), v('Karen', 'en_AU'), v('Tingting', 'zh-CN')];
test('口音映射到语言', () => {
  assert.equal(accentLang('en-US'), 'en-US');
  assert.equal(accentLang('en-GB'), 'en-GB');
  assert.equal(accentFromLang('en_GB'), 'en-GB');
  assert.equal(accentFromLang('en-US'), 'en-US');
  assert.equal(accentFromLang('fr-FR'), null);
});
test('语速参数', () => {
  assert.equal(speechRate('normal'), 1);
  assert.equal(speechRate('slow'), 0.6);
});
test('声音选择', () => {
  assert.equal(pickVoice(voices, 'en-GB')?.name, 'Daniel');
  assert.equal(pickVoice(voices, 'en-US')?.name, 'Samantha');
  assert.equal(pickVoice([v('Serena', 'en_GB'), v('Alex', 'en-US')], 'en-GB')?.name, 'Serena');
  assert.equal(pickVoice(voices, 'en-GB', 'Samantha')?.name, 'Daniel');
  assert.equal(pickVoice(voices, 'en-US', 'Samantha')?.name, 'Samantha');
  assert.equal(pickVoice([v('Karen', 'en-AU')], 'en-GB')?.name, 'Karen');
  assert.equal(pickVoice([v('Tingting', 'zh-CN')], 'en-GB'), null);
  assert.equal(hasAccentVoice(voices, 'en-GB'), true);
  assert.equal(hasAccentVoice([v('Karen', 'en-AU')], 'en-GB'), false);
});
test('朗读文本', () => {
  assert.equal(spokenText('William'), 'William');
  assert.equal(spokenText('William', null), 'William');
  assert.equal(spokenText('William', 'Chen'), 'William Chen');
  assert.equal(spokenText('William', 'Ou Yang'), 'William Ou Yang');
});
test('缺少口音声音的提示', () => {
  assert.equal(missingAccentMessage(voices, 'en-GB', 'zh'), '');
  assert.equal(missingAccentMessage([], 'en-GB', 'zh'), '');
  assert.match(missingAccentMessage([v('Samantha', 'en-US')], 'en-GB', 'zh'), /没有安装英式英语声音/);
  assert.match(missingAccentMessage([v('Tingting', 'zh-CN')], 'en-US', 'zh'), /没有安装美式英语声音/);
  assert.match(missingAccentMessage([v('Samantha', 'en-US')], 'en-GB', 'en'), /British English/);
});
