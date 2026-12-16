import React from 'react';
import './caseEditor.css';

export function CaseFigures({ figures = [] }) {
  if (!figures.length) return null;
  return <div className="case-figures">
    {figures.map(({ id, src, caption }, index) => (
      <figure key={id}>
        <img src={src} alt={caption || `Clinical figure ${index + 1}`} loading="lazy" />
        <figcaption>Figure {index + 1}{caption ? `. ${caption}` : ''}</figcaption>
      </figure>
    ))}
  </div>;
}
