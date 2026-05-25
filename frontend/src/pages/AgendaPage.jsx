import { useEffect, useState } from "react";
import { getAppointments, createAppointment, updateAppointmentStatus } from "../api/appointments";
import { getServices } from "../api/services";
import { getBarbers } from "../api/barbers";
import { useToast } from "../context/ToastContext";
import Modal from "../components/common/Modal";
import LoadingSpinner from "../components/common/LoadingSpinner";
import EmptyState from "../components/common/EmptyState";

const STATUS_CFG = {
  PENDING:     { label: "Pendente",      color: "#f59e0b", bg: "#f59e0b22" },
  CONFIRMED:   { label: "Confirmado",    color: "#3b82f6", bg: "#3b82f622" },
  IN_PROGRESS: { label: "Em andamento",  color: "#8b5cf6", bg: "#8b5cf622" },
  COMPLETED:   { label: "Concluído",     color: "#22c55e", bg: "#22c55e22" },
  CANCELLED:   { label: "Cancelado",     color: "#ef4444", bg: "#ef444422" },
  NO_SHOW:     { label: "Não compareceu",color: "#6b7280", bg: "#6b728022" },
};

function StatusBadge({ status }) {
  const cfg = STATUS_CFG[status] ?? { label: status, color: "#6b7280", bg: "#6b728022" };
  return (
    <span className="badge" style={{ color: cfg.color, background: cfg.bg }}>{cfg.label}</span>
  );
}

const DAYS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const MONTHS = ["Jan","Fev","Mar","Abr","Mai","Jun","Jul","Ago","Set","Out","Nov","Dez"];

function getWeek(base) {
  const d = new Date(base);
  d.setDate(d.getDate() - d.getDay());
  return Array.from({ length: 7 }, (_, i) => {
    const day = new Date(d);
    day.setDate(d.getDate() + i);
    return day;
  });
}

const fmt = (d) => d.toISOString().split("T")[0];

