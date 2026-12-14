# Chrome extension info

https://chrome.google.com/webstore/devconsole

To publish the extension the following information are required:

- Title: (from package.json)
- Summary: (from package.json)

- Description:
  This extension helps the user to read the job description in the jobs page of LinkedIn website.
  - Highlight the job description section, move it to the top and expands its content
  - Hide less relevant sections (still possible to expand them with a click)
  - Highligh choosen words in the job description text

  Long description.
  When LinkedIn shows a job (selected by the user from the list on the left, or automatically loaded from the URL) it put it after other sections that are less relevant, o not relevant at all before reading the job.
  Furthermore the job description is always collapsed and only showing a few lines and the "more..." link button to expand it.  
  This extension highlights the job description section with a light yellow background and a orange thin border and autmatically expand the description.
  Jobs data doesn't show often specific words the the user can be interested (skills, code languages, tools); this extension allows to highligh specific words (good: green, bad:red).  
  The secondary sections are collapsible so the job escription takes most spaces in the browser area and become easier and immediate to read.
  All these actions are optional and can be disabled from the extension settings.
  At the moment the extension only works within the English language.

- Category: Functionality and UI
- Language: Engloish (United Kingdom)

- Images

  - **Store icon**
    128 x 128 pixels

  - **YouTube promo video** (optional)

  - **Screenshots** (at least 1 is required)
    Up to a maximum of 5
    1,280 x 800 or 640 x 400
    JPEG or 24-bit PNG (no alpha)

  - **Small promo tile**
    440 x 280 Canvas
    JPEG or 24-bit PNG (no alpha)

  - **Marquee promo tile** (optional)
    1400 x 560 Canvas
    JPEG or 24-bit PNG (no alpha)

## Privacy

- Single purpose: Makes it simple to read the jobs description in the jobs page of linkedin.com.

Permissions.

- storage justification: Save settings
- sidePanel justification: Edit settings
- Host permission justification: Edit the presentation of the job description in linkedin.com job page

- Privacy policy URL: https://AI-Team-26.github.io/chrome-extension.linkedin-cleanup/privacy.html

### Privacy file setup

GitHub Pages from a folder (no workflow needed)

- Put the _privacy.html_ in a _docs/_ folder.
- Repo → Settings → Pages → Source: "Deploy from a branch" → branch main, folder /docs.
- After a minute it's live at https://<owner>.github.io/<repo>/.
- Limit: Only public repository (for free tier) and only root / or /docs are allowed as source folders.
