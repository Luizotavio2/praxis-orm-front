interface StatusBadgeProps {
  status: "pending" | "completed" | "cancelled";
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const styles = {
    pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
    completed: "bg-green-100 text-green-800 border-green-200",
    cancelled: "bg-red-100 text-red-800 border-red-200",
  };

  const labels = {
    pending: "Pendente",
    completed: "Completo",
    cancelled: "Cancelado",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium ${styles[status]}`}
    >
      {labels[status]}
    </span>
  );
}

