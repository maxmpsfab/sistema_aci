"use client";

import React, { useState } from "react";
import {
  Building2,
  Calendar,
  Check,
  Copy,
  KeyRound,
  Plus,
  RefreshCw,
  RotateCcw,
  Shield,
  Trash2,
  Users,
} from "lucide-react";
import { useSaci } from "@/lib/data/saci-store";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { cn, formatDateBR } from "@/lib/utils";
import type { Holiday, UserRole } from "@/lib/types";

export default function ConfiguracoesPage() {
  const {
    data,
    updateOrganization,
    regenerateInviteCode,
    updateMemberRole,
    upsertSector,
    deleteSector,
    upsertHoliday,
    deleteHoliday,
    resetDemoData,
  } = useSaci();

  const configured = isSupabaseConfigured();
  const [copiedInvite, setCopiedInvite] = useState(false);
  const [orgNome, setOrgNome] = useState("");
  const [orgCidade, setOrgCidade] = useState("");
  const [newSecSigla, setNewSecSigla] = useState("");
  const [newSecNome, setNewSecNome] = useState("");
  const [newHolDate, setNewHolDate] = useState("");
  const [newHolName, setNewHolName] = useState("");
  const [newHolScope, setNewHolScope] = useState<Holiday["scope"]>("municipal");

  if (!data) return null;

  const isAdmin = data.profile.role === "aci_admin";

  function copyInvite() {
    void navigator.clipboard.writeText(data?.organization.invite_code ?? "");
    setCopiedInvite(true);
    setTimeout(() => setCopiedInvite(false), 2000);
  }

  return (
    <div className="space-y-5">
      {/* Organização Militar & Código de Convite */}
      <div className="grid gap-5 lg:grid-cols-12">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-6">
          <div className="flex items-center gap-2 text-[#00277A]">
            <Building2 className="h-5 w-5" />
            <h2 className="text-base font-bold text-slate-800">
              Organização Militar — {data.organization.sigla}
            </h2>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Dados institucionais e código de convite exclusivo para que seus auxiliares entrem nesta OM.
          </p>

          <div className="mt-4 rounded-xl border border-blue-200 bg-blue-50/60 p-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="flex items-center gap-1.5 text-xs font-bold text-[#00277A]">
                  <KeyRound className="h-4 w-4" /> Código de Convite da OM
                </p>
                <p className="mt-1 font-mono text-lg font-extrabold tracking-wider text-[#1867D2]">
                  {data.organization.invite_code}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={copyInvite}
                  className="inline-flex items-center gap-1 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-xs ring-1 ring-slate-200 hover:bg-slate-50"
                >
                  {copiedInvite ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" /> Copiado
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" /> Copiar
                    </>
                  )}
                </button>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => void regenerateInviteCode()}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#00277A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#001C59]"
                  >
                    <RefreshCw className="h-3.5 w-3.5" /> Gerar Novo
                  </button>
                )}
              </div>
            </div>
          </div>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await updateOrganization({
                ...(orgNome.trim() ? { nome: orgNome.trim() } : {}),
                ...(orgCidade.trim() ? { cidade: orgCidade.trim() } : {}),
              });
              setOrgNome("");
              setOrgCidade("");
            }}
            className="mt-4 space-y-3"
          >
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Nome da OM ({data.organization.nome})
              </label>
              <input
                type="text"
                value={orgNome}
                onChange={(e) => setOrgNome(e.target.value)}
                placeholder={data.organization.nome}
                disabled={!isAdmin}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs disabled:bg-slate-50"
              />
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={orgCidade}
                onChange={(e) => setOrgCidade(e.target.value)}
                placeholder={`Cidade atual: ${data.organization.cidade}/${data.organization.uf}`}
                disabled={!isAdmin}
                className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-xs disabled:bg-slate-50"
              />
              {isAdmin && (
                <button
                  type="submit"
                  className="rounded-lg bg-[#1867D2] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1455B0]"
                >
                  Atualizar OM
                </button>
              )}
            </div>
          </form>
        </section>

        {/* Equipe ACI da OM */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-[#00277A]">
              <Users className="h-5 w-5" />
              <h2 className="text-base font-bold text-slate-800">
                Equipe da ACI ({data.teamMembers.length})
              </h2>
            </div>
            {!configured && (
              <button
                type="button"
                onClick={resetDemoData}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 hover:bg-slate-50"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Restaurar Demo
              </button>
            )}
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Você e seus auxiliares compartilham os mesmos controles desta OM com isolamento total de outras OMs.
          </p>

          <div className="mt-4 divide-y divide-slate-100">
            {data.teamMembers.map((m) => (
              <div key={m.id} className="flex items-center justify-between gap-3 py-2.5">
                <div>
                  <p className="text-xs font-bold text-slate-800">
                    {m.posto_graduacao} {m.nome_guerra}
                  </p>
                  <p className="text-[11px] text-slate-500">{m.email}</p>
                </div>
                <select
                  aria-label={`Papel de ${m.nome_guerra}`}
                  disabled={!isAdmin || m.id === data.profile.id}
                  value={m.role}
                  onChange={(e) =>
                    void updateMemberRole(m.id, e.target.value as UserRole)
                  }
                  className={cn(
                    "rounded-lg border px-2.5 py-1 text-xs font-semibold",
                    m.role === "aci_admin"
                      ? "border-blue-200 bg-blue-50 text-[#00277A]"
                      : "border-slate-200 bg-slate-50 text-slate-700"
                  )}
                >
                  <option value="aci_admin">ACI Admin</option>
                  <option value="auxiliar">Auxiliar ACI</option>
                </select>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Setores & Feriados */}
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="text-sm font-bold text-slate-800">
            Setores da {data.organization.sigla} ({data.sectors.length})
          </h3>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!newSecSigla.trim() || !newSecNome.trim()) return;
              await upsertSector({
                sigla: newSecSigla.trim().toUpperCase(),
                nome: newSecNome.trim(),
              });
              setNewSecSigla("");
              setNewSecNome("");
            }}
            className="mt-3 flex gap-2"
          >
            <input
              type="text"
              required
              value={newSecSigla}
              onChange={(e) => setNewSecSigla(e.target.value.toUpperCase())}
              placeholder="Sigla"
              className="w-24 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs uppercase"
            />
            <input
              type="text"
              required
              value={newSecNome}
              onChange={(e) => setNewSecNome(e.target.value)}
              placeholder="Nome do Setor"
              className="flex-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-lg bg-[#1867D2] px-3 py-1.5 text-xs font-semibold text-white"
            >
              <Plus className="h-3.5 w-3.5" /> Add
            </button>
          </form>

          <div className="mt-3 max-h-72 divide-y divide-slate-100 overflow-y-auto">
            {data.sectors.map((s) => (
              <div key={s.id} className="flex items-center justify-between py-2 text-xs">
                <div>
                  <span className="font-bold text-[#00277A]">{s.sigla}</span>{" "}
                  <span className="text-slate-600">— {s.nome}</span>
                </div>
                <button
                  type="button"
                  onClick={() => void deleteSector(s.id)}
                  className="text-slate-400 hover:text-red-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="flex items-center gap-2 text-sm font-bold text-slate-800">
            <Calendar className="h-4 w-4 text-[#1867D2]" />
            Feriados para Cálculo de Dias Úteis ({data.holidays.length})
          </h3>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!newHolDate || !newHolName.trim()) return;
              await upsertHoliday({
                holiday_date: newHolDate,
                name: newHolName.trim(),
                scope: newHolScope,
              });
              setNewHolDate("");
              setNewHolName("");
            }}
            className="mt-3 flex flex-wrap gap-2"
          >
            <input
              type="date"
              required
              value={newHolDate}
              onChange={(e) => setNewHolDate(e.target.value)}
              className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
            />
            <input
              type="text"
              required
              value={newHolName}
              onChange={(e) => setNewHolName(e.target.value)}
              placeholder="Nome do Feriado"
              className="flex-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
            />
            <select
              value={newHolScope}
              onChange={(e) => setNewHolScope(e.target.value as Holiday["scope"])}
              className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs"
            >
              <option value="nacional">Nacional</option>
              <option value="estadual">Estadual</option>
              <option value="municipal">Municipal</option>
              <option value="om">OM</option>
            </select>
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-lg bg-[#1867D2] px-3 py-1.5 text-xs font-semibold text-white"
            >
              <Plus className="h-3.5 w-3.5" /> Add
            </button>
          </form>

          <div className="mt-3 max-h-72 divide-y divide-slate-100 overflow-y-auto">
            {data.holidays.map((h) => (
              <div key={h.id} className="flex items-center justify-between py-2 text-xs">
                <div>
                  <span className="font-semibold text-slate-800">
                    {formatDateBR(h.holiday_date)}
                  </span>{" "}
                  <span className="text-slate-600">— {h.name}</span>{" "}
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-500">
                    {h.scope}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => void deleteHoliday(h.id)}
                  className="text-slate-400 hover:text-red-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Guia de Conexão Supabase + Vercel */}
      <section className="rounded-xl border border-blue-200 bg-white p-5 shadow-xs">
        <h3 className="flex items-center gap-2 text-sm font-bold text-[#00277A]">
          <Shield className="h-4 w-4" />
          Integração Supabase (tgastymzihsiujmykmkc) & Deploy na Vercel
        </h3>
        <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-xs text-slate-600">
          <li>
            No painel do projeto Supabase <code>tgastymzihsiujmykmkc</code>, abra{" "}
            <strong>SQL Editor</strong> e execute na ordem{" "}
            <code>supabase/migrations/0001_initial_schema.sql</code> e{" "}
            <code>supabase/migrations/0002_seed_ipev_data.sql</code>.
          </li>
          <li>
            Em <strong>Authentication → Providers → Email</strong>, desmarque{" "}
            <strong>Confirm email</strong> para habilitar autenticação automática imediata ao criar conta.
          </li>
          <li>
            Na <strong>Vercel</strong> (ou no arquivo <code>.env.local</code>), configure{" "}
            <code>NEXT_PUBLIC_SUPABASE_URL=https://tgastymzihsiujmykmkc.supabase.co</code> e{" "}
            <code>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code> (Publishable Key do projeto).
          </li>
          <li>
            No primeiro cadastro de acesso ao <strong>IPEV</strong>, informe o código{" "}
            <code>IPEV-ACI-2026</code> (o primeiro usuário torna-se <strong>ACI Admin</strong> automaticamente).
          </li>
        </ol>
      </section>
    </div>
  );
}
