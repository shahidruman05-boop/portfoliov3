# Ruman Shahid – Portfolio

A personal portfolio website built with plain HTML, CSS and JavaScript for the HCI & Computer Graphics Lab (SE3271) at Capital University of Science & Technology.

No build step and no frameworks: open `index.html` in a browser and it works.

## Pages

| Page | File |
|---|---|
| Home | `index.html` |
| Skills | `skills.html` |
| Education | `education.html` |
| Journey | `journey.html` |
| Projects | `projects.html` |
| Project pages | `project-governance.html`, `project-aegisweb.html`, `project-mood-mirror.html`, `project-sentiment.html`, `project-shahi-dhaba.html` |
| Contact | `contact.html` |
| Not found | `404.html` |

Light and dark mode switch from the button in the header. The choice is remembered.

## Before you go live

1. Open `assets/js/config.js` and fill in your **email**, **GitHub** and **LinkedIn**. The contact form cannot send until the email is set.
2. Replace `assets/Ruman-Shahid-CV.pdf` with your latest CV. Keep the same file name.
3. Optional: add earlier education in `education.html` and a "Next" step in `journey.html`. Both files contain a ready-made block inside an HTML comment.

## Put it on GitHub Pages

1. Create a new **public** repository on GitHub, for example `portfolio`.
2. Upload **everything inside this folder** to the repository (Add file → Upload files). `index.html` must be at the top level of the repository, not inside a sub-folder.
3. Open **Settings → Pages**. Under "Build and deployment", set **Source** to "Deploy from a branch", choose the **main** branch and the **/ (root)** folder, then save.
4. Wait a minute or two. Your site will be live at `https://YOUR-USERNAME.github.io/portfolio/`.

## Folder layout

```
index.html, skills.html, ...   the pages
assets/css/style.css           all styles and both colour themes
assets/js/config.js            your contact details (edit this)
assets/js/site.js              theme switch, project filters, form checks
assets/img/                    portrait and project screenshots
assets/icons/                  technology logos for the Skills page
reports/                       project reports (PDF)
```

## Changing things

- **Colours:** the two blocks at the top of `assets/css/style.css` hold every colour for light and dark mode.
- **Text:** each page is ordinary HTML; edit the words directly.
- **Photo:** replace `assets/img/portrait.jpg` with a square image of the same name.

## Credits

Technology logos on the Skills page come from the [Devicon](https://devicon.dev) icon set (MIT licence). Each logo is a trademark of its owner and is used only to name the technology.
