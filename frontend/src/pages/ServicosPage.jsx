import { useEffect, useState } from "react";
import { getServices, createService, updateService, deleteService } from "../api/services";
import { useToast } from "../context/ToastContext";
import Modal from "../components/common/Modal";
import ConfirmDialog from "../components/common/ConfirmDialog";
import LoadingSpinner from "../components/common/LoadingSpinner";
import EmptyState from "../components/common/EmptyState";

const EMPTY = { name: "", description: "", price: "", durationMinutes: 30, active: true };

export default function ServicosPage() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [confirmId, setConfirmId] = useState(null);

  const load = () => {
    getServices()
      .then((r) => setItems(r.data?.content ?? r.data ?? []))
      .catch(() => toast.error("Erro ao carregar serviços."))
      .finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); setForm(EMPTY); setModal(true); };
  const openEdit = (item) => { setEditing(item); setForm({ ...item }); setModal(true); };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name || !form.price) { toast.error("Nome e preço são obrigatórios."); return; }
    setSaving(true);
    try {
      if (editing) {
        await updateService(editing.id, form);
        toast.success("Serviço atualizado!");
      } else {
        await createService(form);
        toast.success("Serviço criado!");
      }
      setModal(false);
      load();
    } catch {
      toast.error("Erro ao salvar serviço.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await deleteService(confirmId);
      toast.success("Serviço removido.");
      setConfirmId(null);
      load();
    } catch {
      toast.error("Erro ao remover serviço.");
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Serviços</h1>
          <p className="text-zinc-500 text-sm mt-1">{items.length} serviço{items.length !== 1 ? "s" : ""} cadastrado{items.length !== 1 ? "s" : ""}</p>
        </div>
        <button className="btn-primary" onClick={openCreate}>
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Novo serviço
        </button>
      </div>

      {items.length === 0 ? (
        <EmptyState icon="✂️" title="Nenhum serviço" description="Cadastre seu primeiro serviço." action={{ label: "Criar serviço", onClick: openCreate }} />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((s) => (
            <div key={s.id} className="card flex flex-col gap-3">
              <div className="flex items-start justify-between">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center text-xl">✂️</div>
                <span className={`badge text-xs ${s.active ? "bg-emerald-500/15 text-emerald-400" : "bg-zinc-700/40 text-zinc-500"}`}>
                  {s.active ? "Ativo" : "Inativo"}
                </span>
              </div>
              <div>
                <h3 className="font-semibold text-white">{s.name}</h3>
                {s.description && <p className="text-sm text-zinc-500 mt-0.5 line-clamp-2">{s.description}</p>}
              </div>
              <div className="flex items-center justify-between mt-auto pt-2 border-t border-zinc-800">
                <div>
                  <div className="text-amber-400 font-bold text-lg">
                    {new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"}).format(s.price)}
                  </div>
                  <div className="text-xs text-zinc-600">{s.durationMinutes} min</div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => openEdit(s)}
                    className="text-xs px-3 py-1.5 rounded-lg bg-zinc-800 text-zinc-300 hover:bg-zinc-700 transition-colors">
                    Editar
                  </button>
                  <button onClick={() => setConfirmId(s.id)}
                    className="text-xs px-3 py-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors">
                    Excluir
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? "Editar Serviço" : "Novo Serviço"}>
        <form onSubmit={handleSave} className="flex flex-col gap-4">
          <div>
            <label>Nome do serviço *</label>
            <input className="input" placeholder="Ex: Corte + barba" value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div>
            <label>Descrição</label>
            <textarea className="input" rows={2} placeholder="Descrição opcional..." value={form.description ?? ""}
              onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label>Preço (R$) *</label>
              <input className="input" type="number" min="0" step="0.01" placeholder="0,00"
                value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
            </div>
            <div>
              <label>Duração (min)</label>
              <input className="input" type="number" min="5" step="5"
                value={form.durationMinutes} onChange={(e) => setForm({ ...form, durationMinutes: +e.target.value })} />
            </div>
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={form.active}
              onChange={(e) => setForm({ ...form, active: e.target.checked })} className="w-4 h-4 accent-amber-400" />
            <span className="text-sm text-zinc-400">Serviço ativo</span>
          </label>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" className="btn-secondary" onClick={() => setModal(false)}>Cancelar</button>
            <button type="submit" className="btn-primary" disabled={saving}>{saving ? "Salvando..." : "Salvar"}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!confirmId}
        title="Excluir serviço"
        message="Tem certeza que deseja excluir este serviço? Esta ação não pode ser desfeita."
        onConfirm={handleDelete}
        onCancel={() => setConfirmId(null)}
      />
    </div>
  );
}
