import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

export default function RegisterPage() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "", role: "CLIENT" });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) { toast.error("Preencha todos os campos."); return; }
    if (form.password !== form.confirmPassword) { toast.error("Senhas não conferem."); return; }
    if (form.password.length < 6) { toast.error("Senha deve ter pelo menos 6 caracteres."); return; }
    setLoading(true);
    try {
      await register({ name: form.name, email: form.email, password: form.password, role: form.role });
      toast.success("Conta criada com sucesso!");
      navigate("/dashboard");
    } catch (err) {
      toast.error(err?.response?.data?.message ?? "Erro ao criar conta.");
    } finally {
      setLoading(false);
    }
  };

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-zinc-950">
      <div className="w-full max-w-[420px]">
        <div className="flex items-center gap-3 mb-10">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center">
            <svg className="w-5 h-5 text-black" fill="currentColor" viewBox="0 0 24 24">
              <path d="M17.75 3.5C18.99 3.5 20 4.51 20 5.75v12.5c0 1.24-1.01 2.25-2.25 2.25H6.25C5.01 20.5 4 19.49 4 18.25V5.75C4 4.51 5.01 3.5 6.25 3.5h11.5z" />
            </svg>
          </div>
          <span className="font-display text-xl font-bold text-white">BarberPro</span>
        </div>

        <h2 className="text-2xl font-bold text-white mb-1">Criar conta</h2>
        <p className="text-zinc-500 mb-8">Comece a usar o BarberPro gratuitamente.</p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label>Nome completo</label>
            <input className="input" placeholder="João Silva" value={form.name} onChange={set("name")} required />
          </div>
          <div>
            <label>E-mail</label>
            <input className="input" type="email" placeholder="joao@email.com" value={form.email} onChange={set("email")} required />
          </div>
          <div>
            <label>Tipo de conta</label>
            <select className="input" value={form.role} onChange={set("role")}>
              <option value="CLIENT">Cliente</option>
              <option value="BARBER">Barbeiro</option>
              <option value="ADMIN">Administrador</option>
            </select>
          </div>
          <div>
            <label>Senha</label>
            <input className="input" type="password" placeholder="Mínimo 6 caracteres" value={form.password} onChange={set("password")} required />
          </div>
          <div>
            <label>Confirmar senha</label>
            <input className="input" type="password" placeholder="Repita a senha" value={form.confirmPassword} onChange={set("confirmPassword")} required />
          </div>

          <button className="btn-primary justify-center py-3 mt-2" disabled={loading}>
            {loading ? (
              <><span className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" /> Criando conta...</>
            ) : "Criar conta"}
          </button>
        </form>

        <p className="text-center text-zinc-600 text-sm mt-5">
          Já tem conta?{" "}
          <Link to="/login" className="text-amber-400 hover:text-amber-300 font-medium">Entrar</Link>
        </p>
      </div>
    </div>
  );
}
