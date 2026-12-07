# TODO

## Backlog

- Feature 20 | The Highlight ow words should actually have 2 lists: Good and Bad, words in Good should be rendered green and words in the Bad list , in red color.
- Feature 21 - Use the whole page. main content is only using a portion of the whole page. The goal is to have the job description are as large as possible.
- Feature 24 - [feat/24_settings-helper] Shared settings reader in src/settings.ts: Settings type (highlightWords, hiddenSections, jobDescription),
  getSettings() and onSettingsChanged(cb). The helper reads chrome.storage.sync with the defaults from constants.ts, merges nested defaults
  (a stored hiddenSections/jobDescription object missing a newly added key gets the default), and on ANY sync change re-reads and calls back
  with the full typed object. Rework src/cleanup-job.ts: readSettings() keeps only the apply part, the get/then/casts and the per-key listener
  filter (changes.highlightWords || changes.hiddenSections || changes.jobDescription) are deleted — that filter is a silent bug whenever a new
  setting group is added and someone forgets to extend it. The "no cleanup before settings are known" guarantee stays: the callback fires only
  after the first read. src/options.ts loads via getSettings() (save unchanged). Tests: add one for the nested-default merge (partial stored
  object + new key); existing tests keep working since the fake's set() fires onChanged. No form generation, no other refactors.
- Feature 12 [OBSOLETE] | Move "People you can reach out to" box below the "About the job" box
- Feature 14 [OBSOLETE] | Add a logger for the failures, like the section searches that don't find anything.
  If "Your profile and resume" is not found for example we should report this in the log. ONLY ONCE, with the date.
  Actually is a sort of report...
  Separate file? Shown in the Options ?

## Done

- [feat/15_job_description_options] "Job description" options section: expand, move to top, highlight words toggles; the section moves above the other sections.

- [feat/16_real_page_tests] Tests run against a real LinkedIn job page, anonymized by `pnpm fixture` and committed.
- [feat/23_green_save_button] The Save button on the options page is green and full width.
- [feat/21_hide_recent_hiring_trends] Hide the "See recent hiring trends for ..." section, with its own Options checkbox.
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
