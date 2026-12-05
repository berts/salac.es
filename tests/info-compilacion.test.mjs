import { describe, expect, test } from 'vitest';
import { referenciaGit } from '../scripts/info-compilacion.mjs';

describe('referenciaGit', () => {
  test('en Cloudflare Pages usa rama y SHA corto', () => {
    expect(referenciaGit({ CF_PAGES_BRANCH: 'main', CF_PAGES_COMMIT_SHA: '94b2b4e1234567' }, () => 'x')).toBe('main · 94b2b4e');
  });
  test('en local recurre a git', () => {
    const git = (args) => (args.includes('--abbrev-ref') ? 'main' : 'abc1234');
    expect(referenciaGit({}, git)).toBe('main · abc1234');
  });
  test('sin git devuelve «local»', () => {
    expect(referenciaGit({}, () => { throw new Error('sin git'); })).toBe('local');
  });
});
