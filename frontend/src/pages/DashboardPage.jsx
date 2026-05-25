import { useEffect, useState } from "react";
import { getDashboardStats } from "../api/dashboard";
import { useToast } from "../context/ToastContext";
import LoadingSpinner from "../components/common/LoadingSpinner";
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip,
  CartesianGrid, ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from "recharts";

const STATUS_COLORS = {
  PENDING: "#f59e0b",
  CONFIRMED: "#3b82f6",
  IN_PROGRESS: "#8b5cf6",
  COMPLETED: "#22c55e",
  CANCELLED: "#ef4444",
  NO_SHOW: "#6b7280",
};

const STATUS_LABELS = {
  PENDING: "Pendente",
  CONFIRMED: "Confirmado",
  IN_PROGRESS: "Em andamento",
  COMPLETED: "Concluído",
  CANCELLED: "Cancelado",
  NO_SHOW: "Não compareceu",
};

const MOCK_REVENUE = [
  { month: "Jan", value: 4200 },
  { month: "Fev", value: 5100 },
  { month: "Mar", value: 4800 },
  { month: "Abr", value: 6300 },
  { month: "Mai", value: 5900 },
  { month: "Jun", value: 7200 },
  { month: "Jul", value: 6800 },
];

function StatCard({ icon, label, value, sub, accent }) {
  return (
    <div className="stat-card">
      <div className="flex items-start justify-between">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg ${accent}`}>
          {icon}
        </div>
      </div>
      <div className="mt-2">
        <div className="text-2xl font-bold text-white">{value}</div>
        <div className="text-sm text-zinc-500 mt-0.5">{label}</div>
        {sub && <div className="text-xs text-emerald-400 mt-1">{sub}</div>}
      </div>
    </div>
  );
}

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-3 shadow-xl text-sm">
        <p className="text-zinc-400 mb-1">{label}</p>
        <p className="text-amber-400 font-bold">
          {new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(payload[0].value)}
        </p>
      </div>
    );
  }
  return null;
};

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    getDashboardStats()
      .then((r) => setStats(r.data))
      .catch(() => toast.error("Erro ao carregar métricas do dashboard."))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  const pieData = stats?.appointmentsByStatus
    ? Object.entries(stats.appointmentsByStatus).map(([k, v]) => ({
        name: STATUS_LABELS[k] || k,
        value: v,
        color: STATUS_COLORS[k] || "#6b7280",
      }))
    : [];

  const fmt = (n) =>
    new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(n ?? 0);

  const today = stats?.todayAppointments ?? [];

  return (
    <div className="flex flex-col gap-8">
      {/* Header */}
      <div>
        <h1 className="page-title">Dashboard</h1>
        <p className="text-zinc-500 mt-1 text-sm">Visão geral do seu negócio</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon="📅" label="Agendamentos hoje" value={stats?.todayCount ?? 0} accent="bg-amber-500/10 text-amber-400" />
        <StatCard icon="✅" label="Concluídos hoje" value={stats?.completedToday ?? 0} accent="bg-emerald-500/10 text-emerald-400" />
        <StatCard icon="💰" label="Receita do mês" value={fmt(stats?.monthRevenue)} accent="bg-blue-500/10 text-blue-400" />
        <StatCard icon="👥" label="Clientes ativos" value={stats?.totalClients ?? 0} accent="bg-purple-500/10 text-purple-400" />
      </div>

      {/* Charts row */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Revenue chart */}
        <div className="card lg:col-span-2">
          <h2 className="font-semibold text-white mb-4">Receita Mensal</h2>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={MOCK_REVENUE} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="goldGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
              <XAxis dataKey="month" tick={{ fill: "#71717a", fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#71717a", fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="value" stroke="#f59e0b" strokeWidth={2} fill="url(#goldGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Pie chart */}
        <div className="card">
          <h2 className="font-semibold text-white mb-4">Por Status</h2>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={80}
                  paddingAngle={3} dataKey="value">
                  {pieData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(v, n) => [v, n]} />
                <Legend iconSize={10} iconType="circle"
                  formatter={(v) => <span style={{ color: "#a1a1aa", fontSize: 12 }}>{v}</span>} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[220px] text-zinc-600 text-sm">
              Sem dados
            </div>
          )}
        </div>
      </div>

      {/* Today appointments */}
      <div className="card">
        <h2 className="font-semibold text-white mb-4">Agendamentos de Hoje</h2>
        {today.length === 0 ? (
          <div className="empty-state py-10">
            <span className="text-4xl">📅</span>
            <p className="text-zinc-500">Nenhum agendamento para hoje.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Horário</th>
                  <th>Cliente</th>
                  <th>Barbeiro</th>
                  <th>Serviço</th>
                  <th>Status</th>
                  <th>Valor</th>
                </tr>
              </thead>
              <tbody>
                {today.map((a) => (
                  <tr key={a.id}>
                    <td className="font-mono text-amber-400">{a.startTime?.slice(0, 5)}</td>
                    <td className="text-zinc-200">{a.clientName}</td>
                    <td className="text-zinc-400">{a.barberName}</td>
                    <td className="text-zinc-400">{a.serviceName}</td>
                    <td>
                      <span className="badge" style={{
                        background: (STATUS_COLORS[a.status] ?? "#6b7280") + "22",
                        color: STATUS_COLORS[a.status] ?? "#6b7280",
                      }}>
                        {STATUS_LABELS[a.status] ?? a.status}
                      </span>
                    </td>
                    <td className="text-emerald-400 font-medium">
                      {new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(a.price ?? 0)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
