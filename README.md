# Scholarletgo website (code version)

This is the Scholarletgo final project, rebuilt from the Webflow site as plain
HTML and CSS. It needs no Webflow, no internet connection and no build step.

## How to open it

1. Unzip `scholarletgo-site.zip`.
2. Double-click `index.html`. It opens in your browser.

To edit it, open the folder in VS Code. The **Live Server** extension
(right-click `index.html` > "Open with Live Server") reloads the page every
time you save.

## What is in the folder

```
index.html              Home page (testimonials, university cards, recent scholarships)
scholarships.html       "Find scholarship" page: category buttons + all 24 scholarships
scholarship/*.html      One page per scholarship (logo, Apply button, full description)
category/*.html         One page per category button (e.g. "PRG&AUPP")
404.html                "Page not found" page
css/style.css           All the styling, split into numbered sections
js/search.js            Search dropdown + live filtering
js/scholarships-data.js The scholarships the search dropdown can suggest
images/                 Site logo, testimonial photos, university logos
images/logos/           Scholarship logos
images/icons/           Footer social icons
fonts/                  Rethink Sans font (the same font the Webflow site used)
```

## Notes

- Every page, text, link and image from the published Webflow site is here.
  Pages from the Webflow template that visitors could not reach (Style Guide,
  Instructions, Changelog, Licenses, and the lorem-ipsum Privacy Policy) were
  left out.
- Page addresses are now readable, for example
  `scholarship/paragon-scholarship.html` instead of `job/python-developer`.
- The only JavaScript is the search: `js/search.js` shows a dropdown of
  matching universities under both search boxes and filters the list on the
  Find scholarship page. `js/scholarships-data.js` is the list it searches, so
  add a line there when you add a new scholarship. Hover effects are done in CSS.
- The "Contact" button still points to `hello@devtalk.com`, which came from the
  Webflow template. Change it in each page's header if you want your own email.
- The Khmer text uses your computer's Khmer font (Khmer UI on Windows).

## Changing things

- Colours and spacing are variables at the top of `css/style.css`
  (`--navy`, `--blue`, `--green` and so on).
- To add a scholarship, copy any file in `scholarship/`, change the text, logo
  and links, then add a card for it in `scholarships.html` (copy one `<li>`).
