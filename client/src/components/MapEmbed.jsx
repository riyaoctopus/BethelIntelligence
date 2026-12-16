export default function MapEmbed({ src, title = 'Map', className = '' }) {
  return (
    <div className={`overflow-hidden rounded-2xl border border-brand-100 shadow-lg ${className}`}>
      <iframe title={title} src={src} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen className="block h-72 w-full sm:h-96" />
    </div>
  );
}
