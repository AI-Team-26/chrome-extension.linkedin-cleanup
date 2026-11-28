# TODO

## Backlog

- Feature 6 - Remove parent DIV of element with the text contains "Is this information helpful?"

- Feature 7 - Reduce used space by "PROFILE_AND_RESUME" box
  Identify the DIV that has an element with text starting exactly with "Your profile and resume" and reduce all its text to 9pt and the padding to 3px.
  Actually, the DIV element has a property "componentkey" that starts by "JobMatchRef_", use this.

- Feature 8 - Add a settings section whre user can define preferences. For example words to highlight in the job description.
  The goal is to identify words in the job description and chaneg the color. The words can be defined by the user, for example: Java, .net, Rust, Oracle...

- Feature 9 - Hide the box with a P that hast text content starting by "Unlock hiring insights "

- Feature 11 - If there are multiple full scan of the document, try to use only one and call the relevant finction for performance reasons

- Feature 12 | Move "People you can reach out to" box below the "About the job" box

## Done

- [feat/05_remove_popup] Remove the unused popup.
- [feat/03_highlight_job_description] Highlight job description.
- [feat/04_remove_compare_applicants] Remove the "See how you compare to over ... applicants" box.
- [fix/10_more_button_about_the_job] Click the "more" button only inside "About the job".
