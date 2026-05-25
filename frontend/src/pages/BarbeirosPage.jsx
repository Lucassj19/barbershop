import { useEffect, useState } from "react";
import { getBarbers, createBarber, updateBarber, deleteBarber } from "../api/barbers";
import { useToast } from "../context/ToastContext";
import Modal from "../components/common/Modal";
import ConfirmDialog from "../components/common/ConfirmDialog";
import LoadingSpinner from "../components/common/LoadingSpinner";
import EmptyState from "../components/common/EmptyState";

const EMPTY = { name: "", email: "", phone: "", specialty: "", bio: "", commissionRate: 50 };

const STARS = (r) => "★".repeat(Math.round(r ?? 0)) + "☆".repeat(5 - Math.round(r ?? 0));

export default function BarbeirosPage() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [confirmId, setConfirmId] = useState(null);

  const load = () => {
    getBarbers()
      .then((r) => setItems(r.data?.content ?? r.data ?? []))
      .catch(() => toast.error("Erro ao carregar barbeiros."))
      .finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); setForm(EMPTY); setModal(true); };
  const openEdit = (item) => { setEditing(item); setForm({ ...item }); setModal(true); };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name) { toast.error("Nome é obrigatório."); return; }
    setSaving(true);
    try {
      if (editing) { await updateBarber(editing.id, form); toast.success("Barbeiro atualizado!"); }
      else { await createBarber(form); toast.success("Barbeiro cadastrado!"); }
      setModal(false);
      load();
    } catch { toast.error("Erro ao salvar barbeiro."); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    try { await deleteBarber(confirmId); toast.success("Barbeiro removido."); setConfirmId(null); load(); }
    catch { toast.error("Erro ao remover barbeiro."); }
  };

  const initials = (name) => name?.split(" ").slice(0,2).map((w) => w[0]).join("").toUpperCase() ?? "?";

  const COLORS = ["#f59e0b","#3b82f6","#22c55e","#8b5cf6","#ef4444","#06b6d4"];
  const colorFor = (id) => COLORS[(id ?? 0) % COLORS.length];

  if (loading) return <LoadingSpinner />;

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Barbeiros</h1>
          <p className="text-zinc-500 text-sm mt-1">{items.length} barbeiro{items.length !== 1 ? "s" : ""}</p>
        </div>
        <button className="btn-primary" onClick={openCreate}>
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Novo barbeiro
        </button>
      </div>

      {items.length === 0 ? (
        <EmptyState icon="💈" title="Nenhum barbeiro" description="Cadastre seu primeiro barbeiro." action={{ label: "Cadastrar", onClick: openCreate }} />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((b) => (
            <div key={b.id} className="card flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center font-bold text-lg text-black shrink-0"
                  style={{ background: colorFor(b.id) }}>
                  {initials(b.name)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-white truncate">{b.name}</div>
                  {b.specialty && <div className="text-xs text-amber-400 mt-0.5">{b.specialty}</div>}
                </div>
                <div className="shrink-0 text-sm text-amber-400" title={`${b.rating ?? 0}/5`}>{STARS(b.rating)}</div>
              </div>
              {b.bio && <p className="text-sm text-zinc-500 line-clamp-2">{b.bio}</p>}
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="bg-zinc-900 rounded-lg p-2">
                  <div className="text-zinc-600">Comissão</div>
                  <div className="text-white font-semibold mt-0.5">{b.commissionRate ?? 0}%</div>
                </div>
                <div className="bg-zinc-900 rounded-lg p-2">
                  <div className="text-zinc-600">Atendimentos</div>
                  <div className="text-white font-semibold mt-0.5">{b.totalAppointments ?? 0}</div>
                </div>
              </div>
              {(b.email || b.phone) && (
                <div className="text-xs text-zinc-600 flex flex-col gap-1">
                  {b.email && <span>✉ {b.email}</span>}
                  {b.phone && <span>📞 {b.phone}</span>}
                </div>
              )}
              <div className="flex gap-2 pt-2 border-t border-zinc-800">
                <button className="btn-secondary flex-1 justify-center py-1.5 text-xs" onClick={() => openEdit(b)}>Editar</button>
                <button className="btn-danger flex-1 justify-center py-1.5 text-xs" onClick={() => setConfirmId(b.id)}>Excluir</button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? "Editar Barbeiro" : "Novo Barbeiro"}>
        <form onSubmit={handleSave} className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label>Nome completo *</label>
              <input className="input" placeholder="João Silva" value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div>
              <label>E-mail</label>
              <input className="input" type="email" placeholder="joao@barbershop.com" value={form.email ?? ""}
                onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div>
              <label>Telefone</label>
              <input className="input" placeholder="(11) 99999-9999" value={form.phone ?? ""}
                onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div>
              <label>Especialidade</label>
              <input className="input" placeholder="Ex: Fade, Navalhado..." value={form.specialty ?? ""}
                onChange={(e) => setForm({ ...form, specialty: e.target.value })} />
            </div>
            <div>
              <label>Comissão (%)</label>
              <input className="input" type="number" min="0" max="100" value={form.commissionRate ?? 50}
                onChange={(e) => setForm({ ...form, commissionRate: +e.target.value })} />
            </div>
            <div className="col-span-2">
              <label>Bio</label>
              <textarea className="input" rows={3} placeholder="Apresentação do barbeiro..."
                value={form.bio ?? ""} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" className="btn-secondary" onClick={() => setModal(false)}>Cancelar</button>
            <button type="submit" className="btn-primary" disabled={saving}>{saving ? "Salvando..." : "Salvar"}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog open={!!confirmId} title="Remover barbeiro"
        message="Deseja remover este barbeiro? Agendamentos existentes podem ser afetados."
        onConfirm={handleDelete} onCancel={() => setConfirmId(null)} />
    </div>
  );
}
