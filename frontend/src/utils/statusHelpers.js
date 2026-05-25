export const STATUS_CONFIG = {
  PENDING:     { label: 'Pendente',    color: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' },
  CONFIRMED:   { label: 'Confirmado',  color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' },
  IN_PROGRESS: { label: 'Em andamento',color: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' },
  COMPLETED:   { label: 'Concluído',   color: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' },
  CANCELLED:   { label: 'Cancelado',   color: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' },
  NO_SHOW:     { label: 'Não compareceu', color: 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400' },
};

export const getStatusConfig = (status) => STATUS_CONFIG[status] || STATUS_CONFIG.PENDING;

export const formatCurrency = (value) => 
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value || 0);

export const formatDate = (date) =>
  new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(date));

export const formatTime = (time) => time?.substring(0, 5) || '';
