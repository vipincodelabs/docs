const table = (headers, rows) => `<table><thead><tr>${headers.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(cell=>`<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
import { versions } from './versions.mjs';
export const reference = [{
  slug:'23-reference',title:'Reference, recipes & learning checklist',group:'Go further',time:15,level:'All levels',
  description:'Find the right API, review the advanced topics, and plan your practice project.',
  goal:'Choose the smallest useful API for a task and locate the corresponding full lesson.',
  sources:[['RHF API documentation','https://react-hook-form.com/docs'],['Advanced usage','https://react-hook-form.com/advanced-usage'],['RHF releases','https://github.com/react-hook-form/react-hook-form/releases'],['shadcn forms','https://ui.shadcn.com/docs/forms/react-hook-form']],
  sections:({section,code})=>[
    section('Verified dependency set',`<p>The following exact versions come from the checked-in lockfile. Reading the HTML needs no dependencies. To reproduce the maintainer checks, use npm ci in the documentation folder. When adopting examples in an existing app, install compatible major versions and retain your own lockfile.</p>${table(['Package','Tested version'],versions)}<p>Every validated form uses Zod through zodResolver. RHF owns registration, subscriptions, and submission orchestration. Feature schemas own data rules; backend services own authorization, quotas, and persistence.</p>`),
    section('Choose an API by the problem',table(['I need to…','Use','Lesson'],[
      ['Own a form and submit its data','<code>useForm</code>','<a href="02-useform.html">Chapter 2</a>'],
      ['Connect a native input','<code>register</code>','<a href="02-useform.html">Chapter 2</a>'],
      ['Connect a custom controlled widget','<code>Controller / useController</code>','<a href="04-usecontroller.html">Chapter 4</a>'],
      ['Access one form deep in the tree','<code>FormProvider / useFormContext</code>','<a href="05-useformcontext.html">Chapter 5</a>'],
      ['Update UI when a value changes','<code>useWatch</code>','<a href="06-usewatch.html">Chapter 6</a>'],
      ['Update UI when status changes','<code>useFormState</code>','<a href="07-useformstate.html">Chapter 7</a>'],
      ['Add, remove, or reorder rows','<code>useFieldArray</code>','<a href="08-usefieldarray.html">Chapter 8</a>'],
      ['Pass a typed nested section','<code>useLens</code> from <code>@hookform/lenses</code>','<a href="14-uselens.html">Chapter 14</a>'],
      ['Create state independently of hooks','<code>createFormControl</code>','<a href="15-createformcontrol.html">Chapter 15</a>'],
      ['Read once without a UI subscription','<code>getValues / getFieldState / getErrors</code>','<a href="02-useform.html">Chapter 2</a>'],
      ['Observe changes without rendering','<code>subscribe</code>','<a href="15-createformcontrol.html">Chapter 15</a>']
    ])),
    section('The rest of useForm configuration',`<p>The main lessons cover everyday options. These are the less common options in current official documentation. Add them only for a specific requirement.</p>${table(['Option','Purpose','Example / reason'],[
      ['<code>context</code>','Data made available to a resolver.','Pass a region or application rule context.'],
      ['<code>resetOptions</code>','Control what survives resets caused by incoming values/defaults.','Preserve dirty edits when refreshing external data.'],
      ['<code>disabled</code>','Disable the form through RHF.','Pass returned disabled state to controlled widgets; check intended submitted data.'],
      ['<code>delayError</code>','Delay displaying a validation error.','Avoid a message flashing during quick corrections.'],
      ['<code>shouldUseNativeValidation</code>','Use browser native constraint validation.','Choose this intentionally instead of the handbook’s custom error presentation.'],
      ['<code>formControl</code>','Attach an externally created form control.','The createFormControl chapter.'],
      ['<code>validate</code>','Form-level custom validation in current docs.','Consult the installed version’s signature before using; this handbook consistently uses Zod schemas through zodResolver.']
    ])}<p><code>control</code> is an output from useForm, not a collection of internals to modify. <code>formState</code> is reactive status. The related <code>Form</code>, <code>Watch</code>, <code>FormState</code>, and <code>FieldArray</code> components offer component-style APIs in current docs; the hook forms are the focus of this handbook.</p>`),
    section('Newer v7 helpers',`<p>“v7” spans many minor versions. Current docs contain methods missing from older installs. Inspect <code>npm ls react-hook-form</code> and your editor’s types; upgrade deliberately if you want these helpers. The registry reported <strong>7.93.0</strong> during this handbook’s check on 9 December 2026.</p>${code(`// Fragments inside a component calling useForm:

// Update several values without resetting defaults.
setValues({ name: "Sam", email: "sam@example.com" }, {
  shouldDirty: true,
  shouldValidate: true,
});

// Read stored errors once; this does not run validation.
const currentEmailError = getErrors("email");

// Advance the saved baseline while preserving current inputs.
resetDefaultValues(savedSnapshot);`,null,'tsx')}<p>The variables and methods here come from your form and backend; this is a recipe fragment, not a standalone component. Use <code>reset</code> when you want to replace current input values and state as well. Use reactive form state to render errors; getErrors is a snapshot read.</p>`),
    section('Advanced usage topic map',`<p>Every topic listed on the current official advanced-usage overview has a home here.</p>${table(['Official topic','Read here'],[
      ['Editing saved data','<a href="16-editing-server-errors.html">16 · Editing saved data & server errors</a>'],
      ['Handling server errors','<a href="16-editing-server-errors.html">16 · Field errors, request errors, and retries</a>'],
      ['Multi-step forms / wizard / funnel','<a href="12-multistep-fundamentals.html">12 · Navigation</a>, <a href="13-validated-wizard.html">13 · Complete validated wizard</a>'],
      ['Server Actions','<a href="21-server-actions.html">21 · React 19 & Next.js</a>'],
      ['Transform and parse','<a href="17-transform-conditional.html">17 · UI conversions</a>, <a href="18-custom-resolver.html">18 · Transformed submit types</a>'],
      ['Conditional fields','<a href="17-transform-conditional.html">17 · Hidden-field policies</a>'],
      ['Controlled and uncontrolled inputs','<a href="01-fundamentals.html">1 · Concepts</a>, <a href="04-usecontroller.html">4 · Wiring</a>, <a href="17-transform-conditional.html">17 · Mixed form</a>'],
      ['Virtualized lists','<a href="20-virtualized-opaque.html">20 · Offscreen rows and full-data validation</a>'],
      ['Opaque types','<a href="20-virtualized-opaque.html#opaque-values-are-a-type-level-concern">20 · Rich values as type-level leaves</a>'],
      ['Smart form component','<a href="09-reusable-components.html">9 · Fields</a>, <a href="19-smart-context-performance.html">19 · Form wrapper</a>'],
      ['Connect form','<a href="05-useformcontext.html">5 · Context</a>, <a href="19-smart-context-performance.html">19 · ConnectForm</a>'],
      ['Error messages','<a href="22-accessibility-testing.html">22 · Accessible consistent feedback</a>'],
      ['Custom resolver','<a href="18-custom-resolver.html">18 · Resolver contract and example</a>'],
      ['Isolating form subscriptions','<a href="06-usewatch.html">6 · Values</a>, <a href="07-useformstate.html">7 · Status</a>, <a href="19-smart-context-performance.html">19 · Composition</a>'],
      ['FormProvider performance','<a href="19-smart-context-performance.html">19 · Context boundaries and measurement</a>'],
      ['Accessibility','<a href="22-accessibility-testing.html">22 · Labels, focus, and announcements</a>'],
      ['Testing forms','<a href="22-accessibility-testing.html">22 · Vitest and Testing Library examples</a>']
    ])}`),
    section('Common symptoms and fixes',table(['Symptom','Likely cause','What to check'],[
      ['A typed field is missing from data','It was not registered, was unregistered, or was disabled.','Check name, mounted state, and value policy.'],
      ['Controlled/uncontrolled warning','An initial controlled value is undefined.','Set a real default such as an empty string.'],
      ['Changing defaults does nothing','defaultValues are cached.','Use reset or a deliberate reactive values policy.'],
      ['A nested error never displays','The errors object is nested, not a dotted-key dictionary.','Use nested access or getFieldState.'],
      ['Previous step is not validated','The full schema is missing the field or its value was unregistered.','Keep shouldUnregister false and validate the complete Zod schema.'],
      ['Wrong row appears after removal','React key uses array index.','Use field.id in the v7 examples.'],
      ['Upload request has no file bytes','Files were JSON-stringified.','Use FormData and let the browser set its boundary.'],
      ['Saving state ends too early','Async work was not returned/awaited.','Await a request; use React pending for Action dispatch.'],
      ['Renders happen too broadly','Whole-form watch or status subscription at the root.','Move subscriptions into the small consumers.'],
      ['A test reports an act warning','The test ended before an async form update.','Await interactions and resulting UI with findBy or waitFor.']
    ])),
    section('Practice project',`<p>Build a three-step freelancer profile form. Step 1 has name and email. Step 2 has a reusable address and dynamic skills rows. Step 3 has profile images, a review, and consent.</p><ol><li>Define the Zod schema, infer input/output types, and set defaults first.</li><li>Build native fields and validation before adding styling.</li><li>Extract repeated labels and errors.</li><li>Replace selected fields with shadcn components using correct event wiring.</li><li>Gate Next with current-step validation and validate the whole payload on submit.</li><li>Show server field errors in the correct step.</li><li>Handle file selection, removal, count/size rules, and multipart submission.</li><li>Test keyboard navigation, invalid answers, request failures, and successful saves.</li></ol><p>You understand the fundamentals when you can explain why each field uses register, Controller, or useController; when values are preserved; and which layer validates each rule.</p>`),
    section('Sources and freshness',`<p>This is an independently written learning handbook, not a mirror of the official documentation. API research used Context7's official documentation collections and the official pages linked in each chapter. Examples are original teaching examples based on those APIs.</p><ul><li>Zod 4: <code>/colinhacks/zod</code></li><li>Resolvers: <code>/react-hook-form/resolvers</code></li><li>React Hook Form: <code>/react-hook-form/documentation</code></li><li>Lenses: <code>/react-hook-form/lenses</code></li><li>shadcn: <code>/shadcn-ui/ui</code></li><li>React: <code>/reactjs/react.dev</code></li><li>Next.js: <code>/vercel/next.js</code></li><li>react-window: <code>/bvaughn/react-window</code></li><li>Vitest: <code>/vitest-dev/vitest</code></li><li>Testing Library: <code>/testing-library/testing-library-docs</code></li></ul><p>Checked <strong>9 December 2026</strong>. The official RHF docs label the main API v7 and also show v8 beta migration notes. This handbook uses v7 conventions such as field-array id keys. Newer helpers are flagged where used. The documentation can change after this date; use your lockfile and official release notes when upgrading.</p><p>For a new React workspace, see <a href="https://react.dev/learn/installation">React installation</a>. For UI setup, see <a href="https://ui.shadcn.com/docs/installation">shadcn installation</a>. Dependencies are needed in your React app to run examples; reading this handbook requires none.</p>`)
  ].join('')
}];
