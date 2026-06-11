// Shared topbar for all CMS pages — eliminates repeated header JSX
export default function CmsTopbar({ icon, title, badge, previewUrl, onSave }) {
  return (
    <header className="admin-topbar">
      <div className="topbar-left">
        <i className={`ti ${icon}`}></i>
        {title}
        <span className="page-badge">{badge}</span>
      </div>
      <div className="topbar-right">
        {previewUrl && (
          <button className="btn" onClick={() => window.open(previewUrl, '_blank')}>
            <i className="ti ti-eye"></i> Preview
          </button>
        )}
        <button className="btn btn-primary" onClick={() => onSave && onSave()}>
          <i className="ti ti-device-floppy"></i> Save changes
        </button>
      </div>
    </header>
  );
}
