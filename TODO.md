# TODO

## Backlog

- Feature 5 - Remove the popup, not used.

- Feature 6 - Remove parent DIV of element with the text contains "Is this information helpful?"

- Feature 7 - Reduce used space by "PROFILE_AND_RESUME" box
  Identify the DIV that has an element with text starting exactly with "Your profile and resume" and reduce all its text to 9pt and the padding to 3px.
  Actually, the DIV element has a property "componentkey" that starts by "JobMatchRef_", use this.

- Feature 8 - Add a settings section whre user can define preferences. For example words to highlight in the job description.
  The goal is to identify words in the job description and chaneg the color. The words can be defined by the user, for example: Java, .net, Rust, Oracle...

## Done

- [main] Content script on LinkedIn job pages: expand the job description.
- [main] Extract the build:local command in a separate script.
- [feat/03_highlight_job_description] Highlight job description.
- [feat/04_remove_compare_applicants] Remove the "See how you compare to over ... applicants" box.
