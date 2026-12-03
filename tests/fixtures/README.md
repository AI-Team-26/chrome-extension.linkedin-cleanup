# Real LinkedIn job page for tests

The unit tests build tiny fake pages by hand. `tests/real-page.test.ts` also runs
the cleanup against `job-page.html` in this folder: a real LinkedIn job page,
anonymized and reduced to its structure and text. That fixture is committed, so
the tests run everywhere.

## Refresh the fixture

LinkedIn needs a logged-in browser, so the save is manual; the cleaning is one command.

1. Use a browser (or profile) where this extension is not installed, or disable
   it in `chrome://extensions`, so the saved HTML is the original LinkedIn page,
   without highlights or hidden-section markers.
2. Log in to LinkedIn and open a job page. Prefer a job that shows all four
   hidden sections: "See how you compare to ... applicants", "Your profile and
   resume", "Unlock hiring insights" and "See recent hiring trends", so every
   hide rule is tested against the real structure.
3. Scroll through the whole page once so every section has loaded.
4. Right-click the page → **Save as...**, pick "Webpage, HTML only" and save it
   with the name `job-page.html`.
5. From the repository root, run:

   ```bash
   pnpm fixture ~/Downloads/job-page.html
   ```

   This writes the anonymized `tests/fixtures/job-page.html`. Scripts, styles,
   images, URLs, account IDs and tracking tokens are removed. To swap personal
   text (like your job search keywords) for generic text, add replacements:

   ```bash
   pnpm fixture ~/Downloads/job-page.html --replace "my search keywords=Software Engineer, remote"
   ```

   You can also just ask the AI to clean the saved page for you.

6. Read the output text once to be sure nothing personal is left, then run
   `pnpm test` and commit the new fixture.

## Privacy

Only the anonymized output of `pnpm fixture` belongs in this folder. Never
commit a raw browser save: it holds your name, account data and tracking URLs.
