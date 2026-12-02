import fs from 'node:fs';

const html = fs.readFileSync('index.html', 'utf-8');

// 1. Validate all JSON-LD blocks
const jsonLdMatches = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
if (jsonLdMatches.length === 0) {
  console.error('No JSON-LD found');
  process.exit(1);
}
jsonLdMatches.forEach((m, i) => {
  const parsed = JSON.parse(m[1]);
  console.log(`JSON-LD #${i + 1} VALID:`, parsed['@type'], parsed.name || parsed.mainEntity?.name);
});

// 2. Extract body text
const bodyMatch = html.match(/<body>([\s\S]*?)<\/body>/i);
const bodyHtml = bodyMatch ? bodyMatch[1].replace(/<script[\s\S]*?<\/script>/gi, '') : '';
const bodyText = bodyHtml.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const words = bodyText.split(/\s+/).filter(Boolean);
console.log('Body Word Count:', words.length);

// 3. Check <p> count and average words per sentence
const paragraphs = [...bodyHtml.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)].map(m => m[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
console.log('Paragraph (<p>) Count:', paragraphs.length);

const sentences = paragraphs.join(' ').split(/[.!?]+/).map(s => s.trim()).filter(s => s.length > 0);
const avgWords = sentences.reduce((sum, s) => sum + s.split(/\s+/).length, 0) / sentences.length;
console.log('Average Words per Sentence:', avgWords.toFixed(2));

// 4. Check title words in body
const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
const titleText = titleMatch ? titleMatch[1].replace(/&amp;/g, '&') : '';
const titleWords = titleText.toLowerCase().match(/[a-z0-9]+/g) || [];
const bodyLower = bodyText.toLowerCase();
const missingTitleWords = titleWords.filter(w => !bodyLower.includes(w));
console.log('Missing Title Words in Body:', missingTitleWords);

// 5. Check sitemap.xml and robots.txt
const sitemap = fs.readFileSync('sitemap.xml', 'utf-8');
const robots = fs.readFileSync('robots.txt', 'utf-8');
console.log('sitemap.xml has no /about 404:', !sitemap.includes('/about'));
console.log('robots.txt valid:', robots.includes('https://nethuna.nevucore.com/sitemap.xml'));

if (words.length < 250 || paragraphs.length < 5 || avgWords < 13 || missingTitleWords.length > 0) {
  console.error('SEO audit threshold failed!');
  process.exit(1);
}
console.log('ALL SEO CHECKS PASSED!');
