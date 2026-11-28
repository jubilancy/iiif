import { useEffect, useState } from 'react';

// Thumbnail that degrades to a "No preview" tile when the image cannot load
// (blocked size, hotlink rule, dead link) instead of showing a broken-image icon.
export default function Thumb({ src, className = '', alt = '' }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => { setFailed(false); }, [src]);
  if (!src || failed) return <div className={`noimg ${className}`}>No preview</div>;
  return <img className={className} src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} />;
}
