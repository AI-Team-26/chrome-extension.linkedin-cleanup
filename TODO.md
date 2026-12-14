# TODO

## Backlog

- Feature 12 [OBSOLETE] | Move "People you can reach out to" box below the "About the job" box
- Feature 14 [OBSOLETE] | Add a logger for the failures, like the section searches that don't find anything.
  If "Your profile and resume" is not found for example we should report this in the log. ONLY ONCE, with the date.
  Actually is a sort of report...
  Separate file? Shown in the Options ?
- Feature 26 - Extension Description is too long and should have less and short bullet points
- Feature 27 - UI of words highlight in settings
  The 2 lists must be side by side.
  The words in the list should also get the same color defined for them in the constants (green / red).

## Done

- [feat/21_use_whole_page] Job description uses the free space on the sides of the page; the job list stays visible.
- [feat/25_bluish_checkboxes] Settings checkboxes use the page blue instead of the OS accent color.
- [feat/20_good_bad_word_lists] Two word lists: Good (green) and Bad (red).
- [feat/24_settings-helper] One shared settings reader (`src/settings.ts`) for the content script and the Options page.
