import { describe, it, expect } from 'vitest';
import { deriveNextInputFromPrefill } from './ChatBox';

/**
 * Tests for deriveNextInputFromPrefill
 * Inputs: currentInput, newPrefill
 * Output: next input value
 * Side effects: none
 */
describe('deriveNextInputFromPrefill', () => {
  it('returns current input when prefill is empty', () => {
    expect(deriveNextInputFromPrefill('hello', '')).toBe('hello');
  });

  it('returns current input when prefill equals current input', () => {
    expect(deriveNextInputFromPrefill('hola', 'hola')).toBe('hola');
  });

  it('returns new prefill when it differs from current input', () => {
    expect(deriveNextInputFromPrefill('hola', 'buenos dias')).toBe('buenos dias');
  });
});



