import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

export default function LoginPage() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) {
      toast.error("Preencha todos os campos.");
      return;
    }
    setLoading(true);
    try {
      await login(form);
      toast.success("Bem-vindo de volta!");
      navigate("/dashboard");
    } catch {
      toast.error("Credenciais inválidas. Verifique e tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (email, password) => setForm({ email, password });

  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 p-12 relative overflow-hidden"
        style={{ background: "linear-gradient(160deg,#0f0f0f 0%,#1a1100 60%,#2d1800 100%)" }}>
        <div className="absolute inset-0 opacity-5"
          style={{ backgroundImage: "repeating-linear-gradient(45deg,#f59e0b 0,#f59e0b 1px,transparent 0,transparent 50%)", backgroundSize: "20px 20px" }} />
        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center">
              <svg className="w-6 h-6 text-black" fill="currentColor" viewBox="0 0 24 24">
                <path d="M17.75 3.5C18.99 3.5 20 4.51 20 5.75v12.5c0 1.24-1.01 2.25-2.25 2.25H6.25C5.01 20.5 4 19.49 4 18.25V5.75C4 4.51 5.01 3.5 6.25 3.5h11.5zm-5.26 3.72l-.16.08-.49.29a.75.75 0 00.75 1.3l.49-.28 1 2.72H9a.75.75 0 00-.75.75v4c0 .41.34.75.75.75h6a.75.75 0 00.75-.75v-4a.75.75 0 00-.75-.75h-1.08L13 9l.6.35a.75.75 0 10.76-1.3l-.5-.28a1.5 1.5 0 00-1.37-.55zm-.24 5.28h.5v2.5h-.5v-2.5z" />
              </svg>
            </div>
            <span className="font-display text-xl font-bold text-white">BarberPro</span>
          </div>
        </div>
        <div className="relative z-10">
          <h1 className="font-display text-5xl font-bold text-white mb-6 leading-tight">
            Gerencie sua<br />
            <span className="text-amber-400">barbearia</span><br />
            com precisão.
          </h1>
          <p className="text-zinc-400 text-lg leading-relaxed mb-10">
            Agendamentos, financeiro, clientes e muito mais — tudo em um único sistema profissional.
          </p>
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: "Agendamentos", value: "12k+" },
              { label: "Barbeiros", value: "500+" },
              { label: "Barbearias", value: "120+" },
            ].map((s) => (
              <div key={s.label} className="bg-white/5 border border-white/10 rounded-xl p-4">
                <div className="text-2xl font-bold text-amber-400">{s.value}</div>
                <div className="text-xs text-zinc-500 mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="relative z-10 text-zinc-600 text-xs">© 2025 BarberPro. Todos os direitos reservados.</div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-8 bg-zinc-950">
        <div className="w-full max-w-[420px]">
          <div className="lg:hidden flex items-center gap-3 mb-10">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center">
              <svg className="w-5 h-5 text-black" fill="currentColor" viewBox="0 0 24 24">
                <path d="M17.75 3.5C18.99 3.5 20 4.51 20 5.75v12.5c0 1.24-1.01 2.25-2.25 2.25H6.25C5.01 20.5 4 19.49 4 18.25V5.75C4 4.51 5.01 3.5 6.25 3.5h11.5z" />
              </svg>
            </div>
            <span className="font-display text-xl font-bold text-white">BarberPro</span>
          </div>

          <h2 className="text-2xl font-bold text-white mb-1">Bem-vindo de volta</h2>
          <p className="text-zinc-500 mb-8">Entre na sua conta para continuar.</p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label>E-mail</label>
              <input className="input" type="email" placeholder="seu@email.com"
                value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div>
              <label>Senha</label>
              <input className="input" type="password" placeholder="••••••••"
                value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            </div>

            <button className="btn-primary justify-center py-3 mt-2" disabled={loading}>
              {loading ? (
                <><span className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin inline-block" /> Entrando...</>
              ) : "Entrar"}
            </button>
          </form>

          <p className="text-center text-zinc-600 text-sm mt-5">
            Não tem conta?{" "}
            <Link to="/register" className="text-amber-400 hover:text-amber-300 font-medium">Cadastre-se</Link>
          </p>

          <div className="mt-8 p-4 bg-zinc-900 border border-zinc-800 rounded-xl">
            <p className="text-xs text-zinc-500 font-medium mb-3 uppercase tracking-wider">Acesso rápido — demo</p>
            <div className="flex flex-col gap-2">
              {[
                { label: "Admin", email: "admin@barbershop.com", pass: "admin123", color: "text-amber-400" },
                { label: "Barbeiro", email: "barbeiro@barbershop.com", pass: "barber123", color: "text-emerald-400" },
                { label: "Cliente", email: "cliente@barbershop.com", pass: "client123", color: "text-blue-400" },
              ].map((d) => (
                <button key={d.label}
                  onClick={() => fillDemo(d.email, d.pass)}
                  className="text-left text-xs p-2 rounded-lg hover:bg-zinc-800 transition-colors flex items-center gap-2">
                  <span className={`font-semibold ${d.color} w-14 shrink-0`}>{d.label}</span>
                  <span className="text-zinc-600 font-mono">{d.email}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
