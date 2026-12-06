// The website version: package.json "version" (semantic versioning, see CHANGELOG.md), plus the build date and the
// commit it was built from (GitHub Actions sets GITHUB_SHA). The PDF/Word documents in docs/nl/ carry the same
// version (scripts/build_docs.sh), so a manual always says which version of the site it describes.
import pkg from '../../package.json';

export const version = pkg.version;
export const commit = (process.env.GITHUB_SHA ?? '').slice(0, 7) || undefined;
export const buildDate = new Date();
export const repo = 'https://github.com/roelandordelman/clariah-website';
export const changelogUrl = `${repo}/blob/main/CHANGELOG.md`;
export const commitUrl = commit ? `${repo}/commit/${process.env.GITHUB_SHA}` : undefined;

/** "Versie v0.6.0, 6 december 2026": the line the Dutch documents carry. */
export const docVersionLine = `Versie v${version}, ${buildDate.toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Amsterdam' })}`;
