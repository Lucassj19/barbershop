import { NavLink } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";

const NAV = [
  { to: "/dashboard", icon: "⊞", label: "Dashboard", roles: ["ADMIN","BARBER","CLIENT"] },
  { to: "/agenda",    icon: "📅", label: "Agenda",    roles: ["ADMIN","BARBER","CLIENT"] },
  { to: "/servicos",  icon: "✂️",  label: "Serviços", roles: ["ADMIN","BARBER"] },
  { to: "/barbeiros", icon: "💈", label: "Barbeiros", roles: ["ADMIN"] },
  { to: "/clientes",  icon: "👥", label: "Clientes",  roles: ["ADMIN","BARBER"] },
  { to: "/financeiro",icon: "💰", label: "Financeiro",roles: ["ADMIN"] },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [collapsed, setCollapsed] = useState(false);

  const role = user?.role ?? "CLIENT";
  const filtered = NAV.filter((n) => n.roles.includes(role));

  const initials = (name) => name?.split(" ").slice(0,2).map((w)=>w[0]).join("").toUpperCase() ?? "?";

  return (
    <aside className={`flex flex-col h-screen bg-zinc-950 border-r border-zinc-900 transition-all duration-300 ${collapsed ? "w-[70px]" : "w-[230px]"} shrink-0`}>
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-zinc-900">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center shrink-0">
          <svg className="w-5 h-5 text-black" fill="currentColor" viewBox="0 0 24 24">
            <path d="M17.75 3.5C18.99 3.5 20 4.51 20 5.75v12.5c0 1.24-1.01 2.25-2.25 2.25H6.25C5.01 20.5 4 19.49 4 18.25V5.75C4 4.51 5.01 3.5 6.25 3.5h11.5z" />
          </svg>
        </div>
        {!collapsed && <span className="font-display font-bold text-white text-lg">BarberPro</span>}
        <button onClick={() => setCollapsed(!collapsed)}
          className="ml-auto text-zinc-600 hover:text-zinc-300 transition-colors shrink-0">
          {collapsed ? "→" : "←"}
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-4 px-2 flex flex-col gap-1">
        {filtered.map((n) => (
          <NavLink key={n.to} to={n.to}
            className={({ isActive }) => `sidebar-item ${isActive ? "active" : ""}`}
            title={collapsed ? n.label : undefined}>
            <span className="text-base shrink-0">{n.icon}</span>
            {!collapsed && <span>{n.label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Bottom */}
      <div className="border-t border-zinc-900 p-3 flex flex-col gap-2">
        <button onClick={toggleTheme}
          className="sidebar-item" title={collapsed ? "Tema" : undefined}>
          <span className="shrink-0">{theme === "dark" ? "☀️" : "🌙"}</span>
          {!collapsed && <span>{theme === "dark" ? "Modo claro" : "Modo escuro"}</span>}
        </button>

        {!collapsed && (
          <div className="px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-800">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-amber-500/20 text-amber-400 text-xs font-bold flex items-center justify-center shrink-0">
                {initials(user?.name)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-medium text-zinc-300 truncate">{user?.name}</div>
                <div className="text-[10px] text-zinc-600 capitalize">{role?.toLowerCase()}</div>
              </div>
            </div>
          </div>
        )}

        <button onClick={logout}
          className="sidebar-item text-red-500 hover:bg-red-500/10" title={collapsed ? "Sair" : undefined}>
          <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          {!collapsed && <span>Sair</span>}
        </button>
      </div>
    </aside>
  );
}
