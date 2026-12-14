# TODO

## Backlog

- Feature 12 [OBSOLETE] | Move "People you can reach out to" box below the "About the job" box
- Feature 14 [OBSOLETE] | Add a logger for the failures, like the section searches that don't find anything.
  If "Your profile and resume" is not found for example we should report this in the log. ONLY ONCE, with the date.
  Actually is a sort of report...
  Separate file? Shown in the Options ?
- Fature 28 - Settings
  When empty the good/bad words should show "empty list", "none" or similar.
  The "Add" button should has a top margin... or betetr, it has to stay on hte right of the input.
- Feature 29 - Highlight words should have a on/off switch
  It should also have an option for "case-sensitive" text comparison (unchecked by default)
  So that when checked "Java" and "java" are not the same.
  The insertion of a word in a list when already exists in the other list should also be impeded (tthis check should be always case insensitive).
- Feature 30 - Update the scripts and the use of scripts (workflow) to set the version.
  Copy the mechanism from https://github.com/AI-Team-26/template.chrome-extension, a single script used for both main and local.

## Done

- [feat/21_use_whole_page] Job description uses the free space on the sides of the page; the job list stays visible.
- [feat/25_bluish_checkboxes] Settings checkboxes use the page blue instead of the OS accent color.
- [feat/20_good_bad_word_lists] Two word lists: Good (green) and Bad (red).
- [feat/24_settings-helper] One shared settings reader (`src/settings.ts`) for the content script and the Options page.
- [feat/27_words_ui_side_by_side] Word lists side by side; words shown in their green/red constant color.
