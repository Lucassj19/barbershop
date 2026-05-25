export default function EmptyState({ icon, title, description, action }) {
  return (
    <div className="empty-state card">
      <div className="text-5xl">{icon}</div>
      <div>
        <p className="font-semibold text-zinc-400">{title}</p>
        {description && <p className="text-zinc-600 text-sm mt-1">{description}</p>}
      </div>
      {action && (
        <button className="btn-primary" onClick={action.onClick}>{action.label}</button>
      )}
    </div>
  );
}
