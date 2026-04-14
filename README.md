# SuperFind

A browser extension for searching a page for multiple strings at once.

## Project idea

Safari does not appear to have the same range of multi-string find extensions that exist for Chrome, so this project aims to provide a simple, focused equivalent.

Instead of searching for one term at a time like the standard page find feature, this extension will allow the user to:

- enter several strings
- check the current page for all of them
- highlight matches
- quickly see which terms are present and which are absent

## Current status

Early planning stage.

At this point, the project direction is:

- build the extension with modern web tooling
- likely use React for the extension UI
- use content scripts for page scanning and highlighting
- eventually package and port for Safari

## Initial goal

Create a minimal browser extension that can:

1. accept a list of search strings
2. inspect the current page
3. report which strings were found
4. highlight matches on the page

## Likely architecture

### UI
A small extension popup for:

- entering search terms
- editing the list
- triggering a scan
- viewing results

### Content script
Runs on the active page and handles:

- reading visible page content
- searching for multiple strings
- highlighting matches in the DOM

### Storage
Persist user terms so the list is available between sessions.

## Planned features

### MVP

- add multiple search terms
- remove terms
- scan current page
- show present / absent results
- highlight all matches
- clear highlights

### Later improvements

- case-sensitive toggle
- whole-word matching
- regex support
- saved term sets
- import / export lists
- per-site saved lists
- match counts per term
- next / previous match navigation
- colour-coded highlights by term
- options page
- Safari packaging and distribution

## Technical direction

The project is expected to begin as a standard browser extension project using CRXJS.

Probable stack:

- Vite
- CRXJS
- React
- TypeScript

React is intended for the popup and options UI, while the actual searching and highlighting logic will live outside React in the extension scripts that operate on the page.

## Why this project

Built-in find is good for one string.
This project is for cases where a user wants to check a page for many strings at once, for example:

- checking job ads for required skills
- scanning documentation for important terms
- reviewing policy pages for keywords
- checking long articles for multiple names or topics

## Development notes

This repository is at the concept stage, so the immediate aim is not polish but observable progress through small working milestones.

## Build extension dist

Build the extension output in `dist/`:

`npm run build`

This project uses CRXJS with Vite, so `vite build` generates the unpacked extension in `dist/`.

To test in Chrome:

1. open `chrome://extensions`
2. enable Developer mode
3. click **Load unpacked**
4. select the `dist/` folder

Suggested first milestone:

- open popup
- enter a few strings
- send them to the active tab
- log page matches in the console

## Name ideas

Project name:

**SuperFind**

## License

TBD