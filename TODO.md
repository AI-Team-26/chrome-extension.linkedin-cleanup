# TODO

## Backlog

- Feature 7 - Reduce used space by "PROFILE_AND_RESUME" box
  Identify the DIV that has an element with text starting exactly with "Your profile and resume" and reduce all its text to 9pt and the padding to 3px.
  Actually, the DIV element has a property "componentkey" that starts by "JobMatchRef_", use this.

- Feature 9 - Hide the box with a P that hast text content starting by "Unlock hiring insights "

- Feature 11 - If there are multiple full scan of the document, try to use only one and call the relevant finction for performance reasons

- Feature 12 | Move "People you can reach out to" box below the "About the job" box

## Done

- [feat/08_highlight_words] Highlight user words in "About the job"; list saved via options page (PRs 8a/8b/8c).

- [feat/05_remove_popup] Remove the unused popup.
- [feat/03_highlight_job_description] Highlight job description.
- [feat/04_remove_compare_applicants] Remove the "See how you compare to over ... applicants" box.
- [fix/10_more_button_about_the_job] Click the "more" button only inside "About the job".
- [feat/06_hide_helpful_info_box] Hide the "Is this information helpful?" box.
