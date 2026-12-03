import { NavLink } from "react-router-dom";
import { LifeBuoy, LogOut } from "lucide-react";
import BrandLogo from "./BrandLogo.jsx";
import useAuth from "../store/useAuth";

const FONT_DISPLAY = { fontFamily: "'Space Grotesk', ui-sans-serif, system-ui" };
const FONT_MONO = { fontFamily: "'JetBrains Mono', ui-monospace, monospace" };

export default function Sidebar({
  navItems,
  onNavigate,
  workspaceLabel = "Workspace",
  supportLabel = "Support",
  userRole = "user",
  onLogout,
}) {
  const { user } = useAuth();
  const profile = user?.data || user || {};
  const isAdmin = userRole === "admin";
  const displayName = profile.username || profile.name || (isAdmin ? "Admin User" : "Verified User");
  const displayEmail = profile.email || (isAdmin ? "admin@waveverify.com" : "user@waveverify.com");
  const initial = displayName.slice(0, 1).toUpperCase();
  const supportPath = isAdmin ? "/a/support" : "/f/support";
  const sidebarTitle = isAdmin ? workspaceLabel : "User Workspace";

  return (
    <aside className="workspace-sidebar flex h-full w-72 shrink-0 flex-col">
      <div className="workspace-sidebar-brand flex h-24 shrink-0 items-center gap-3.5 px-5">
        <BrandLogo className="h-12 w-12 rounded-xl" />
        <div className="min-w-0 flex-1">
          <p style={FONT_DISPLAY} className="truncate text-sm font-semibold text-heading">
            {sidebarTitle}
          </p>
          <p style={FONT_MONO} className="mt-1 flex items-center gap-1.5 text-[10px] uppercase tracking-[.14em] text-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
            {isAdmin ? "Admin" : "Member"} · Secure
          </p>
        </div>
      </div>

      <nav aria-label="Workspace navigation" className="flex-1 overflow-y-auto px-3 py-6">
        <p style={FONT_MONO} className="mb-3 px-3 text-[10px] font-medium uppercase tracking-[.2em] text-muted">
          Menu
        </p>
        <div className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return item.externalUrl ? (
              <a
                key={item.label}
                href={item.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={onNavigate}
                className="workspace-sidebar-link group flex h-11 items-center gap-3 rounded-xl px-3.5 text-[13px] font-medium text-muted transition-colors"
              >
                <Icon size={18} className="workspace-sidebar-icon shrink-0" />
                <span className="truncate" style={FONT_DISPLAY}>{item.label}</span>
              </a>
            ) : (
              <NavLink
                key={item.label}
                to={item.to}
                onClick={onNavigate}
                className={({ isActive }) => `workspace-sidebar-link group relative flex h-11 items-center gap-3 rounded-xl px-3.5 text-[13px] font-medium transition-colors ${isActive ? "is-active" : "text-muted"}`}
              >
                <Icon size={18} className="workspace-sidebar-icon shrink-0" />
                <span className="truncate" style={FONT_DISPLAY}>{item.label}</span>
                <span className="workspace-sidebar-indicator ml-auto h-1.5 w-1.5 rounded-full opacity-0" />
              </NavLink>
            );
          })}
          <NavLink
            to={supportPath}
            onClick={onNavigate}
            className={({ isActive }) => `workspace-sidebar-link group relative flex h-11 items-center gap-3 rounded-xl px-3.5 text-[13px] font-medium transition-colors ${isActive ? "is-active" : "text-muted"}`}
          >
            <LifeBuoy size={18} className="workspace-sidebar-icon shrink-0" />
            <span className="truncate" style={FONT_DISPLAY}>{supportLabel}</span>
            <span className="workspace-sidebar-indicator ml-auto h-1.5 w-1.5 rounded-full opacity-0" />
          </NavLink>
        </div>
      </nav>

      <div className="workspace-sidebar-footer mt-auto shrink-0 p-3.5">
        <div className="workspace-profile-card flex items-center gap-3 rounded-2xl p-2.5">
          <div className="relative grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-blue-600 text-sm font-semibold text-white" style={FONT_DISPLAY}>
            {initial}
            <span className="absolute -bottom-1 -right-1 h-3 w-3 rounded-full border-2 border-[var(--surface)] bg-emerald-400" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-medium leading-tight text-heading" style={FONT_DISPLAY}>{displayName}</p>
            <p className="mt-1 truncate text-[10px] leading-tight text-muted" style={FONT_MONO}>{displayEmail}</p>
          </div>
        </div>
        {onLogout && (
          <button
            onClick={onLogout}
            className="workspace-sidebar-logout mt-2.5 flex h-10 w-full items-center gap-3 rounded-xl px-3.5 text-[13px] font-medium text-muted transition-colors"
          >
            <LogOut size={17} />
            <span style={FONT_DISPLAY}>Sign out</span>
          </button>
        )}
      </div>
    </aside>
  );
}
