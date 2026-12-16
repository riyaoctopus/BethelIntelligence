import { useState } from 'react';
import { ImageOff } from 'lucide-react';

// Lazy image that shows a neutral tile if the file can't be loaded.
export default function Img({ src, alt = '', className = '', eager = false, ...rest }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div role="img" aria-label={alt} className={`grid place-items-center bg-brand-50 text-brand-300 ${className}`}>
        <ImageOff size={28} aria-hidden="true" />
      </div>
    );
  }
  return <img src={src} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" onError={() => setFailed(true)} className={className} {...rest} />;
}
