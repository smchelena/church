# St. Mary Catholic Church, Helena — website

A simple static website. No building or installing needed.

## Put it online (one time)
1. Create a GitHub repository and upload everything in this folder (keep the folder structure, including the hidden `.github` folder).
2. In the repository go to **Settings → Pages**, choose **Deploy from a branch**, branch **main**, folder **/ (root)**, and save.
3. In **Settings → Actions → General → Workflow permissions**, choose **Read and write permissions** and save.
4. To use www.smcchelena.com, add the domain under **Settings → Pages → Custom domain** and update the DNS records at your domain provider.

## Add news or an event
1. Open the `news` folder on GitHub → **Add file → Upload files**.
2. Upload two files with the **same name**:
   - `2026-12-15-christmas-mass.html` (the post)
   - `2026-12-15-christmas-mass.png` (its picture)
3. Click **Commit changes**. In a minute or two it appears on the home page and News & Events page.

How each part is chosen:
- **Title**: the `<title>` of the HTML file (or its first `<h1>`).
- **Short summary**: `<meta name="description" content="...">`, or the first paragraph.
- **Date**: `<meta name="date" content="2026-12-15">`, or the date at the start of the file name (as above), or the day you uploaded it.
- **Picture**: the `.png` with the same name (`.jpg` also works).

Tip: start the file name with the date (YYYY-MM-DD) so the date is always exactly what you want.

## Remove or edit a post
Delete or replace its two files in the `news` folder. The list updates by itself.

## Change other things
- Menu, phone, email, address and social links: top of `assets/site.js` (changes every page).
- Mass times: `index.html` (top strip) and `worship.html`.
- Photos: `assets/img/`.
- Colors: top of `assets/style.css`.

## How the automatic list works
Uploading to `news/` triggers `.github/workflows/update-news.yml`, which runs `.github/scripts/build_news.py` to rebuild `news/index.json`. The website reads that file. You never edit it by hand.
