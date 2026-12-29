import { example } from './examples.mjs';
const rhf = path => `https://react-hook-form.com/${path}`;
export const advanced = [
  {
    slug:'14-uselens',title:'useLens: reusable nested sections',group:'Go further',time:22,level:'Advanced',
    description:'Pass a typed slice of a form to a section that does not need the whole data model.',
    goal:'Reuse an address section at two different paths with focus and interop.',
    sources:[['useLens',rhf('docs/uselens')],['React Hook Form Lenses','https://github.com/react-hook-form/lenses']],
    sections:({section,code})=>[
      section('When and why to use it',`<p>An address section needs city and postal code. It should not need to know whether the parent stores them under <code>shipping</code>, <code>billing</code>, or another nested object. A lens is a typed connection to part of the form. It lets a component receive exactly that part.</p><p>This is an advanced option. Start with register, context, and control props. Use lenses when nested reusable sections make path strings and generic component types difficult to manage.</p>`),
      section('Install the separate package',`${code('npm install @hookform/lenses',null,'bash')}<p><code>useLens</code> is imported from <code>@hookform/lenses</code>, not from <code>react-hook-form</code>. Check the package's peer dependencies against your installed RHF version before adopting it.</p>`),
      section('One section, two addresses',`${code(example('LensCheckout.tsx'), 'LensCheckout.tsx')}<p><code>focus("shipping")</code> narrows the connection to one address. <code>focus("city")</code> narrows it further. <code>interop()</code> produces the connection props expected by RHF hooks. The shared component is typed as <code>Lens&lt;Address&gt;</code>, so it cannot accidentally access unrelated checkout fields.</p>`),
      section('Transform the component view with reflect',`<p><code>reflect</code> builds a different view of the same field connections. It does not rename the underlying submitted data. For example, a shared contact component may want a field called name while your model calls it firstName.</p>${code(`// Inside a component where lens describes { profile: { firstName: string } }:
const contactLens = lens.reflect((_, root) => ({
  name: root.focus("profile.firstName"),
}));
// A component accepting Lens<{ name: string }> can now receive contactLens.`)}<p>Memoize reflection functions when you depend on stable caching. Do not use reflection as a hidden data migration; make your server payload transformation explicit.</p>`),
      section('Arrays and map',`<p>The lenses package provides an RHF adapter for arrays. This fragment assumes a <code>Lens&lt;{ name: string }[]&gt;</code> named <code>itemsLens</code>.</p>${code(`import { Controller } from "react-hook-form";
import { useFieldArray } from "@hookform/lenses/rhf";

// At the top of your component:
const { fields, append } = useFieldArray(itemsLens.interop());

// In its JSX:
itemsLens.map(fields, (row, itemLens) => (
  <Controller key={row.id} {...itemLens.focus("name").interop()}
    render={({ field }) => <input {...field} aria-label="Item name" />} />
));
// In a button click handler: append({ name: "" })`)}<p>Use the adapter import deliberately; it is different from the core RHF <code>useFieldArray</code>. As in the ordinary array chapter, do not call hooks inside the mapping callback.</p>`),
      section('Practice',`<div class="exercise"><strong>Try it yourself</strong><p>Add a street field to Address. Notice that both shipping and billing sections update through the same component. Then change the parent path from billing to invoiceAddress without changing AddressFields.</p></div>`)
    ].join('')
  },
  {
    slug:'15-createformcontrol',title:'createFormControl: outside React',group:'Go further',time:19,level:'Advanced',
    description:'Create a stable form control and subscribe to it without React context.',
    goal:'Understand where an external form control helps and how to avoid shared instances and subscription leaks.',
    sources:[['createFormControl',rhf('docs/createFormControl')],['subscribe',rhf('docs/useform/subscribe')]],
    sections:({section,code})=>[
      section('When and why to use it',`<p>Most forms should start with <code>useForm</code>. <code>createFormControl</code> is useful when the state needs to exist independently of a React hook, or when an external system needs a subscription without React context. It creates the form methods and connection object. React components attach with <code>useForm({ formControl })</code>.</p><p>It is a regular function, not a hook. Its <code>formControl</code> connects <code>useForm</code>; its <code>control</code> connects hooks such as <code>useWatch</code> and <code>useFormState</code>. They have different jobs.</p>`),
      section('A stable control with a draft subscription',`${code(example('ExternalControlForm.tsx'), 'ExternalControlForm.tsx')}<p>This stores only a non-sensitive title after edits. It does not restore a draft. To restore it, read and validate a draft before initializing a client-only form, or load it in an effect and call reset deliberately. Avoid hydration mismatches in server-rendered apps.</p>`),
      section('Subscription rules',`<p><code>subscribe</code> takes a <code>formState</code> selection and a callback, and returns an unsubscribe function. You can also scope subscriptions with <code>name</code> and <code>exact</code>. Subscribe to only the data you need.</p><p>Keep the callback as an observer. Do not call RHF setters, reset, or drive React state updates from inside the subscription callback; it can create feedback loops and is outside the intended subscription contract. Use <code>useWatch</code> or <code>useFormState</code> for rendering UI. Send selected snapshots to an external sink for drafts.</p>`),
      section('Instance lifetime matters',`<p>A module-level singleton can accidentally connect several forms. On a server it can share state across requests or users. Create one control per intended form owner or request. The lazy state initializer above is a simple way to keep a stable instance per mounted owner.</p><p>Use this approach instead of wrapping the same form in FormProvider. Pass its control directly to subscribers. For a conventional nested component form, context is usually easier to understand.</p><div class="exercise"><strong>Try it yourself</strong><p>Render two ExternalControlForm components. Confirm their previews stay independent. Then use distinct draft storage keys if you want to save both drafts.</p></div>`)
    ].join('')
  },
  {
    slug:'16-editing-server-errors',title:'Editing saved data & server errors',group:'Go further',time:24,level:'Intermediate',
    description:'Load a record, protect unsaved edits, save intentionally, and allow retries after rejection.',
    goal:'Choose a reset policy and turn expected backend errors into useful form feedback.',
    sources:[['Editing saved data',rhf('advanced-usage/editing-saved-data')],['Handling server errors',rhf('advanced-usage/server-errors')],['reset',rhf('docs/useform/reset')],['resetDefaultValues',rhf('docs/useform/resetdefaultvalues')]],
    sections:({section,code})=>[
      section('Choose who owns incoming data',`<p>When you edit a record, the server value and the unsaved input value can be different. Do not reset on every background refresh without deciding what should happen to the user's work.</p><p>For a new record identity, mount a new form with a stable record key or deliberately call <code>reset(record)</code>. For a background refresh of the same record, consider <code>reset(record, { keepDirtyValues: true })</code>. Read <code>dirtyFields</code> during render when you rely on that option's dirty-field tracking. Preserving dirty values is a policy choice, not an automatic conflict resolution system.</p>`),
      section('A form with an injected save function',`${code(example('EditProfile.tsx'), 'EditProfile.tsx')}<p>The save function is injected so the component is independent of your HTTP client. Only the known field names are mapped. Inputs are readOnly while saving, so reset cannot overwrite newly typed text during the request. This HTTP adapter checks the response with Zod before trusting its result.</p>${code(example('save-profile-api.ts'), 'save-profile-api.ts', 'ts')}<p>Pass saveProfileToServer as the saveProfile prop. Provide /api/profile in your application and authorize the current user's edit on the server. Apply your framework's origin/CSRF protections for cookie-authenticated requests; a valid schema does not grant access.</p>`),
      section('Load and mount the editor intentionally',`<p>Fetch and validate the record in the parent, then render <code>&lt;EditProfile key={profileId} profile={record} saveProfile={saveProfile} /&gt;</code>. The identity key gives a different record a fresh form. Handle loading and load failures before rendering the editor.</p><p>When fetching in an effect, cancel the old request or ignore its result during cleanup so a slow request for record A cannot replace record B. Do not include the whole form methods object in an effect dependency list.</p>`),
      section('When the user can keep typing during save',`<p>If editing remains enabled during an async save, do not blindly call <code>reset(submittedValues)</code> afterward. It can discard edits typed while the request was pending. The current docs include <code>resetDefaultValues(savedSnapshot)</code> to advance the dirty baseline without changing current values. This method requires an installed RHF version that exposes it.</p>${code(`// Inside an async submit handler, on versions exposing this helper:
const savedSnapshot = await saveToServer(values);
resetDefaultValues(savedSnapshot);
// Current inputs stay as they are; later edits can remain dirty.`,null,'tsx')}<p>Here <code>saveToServer</code> represents your application function returning the saved values. If the server normalizes data, decide whether to show the normalized value immediately or keep the current edit and resolve the difference later.</p>`),
      section('Retries and success',`<p>Clear a general request error when starting another save. Replace field errors when the server rejects those fields again. <code>clearErrors</code> alone does not validate answers. Treat success as an explicit backend result; catching an error and returning normally does not mean the business operation succeeded.</p><div class="exercise"><strong>Try it yourself</strong><p>Pass a fake saveProfile that rejects one email and accepts a second attempt. Confirm the form keeps its answers after rejection and updates its dirty baseline after a successful save.</p></div>`)
    ].join('')
  }
];
