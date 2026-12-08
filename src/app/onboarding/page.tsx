"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowRight, Building2, KeyRound } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { useSaci } from "@/lib/data/saci-store";

const POSTOS = [
  "Cel",
  "Ten Cel",
  "Maj",
  "Cap",
  "1º Ten",
  "2º Ten",
  "Asp",
  "SO",
  "1S",
  "2S",
  "3S",
  "Servidor Civil",
];

export default function OnboardingPage() {
  const router = useRouter();
  const { refresh } = useSaci();
  const configured = isSupabaseConfigured();

  const [posto, setPosto] = useState("");
  const [nomeGuerra, setNomeGuerra] = useState("");
  const [nomeCompleto, setNomeCompleto] = useState("");
  const [mode, setMode] = useState<"join" | "create">("join");
  const [inviteCode, setInviteCode] = useState("");
  const [orgSigla, setOrgSigla] = useState("");
  const [orgNome, setOrgNome] = useState("");
  const [orgOds, setOrgOds] = useState("");
  const [orgCidade, setOrgCidade] = useState("");
  const [orgUf, setOrgUf] = useState("");
  const [loadStarterPack, setLoadStarterPack] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    if (!configured) {
      router.replace("/");
      return;
    }

    setSubmitting(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.rpc("complete_onboarding", {
        p_mode: mode,
        p_posto_graduacao: posto,
        p_nome_guerra: nomeGuerra.toUpperCase(),
        p_nome_completo: nomeCompleto || null,
        p_invite_code: mode === "join" ? inviteCode.trim().toUpperCase() : null,
        p_org_sigla: mode === "create" ? orgSigla.trim().toUpperCase() : null,
        p_org_nome: mode === "create" ? orgNome.trim() : null,
        p_org_ods: mode === "create" ? orgOds.trim() || "COMAER" : "COMAER",
        p_org_cidade: mode === "create" ? orgCidade.trim() || "Não informada" : "Não informada",
        p_org_uf: mode === "create" ? orgUf.trim().toUpperCase() || "BR" : "BR",
        p_load_starter_pack: loadStarterPack,
      });
      if (error) throw error;
      await refresh();
      router.replace("/");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Erro ao concluir cadastro da OM.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F1F4F7] p-4">
      <div className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-8 shadow-lg">
        <div className="flex items-center gap-3">
          <Image
            src="/logo-saci.svg"
            alt="SACI"
            width={50}
            height={36}
            className="h-9 w-auto"
            priority
          />
          <div>
            <h1 className="text-xl font-bold text-[#00277A]">
              Vincular Perfil e Organização Militar
            </h1>
            <p className="text-xs text-slate-500">
              Finalize seu acesso escolhendo uma OM existente ou criando uma nova.
            </p>
          </div>
        </div>

        {errorMsg && (
          <div className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} autoComplete="off" className="mt-6 space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="onb-posto" className="mb-1 block text-xs font-semibold text-slate-700">
                Posto / Grad.
              </label>
              <select
                id="onb-posto"
                required
                value={posto}
                onChange={(e) => setPosto(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-[#1867D2] focus:outline-none"
              >
                <option value="" disabled>
                  Selecione...
                </option>
                {POSTOS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="onb-nome-guerra" className="mb-1 block text-xs font-semibold text-slate-700">
                Nome de Guerra
              </label>
              <input
                id="onb-nome-guerra"
                type="text"
                required
                value={nomeGuerra}
                onChange={(e) => setNomeGuerra(e.target.value)}
                placeholder="Ex: SILVA"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm uppercase focus:border-[#1867D2] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="onb-nome-completo" className="mb-1 block text-xs font-semibold text-slate-700">
                Nome Completo
              </label>
              <input
                id="onb-nome-completo"
                type="text"
                value={nomeCompleto}
                onChange={(e) => setNomeCompleto(e.target.value)}
                placeholder="Opcional"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#1867D2] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setMode("join")}
              className={`flex flex-1 items-center justify-center gap-2 rounded-lg border py-2 text-xs font-semibold ${
                mode === "join"
                  ? "border-[#1867D2] bg-blue-50 text-[#1867D2]"
                  : "border-slate-200 text-slate-600"
              }`}
            >
              <KeyRound className="h-4 w-4" />
              Entrar por Código de Convite
            </button>
            <button
              type="button"
              onClick={() => setMode("create")}
              className={`flex flex-1 items-center justify-center gap-2 rounded-lg border py-2 text-xs font-semibold ${
                mode === "create"
                  ? "border-[#1867D2] bg-blue-50 text-[#1867D2]"
                  : "border-slate-200 text-slate-600"
              }`}
            >
              <Building2 className="h-4 w-4" />
              Criar Nova OM
            </button>
          </div>

          {mode === "join" ? (
            <div>
              <label htmlFor="onb-invite-code" className="mb-1 block text-xs font-semibold text-slate-700">
                Código da OM
              </label>
              <input
                id="onb-invite-code"
                name="saci_invite_code"
                type="text"
                required
                autoComplete="off"
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                placeholder="Informe o código de convite da OM"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold uppercase"
              />
            </div>
          ) : (
            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="grid gap-3 sm:grid-cols-3">
                <input
                  type="text"
                  required
                  value={orgSigla}
                  onChange={(e) => setOrgSigla(e.target.value.toUpperCase())}
                  placeholder="Sigla (ex: CINDACTA)"
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm uppercase"
                />
                <input
                  type="text"
                  required
                  value={orgNome}
                  onChange={(e) => setOrgNome(e.target.value)}
                  placeholder="Nome completo da OM"
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm sm:col-span-2"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <input
                  type="text"
                  value={orgOds}
                  onChange={(e) => setOrgOds(e.target.value)}
                  placeholder="ODS"
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={orgCidade}
                  onChange={(e) => setOrgCidade(e.target.value)}
                  placeholder="Cidade"
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  maxLength={2}
                  value={orgUf}
                  onChange={(e) => setOrgUf(e.target.value.toUpperCase())}
                  placeholder="UF"
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm uppercase"
                />
              </div>
              <label className="flex items-center gap-2 text-xs text-slate-700">
                <input
                  type="checkbox"
                  checked={loadStarterPack}
                  onChange={(e) => setLoadStarterPack(e.target.checked)}
                />
                Carregar modelos padrão FAB (anexos PCM, legislações e checklist)
              </label>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#1867D2] py-2.5 text-sm font-semibold text-white hover:bg-[#1455B0] disabled:opacity-60"
          >
            {submitting ? "Salvando..." : "Concluir e Abrir Dashboard"}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
