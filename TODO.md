# TODO

## Backlog

- Feature 15 | Position the job description section on the top
  It has to be moved as first in the parent container (DIV), so it is rendered on top.

- Feature 16 | Current tests are practically useless without the real page.
  Define a procedure to download the real HTML page, and use that for tests.

- Feature 20 | The Highlight ow words should actually have 2 lists: Good and Bad, words in Good should be rendered green and words in the Bad list , in red color.
- Feature 21 | Add the section with P starting by "See recent hiring trends for" to the sections to hide. Parendt DIV level is 5.
- Feature 22 - Add the option "Expand job description" (default true) to the options. First one in the options page.
- Feature 12 [OBSOLETE] | Move "People you can reach out to" box below the "About the job" box
- Feature 14 [OBSOLETE] | Add a logger for the failures, like the section searches that don't find anything.
  If "Your profile and resume" is not found for example we should report this in the log. ONLY ONCE, with the date.
  Actually is a sort of report...
  Separate file? Shown in the Options ?

## Done

- [feat/23_green_save_button] The Save button on the options page is green and full width.

- [feat/17_hidden_section_name] The marker that replaces a hidden section now names it, like "(Compare to other applicants)".

- [fix/19_side_panel_settings] Settings moved from the small embedded Options dialog to a side panel, opened by the extension icon.
- [feat/18_remove_helpful_info_rule] Removed the "Is this information helpful?" hide rule; another section already covers it.
- [feat/13_options_hide_profile_resume] Per-box checkboxes in the Options page, shared by all hide rules.
- [feat/09_hide_unlock_hiring_insights] Hide the "Unlock hiring insights" box behind the HIDDEN text.
- [feat/11_single_document_scan] Find the "About the job" section once per cleanup pass instead of three full document scans.

- [feat/08_highlight_words] Highlight user words in "About the job"; list saved via options page (PRs 8a/8b/8c).
- [feat/07_reduce_profile_resume_box] Reduce used space by "PROFILE_AND_RESUME" box.
- [feat/06_hide_helpful_info_box] Hide the "Is this information helpful?" box.
- [feat/05_remove_popup] Remove the unused popup.
- [feat/03_highlight_job_description] Highlight job description.
- [feat/04_remove_compare_applicants] Remove the "See how you compare to over ... applicants" box.
- [fix/10_more_button_about_the_job] Click the "more" button only inside "About the job".
