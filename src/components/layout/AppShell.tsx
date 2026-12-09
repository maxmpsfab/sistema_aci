"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  BookOpen,
  Building2,
  CalendarDays,
  CheckSquare,
  ChevronRight,
  ClipboardCheck,
  FileCheck2,
  Globe,
  Home,
  LogOut,
  Menu,
  PackageSearch,
  Search,
  Settings,
  ShieldAlert,
  Sparkles,
  X,
} from "lucide-react";
import { useSaci } from "@/lib/data/saci-store";
import { generateMonthlyObligations } from "@/lib/business-days";
import { cn, formatDateBR, getInitials } from "@/lib/utils";
import { isSupabaseConfigured } from "@/lib/supabase/config";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

const BREADCRUMB_MAP: Record<string, string> = {
  "/": "Início",
  "/tarefas": "Tarefas & Checklists",
  "/calendario": "Calendário Administrativo",
  "/pcm": "Prestação de Contas (PCM)",
  "/legislacoes": "Assuntos & Legislações",
  "/inventarios": "Inventários Analíticos",
  "/processos": "Processos & POPs",
  "/riscos": "Gestão de Riscos",
  "/mundo-eletronico": "Mundo Eletrônico",
  "/configuracoes": "Configurações da OM",
};

const BOTTOM_NAV: Array<{ label: string; href: string; icon: React.ComponentType<{ className?: string }> }> = [
  { label: "Início", href: "/", icon: Home },
  { label: "Tarefas", href: "/tarefas", icon: CheckSquare },
  { label: "Calendário", href: "/calendario", icon: CalendarDays },
  { label: "Legislações", href: "/legislacoes", icon: BookOpen },
];

