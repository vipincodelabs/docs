## Choose fields from the information you need

Avoid using a text field for everything. A select gives a fixed set of choices. A checkbox stores yes/no. An array stores repeated rows. A group keeps related values together. Tabs and rows organize editing; they do not automatically create permission boundaries.

| Need | Field choice | StudioDesk example |
| --- | --- | --- |
| Short label | text | Project title |
| Longer plain explanation | textarea | Summary |
| Fixed choices | select | planned, active, archived |
| Date or time | date | Due date |
| Repeating entries | array | Checklist |
| Another document | relationship | Account |
| Formatted content | richText | Public article body |
| Different page sections | blocks | Hero and call-to-action |

## Add useful validation

```ts
// Replace the early Projects title field with this field.
{
  name: 'title',
  type: 'text',
  required: true,
  minLength: 3,
  maxLength: 120,
  validate: (value) => {
    if (typeof value !== 'string' || value.trim().length < 3) {
      return 'Use at least three visible characters.'
    }
    return true
  },
}
```

Validation answers “Is this value acceptable?” Access control answers “May this person change it?” A valid `admin` role must still be refused when a normal member tries to grant it to themselves. We add that field protection later.

Use a database uniqueness rule for information that must be unique, such as an account slug. A pre-save lookup alone can lose a race when two requests arrive together. Handle the resulting duplicate error with a useful message.

## Build it

1. Add title length validation and a project due date.
2. Try an empty title, two characters, three spaces, and a normal title.
3. Submit the same invalid input through REST while signed in.
4. Regenerate types after changing the fields.

## Check your work

Both the Admin Panel and API reject invalid input. Your valid project saves successfully. The error message tells the user how to fix the input.

## If you get stuck

Do not assume the browser's form validation protects an API. Send a direct request. When a field is missing from the response, check field-level read access as well as the query's selection settings. A default value supplies a starting value; it does not prove that the caller is allowed to choose that value.
