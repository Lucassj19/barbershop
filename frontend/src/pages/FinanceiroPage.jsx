import { useEffect, useState } from "react";
import { getPayments } from "../api/payments";
import { useToast } from "../context/ToastContext";
import LoadingSpinner from "../components/common/LoadingSpinner";
import EmptyState from "../components/common/EmptyState";

const METHOD_LABELS = { CASH: "Dinheiro", CARD_DEBIT: "Débito", CARD_CREDIT: "Crédito", PIX: "Pix", OTHER: "Outro" };
const STATUS_CFG = {
  PAID:    { label: "Pago",     color: "#22c55e", bg: "#22c55e22" },
  PENDING: { label: "Pendente", color: "#f59e0b", bg: "#f59e0b22" },
  REFUNDED:{ label: "Estornado",color: "#6b7280", bg: "#6b728022" },
};

const fmt = (n) => new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"}).format(n ?? 0);

export default function FinanceiroPage() {
  const toast = useToast();
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState("month");

  useEffect(() => {
    getPayments({ period })
      .then((r) => setPayments(r.data?.content ?? r.data ?? []))
      .catch(() => toast.error("Erro ao carregar pagamentos."))
      .finally(() => setLoading(false));
  }, [period]);

  const paid = payments.filter((p) => p.status === "PAID");
  const total = paid.reduce((s, p) => s + (p.amount ?? 0), 0);
  const avg = paid.length ? total / paid.length : 0;

  const byMethod = METHOD_LABELS
    ? Object.entries(METHOD_LABELS).map(([k, label]) => ({
        label,
        count: payments.filter((p) => p.paymentMethod === k && p.status === "PAID").length,
        total: payments.filter((p) => p.paymentMethod === k && p.status === "PAID").reduce((s,p)=>s+(p.amount??0),0),
      })).filter((m) => m.count > 0)
    : [];

  if (loading) return <LoadingSpinner />;

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="page-title">Financeiro</h1>
          <p className="text-zinc-500 text-sm mt-1">Controle de receitas e pagamentos</p>
        </div>
        <select className="input w-auto" value={period} onChange={(e) => setPeriod(e.target.value)}>
          <option value="today">Hoje</option>
          <option value="week">Esta semana</option>
          <option value="month">Este mês</option>
          <option value="all">Tudo</option>
        </select>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="stat-card">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 text-xl">💰</div>
          <div className="text-2xl font-bold text-white mt-2">{fmt(total)}</div>
          <div className="text-sm text-zinc-500">Receita total</div>
        </div>
        <div className="stat-card">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-400 text-xl">📊</div>
          <div className="text-2xl font-bold text-white mt-2">{paid.length}</div>
          <div className="text-sm text-zinc-500">Pagamentos recebidos</div>
        </div>
        <div className="stat-card">
          <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400 text-xl">📈</div>
          <div className="text-2xl font-bold text-white mt-2">{fmt(avg)}</div>
          <div className="text-sm text-zinc-500">Ticket médio</div>
        </div>
        <div className="stat-card">
          <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center text-red-400 text-xl">⏳</div>
          <div className="text-2xl font-bold text-white mt-2">
            {fmt(payments.filter((p)=>p.status==="PENDING").reduce((s,p)=>s+(p.amount??0),0))}
          </div>
          <div className="text-sm text-zinc-500">Pendente</div>
        </div>
      </div>

      {/* By method */}
      {byMethod.length > 0 && (
        <div className="card">
          <h2 className="font-semibold text-white mb-4">Por forma de pagamento</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {byMethod.map((m) => (
              <div key={m.label} className="bg-zinc-900 rounded-xl p-3 text-center">
                <div className="text-amber-400 font-bold">{fmt(m.total)}</div>
                <div className="text-xs text-zinc-500 mt-1">{m.label}</div>
                <div className="text-xs text-zinc-700">{m.count} pag.</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Table */}
      <div>
        <h2 className="font-semibold text-white mb-3">Histórico de pagamentos</h2>
        {payments.length === 0 ? (
          <EmptyState icon="💳" title="Nenhum pagamento" description="Pagamentos aparecerão aqui após os agendamentos serem concluídos." />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Data</th>
                  <th>Cliente</th>
                  <th>Serviço</th>
                  <th>Método</th>
                  <th>Valor</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((p) => {
                  const cfg = STATUS_CFG[p.status] ?? { label: p.status, color: "#6b7280", bg: "#6b728022" };
                  return (
                    <tr key={p.id}>
                      <td className="text-zinc-400 text-sm font-mono">
                        {p.paidAt ? new Date(p.paidAt).toLocaleDateString("pt-BR") : "—"}
                      </td>
                      <td className="text-zinc-200">{p.clientName ?? "—"}</td>
                      <td className="text-zinc-500">{p.serviceName ?? "—"}</td>
                      <td>
                        <span className="badge bg-zinc-800 text-zinc-300">{METHOD_LABELS[p.paymentMethod] ?? p.paymentMethod}</span>
                      </td>
                      <td className="text-emerald-400 font-semibold">{fmt(p.amount)}</td>
                      <td>
                        <span className="badge" style={{ color: cfg.color, background: cfg.bg }}>{cfg.label}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
