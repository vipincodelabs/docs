'use client';

export default function ErrorPage({ reset }: { reset: () => void }) {
  return <section role="alert"><h1>That request did not finish.</h1>
    <p>Check the form fields and try again. If it keeps happening, check the server terminal.</p>
    <button onClick={reset}>Try again</button></section>;
}
