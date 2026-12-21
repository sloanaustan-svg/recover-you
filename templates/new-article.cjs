// Creates a standalone static article. No build step is required to read the site.
const fs = require('node:fs');
const path = require('node:path');
const root = path.dirname(__dirname);
const [slug, title, image, description] = process.argv.slice(2);
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug || '') || !title || !description ||
    !/^images\/(?:[\w-]+\/)*[\w.-]+\.(?:png|jpe?g|webp)$/i.test(image || '') ||
    !fs.existsSync(path.join(root, image))) {
  throw Error('Use node templates/new-article.cjs page-slug "Title" images/webp/photo.webp "Description" with an existing image.');
}
const read = file => fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '').replace(/\r/g, '');
const escapeHTML = text => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

// Reuse the maintained site shell. Exclude the reference article and its custom CSS.
const shell = read(path.join(root, 'what-is-trauma.html'));
const start = shell.indexOf('        <article class="v3"');
const end = shell.indexOf('        <section class="ry-ticker-wrap"', start);
if (start < 0 || end <= start || !shell.includes('assets/js/ry-v3.js')) throw Error('Check the V3 shell markers.');
const head = shell.slice(0, start).replace(/  <style>[\s\S]*?<\/style>\n/, '')
  .replace(/  <meta name="keywords".*\n/, '')
  .replace(/<title>.*?<\/title>/, () => '<title>' + escapeHTML(title) + ' | Recover-You</title>')
  .replace(/(<meta (?:name|property)="(?:og:title|twitter:title)" content=")[^"]+/g, (_, prefix) => prefix + escapeHTML(title))
  .replace(/(<meta (?:name|property)="(?:description|og:description|twitter:description)" content=")[^"]+/g, (_, prefix) => prefix + escapeHTML(description))
  .replaceAll('https://recover-you.ca/what-is-trauma', 'https://recover-you.ca/' + slug)
  .replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/, (_, open, data, close) => {
    const schema = { ...JSON.parse(data), headline: title, description };
    return open + '\n' + JSON.stringify(schema, null, 2).replaceAll('<', '\\u003c') + '\n  ' + close;
  });
const article = read(path.join(__dirname, 'v3-article.html'))
  .replaceAll('{{image}}', image).replaceAll('{{title}}', () => escapeHTML(title));
const out = path.join(root, slug + '.html');
fs.writeFileSync(out, (head + article + '\n' + shell.slice(end)).replace(/\n/g, '\r\n'), {flag: 'wx'});
console.log('Created ' + out + '. Complete the bracketed content before publishing.');
