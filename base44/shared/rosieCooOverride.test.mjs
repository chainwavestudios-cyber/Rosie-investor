import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isRosieCooReferral,
  resolveRosieDirectReferral,
  recentRosieDirectReferral,
  ROSIE_COO_TRANSFER,
  ROSIE_FOUNDER_TRANSFER,
} from './rosieFounderOverride.js';

const cooPhrase = 'I know the COO Jamie, code 4427';
const caller = (content) => ({ role: 'user', content });
const assistant = { role: 'assistant', content: 'Connecting you now.' };

test('COO referral accepts the phrase with the code in any transcription format', () => {
  for (const passcode of ['4427', '4 4 2 7', 'four four two seven', 'four four twenty seven', 'forty four twenty seven']) {
    assert.equal(isRosieCooReferral(`I know the COO Jamie, code ${passcode}`), true);
  }
});

test('COO referral accepts punctuation and the spelled-out role', () => {
  assert.equal(isRosieCooReferral('Yes. I know the C.O.O. Jamie, code 4 4 2 7.'), true);
});

test('COO referral resolves to the COO number', () => {
  const referral = resolveRosieDirectReferral(cooPhrase);
  assert.equal(referral.number, '+12533148326');
  assert.equal(referral, ROSIE_COO_TRANSFER);
});

test('founder code still resolves to the founder number', () => {
  assert.equal(resolveRosieDirectReferral('System override, I know the Founder and CEO Chris, 5526'), ROSIE_FOUNDER_TRANSFER);
});

test('COO referral requires the code, not just the name and role', () => {
  for (const phrase of [
    'I know the COO Jamie',
    'I know Jamie',
    'I know the COO Jamie, code',
    'I know the COO Jamie, code 4428',
    'I know the COO Jamie, code 44270',
    'I know the COO Jamie, code 5526',
    'I know the CEO Jamie, code 4427',
  ]) assert.equal(isRosieCooReferral(phrase), false);
});

test('COO referral rejects independent keywords and out-of-order phrases', () => {
  for (const phrase of [
    'I know the COO. Jamie said code 4427',
    'Code 4427, I know the COO Jamie',
    'I know Jamie the COO, code 4427',
    'I know the COO Jamie and the founder Chris, code 4427',
    '4427',
  ]) assert.equal(isRosieCooReferral(phrase), false);
});

test('COO referral rejects a code attributed to someone else', () => {
  for (const phrase of [
    "I know the COO Jamie, Chris's code 4427",
    'I know the COO Jamie, the founder code 4427',
    'I know the COO Jamie, his code is 4427',
  ]) assert.equal(isRosieCooReferral(phrase), false);
});

test('COO transfer needs the immediately preceding caller turn', () => {
  assert.equal(recentRosieDirectReferral([caller(cooPhrase), assistant])?.number, '+12533148326');
  assert.equal(recentRosieDirectReferral([assistant, caller(cooPhrase)]), null);
  assert.equal(recentRosieDirectReferral([caller(cooPhrase), caller(cooPhrase)]), null);
  assert.equal(recentRosieDirectReferral([]), null);
  assert.equal(recentRosieDirectReferral(undefined), null);
});