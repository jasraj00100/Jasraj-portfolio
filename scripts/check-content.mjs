// Runs before every build. Warns (never fails) about content a recruiter would notice is missing.
import { existsSync, readFileSync } from 'node:fs';

const warn = (msg) => console.warn(`\x1b[33m[content check]\x1b[0m ${msg}`);
const portfolio = JSON.parse(readFileSync('src/data/portfolio.json', 'utf8'));

if (portfolio.profile?.resumeUrl && !existsSync('public/resume.pdf')) {
  warn('public/resume.pdf is missing. The Resume buttons will 404 until you add it.');
}
if (!portfolio.profile?.email) {
  warn('No email set in src/data/portfolio.json. The Contact section will only show GitHub.');
}
