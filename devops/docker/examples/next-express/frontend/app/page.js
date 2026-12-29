'use client';

import { useState } from 'react';

export default function Home() {
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function askBackend() {
    setBusy(true);
    setError('');
    setResult(null);
    try {
      const response = await fetch('/api/message', { cache: 'no-store' });
      if (!response.ok) throw new Error('The backend request failed. Check the service logs.');
      setResult(await response.json());
    } catch (err) {
      setError(err.message || 'The request could not finish.');
    } finally {
      setBusy(false);
    }
  }

  return <main>
    <span className="badge">DOCKER LAB / YOUR FIRST FULL STACK APP</span>
    <h1>Two services.<br />One working app.</h1>
    <p className="intro">Next.js is your frontend. Express is your backend. Send a request and see them work together.</p>
    <ol className="flow"><li>Your browser</li><li>Next.js</li><li>Express</li></ol>
    <button onClick={askBackend} disabled={busy}>{busy ? 'Asking Express...' : 'Ask Express for a message'}<span aria-hidden="true"> →</span></button>
    <section className="result" aria-live="polite" aria-busy={busy}>
      {result ? <><span className="label">BACKEND RESPONSE</span><h2>{result.message}</h2><p>Service: {result.service} · Version: {result.version}</p></> : <p>{error || 'Your response will appear here.'}</p>}
    </section>
    <p className="note">The browser uses the same site address. Next.js calls the backend through its private Docker service name.</p>
  </main>;
}
