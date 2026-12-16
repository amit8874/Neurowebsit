import { API_BASE } from '../utils/apiConfig';
import { CaseFigures } from './CaseFigures';
import React, { useEffect, useState } from 'react';
import { getCleanSummary, parseBlogContent, renderFormattedText } from '../utils/blogFormatter';
import './caseEditor.css';

const sections = [
  ['presentation', 'Presentation'],
  ['imaging', 'What the imaging showed'],
  ['decision', 'What changed the plan'],
  ['outcome', 'Outcome'],
  ['lesson', 'Teaching point'],
];
const blank = () => ({
  id: crypto.randomUUID(), title: '', notes: '', figures: [],
  ...Object.fromEntries(sections.map(([key]) => [key, ''])),
});

async function drafts(mode, operation) {
  const db = await new Promise((resolve, reject) => {
    const request = indexedDB.open('dewansh-case-drafts', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('cases', { keyPath: 'id' });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  try {
    return await new Promise((resolve, reject) => {
      const transaction = db.transaction('cases', mode);
      const request = operation(transaction.objectStore('cases'));
      transaction.oncomplete = () => resolve(request.result);
      transaction.onabort = () => reject(transaction.error);
    });
  } finally {
    db.close();
  }
}

async function preparePhoto(file) {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const scale = Math.min(1, 1600 / Math.max(image.width, image.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
    const src = canvas.toDataURL('image/jpeg', 0.9);
    return { id: crypto.randomUUID(), src, caption: '' };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export default function CaseEditor({ author, publishCase, uploadImage, notify }) {
  const [items, setItems] = useState([]);
  const [draft, setDraft] = useState(null);
  const [preview, setPreview] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [deidentified, setDeidentified] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    drafts('readonly', store => store.getAll()).then(setItems)
      .catch(() => setError('This browser could not open saved case drafts.'));
  }, []);

  const open = (item) => {
    setDraft(item);
    setPreview(false);
    setConfirmed(false);
    setDeidentified(false);
    setError('');
  };
  const edit = (key, value) => setDraft(current => ({ ...current, [key]: value }));

  async function save(item) {
    await drafts('readwrite', store => store.put(item));
    setItems(current => [item, ...current.filter(saved => saved.id !== item.id)]);
  }

  async function run(action) {
    setBusy(true);
    setError('');
    try {
      await action();
    } catch (cause) {
      setError(cause.message || 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  async function addPhotos(event) {
    const files = Array.from(event.target.files);
    event.target.value = '';
    if (!files.length) return;
    await run(async () => {
      const results = await Promise.allSettled(files.map(preparePhoto));
      const figures = results.flatMap(result => result.status === 'fulfilled' ? [result.value] : []);
      const updated = { ...draft, figures: [...draft.figures, ...figures] };
      setDraft(updated);
      if (figures.length) await save(updated);
      if (figures.length < files.length) {
        throw new Error('Some photos could not be opened. Try JPEG or PNG.');
      }
    });
  }

  const originalNotes = draft ? [
    draft.notes?.trim(),
    ...sections.flatMap(([key, label]) => {
      const value = draft[key]?.trim();
      return value ? [`## ${label}\n\n${value}`] : [];
    }),
  ].filter(Boolean).join('\n\n') : '';
  const article = draft?.article ?? originalNotes;
  const content = parseBlogContent(article);

  async function generateArticle() {
    await run(async () => {
      await save(draft);
      const response = await fetch(`${API_BASE}/api/admin/case-rewrite`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${sessionStorage.getItem('case_rewrite_session') || ''}`,
        },
        body: JSON.stringify({
          notes: originalNotes, captions: draft.figures.map(figure => figure.caption), deidentified,
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not rewrite the case.');
      const updated = { ...draft, article: result.text };
      setDraft(updated);
      await save(updated);
      notify('Teaching draft ready to edit and review');
    });
  }

  async function publish() {
    await run(async () => {
      let saved = draft;
      await save(saved);
      for (const figure of saved.figures) {
        if (figure.uploadedSrc) continue;
        const blob = await (await fetch(figure.src)).blob();
        const src = await uploadImage(new File([blob], 'case-photo.jpg', { type: 'image/jpeg' }));
        saved = {
          ...saved,
          figures: saved.figures.map(item => item.id === figure.id ? { ...item, uploadedSrc: src } : item),
        };
        setDraft(saved);
        await save(saved);
      }
      await publishCase({
        id: saved.id,
        title: saved.title.trim(),
        category: 'Clinical Cases',
        author,
        summary: getCleanSummary({}, content),
        content,
        figures: saved.figures.map(({ id, caption, uploadedSrc }) => ({ id, caption, src: uploadedSrc })),
        readTime: `${Math.max(1, Math.ceil(content.reduce((sum, block) => sum + (block.text || '').split(/\s+/).length, 0) / 200))} min read`,
        date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }),
      });
      setItems(current => current.filter(item => item.id !== saved.id));
      open(null);
      notify('Case published');
      try {
        await drafts('readwrite', store => store.delete(saved.id));
      } catch {
        setError('The case was published. The browser could not remove its saved draft.');
      }
    });
  }

  return <section className="case-editor" aria-label="Clinical cases">
    {error && <p role="alert">{error}</p>}
    {!draft ? <>
      <button type="button" onClick={() => open(blank())}>+ New Case</button>
      {items.length > 0 && <ul aria-label="Saved case drafts">
        {items.map(item => <li key={item.id}>
          <button type="button" onClick={() => open(item)}>Continue {item.title.trim() || 'untitled case'}</button>
        </li>)}
      </ul>}
    </> : <fieldset disabled={busy}>
      <legend>{preview ? 'Review case before publishing' : 'Case draft'}</legend>
      {preview ? <>
        <h2>{draft.title}</h2>
        {content.map((block, index) => {
          if (block.type === 'heading') return <h3 key={index}>{renderFormattedText(block.text)}</h3>;
          if (block.type === 'list') return <ul key={index}>{block.items.map((item, itemIndex) =>
            <li key={itemIndex}>{renderFormattedText(item)}</li>)}</ul>;
          if (block.type === 'highlight') return <blockquote key={index}>{renderFormattedText(block.text)}</blockquote>;
          return <p key={index}>{renderFormattedText(block.text)}</p>;
        })}
        <CaseFigures figures={draft.figures} />
        <label className="case-confirm"><input type="checkbox" checked={confirmed}
          onChange={event => setConfirmed(event.target.checked)} />
          I checked the clinical details, removed patient identifiers, and confirmed permission to publish.
        </label>
        <button type="button" onClick={() => { setPreview(false); setConfirmed(false); }}>Back to editing</button>
        <button type="button" disabled={!confirmed} onClick={publish}>Publish case</button>
      </> : <>
        <p>Tap a field and use your phone keyboard’s microphone to dictate. Leave out patient identifiers. Drafts are saved in this browser.</p>
        <label>Case title<input value={draft.title} onChange={event => edit('title', event.target.value)} /></label>
        <label>Case notes
          <textarea rows={5} maxLength={12000} value={draft.notes || ''} onChange={event => edit('notes', event.target.value)}
            placeholder="Dictate what brought the patient in, what the images showed, and what made the case worth sharing." />
        </label>
        {sections.some(([key]) => draft[key]?.trim()) && <details>
          <summary>Notes from your earlier draft</summary>
          {sections.map(([key, label]) => <label key={key}>{label}
            <textarea rows={2} value={draft[key] || ''} onChange={event => edit(key, event.target.value)} />
          </label>)}
        </details>}
            <p>Use de-identified photos. Check for names, dates and hospital numbers in the image itself.</p>
            <div className="case-actions">
              <label className="case-photo-input">Take photo<input type="file" accept="image/*" capture="environment" onChange={addPhotos} /></label>
              <label className="case-photo-input">Choose photos<input type="file" accept="image/*" multiple onChange={addPhotos} /></label>
            </div>
            {draft.figures.map(({ id, src, caption }, index) => <div className="case-photo" key={id}>
              <img src={src} alt={`Photo ${index + 1} preview`} />
              <label>Figure {index + 1} caption<input value={caption} onChange={event =>
                edit('figures', draft.figures.map(item => item.id === id ? { ...item, caption: event.target.value } : item))
              } /></label>
              <button type="button" onClick={() => edit('figures', draft.figures.filter(item => item.id !== id))}>Remove photo {index + 1}</button>
            </div>)}
        <label className="case-confirm"><input type="checkbox" checked={deidentified}
          onChange={event => setDeidentified(event.target.checked)} />
          I removed patient identifiers and approve sending the notes and captions to OpenAI for rewriting.
        </label>
        <button type="button" disabled={!deidentified || !originalNotes} onClick={generateArticle}>
          {draft.article === undefined ? 'Generate teaching draft' : 'Regenerate from case notes'}
        </button>
        {draft.article !== undefined && <label>Teaching draft
          <textarea rows={10} value={draft.article} onChange={event => edit('article', event.target.value)} />
        </label>}
        <button type="button" onClick={() => run(async () => { await save(draft); open(null); notify('Case draft saved on this device'); })}>Save draft and close</button>
        <button type="button" disabled={!draft.title.trim() || !content.length}
          onClick={() => run(async () => { await save(draft); setPreview(true); })}>{draft.article === undefined ? 'Review original notes' : 'Review teaching draft'}</button>
      </>}
      {busy && <p role="status">Working…</p>}
    </fieldset>}
  </section>;
}
