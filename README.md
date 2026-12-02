# Hislop College — Homepage

Built in the "Heritage Editorial" layout (selection 3 PDF): red / black / white, serif headings (Fraunces) + Inter body — set --display in css/style.css to switch to Poppins, with content from the website screenshot and photos from the supplied ZIP.

## Open it

Double-click `index.html`. It opens in any browser, and no installation is needed.

To put it online, upload the whole folder (`index.html`, `css/`, `js/`, `images/`) to your hosting, for example the Hostinger File Manager or a WordPress page that uses custom HTML.

## Folder

```
index.html        all page content (sections 01–13, marked with comments)
css/style.css     all styling; brand colours at the top (:root)
js/main.js        hero slider, mobile menu, search, programme filter, admissions form
images/           photos with their original filenames
```

## Common edits

| To change | Do this |
| --- | --- |
| A hero slide | Replace the file in `images/` with the same name, or edit the 4 `<img class="hero__slide">` lines in `index.html` (section 02). |
| Slide speed | `SLIDE_DELAY = 5000` at the top of `js/main.js` (milliseconds). |
| Heritage photo | `images/Home-Page-Image-1H.webp` (section 05). |
| Arts & Humanities photo | `images/UG-Program-BA-1A.webp` (section 06). |
| Logo | `images/College logo.png` (header and footer). |
| Principal photo | Section 07: put `<img src="images/principal.webp" alt="Principal of Hislop College">` inside `<div class="principal__photo">`, then replace the line under it with the message, name and designation. |
| News, events, notices, merit list, partners | Sections 08, 09 and 11: replace the "…will be posted here" lines with real items. |
| Social links | Footer: replace `href="#"` with the real X / Facebook / Instagram URLs. |
| Brand red | `--red` at the top of `css/style.css`. |

## Admissions form

There is no server yet, so the form validates the four fields and opens the visitor's email app. The email is addressed to principal@hislopcollege.ac.in and filled in with the visitor's details. When the WordPress form or CRM is ready, change the submit handler at the bottom of `js/main.js`.
