import React from 'react';
const assets = import.meta.glob('/src/assets/ilustraciones/*.svg', { query: '?raw', import: 'default', eager: true });
export default function Illustration({ name, alt, className = '' }) {
 return <div className={`theme-art ${className}`} role={alt ? 'img' : undefined} aria-label={alt || undefined} aria-hidden={alt ? undefined : true} dangerouslySetInnerHTML={{ __html: assets[`/src/assets/ilustraciones/${name}.svg`] || '' }} />;
}
