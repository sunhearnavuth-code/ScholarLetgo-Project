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
publish.html            "Publish scholarship" form (saves to Supabase)
shared.html             Page for one community-shared scholarship
js/config.js            Supabase address and public key
js/community.js         Loads approved community scholarships
js/publish.js           Checks and sends the publish form
supabase/setup.sql      Database setup, run once in Supabase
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
- The search: `js/search.js` shows a dropdown of
  matching universities under both search boxes and filters the list on the
  Find scholarship page. `js/scholarships-data.js` is the list it searches, so
  add a line there when you add a new scholarship. Hover effects are done in CSS.
- The "Contact" button still points to `hello@devtalk.com`, which came from the
  Webflow template. Change it in each page's header if you want your own email.
- The Khmer text uses your computer's Khmer font (Khmer UI on Windows).

## Publish a scholarship

`publish.html` lets visitors share a scholarship. It shows the publishing
rules, asks for the publisher's name, age (18+), address, national ID and
organization, and the scholarship's name, university, country, type, majors,
dates and official link.

Submissions are saved in a free Supabase database. Each one is saved as
**pending**. Once you approve it, it appears at the top of the Find scholarship
list with a "Community" tag, and opens on `shared.html`. The publisher's
personal details go in a separate private table that the website can never
read: only you see them, in the Supabase dashboard.

### One-time setup (about 10 minutes)

1. Make a free account at https://supabase.com and create a new project.
2. Open **SQL Editor > New query**, paste all of `supabase/setup.sql`, press **Run**.
3. Open **Project Settings > API** (or **API Keys**). Copy the **Project URL**
   and the **publishable** key (or the legacy **anon** key) into
   `js/config.js`. Never use the secret / `service_role` key there.

### Approving a scholarship

1. In Supabase, open **Table Editor > scholarships**. New ones have status
   `pending`.
2. Check who sent it in **Table Editor > publishers** (same `scholarship_id`),
   and check that the link is the real, official page.
3. Change its `status` to `approved` to show it, or `rejected` to keep it
   hidden. Approved scholarships disappear from the list by themselves after
   their closing date.

## Changing things

- Colours and spacing are variables at the top of `css/style.css`
  (`--navy`, `--blue`, `--green` and so on).
- To add a scholarship, copy any file in `scholarship/`, change the text, logo
  and links, then add a card for it in `scholarships.html` (copy one `<li>`).
