// Shared toast notification for all CMS pages
export default function CmsToast({ message }) {
  return (
    <div className={`admin-toast${message ? ' show' : ''}`}>
      <i className="ti ti-circle-check"></i> {message}
    </div>
  );
}
