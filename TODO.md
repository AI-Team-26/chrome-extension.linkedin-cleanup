# TODO

## Backlog

- Feature 8.2 [feat/08b_highlight_words_storage] Store the highlight word list in chrome.storage.sync (key highlightWords), add "storage" permission,
  read at startup and apply edits live via chrome.storage.onChanged. Depends on PR for 8a.

- Feature 8.3 [feat/08c_highlight_words_options] Plain HTML+TS options page (new Vite entry) to add/remove/save highlight words,
  opened via extension icon right-click Options. Depends on PR for 8b.

- Feature 9 - Hide the box with a P that hast text content starting by "Unlock hiring insights "

- Feature 11 - If there are multiple full scan of the document, try to use only one and call the relevant finction for performance reasons

- Feature 12 | Move "People you can reach out to" box below the "About the job" box

## Done

- [feat/07_reduce_profile_resume_box] Reduce used space by "PROFILE_AND_RESUME" box.
- [feat/06_hide_helpful_info_box] Hide the "Is this information helpful?" box.
- [feat/05_remove_popup] Remove the unused popup.
- [feat/03_highlight_job_description] Highlight job description.
- [feat/04_remove_compare_applicants] Remove the "See how you compare to over ... applicants" box.
- [fix/10_more_button_about_the_job] Click the "more" button only inside "About the job".
