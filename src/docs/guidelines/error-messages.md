# Error Messages

An error message says what happened and what to do next, in words people use for their own work. It applies to field errors, alerts, toasts and failed messages or uploads.

## How to Write One

1. **What happened**, naming the thing: "Rent roll import failed", not "Error".
2. **Why**, when it is known and helps: "Rows 12 and 48 have no unit number."
3. **What to do**, as an instruction: "Fix the file and upload it again."

- Sentence case, short everyday words, present or past tense.
- Say "could not", not "couldn't", "unable to" or "failed to": "Report could not be exported".
- Describe the problem, never blame: "Enter a valid date", not "You entered a wrong date".
- No "please", "sorry" or "oops", no exclamation marks, and no "Error" at the start: the color and icon already say it.
- No codes, field names from the code or technical text ("500", "null", `asset_id`). If support needs a code, put it last in the description.
- Use the same word for a thing as the page does: if the page says "legal entity", the message does too.
- If nothing was lost, say so when people could worry: "Your changes are saved in this browser."

## Where It Goes

| Place | Shape | Period at the end |
| --- | --- | --- |
| Field `error` | One instruction, up to about 60 characters: what to enter | No |
| `Alert` title | What happened, one line | No |
| `Alert` description | Why and what to do, one or two sentences | Yes |
| `Alert` action | The next step as a button: "Upload Again" | No |
| `Toast` | What failed, two lines at most; one action such as "Try Again" | No |
| `Attachment`, `Message` | The reason, next to a retry action | No |

Show the message next to its cause. Several fields with errors each show their own; add an `Alert` at the top only when the form is longer than the screen.

## Common Cases

| Case | Message |
| --- | --- |
| Required field is empty | Enter a name / Select a property |
| Wrong format | Enter a valid date |
| Out of range | Enter a value from 0 to 100 |
| Name is taken | A property with this name already exists |
| Text is too short | Enter at least 20 characters |
| Import failed | Title: Rent roll import failed. Description: Rows 12 and 48 have no unit number. Fix the file and upload it again. |
| File is too big | File is larger than 25 MB |
| Save failed | Budget could not be saved. Action: Try Again |
| No connection | Title: You are offline. Description: Changes will be saved when the connection is back. |
| No permission | Title: You do not have access to this budget. Description: Ask its owner to share it with you. |
| Page not found | Title: This page does not exist. Description: It may have been moved or deleted. Action: Go to Dashboards |

"No results" is not an error: use an `Empty`.

## Do and Don't

| Do | Don't |
| --- | --- |
| Enter a valid date | Invalid input! |
| Report could not be exported | Oops, something went wrong |
| Select a property | Please select a property |
| A property with this name already exists | Error: duplicate key |
| Rows 12 and 48 have no unit number | You uploaded a wrong file |
