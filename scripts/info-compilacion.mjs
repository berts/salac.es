// Traza de la versión publicada (pie de página): rama · commit · hora de compilación.
// En Cloudflare Pages se usan CF_PAGES_BRANCH y CF_PAGES_COMMIT_SHA; en local, git.
import { execFileSync } from 'node:child_process';

const git = (args) => execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();

export function referenciaGit(entorno = process.env, ejecutarGit = git) {
  const leer = (args) => {
    try {
      return ejecutarGit(args);
    } catch {
      return '';
    }
  };
  const sha = (entorno.CF_PAGES_COMMIT_SHA || entorno.GITHUB_SHA || leer(['rev-parse', 'HEAD'])).slice(0, 7);
  const rama = entorno.CF_PAGES_BRANCH || entorno.GITHUB_REF_NAME || leer(['rev-parse', '--abbrev-ref', 'HEAD']);
  return [rama, sha].filter(Boolean).join(' · ') || 'local';
}

export function infoCompilacion() {
  return {
    'import.meta.env.PUBLIC_BUILD_TIME': JSON.stringify(new Date().toISOString()),
    'import.meta.env.PUBLIC_BUILD_REF': JSON.stringify(referenciaGit()),
  };
}
