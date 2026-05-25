import { getStatusConfig } from '../../utils/statusHelpers';

export default function Badge({ status, label }) {
  const config = getStatusConfig(status);
  return (
    <span className={`badge ${config.color}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-70" />
      {label || config.label}
    </span>
  );
}
