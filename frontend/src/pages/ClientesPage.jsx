import { useEffect, useState } from "react";
import { getClients } from "../api/clients";
import { useToast } from "../context/ToastContext";
import LoadingSpinner from "../components/common/LoadingSpinner";
import EmptyState from "../components/common/EmptyState";

export default function ClientesPage() {
  const toast = useToast();
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    getClients()
      .then((r) => setClients(r.data?.content ?? r.data ?? []))
      .catch(() => toast.error("Erro ao carregar clientes."))
      .finally(() => setLoading(false));
  }, []);

  const filtered = clients.filter((c) =>
    c.name?.toLowerCase().includes(search.toLowerCase()) ||
    c.email?.toLowerCase().includes(search.toLowerCase()) ||
    c.phone?.includes(search)
  );

  if (loading) return <LoadingSpinner />;

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="page-title">Clientes</h1>
          <p className="text-zinc-500 text-sm mt-1">{clients.length} cliente{clients.length !== 1 ? "s" : ""} cadastrado{clients.length !== 1 ? "s" : ""}</p>
        </div>
        <div className="relative">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35m0 0A7 7 0 1116.65 16.65z" />
          </svg>
          <input className="input pl-9 w-64" placeholder="Buscar cliente..."
            value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon="👥" title="Nenhum cliente encontrado" description={search ? "Tente outra busca." : "Os clientes aparecerão aqui após se cadastrarem."} />
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Cliente</th>
                <th>Contato</th>
                <th>Nascimento</th>
                <th>Visitas</th>
                <th>Cadastro</th>
                <th>Notas</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => (
                <tr key={c.id}>
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center text-xs font-bold shrink-0">
                        {c.name?.split(" ").slice(0,2).map((w)=>w[0]).join("").toUpperCase()}
                      </div>
                      <div>
                        <div className="text-zinc-100 font-medium">{c.name}</div>
                        <div className="text-zinc-600 text-xs">{c.email}</div>
                      </div>
                    </div>
                  </td>
                  <td>{c.phone ?? <span className="text-zinc-700">—</span>}</td>
                  <td>{c.birthDate ? new Date(c.birthDate).toLocaleDateString("pt-BR") : <span className="text-zinc-700">—</span>}</td>
                  <td>
                    <span className="badge bg-amber-500/10 text-amber-400">{c.totalVisits ?? 0} visita{c.totalVisits !== 1 ? "s" : ""}</span>
                  </td>
                  <td className="text-zinc-500 text-sm">
                    {c.createdAt ? new Date(c.createdAt).toLocaleDateString("pt-BR") : "—"}
                  </td>
                  <td className="max-w-[200px]">
                    <span className="text-zinc-600 text-sm truncate block">{c.notes ?? "—"}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
