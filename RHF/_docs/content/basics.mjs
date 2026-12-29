import { example } from './examples.mjs';
const rhf = path => `https://react-hook-form.com/${path}`;
const table = (headers, rows) => `<table><thead><tr>${headers.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(cell=>`<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const exercise = text => `<div class="exercise"><strong>Try it yourself</strong><p>${text}</p></div>`;
export const basics = [
  {
    slug:'01-fundamentals', title:'Form fundamentals', group:'Start here', time:12,
    description:'Understand values, validation, submission, and the job React Hook Form does.',
    goal:'Explain how an input becomes form data, and choose between a native input and a controlled widget.',
    sources:[['Getting started',rhf('get-started')],['Frequently asked questions',rhf('faqs')]],
    sections:({section,code})=>[
      section('Start with the problem',`<p>A form collects answers. It also needs to tell the user what is wrong, remember edits, and send the answers somewhere. If you do all of this with separate state variables, a large form becomes difficult to manage.</p><p>React Hook Form (RHF) gives the form one place to manage its values and rules. It connects inputs, tracks changes, runs validation, and calls your submit function with the valid data. It does not create your page design or upload files by itself.</p>`),
      section('Learn the words',table(['Word','Simple meaning','Example'],[
        ['Value','The current answer.','<code>email: "sam@example.com"</code>'],
        ['Default value','The starting answer and comparison point for edits.','<code>email: ""</code>'],
        ['Validation','A check that an answer follows a rule.','Email must contain a valid address.'],
        ['Error','A failed check and its message.','“Enter your email.”'],
        ['Dirty','The answer differs from its default.','User changes a saved name.'],
        ['Touched','The user has interacted and left the input.','Input receives a blur event.'],
        ['Submit','Validate and pass data to your save function.','Create an account.'],
        ['Subscription','Listen to a specific part of the form.','Update a price preview when quantity changes.']
      ])),
      section("The form data has a schema", `<p>A schema describes the data and checks it at runtime. In this handbook, Zod owns validation. TypeScript types come from that schema, so the type and the rules have one source.</p>${code('import { z } from "zod";\n\nconst profileSchema = z.object({\n  email: z.email("Enter a valid email."),\n  address: z.object({ city: z.string().trim().min(1, "Enter a city.") }),\n});\ntype ProfileValues = z.infer<typeof profileSchema>;\n\n// In a component using useForm<ProfileValues>:\nregister("email");\nregister("address.city");')}<p>Field names are paths into the data. A name connects the input; the schema decides whether its answer is valid. A TypeScript type alone cannot validate data received from a browser or API.</p>`),
      section('Native inputs and controlled inputs',`<p>A native input can keep its current value in the browser. RHF connects it with <code>register</code>. You usually do not need a separate <code>useState</code> for every text field.</p><p>A controlled input receives its value from React and reports changes through a callback. Many custom selects and date pickers work this way. Use <code>Controller</code> or <code>useController</code> to translate their API into RHF's field API.</p>${table(['Input','Start with','Why'],[['Native text, email, number, textarea, select','<code>register</code>','They already use standard input events and refs.'],['Custom select, slider, editor','<code>Controller</code>','You must map value and change callbacks.'],['A reusable controlled field','<code>useController</code>','The connection belongs inside the reusable component.']])}<div class="callout"><strong>A useful rule</strong><p>Keep one owner for each value. Register a field once. Do not connect the same input through both <code>register</code> and <code>Controller</code>.</p></div>`),
      section("The normal journey", `<ol><li>Define a Zod schema and infer the form type.</li><li>Create useForm with defaults and <code>resolver: zodResolver(schema)</code>.</li><li>Connect native inputs with register, or controlled inputs with Controller.</li><li>Display schema errors beside the fields.</li><li>Use handleSubmit to get validated output, then send it to the server.</li><li>Parse the request again on the server before saving.</li></ol><p>Call hooks at the top of components or custom hooks. In a Server Components app, put <code>"use client"</code> at the start of the interactive form file. Keep secrets, database access, and authorization on the server.</p>`),
      section("Your learning workspace", `<p>Use an existing React + TypeScript app and install the three form dependencies:</p>${code('npm install react-hook-form@7 @hookform/resolvers@5 zod@4',null,'bash')}<p>The handbook tests a locked dependency set; exact versions are in package-lock.json and the reference chapter. Reading the HTML needs no installation. Running examples needs these packages in your React app.</p><p>Download a form and its companion files listed under the code block. Place local companions beside the form unless the chapter specifies an application alias. In a real codebase, keep each feature's schema beside that feature. Each form imports a small feature schema, such as contact-schema.ts.</p><div class="exercise"><strong>Try it yourself</strong><p>Write a contact schema with name, email, and message. Make name nonempty after trimming. Explain why a TypeScript type cannot replace this runtime check.</p></div>`)
    ].join('')
  },
  {
    slug:'02-useform', title:'useForm: your first form', group:'Start here', time:22,
    description:'Create a form, connect fields, and understand the main options and methods.',
    goal:'Build a working contact form and know what register, handleSubmit, defaults, and control are for.',
    sources:[['useForm',rhf('docs/useform')],['register',rhf('docs/useform/register')],['handleSubmit',rhf('docs/useform/handlesubmit')]],
    sections:({section,code})=>[
      section('When and why to use it',`<p><code>useForm</code> creates a form instance. Call it once in the component that owns the form. It returns methods to connect inputs, read data, validate, and reset. The <code>control</code> object lets other RHF hooks connect to the same instance; treat it as a connection, and do not read its internal properties.</p>`),
      section('A complete first example',`<p>Start with this feature schema. It imports a reusable email check from field-schemas.ts. Companion links include every local dependency.</p>${code(example('contact-schema.ts'), 'contact-schema.ts', 'ts')}${code(example('ContactForm.tsx'), 'ContactForm.tsx')}<p>Expected result: submit an empty form to see messages. Fill it correctly and submit again; the button shows “Sending…” and a success message appears. The default adapter calls your /api/contact endpoint; it is not provided by RHF. Supply that endpoint or inject send(values) from your application. A failure keeps the answers and shows a root error.</p>`),
      section("Understand the connection", `<p><code>register("email")</code> returns name, onChange, onBlur, and ref. Spreading them connects the input. Validation stays in contactSchema, passed once through zodResolver at useForm.</p><p>handleSubmit validates before calling save. With Zod transformations, save receives the parsed output. getValues and useWatch still describe the form's input state. Always await requests, check their result, and keep failure messages visible without clearing the user's answers.</p><p>noValidate disables native browser bubbles so the schema messages are presented consistently. Zod's email check validates format; it does not prove the address exists. Verification emails and uniqueness checks are separate server workflows.</p>`),
      section('Choose the main options',table(['Option','What it changes','Where to use it'],[
        ['<code>defaultValues</code>','Starting values; cached by the form.','Provide all ordinary fields so dirty comparisons are reliable. Async defaults are also supported.'],
        ['<code>mode</code>','When validation runs before first submit.','<code>onSubmit</code> is default; <code>onBlur</code> gives feedback when users leave a field.'],
        ['<code>reValidateMode</code>','When failed fields are checked again after submit.','Default is <code>onChange</code>.'],
        ['<code>shouldUnregister</code>','Whether unmount removes a field value.','Default false retains step answers; the complete Zod schema validates retained values.'],
        ['<code>resolver</code>','Connects a schema or custom validation function.','Pass zodResolver(schema); all examples use this strategy.'],
        ['<code>criteriaMode</code>','First failed rule or all failed rules per field.','Use <code>all</code> for a password requirements list.'],
        ['<code>values</code> / <code>errors</code>','Feed external values or server errors into the form.','Use stable external data; understand reset options before syncing background data.'],
        ['<code>shouldFocusError</code>','Whether submit focuses the first error.','Disable when a wizard must reveal a hidden step before focusing.']
      ])),
      section('Useful methods in real work',`${table(['Method','Why you need it','Example inside the owning component'],[
        ['<code>getValues</code>','Read a snapshot in an event; no subscription.','<code>getValues("email")</code>'],
        ['<code>setValue</code>','Write a value from a custom action.','<code>setValue("name", "Sam", { shouldDirty: true, shouldValidate: true })</code>'],
        ['<code>watch</code>','Read a changing value in the form component.','<code>watch("name")</code>; use useWatch in a child for narrower rendering.'],
        ['<code>trigger</code>','Validate a field or a step on demand.','<code>await trigger(["name", "email"])</code>'],
        ['<code>setError</code>','Display a server rejection.','<code>setError("email", { type: "server", message: "Email already used." })</code>'],
        ['<code>clearErrors</code>','Remove a stored error message.','<code>clearErrors("email")</code>; this does not validate the input.'],
        ['<code>reset</code>','Replace values and the default baseline.','<code>reset({ name: "Sam", email: "sam@example.com", message: "Hello there!" })</code>'],
        ['<code>resetField</code>','Reset one registered input.','<code>resetField("message")</code>'],
        ['<code>setFocus</code>','Move focus to a mounted input.','<code>setFocus("email")</code>'],
        ['<code>unregister</code>','Remove a field and its registration.','<code>unregister("message")</code>; also stop rendering it or it registers again.'],
        ['<code>getFieldState</code>','Read one field’s error, dirty, and touched state.','<code>getFieldState("email", formState)</code>'],
        ['<code>subscribe</code>','Observe without rendering UI.','Draft saving or external integrations; return the unsubscribe cleanup.']
      ])}<p>The reference chapter covers newer helpers such as <code>setValues</code>, <code>getErrors</code>, and <code>resetDefaultValues</code>, plus the less common options.</p>`),
      section('Defaults and common mistakes',`<p>Changing the object passed as <code>defaultValues</code> on a later render does not load a new record automatically. Call <code>reset(record)</code> when you intentionally load the record, or use the reactive <code>values</code> option with a clear policy for unsaved edits.</p><ul><li>Use <code>""</code> for an empty controlled text value instead of <code>undefined</code>.</li><li>A button inside a form submits by default. Give add, remove, back, and reset actions <code>type="button"</code>.</li><li>Do not overwrite the registered <code>onChange</code> or <code>ref</code> accidentally.</li><li>Catch request errors in your async submit function; <code>handleSubmit</code> does not hide exceptions.</li><li>A disabled value may be omitted from submission. Use <code>readOnly</code> for text you still want to submit.</li></ul>${exercise('Add a subject field. Add z.string().trim().min(5) to contactSchema and give it a clear error message. Submit, reset, and inspect the object passed to save. Notice that an invalid form never reaches save.')}`)
    ].join('')
  },
  {
    slug:'03-validation',title:'Zod validation that helps users',group:'Start here',time:18,
    description:'Define Zod schemas, cross-field checks, and parsed values with clear messages.',
    goal:'Validate text, numbers, and related fields, and understand client checks versus server checks.',
    sources:[['Zod API','https://zod.dev/api'],['Zod resolver','https://github.com/react-hook-form/resolvers#zod'],['trigger',rhf('docs/useform/trigger')],['setError',rhf('docs/useform/seterror')]],
    sections:({section,code})=>[
      section("Start with a Zod schema", `<p>A good rule says what an answer means. A good message tells the user how to fix it. Put the rules in Zod and connect the schema once with zodResolver.</p>${code('import { z } from "zod";\nimport { zodResolver } from "@hookform/resolvers/zod";\n\nconst schema = z.object({\n  name: z.string().trim().min(1, "Enter a name.").max(100),\n  email: z.string().trim().pipe(z.email("Enter a valid email.")),\n});\ntype Values = z.input<typeof schema>;\n\n// At the top of the form component:\nconst form = useForm<Values>({\n  resolver: zodResolver(schema),\n  defaultValues: { name: "", email: "" },\n});')}<p>Use min/max for length or numeric limits, regex for a product-specific format, refine for a related-field rule, and z.array for repeated values. Use clear bounds, not unlimited user-controlled text. The password and age schema below belongs to the next example.</p>${code(example('validation-schema.ts'), 'validation-schema.ts', 'ts')}`),
      section('Empty, optional, and nullable',`<p>These values mean different things: an empty text input usually contains an empty string; optional accepts undefined; nullable accepts null. An optional string does not mean a nonempty string. Decide how a blank answer should reach your server.</p>${code(example('zod-basics.ts'), 'zod-basics.ts', 'ts')}<p>z.input describes what the form stores. z.output describes the parsed submit value, and z.infer is another name for z.output. When a transform changes the type, pass both input and output types to useForm, as chapter 18 demonstrates.</p><p>A Zod default handles undefined during parsing; it does not initialize your React input. Continue to provide RHF defaultValues. Similarly, partial makes keys optional; it does not make every blank answer valid. Use a separate draft schema when saving incomplete forms.</p>`),
      section("A complete cross-field example", `${code(example('ValidationForm.tsx'), 'ValidationForm.tsx')}<p>validationSchema uses refine to compare the passwords and puts the issue on confirmPassword. Its when condition limits the prerequisites to those two fields, so an unrelated age error does not hide the password mismatch. Passwords are intentionally not trimmed: spaces may be part of a password.</p><p>The confirmation is checked on its blur and on submit. If your product needs immediate rechecking when the original password changes, explicitly trigger confirmPassword from a password subscription after the user has touched confirmation. Do not duplicate the password rule in register.</p>`),
      section('Numbers need conversion',`<p>HTML input values are usually strings, even when <code>type="number"</code>. <code>valueAsNumber</code> converts the value before validation. An empty numeric input may become <code>NaN</code>, so check it explicitly. Conversion does not transform the default values you supply.</p><p>For an optional number, decide whether “empty” should mean <code>undefined</code>, <code>null</code>, or a value. Do not combine <code>valueAsNumber</code> with a competing <code>setValueAs</code> conversion and expect both to run.</p>`),
      section('Choose when messages appear',`<p><code>onSubmit</code> is a calm default. <code>onBlur</code> is useful when a user should get feedback after completing a field. <code>onChange</code> checks while they type and can do more work, especially with remote checks. With controlled widgets, pass <code>field.onBlur</code> to the correct focusable element.</p><p>A field can be touched and still valid, or dirty without an error. Do not use these words interchangeably. Do not disable every submit button based on <code>isValid</code> before the user has had a chance to run validation.</p>`),
      section("One validation strategy throughout", `<p>Every validated form here uses a Zod resolver. register connects the field; Controller and useController adapt widgets. Reusable fields do not accept required/minLength/pattern rules. Those constraints live in the feature schema.</p><p>Older RHF examples may use built-in rules. They are a separate supported strategy, but mixing them into a resolver form is confusing and can create assumptions about checks that do not run. Keep this handbook's Zod approach consistent.</p><p>On the server, parse unknown request data with safeParse or safeParseAsync. Then check authorization, uniqueness, quotas, and file contents. A schema proves a data shape and its declared rules; it does not grant permission or prevent a storage race.</p>`),
      section('Practice and check',`${exercise('Clear the age field and submit. Enter 17, then 18. Enter two matching passwords, then change only the first one. Explain which rule produces each message.')}<details><summary>Common mistake: clearing the error means valid</summary><p><code>clearErrors</code> removes messages. It does not prove the current values satisfy the rules. Use <code>trigger</code> or submit again to validate.</p></details>`)
    ].join('')
  },
  {
    slug:'04-usecontroller',title:'useController & Controller',group:'Core APIs',time:18,
    description:'Connect custom widgets and build reusable controlled fields.',
    goal:'Map value, onChange, onBlur, name, and ref correctly, without double registration.',
    sources:[['useController',rhf('docs/usecontroller')],['Controller',rhf('docs/usecontroller/controller')]],
    sections:({section,code})=>[
      section('When and why to use it',`<p>Imagine a star rating component. It accepts a number as <code>value</code> and calls <code>onChange(number)</code>. It does not emit a native text input event. <code>useController</code> gives you the RHF field connection inside your component. <code>Controller</code> exposes the same connection through a render function when you prefer to wire it in the parent.</p>`),
      section('A reusable controlled field',`${code(example('ReviewForm.tsx'), 'ReviewForm.tsx')}<p>The rating field owns its connection and error UI. A native radio group can also use <code>register</code>; this example makes the controlled value mapping easy to see before you use it with a third-party widget.</p>`),
      section('Know the returned objects',table(['Return','Member','Your responsibility'],[
        ['<code>field</code>','<code>value</code>','Give the widget the current value.'],
        ['<code>field</code>','<code>onChange</code>','Send the new value. Avoid undefined.'],
        ['<code>field</code>','<code>onBlur</code>','Notify RHF when the user leaves the field.'],
        ['<code>field</code>','<code>name</code>','Use it where the widget accepts a name.'],
        ['<code>field</code>','<code>ref</code>','Attach to its focusable input or trigger.'],
        ['<code>field</code>','<code>disabled</code>','Pass through to the widget if using the disabled option.'],
        ['<code>fieldState</code>','<code>error, invalid, isDirty, isTouched</code>','Show feedback for this field.'],
        ['<code>formState</code>','Whole-form status.','Prefer narrow subscriptions in larger forms.']
      ])),
      section('The Controller version',`<p>This is a fragment inside a form that already has <code>control</code>. It is useful for connecting one widget without making a new component.</p>${code(`<Controller
  control={control}
  name="rating"
  render={({ field, fieldState }) => (
    <>
      <input type="range" min={0} max={5}
        name={field.name} ref={field.ref}
        value={field.value} onBlur={field.onBlur}
        onChange={event => field.onChange(event.target.valueAsNumber)}
        aria-label="Rating" aria-invalid={fieldState.invalid} />
      {fieldState.error && <p role="alert">{fieldState.error.message}</p>}
    </>
  )}
/>`)}<p>Import <code>Controller</code> from <code>react-hook-form</code>. A custom widget may call its callback <code>onValueChange</code> or <code>onCheckedChange</code>; connect that callback to <code>field.onChange</code>.</p>`),
      section("Options and mistakes", `<p>Pass name and control to useController, or get control from FormProvider. Provide defaults for controlled fields. Keep validation in the parent's Zod schema, and map the widget's value, change, blur, and ref correctly.</p><ul><li>Register each field once.</li><li>Do not keep a second unsynchronized state copy.</li><li>Use field.onChange for ordinary widget changes, rather than calling setValue again.</li><li>Convert a widget's numeric or boolean output at its input boundary; keep empty handling explicit.</li><li>Avoid shouldUnregister on fields that reorder in a field array.</li></ul><div class="exercise"><strong>Try it yourself</strong><p>Add a comment to reviewSchema and the form. Keep its rules in Zod, and connect the text input with register.</p></div>`)
    ].join('')
  },
  {
    slug:'05-useformcontext',title:'useFormContext & FormProvider',group:'Core APIs',time:13,
    description:'Share one form with deeply nested fields without passing every method through props.',
    goal:'Split a form into sections while keeping one form instance and one submit boundary.',
    sources:[['useFormContext',rhf('docs/useformcontext')],['FormProvider',rhf('docs/formprovider')]],
    sections:({section,code})=>[
      section('When and why to use it',`<p>Passing <code>register</code>, <code>control</code>, and error methods through several components becomes repetitive. <code>FormProvider</code> shares the methods from an existing <code>useForm</code> call. <code>useFormContext</code> retrieves them in any descendant.</p><p>Context does not create a second form. It connects a nested section to the parent's form. For a small field that is only one level deep, passing a control prop can be simpler.</p>`),
      section('A complete nested form',`${code(example('ShippingForm.tsx'), 'ShippingForm.tsx')}`),
      section('The boundaries matter',`<p>A nested section must render below the provider. Calling <code>useFormContext</code> above or outside it has no form to read. Passing a TypeScript type only checks your code; it does not verify at runtime that the provider has the same type.</p><p>Keep one provider for one form. Avoid nesting providers for the same form. HTML forms must not be nested either. Use fieldsets and sections to organize the UI.</p>`),
      section('Keep subscriptions near the field',`<p><code>useFormContext</code> is a way to get methods. It is not a promise that every descendant only renders for its own changes. Use <code>useFormState</code> for local errors and status, and <code>useWatch</code> for local value previews. The next two chapters explain the difference.</p><p>In an effect, depend on the method you use, such as <code>reset</code>, instead of the entire methods object. For reusable libraries with several differently shaped forms, explicitly typed control props or lenses can make the form boundary easier to see.</p>${exercise('Move AddressSection into its own file and export it. Add another section for delivery instructions. Keep one FormProvider and one submit button.')}`)
    ].join('')
  },
  {
    slug:'06-usewatch',title:'useWatch: react to values',group:'Core APIs',time:15,
    description:'Build previews and dependent UI that update when selected answers change.',
    goal:'Subscribe to values in a small component, and choose between useWatch, watch, and getValues.',
    sources:[['useWatch',rhf('docs/usewatch')],['watch',rhf('docs/useform/watch')],['getValues',rhf('docs/useform/getvalues')]],
    sections:({section,code})=>[
      section('When and why to use it',`<p>Use <code>useWatch</code> when a piece of UI depends on a form value: a price total, character count, or conditional field. Put the hook in the small component that needs the value. Changes then update that subscriber, instead of placing every value read in the form root.</p>`),
      section('A live total example',`${code(example('OrderForm.tsx'), 'OrderForm.tsx')}<p>The preview is derived data. You do not need a second state variable or an effect that copies the total into state. The actual checkout price should be calculated again on the server.</p>`),
      section('Pick the right reading API',table(['API','Reactive UI?','Use it for'],[
        ['<code>getValues("quantity")</code>','No subscription.','Read the current quantity inside an event or validator.'],
        ['<code>watch("quantity")</code>','Yes, at the form owner.','Small forms where the owner needs the value.'],
        ['<code>useWatch({ control, name: "quantity" })</code>','Yes, at the calling component.','A small total or preview component.'],
        ['<code>subscribe</code>','Calls a callback without driving React UI.','An external draft sink or analytics with appropriate data choices.']
      ])),
      section('Options and computed subscriptions',`<p><code>name</code> can be one path or an array; omit it to watch the full form. <code>defaultValue</code> provides the initial fallback. <code>exact</code> controls path matching, and <code>disabled</code> pauses the subscription. Control is optional under a provider.</p><p>Current v7 docs include <code>compute</code> for a derived subscription. This fragment lives in a component with an <code>Order</code> control:</p>${code(`const total = useWatch({
  control,
  compute: (values: Order) => {
    const count = Number.isFinite(values.quantity) ? values.quantity : 0;
    return count * 200 + (values.gift ? 50 : 0);
  },
});`)}<p><code>compute</code> is available from v7.61.0. A computed subscription can avoid updates when its selected result stays the same. Use it when it makes the intent clearer; a local calculation from two watched values is also fine.</p>`),
      section("Subscription timing and mistakes", `<p>Mount the watcher before the changes it should observe, use form defaults, and change values from events or effects. When a subscriber mounts after earlier edits, read a current getValues snapshot as well instead of relying on a missed notification.</p><p>useWatch observes input values; it does not run Zod or return transformed submit output. A price preview must tolerate an empty or invalid quantity. The server must calculate the final charge from trusted pricing data.</p><p>Unmounting a field changes its registration and ref availability. With shouldUnregister false and a complete schema, a Zod resolver can still validate retained answers. This is different from built-in rules on unmounted inputs.</p>`)
    ].join('')
  },
  {
    slug:'07-useformstate',title:'useFormState: react to status',group:'Core APIs',time:13,
    description:'Show errors, unsaved changes, and saving states close to the UI that needs them.',
    goal:'Read form status without subscribing the whole form UI to every value.',
    sources:[['useFormState',rhf('docs/useformstate')],['formState',rhf('docs/useform/formstate')]],
    sections:({section,code})=>[
      section('When and why to use it',`<p><code>useWatch</code> reads answers. <code>useFormState</code> reads status about those answers: errors, edits, touched fields, and submission progress. A save button needs to know whether a request is running. It usually does not need every typed character.</p>`),
      section("A save button with its own subscription", `${code(example('SettingsForm.tsx'), 'SettingsForm.tsx')}<p>settingsSchema validates the display name. The fake delay demonstrates an async save; replace it with a real save service and handle failures before declaring success. resetDefaultValues moves the saved baseline without overwriting text entered during the request. The response must correspond to the submitted snapshot, not whatever happens to be typed when it finishes.</p>`),
      section('Read the status you actually need',table(['Property','Meaning','Typical UI'],[
        ['<code>errors</code>','Current nested error objects.','Inline messages.'],
        ['<code>isDirty</code>','Current form differs from defaults.','Unsaved changes notice.'],
        ['<code>dirtyFields</code>','Which fields differ from defaults.','Highlight edited sections.'],
        ['<code>touchedFields</code>','Which fields have been left after interaction.','Delay certain help text.'],
        ['<code>isSubmitting</code>','An async submit handler is still running.','Saving button.'],
        ['<code>isSubmitted / submitCount</code>','Whether / how often submit ran.','Show a summary after submit.'],
        ['<code>isSubmitSuccessful</code>','RHF considers the submit successful.','Decide actual business success in your own handler too.'],
        ['<code>isValid</code>','Validity according to current validation state.','A status indicator, not a server guarantee.'],
        ['<code>isValidating / validatingFields</code>','Validation is running.','Checking availability indicator.'],
        ['<code>isLoading</code>','Async defaultValues are loading.','Initial loading placeholder.'],
        ['<code>isReady</code>','Form subscriptions are initialized.','Coordinate early child effects that set values.']
      ])),
      section('Options and the proxy rule',`<p><code>control</code> connects the form; <code>name</code> scopes field notifications, <code>exact</code> makes name matching exact, and <code>disabled</code> pauses subscription. A scoped name does not turn whole-form properties such as <code>isValid</code> into that field's validity. Use <code>fieldState.invalid</code> or a field error for that.</p><p>RHF uses a proxy to track the status properties you read. Destructure the needed properties during render: <code>const { isSubmitting } = useFormState({ control })</code>. Do not wait to read a previously unread property inside a later click and expect an existing subscription.</p>`),
      section('A field-specific error subscription',`<p>Inside a component connected to the settings form:</p>${code(`const { errors } = useFormState({
  control,
  name: "displayName",
  exact: true,
});
const message = errors.displayName?.message;`)}<p>For nested paths, errors are nested too: <code>errors.address?.city</code>, not <code>errors["address.city"]</code>. The reusable field chapter uses <code>getFieldState</code> with subscribed state to handle arbitrary typed paths.</p>${exercise('Add an “Unsaved changes” badge that subscribes only to isDirty. Change the name, change it back to Sam, and observe how the badge follows the default baseline.')}`)
    ].join('')
  },
  {
    slug:'08-usefieldarray',title:'useFieldArray: dynamic rows',group:'Core APIs',time:20,
    description:'Let users add, remove, and reorder groups of related fields.',
    goal:'Build a contacts list with stable row keys and understand the array mutation methods.',
    sources:[['useFieldArray',rhf('docs/usefieldarray')],['setValue',rhf('docs/useform/setvalue')]],
    sections:({section,code})=>[
      section('When and why to use it',`<p>Use <code>useFieldArray</code> when the user can add another item: contacts, invoice lines, addresses, or work experience. Model each row as an object. A dynamic list of inputs needs stable identities as rows move.</p><p>Pass the array's <code>name</code> and its <code>control</code>. The returned <code>fields</code> describes the rows and their generated keys. It is not a live view of every edited value; use <code>useWatch</code> or <code>getValues</code> for current answers.</p>`),
      section('A complete contacts list',`${code(example('ContactsForm.tsx'), 'ContactsForm.tsx')}`),
      section('Why row.id is the key',`<p>The field path uses the current index because that is where the value lives in the array. The React <code>key</code> uses <code>row.id</code> because that identifies the row as it moves. Using the index as a key can make the wrong input state follow a row after removal.</p><div class="callout"><strong>Version boundary</strong><p>These examples use the v7 <code>field.id</code> key. Current official pages also advertise a v8 beta change to <code>field.key</code>. Do not mix the two versions in the same example.</p></div>`),
      section('The mutation methods',table(['Method','Example inside the form','Why'],[
        ['<code>append</code>','<code>append({ name: "", email: "" })</code>','Add at the end.'],
        ['<code>prepend</code>','<code>prepend({ name: "", email: "" })</code>','Add at the beginning.'],
        ['<code>insert</code>','<code>insert(1, { name: "", email: "" })</code>','Add at a specific position.'],
        ['<code>remove</code>','<code>remove(0)</code>','Remove one row; an array of indices removes several. No index removes all.'],
        ['<code>swap</code>','<code>swap(0, 1)</code>','Exchange two rows.'],
        ['<code>move</code>','<code>move(2, 0)</code>','Move one row to another index.'],
        ['<code>update</code>','<code>update(0, { name: "Sam", email: "sam@example.com" })</code>','Replace a full row; it remounts the row.'],
        ['<code>replace</code>','<code>replace([{ name: "Sam", email: "sam@example.com" }])</code>','Replace the full array.']
      ])),
      section("Schema errors and common mistakes", `<p>Append, insert, and update complete row objects. Use setValue on a leaf when you do not want update to remount the row. Use replace for the whole array.</p><p>contactsSchema validates row names, emails, and the array's count. A count error may appear on errors.contacts.message or errors.contacts.root.message depending on registered item paths; the example handles both. Row errors remain indexed as errors.contacts?.[index]?.email.</p><p>Each array path needs one owning useFieldArray. For nested arrays, put the nested hook in a child component; never call a hook inside map. Test removal of the last row as well as row reordering.</p>`)
    ].join('')
  }
];