const PUBLIC_SHELL_HIDDEN = ["/login", "/onboarding"];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data, loading, error, signOut, switchDemoOrganization } = useSaci();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [globalQuery, setGlobalQuery] = useState("");

  const hideShell = PUBLIC_SHELL_HIDDEN.some((p) => pathname.startsWith(p));

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
      if (e.key === "Escape") {
        setSearchOpen(false);
        setNotifOpen(false);
        setProfileOpen(false);
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Gaveta do celular: trava a rolagem do fundo enquanto aberta.
  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  const todayISO = useMemo(() => new Date().toISOString().slice(0, 10), []);

  const urgentTasks = useMemo(() => {
    if (!data) return [];
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;
    const monthly = generateMonthlyObligations(
      data.taskTemplates,
      year,
      month,
      data.holidays,
      data.taskInstances
    );
    const manual = data.taskInstances.filter(
      (t) => !t.template_id && t.status !== "cancelada"
    );
    const merged = [...monthly, ...manual];
    const inSevenDays = new Date(now.getTime() + 7 * 86400000).toISOString().slice(0, 10);

    return merged
      .filter((t) => t.status !== "concluida" && t.status !== "cancelada")
      .filter((t) => t.due_date <= inSevenDays)
      .sort((a, b) => a.due_date.localeCompare(b.due_date));
  }, [data]);

  const overdueCount = useMemo(
    () => urgentTasks.filter((t) => t.due_date < todayISO).length,
    [urgentTasks, todayISO]
  );

  const quickSearchResults = useMemo(() => {
    if (!data || !globalQuery.trim()) return [];
    const q = globalQuery.toLowerCase().trim();
    const hits: Array<{ type: string; label: string; sub: string; href: string }> = [];

    data.subjects
      .filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          (s.summary ?? "").toLowerCase().includes(q)
      )
      .slice(0, 4)
      .forEach((s) =>
        hits.push({
          type: "Assunto",
          label: s.name,
          sub: s.category,
          href: `/legislacoes?q=${encodeURIComponent(s.name)}&mode=subject`,
        })
      );

    data.legislations
      .filter(
        (l) =>
          l.code.toLowerCase().includes(q) ||
          l.title.toLowerCase().includes(q)
      )
      .slice(0, 4)
      .forEach((l) =>
        hits.push({
          type: "Legislação",
          label: l.code,
          sub: l.title,
          href: `/legislacoes?q=${encodeURIComponent(l.code)}&mode=legislation`,
        })
      );

    data.procedures
      .filter(
        (p) =>
          p.code.toLowerCase().includes(q) ||
          p.title.toLowerCase().includes(q)
      )
      .slice(0, 3)
      .forEach((p) =>
        hits.push({
          type: "POP",
          label: `${p.code} — ${p.title}`,
          sub: p.frequency,
          href: `/processos?tab=pops&q=${encodeURIComponent(p.code)}`,
        })
      );

    data.taskTemplates
      .filter((t) => t.title.toLowerCase().includes(q))
      .slice(0, 3)
      .forEach((t) =>
        hits.push({
          type: "Tarefa",
          label: t.title,
          sub: `${t.sector_sigla ?? "ACI"} • ${t.article_reference ?? ""}`,
          href: "/tarefas",
        })
      );

    return hits.slice(0, 10);
  }, [data, globalQuery]);

  if (hideShell) {
    return <>{children}</>;
  }

  const navItems: NavItem[] = [
    { label: "Início", href: "/", icon: Home },
    {
      label: "Tarefas & Checklists",
      href: "/tarefas",
      icon: CheckSquare,
      badge: urgentTasks.length > 0 ? urgentTasks.length : undefined,
    },
    { label: "Calendário Adm.", href: "/calendario", icon: CalendarDays },
    { label: "Prestação de Contas", href: "/pcm", icon: FileCheck2 },
    { label: "Assuntos & Legislações", href: "/legislacoes", icon: BookOpen },
    { label: "Inventários", href: "/inventarios", icon: PackageSearch },
    { label: "Processos (POPs)", href: "/processos", icon: ClipboardCheck },
    { label: "Gestão de Riscos", href: "/riscos", icon: ShieldAlert },
    { label: "Mundo Eletrônico", href: "/mundo-eletronico", icon: Globe },
    { label: "Configurações", href: "/configuracoes", icon: Settings },
  ];

  const pageTitle = BREADCRUMB_MAP[pathname] ?? "SACI";
  const org = data?.organization;
  const profile = data?.profile;
  const configured = isSupabaseConfigured();

  return (
    <div className="flex min-h-screen flex-col bg-[#F1F4F7]">
      {/* Topbar branca inspirada no COMPRAER */}
      <header className="sticky top-0 z-40 flex h-16 items-center justify-between gap-2 border-b border-slate-200 bg-white px-2 shadow-xs sm:px-4">
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-3">
          <button
            type="button"
            onClick={() => {
              if (window.innerWidth < 1024) {
                setMobileOpen((v) => !v);
              } else {
                setCollapsed((v) => !v);
              }
            }}
            aria-label="Alternar menu lateral"
            aria-expanded={mobileOpen}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-600 transition hover:bg-slate-100"
          >
            <Menu className="h-5 w-5" />
          </button>

          <Link href="/" className="flex min-w-0 items-center gap-2 sm:gap-2.5">
            <span className="text-xl font-extrabold tracking-wide text-[#1867D2]">
              SACI
            </span>
            <Image
              src="/logo-saci.svg"
              alt="Emblema SACI"
              width={46}
              height={32}
              className="hidden h-8 w-auto object-contain sm:block"
              priority
            />
            <span className="hidden border-l border-slate-200 pl-2.5 text-xs font-medium text-slate-500 sm:inline">
              Assessoria de Controle Interno
            </span>
          </Link>
        </div>

        {/* Busca rápida + Indicadores direita */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-3">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Buscar"
            className="flex h-10 w-10 items-center justify-center rounded-full text-slate-600 transition hover:bg-slate-100 md:hidden"
          >
            <Search className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="hidden items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-500 transition hover:border-slate-300 hover:bg-white md:flex"
          >
            <Search className="h-3.5 w-3.5 text-slate-400" />
            <span>Buscar assunto, legislação ou tarefa...</span>
            <kbd className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-400">
              Ctrl+K
            </kbd>
          </button>

          {/* OM Pill (igual ao IPEV + prédio da referência) */}
          <div className="relative">
            {!configured && data?.availableOrganizations && data.availableOrganizations.length > 1 ? (
              <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-xs font-semibold text-slate-700 sm:px-2.5">
                <Building2 className="hidden h-3.5 w-3.5 text-[#00277A] min-[400px]:block" />
                <select
                  aria-label="Trocar Organização Militar (Demonstração)"
                  value={org?.sigla ?? "IPEV"}
                  onChange={(e) => switchDemoOrganization(e.target.value)}
                  data-compact
                  className="bg-transparent font-semibold text-slate-700 focus:outline-none"
                >
                  {data.availableOrganizations.map((o) => (
                    <option key={o.sigla} value={o.sigla}>
                      {o.sigla}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <Link
                href="/configuracoes"
                className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 sm:px-3"
                title={org?.nome ?? "Organização Militar"}
              >
                <span>{org?.sigla ?? "OM"}</span>
                <Building2 className="h-3.5 w-3.5 text-slate-500" />
              </Link>
            )}
          </div>

          {/* Sino de Notificações */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setNotifOpen((v) => !v);
                setProfileOpen(false);
              }}
              aria-label="Alertas de prazos"
              className="relative flex h-10 w-10 items-center justify-center rounded-full text-slate-600 transition hover:bg-slate-100"
            >
              <Bell className="h-5 w-5" />
              {urgentTasks.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#1867D2] px-1 text-[10px] font-bold text-white shadow-xs">
                  {urgentTasks.length}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="fixed inset-x-2 top-[4.25rem] z-50 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl sm:absolute sm:inset-x-auto sm:top-auto sm:right-0 sm:mt-2 sm:w-96">
                <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-4 py-3">
                  <div>
                    <p className="text-xs font-semibold text-slate-800">
                      Prazos Próximos e Atrasados
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {overdueCount > 0
                        ? `${overdueCount} atrasada(s) • `
                        : ""}
                      {urgentTasks.length} nos próximos 7 dias
                    </p>
                  </div>
                  <Link
                    href="/tarefas"
                    onClick={() => setNotifOpen(false)}
                    className="text-xs font-semibold text-[#1867D2] hover:underline"
                  >
                    Ver todas
                  </Link>
                </div>
                <div className="max-h-[60dvh] divide-y divide-slate-100 overflow-y-auto sm:max-h-80">
                  {urgentTasks.length === 0 ? (
                    <div className="px-4 py-6 text-center text-xs text-slate-500">
                      Nenhuma obrigação pendente nos próximos 7 dias.
                    </div>
                  ) : (
                    urgentTasks.slice(0, 8).map((t) => {
                      const isOverdue = t.due_date < todayISO;
                      const isToday = t.due_date === todayISO;
                      return (
                        <Link
                          key={t.period_key ?? t.id}
                          href="/tarefas"
                          onClick={() => setNotifOpen(false)}
                          className="flex items-start justify-between gap-3 px-4 py-3 transition hover:bg-slate-50"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-xs font-medium text-slate-800">
                              {t.title}
                            </p>
                            <p className="mt-0.5 text-[11px] text-slate-500">
                              {t.sector_sigla ?? "ACI"} • {t.article_reference ?? "Rotina"}
                            </p>
                          </div>
                          <span
                            className={cn(
                              "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold",
                              isOverdue
                                ? "bg-red-100 text-red-700"
                                : isToday
                                  ? "bg-amber-100 text-amber-700"
                                  : "bg-blue-100 text-[#1867D2]"
                            )}
                          >
                            {isToday ? "Hoje" : formatDateBR(t.due_date)}
                          </span>
                        </Link>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Perfil do Usuário */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setProfileOpen((v) => !v);
                setNotifOpen(false);
              }}
              className="flex items-center gap-2 rounded-lg py-1 pr-1 pl-2 transition hover:bg-slate-100"
            >
              <span className="hidden text-xs font-semibold uppercase tracking-wide text-slate-700 sm:inline">
                {profile
                  ? `${profile.posto_graduacao} ${profile.nome_guerra}`
                  : "ACI"}
              </span>
              <div className="relative flex h-9 w-9 items-center justify-center rounded-full bg-[#00277A] text-xs font-bold text-white shadow-xs">
                {profile
                  ? getInitials(profile.posto_graduacao, profile.nome_guerra)
                  : "AC"}
                <span className="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
              </div>
            </button>

            {profileOpen && (
              <div className="fixed right-2 top-[4.25rem] z-50 w-64 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl sm:absolute sm:top-auto sm:right-0 sm:mt-2">
                <div className="border-b border-slate-100 px-4 py-3">
                  <p className="text-xs font-bold text-slate-800">
                    {profile
                      ? `${profile.posto_graduacao} ${profile.nome_guerra}`
                      : "Usuário"}
                  </p>
                  <p className="truncate text-[11px] text-slate-500">
                    {profile?.email ?? ""}
                  </p>
                  <div className="mt-1.5 flex items-center gap-1.5">
                    <span className="rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold text-[#00277A]">
                      {org?.sigla ?? "OM"}
                    </span>
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                      {profile?.role === "aci_admin" ? "ACI Admin" : "Auxiliar ACI"}
                    </span>
                  </div>
                </div>
                <div className="p-1.5">
                  <Link
                    href="/configuracoes"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                  >
                    <Settings className="h-4 w-4 text-slate-500" />
                    Configurações & Equipe
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      void signOut();
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-xs font-medium text-red-600 hover:bg-red-50"
                  >
                    <LogOut className="h-4 w-4" />
                    {configured ? "Sair da conta" : "Tela de Login"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Corpo com Sidebar Azul Marinho + Conteúdo */}
      <div className="flex flex-1">
        {/* Overlay Mobile */}
        {mobileOpen && (
          <div
            className="fixed inset-0 top-16 z-30 bg-slate-900/50 backdrop-blur-[1px] lg:hidden"
            aria-hidden="true"
            onClick={() => setMobileOpen(false)}
          />
        )}

        {/* Sidebar #00277A */}
        <aside
          className={cn(
            "fixed top-16 bottom-0 left-0 z-30 flex w-[min(18rem,85vw)] flex-col bg-[#00277A] pb-[env(safe-area-inset-bottom)] text-white shadow-2xl transition-all duration-200 lg:sticky lg:h-[calc(100dvh-4rem)] lg:translate-x-0 lg:pb-0 lg:shadow-none",
            collapsed ? "lg:w-[72px]" : "lg:w-64",
            mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
          )}
        >
          <nav className="flex-1 space-y-1 overflow-y-auto px-2.5 py-4">
            {navItems.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  title={collapsed ? item.label : undefined}
                  className={cn(
                    "group flex min-h-11 items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition lg:min-h-0 lg:text-[13px]",
                    active
                      ? "bg-[#84A0F8] text-white shadow-xs"
                      : "text-blue-100/90 hover:bg-white/10 hover:text-white"
                  )}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <Icon className="h-[18px] w-[18px] shrink-0" />
                    {!collapsed && (
                      <span className="truncate">{item.label}</span>
                    )}
                  </div>
                  {!collapsed && item.badge !== undefined ? (
                    <span
                      className={cn(
                        "ml-2 rounded-full px-1.5 py-0.5 text-[10px] font-bold",
                        active
                          ? "bg-white/25 text-white"
                          : "bg-[#1867D2] text-white"
                      )}
                    >
                      {item.badge}
                    </span>
                  ) : !collapsed ? (
                    <ChevronRight
                      className={cn(
                        "h-3.5 w-3.5 shrink-0 opacity-60 transition",
                        active ? "opacity-100" : "group-hover:translate-x-0.5"
                      )}
                    />
                  ) : null}
                </Link>
              );
            })}
          </nav>

          {!collapsed && (
            <div className="border-t border-white/10 p-3 text-[11px] text-blue-200/80">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-white">
                  {org?.sigla ?? "SACI"}
                </span>
                <span>{org?.ods ?? "COMAER"}</span>
              </div>
              <p className="mt-0.5 truncate text-[10px] text-blue-200/70">
                {org?.nome ?? "Controle Interno Multi-OM"}
              </p>
            </div>
          )}
        </aside>

        {/* Área Principal */}
        <main className="min-w-0 flex-1">
          {/* Banner discreto caso esteja em modo demonstração local */}
          {!configured && (
            <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 border-b border-blue-200 bg-blue-50/90 px-4 py-2 text-xs text-[#00277A] sm:px-6">
              <div className="flex items-center gap-2">
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#1867D2]" />
                <span>
                  <strong>Modo Demonstração Local (Multi-OM)</strong>
                  <span className="sm:hidden"> · {org?.sigla}</span>
                  <span className="hidden sm:inline">: dados do{" "}
                  <strong>{org?.sigla}</strong> carregados localmente. Para conectar ao
                  Supabase (<code className="rounded bg-white px-1 py-0.5 text-[11px]">tgastymzihsiujmykmkc</code>), defina as chaves em{" "}
                  <code className="rounded bg-white px-1 py-0.5 text-[11px]">.env.local</code> / Vercel.</span>
                </span>
              </div>
              <Link
                href="/configuracoes"
                className="font-semibold text-[#1867D2] underline-offset-2 hover:underline"
              >
                Ver instruções
              </Link>
            </div>
          )}

          {/* Header da página + Breadcrumb (igual ao image.png) */}
          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 px-4 pt-4 pb-3 sm:px-6 sm:pt-5">
            <h1 className="text-xl font-normal tracking-tight text-slate-800 sm:text-2xl">
              {pageTitle}
            </h1>
            <nav aria-label="Breadcrumb" className="hidden text-xs text-slate-400 sm:block">
              <Link href="/" className="hover:text-[#1867D2]">
                Início
              </Link>
              {pathname !== "/" && (
                <>
                  <span className="mx-1.5">/</span>
                  <span className="text-slate-600">{pageTitle}</span>
                </>
              )}
            </nav>
          </div>

          {/* Conteúdo */}
          <div className="px-3 pb-[calc(5.5rem+env(safe-area-inset-bottom))] sm:px-6 lg:pb-8">
            {error && (
              <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                <strong>Atenção:</strong> {error}
              </div>
            )}

            {loading && !data ? (
              <div className="rounded-xl border border-slate-200 bg-white p-12 text-center shadow-xs">
                <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-[#1867D2]" />
                <p className="mt-3 text-sm font-medium text-slate-600">
                  Carregando dados da Assessoria de Controle Interno...
                </p>
              </div>
            ) : (
              children
            )}
          </div>
        </main>
      </div>

      {/* Barra inferior (celular/tablet) */}
      <nav
        aria-label="Navegação principal"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-2px_8px_rgba(15,23,42,0.06)] backdrop-blur lg:hidden"
      >
        <ul className="mx-auto grid max-w-lg grid-cols-5">
          {BOTTOM_NAV.map((item) => {
            const active =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            const Icon = item.icon;
            const badge = item.href === "/tarefas" && urgentTasks.length > 0 ? urgentTasks.length : undefined;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative flex h-16 flex-col items-center justify-center gap-1 text-[10px] font-semibold transition",
                    active ? "text-[#1867D2]" : "text-slate-500 active:text-slate-800"
                  )}
                >
                  <span className="relative">
                    <Icon className="h-[22px] w-[22px]" />
                    {badge !== undefined && (
                      <span className="absolute -top-1.5 -right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#1867D2] px-1 text-[9px] font-bold text-white">
                        {badge > 99 ? "99+" : badge}
                      </span>
                    )}
                  </span>
                  {item.label}
                  {active && <span className="absolute top-0 h-0.5 w-8 rounded-full bg-[#1867D2]" />}
                </Link>
              </li>
            );
          })}
          <li>
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Abrir menu completo"
              aria-expanded={mobileOpen}
              className={cn(
                "flex h-16 w-full flex-col items-center justify-center gap-1 text-[10px] font-semibold transition",
                mobileOpen ? "text-[#1867D2]" : "text-slate-500 active:text-slate-800"
              )}
            >
              {mobileOpen ? <X className="h-[22px] w-[22px]" /> : <Menu className="h-[22px] w-[22px]" />}
              Menu
            </button>
          </li>
        </ul>
      </nav>

      {/* Modal Busca Global (Ctrl+K) */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-slate-900/50 p-2 pt-3 backdrop-blur-[2px] sm:p-4 sm:pt-20"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setSearchOpen(false);
          }}
        >
          <div className="w-full max-w-xl overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center border-b border-slate-100 px-4">
              <Search className="h-4 w-4 text-slate-400" />
              <input
                autoFocus
                type="text"
                value={globalQuery}
                onChange={(e) => setGlobalQuery(e.target.value)}
                placeholder="Pesquisar assunto, legislação (ex: ICA 179-1), POP ou tarefa..."
                className="w-full px-3 py-3.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Fechar busca"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="max-h-[70dvh] divide-y divide-slate-100 overflow-y-auto sm:max-h-80">
              {!globalQuery.trim() ? (
                <div className="p-4 text-xs text-slate-500">
                  Digite um termo para pesquisar em <strong>Assuntos</strong>,{" "}
                  <strong>Legislações</strong>, <strong>POPs</strong> e{" "}
                  <strong>Tarefas</strong> da sua OM.
                </div>
              ) : quickSearchResults.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-500">
                  Nenhum resultado para &ldquo;{globalQuery}&rdquo;.
                </div>
              ) : (
                quickSearchResults.map((hit, i) => (
                  <button
                    key={`${hit.type}-${i}`}
                    type="button"
                    onClick={() => {
                      setSearchOpen(false);
                      setGlobalQuery("");
                      router.push(hit.href);
                    }}
                    className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-slate-50"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-slate-800">
                        {hit.label}
                      </p>
                      <p className="truncate text-[11px] text-slate-500">
                        {hit.sub}
                      </p>
                    </div>
                    <span className="shrink-0 rounded bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-[#1867D2]">
                      {hit.type}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
