# PathPort

[Open PathPort](https://ajel88.github.io/PathPort/)

Check a Git project for names that commonly break Windows checkouts.

Import a UTF-8 text list up to 5 MiB or paste the paths. Filter findings by rule and use Locate to select a conflicting entry. Edits affect the text only. JSON export includes all findings.

Undo edit restores the previous path list after a text edit, import, example load or Clear. Only one previous list is kept, up to 5,242,880 characters, until the page reloads.

## Example

A Linux checkout can contain both `src/Card.tsx` and `src/card.tsx`. On a case-insensitive filesystem those paths collide. PathPort also checks directory names, reserved devices such as `aux.txt`, trailing dots and spaces, invalid characters and long paths.

Paste the output of `git -c core.quotePath=false ls-files` from the repository root into the browser app. For filenames containing tabs or newlines use the CLI, which reads Git's NUL-delimited index.

## Command line

From the working tree you want to check, run `node /path/to/PathPort/cli.js`. Optionally pass the intended Windows checkout directory as the first argument. The default is `C:\work\repo`.

The command prints JSON and exits with 0 for a clean report, 1 for findings and 2 if Git fails. It reads the index, including staged changes. It does not rename files.

Case folding uses JavaScript uppercase conversion. Windows filesystem settings and long path support vary. Treat findings as a review list.

## Local use

Keep `index.html`, `app.js` and `core.js` together and open the HTML file in a modern browser. Run `node test.js` with Node 24 to check the core logic. No package install is required.

## Privacy and deployment

Your path list and checkout directory are processed in this tab. JSON reports include filenames. The public app does not need a service API key. Never embed private tokens in the HTML or JavaScript. Use fictional examples for public issues. [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) logs visitor IP addresses.