export default function AgendaPage() {
  const toast = useToast();
  const [appointments, setAppointments] = useState([]);
  const [services, setServices] = useState([]);
  const [barbers, setBarbers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [baseDate, setBaseDate] = useState(new Date());
  const [selected, setSelected] = useState(fmt(new Date()));
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ date: fmt(new Date()), startTime: "09:00", barberId: "", serviceId: "", notes: "" });

  const week = getWeek(baseDate);

  const load = () => {
    Promise.all([getAppointments(), getServices(), getBarbers()])
      .then(([a, s, b]) => {
        setAppointments(a.data?.content ?? a.data ?? []);
        setServices(s.data?.content ?? s.data ?? []);
        setBarbers(b.data?.content ?? b.data ?? []);
      })
      .catch(() => toast.error("Erro ao carregar agenda."))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const filtered = appointments.filter((a) => a.date === selected);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.barberId || !form.serviceId) { toast.error("Selecione barbeiro e serviço."); return; }
    setSaving(true);
    try {
      await createAppointment(form);
      toast.success("Agendamento criado com sucesso!");
      setShowModal(false);
      load();
    } catch (err) {
      toast.error(err?.response?.data?.message ?? "Erro ao criar agendamento.");
    } finally {
      setSaving(false);
    }
  };

  const changeStatus = async (id, status) => {
    try {
      await updateAppointmentStatus(id, status);
      toast.success("Status atualizado!");
      load();
    } catch {
      toast.error("Erro ao atualizar status.");
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Agenda</h1>
          <p className="text-zinc-500 text-sm mt-1">Gerencie seus agendamentos</p>
        </div>
        <button className="btn-primary" onClick={() => setShowModal(true)}>
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Novo agendamento
        </button>
      </div>

      {/* Week navigator */}
      <div className="card p-4">
        <div className="flex items-center justify-between mb-4">
          <button className="btn-secondary py-1.5 px-3 text-xs"
            onClick={() => setBaseDate((d) => { const n = new Date(d); n.setDate(n.getDate() - 7); return n; })}>
            ← Semana anterior
          </button>
          <span className="text-sm font-medium text-zinc-300">
            {fmt(week[0])} — {fmt(week[6])}
          </span>
          <button className="btn-secondary py-1.5 px-3 text-xs"
            onClick={() => setBaseDate((d) => { const n = new Date(d); n.setDate(n.getDate() + 7); return n; })}>
            Próxima semana →
          </button>
        </div>
        <div className="grid grid-cols-7 gap-2">
          {week.map((day) => {
            const ds = fmt(day);
            const count = appointments.filter((a) => a.date === ds).length;
            const isSelected = ds === selected;
            const isToday = ds === fmt(new Date());
            return (
              <button key={ds} onClick={() => setSelected(ds)}
                className={`flex flex-col items-center gap-1 py-3 rounded-xl border transition-all text-sm
                  ${isSelected ? "border-amber-500 bg-amber-500/10 text-amber-400"
                    : isToday ? "border-zinc-600 bg-zinc-800 text-white"
                    : "border-zinc-800 hover:border-zinc-600 text-zinc-500 hover:text-zinc-300"}`}>
                <span className="text-xs font-medium">{DAYS[day.getDay()]}</span>
                <span className="font-bold text-lg">{day.getDate()}</span>
                {count > 0 && (
                  <span className="text-xs bg-amber-500 text-black rounded-full px-1.5 py-0.5 font-bold leading-none">{count}</span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Appointments list */}
      <div>
        <h2 className="font-semibold text-white mb-3">
          {selected === fmt(new Date()) ? "Hoje" : selected} · {filtered.length} agendamento{filtered.length !== 1 ? "s" : ""}
        </h2>
        {filtered.length === 0 ? (
          <EmptyState icon="📅" title="Sem agendamentos" description="Nenhum agendamento para este dia." />
        ) : (
          <div className="flex flex-col gap-3">
            {filtered.sort((a, b) => a.startTime?.localeCompare(b.startTime)).map((apt) => (
              <div key={apt.id} className="card flex items-center gap-4">
                <div className="text-center shrink-0 w-14">
                  <div className="text-xl font-bold font-mono text-amber-400">{apt.startTime?.slice(0,5)}</div>
                  <div className="text-xs text-zinc-600 mt-0.5">{apt.endTime?.slice(0,5)}</div>
                </div>
                <div className="w-px h-12 bg-zinc-800 shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-zinc-100 truncate">{apt.clientName}</div>
                  <div className="text-sm text-zinc-500 mt-0.5">{apt.serviceName} · {apt.barberName}</div>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={apt.status} />
                  <div className="text-emerald-400 font-semibold text-sm whitespace-nowrap">
                    {new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"}).format(apt.price ?? 0)}
                  </div>
                  <div className="flex gap-1">
                    {apt.status === "PENDING" && (
                      <button onClick={() => changeStatus(apt.id, "CONFIRMED")}
                        className="text-xs px-2 py-1 rounded-lg bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 transition-colors">
                        Confirmar
                      </button>
                    )}
                    {apt.status === "CONFIRMED" && (
                      <button onClick={() => changeStatus(apt.id, "COMPLETED")}
                        className="text-xs px-2 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 transition-colors">
                        Concluir
                      </button>
                    )}
                    {!["COMPLETED","CANCELLED","NO_SHOW"].includes(apt.status) && (
                      <button onClick={() => changeStatus(apt.id, "CANCELLED")}
                        className="text-xs px-2 py-1 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors">
                        Cancelar
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* New appointment modal */}
      <Modal open={showModal} onClose={() => setShowModal(false)} title="Novo Agendamento">
        <form onSubmit={handleSave} className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label>Data</label>
              <input className="input" type="date" value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })} required />
            </div>
            <div>
              <label>Horário</label>
              <input className="input" type="time" value={form.startTime}
                onChange={(e) => setForm({ ...form, startTime: e.target.value })} required />
            </div>
          </div>
          <div>
            <label>Barbeiro</label>
            <select className="input" value={form.barberId}
              onChange={(e) => setForm({ ...form, barberId: e.target.value })} required>
              <option value="">Selecione...</option>
              {barbers.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </div>
          <div>
            <label>Serviço</label>
            <select className="input" value={form.serviceId}
              onChange={(e) => setForm({ ...form, serviceId: e.target.value })} required>
              <option value="">Selecione...</option>
              {services.map((s) => <option key={s.id} value={s.id}>{s.name} — {new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"}).format(s.price)}</option>)}
            </select>
          </div>
          <div>
            <label>Observações</label>
            <textarea className="input" rows={3} placeholder="Opcional..."
              value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>Cancelar</button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? "Salvando..." : "Criar agendamento"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
