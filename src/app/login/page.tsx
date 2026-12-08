"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Building2,
  CheckCircle2,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck,
  UserPlus,
} from "lucide-react";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/client";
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

export default function LoginPage() {
  const router = useRouter();
  const { refresh } = useSaci();
  const configured = isSupabaseConfigured();

  const [tab, setTab] = useState<"login" | "signup">("login");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [posto, setPosto] = useState("");
  const [nomeGuerra, setNomeGuerra] = useState("");
  const [nomeCompleto, setNomeCompleto] = useState("");

  const [omMode, setOmMode] = useState<"join" | "create">("join");
  const [inviteCode, setInviteCode] = useState("");
  const [orgSigla, setOrgSigla] = useState("");
  const [orgNome, setOrgNome] = useState("");
  const [orgOds, setOrgOds] = useState("");
  const [orgCidade, setOrgCidade] = useState("");
  const [orgUf, setOrgUf] = useState("");
  const [loadStarterPack, setLoadStarterPack] = useState(true);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmEmailWarning, setConfirmEmailWarning] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setConfirmEmailWarning(false);

    if (!configured) {
      router.push("/");
      return;
    }

    setSubmitting(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: loginEmail.trim(),
        password: loginPassword,
      });
      if (error) throw error;
      await refresh();
      router.replace("/");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Erro ao autenticar.";
      setErrorMsg(msg);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setConfirmEmailWarning(false);

    if (!configured) {
      router.push("/");
      return;
    }

    setSubmitting(true);
    try {
      const supabase = createClient();
      const { data: signUpData, error: signUpErr } = await supabase.auth.signUp({
        email: signupEmail.trim(),
        password: signupPassword,
        options: {
          data: {
            posto_graduacao: posto,
            nome_guerra: nomeGuerra.toUpperCase(),
          },
        },
      });
      if (signUpErr) throw signUpErr;

      // Quando Confirm Email esta desativado no Supabase, signUp ja retorna sessao ativa
      if (!signUpData.session) {
        setConfirmEmailWarning(true);
        setSubmitting(false);
        return;
      }

      const { error: rpcErr } = await supabase.rpc("complete_onboarding", {
        p_mode: omMode,
        p_posto_graduacao: posto,
        p_nome_guerra: nomeGuerra.toUpperCase(),
        p_nome_completo: nomeCompleto || null,
        p_invite_code: omMode === "join" ? inviteCode.trim().toUpperCase() : null,
        p_org_sigla: omMode === "create" ? orgSigla.trim().toUpperCase() : null,
        p_org_nome: omMode === "create" ? orgNome.trim() : null,
        p_org_ods: omMode === "create" ? orgOds.trim() || "COMAER" : "COMAER",
        p_org_cidade: omMode === "create" ? orgCidade.trim() || "Não informada" : "Não informada",
        p_org_uf: omMode === "create" ? orgUf.trim().toUpperCase() || "BR" : "BR",
        p_load_starter_pack: loadStarterPack,
      });

      if (rpcErr) {
        // Usuario autenticado mas onboarding falhou (ex: codigo invalido) -> exibe erro
        setErrorMsg(rpcErr.message);
        setSubmitting(false);
        return;
      }

      await refresh();
      router.replace("/");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Erro ao criar conta.";
      setErrorMsg(msg);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F1F4F7] px-4 py-8">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl lg:grid-cols-5">
        {/* Painel Institucional Azul Marinho */}
        <div className="flex flex-col justify-between bg-[#00277A] p-8 text-white lg:col-span-2">
          <div>
            <div className="inline-flex items-center gap-3 rounded-xl bg-white px-4 py-2.5 shadow-sm">
              <span className="text-xl font-extrabold tracking-wide text-[#1867D2]">
                SACI
              </span>
              <Image
                src="/logo-saci.svg"
                alt="Logo SACI"
                width={46}
                height={32}
                className="h-8 w-auto object-contain"
                priority
              />
            </div>

            <h1 className="mt-6 text-2xl font-bold leading-snug">
              Sistema da Assessoria de Controle Interno
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-blue-100/90">
              Plataforma Multi-OM para controle de tarefas, prazos em dias úteis,
              Prestação de Contas Mensal (PCM), legislação e gestão de riscos.
            </p>
          </div>

          <div className="mt-8 space-y-3 text-xs text-blue-100/90">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#84A0F8]" />
              <span>Acesso imediato sem confirmação de e-mail</span>
            </div>
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#84A0F8]" />
              <span>Isolamento completo por Organização Militar (OM)</span>
            </div>
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#84A0F8]" />
              <span>Base normativa integrada com busca por Assunto e Legislação</span>
            </div>
          </div>
        </div>

        {/* Formulário */}
        <div className="p-6 sm:p-8 lg:col-span-3">
          {!configured && (
            <div className="mb-5 rounded-xl border border-blue-200 bg-blue-50 p-4 text-xs text-[#00277A]">
              <p className="font-semibold">Ambiente em Modo Demonstração Local</p>
              <p className="mt-1 text-slate-600">
                As variáveis do Supabase ainda não foram configuradas neste ambiente.
                Você pode entrar diretamente para testar todos os módulos com os dados reais do IPEV.
              </p>
              <button
                type="button"
                onClick={() => router.push("/")}
                className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[#1867D2] px-4 py-2 font-semibold text-white transition hover:bg-[#1455B0]"
              >
                Acessar Sistema (Modo Demonstração)
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {/* Abas Entrar / Criar Conta */}
          <div className="flex rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => {
                setTab("login");
                setErrorMsg(null);
                setConfirmEmailWarning(false);
              }}
              className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition ${
                tab === "login"
                  ? "bg-white text-[#00277A] shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <ShieldCheck className="h-4 w-4" />
              Entrar
            </button>
            <button
              type="button"
              onClick={() => {
                setTab("signup");
                setSignupEmail("");
                setSignupPassword("");
                setErrorMsg(null);
                setConfirmEmailWarning(false);
              }}
              className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition ${
                tab === "signup"
                  ? "bg-white text-[#00277A] shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <UserPlus className="h-4 w-4" />
              Criar Conta (Auto-Login)
            </button>
          </div>

          {errorMsg && (
            <div className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {confirmEmailWarning && (
            <div className="mt-4 rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">
              <p className="font-semibold">
                Confirmação de e-mail ainda está ativa no painel do Supabase!
              </p>
              <p className="mt-1">
                Para autenticar automaticamente ao criar conta sem confirmar e-mail, acesse{" "}
                <strong>Authentication → Providers → Email</strong> no projeto Supabase{" "}
                <code>tgastymzihsiujmykmkc</code> e desative a opção{" "}
                <strong>Confirm email</strong>.
              </p>
            </div>
          )}

          {tab === "login" ? (
            <form key="login-form" onSubmit={handleLogin} className="mt-6 space-y-4">
              <div>
                <label htmlFor="login-email" className="mb-1.5 block text-xs font-semibold text-slate-700">
                  E-mail institucional
                </label>
                <div className="relative">
                  <Mail className="absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
                  <input
                    id="login-email"
                    name="login_email"
                    type="email"
                    autoComplete="email"
                    required={configured}
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="seu.nome@fab.mil.br"
                    className="w-full rounded-lg border border-slate-200 py-2 pr-3 pl-9 text-sm text-slate-800 focus:border-[#1867D2] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="login-password" className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Senha
                </label>
                <div className="relative">
                  <Lock className="absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
                  <input
                    id="login-password"
                    name="login_password"
                    type="password"
                    autoComplete="current-password"
                    required={configured}
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-lg border border-slate-200 py-2 pr-3 pl-9 text-sm text-slate-800 focus:border-[#1867D2] focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#1867D2] py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#1455B0] disabled:opacity-60"
              >
                {submitting ? "Autenticando..." : "Entrar no SACI"}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          ) : (
            <form key="signup-form" onSubmit={handleSignup} autoComplete="off" className="mt-5 space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="signup-email" className="mb-1 block text-xs font-semibold text-slate-700">
                    E-mail
                  </label>
                  <input
                    id="signup-email"
                    name="saci_new_email"
                    type="email"
                    autoComplete="off"
                    required
                    value={signupEmail}
                    onChange={(e) => setSignupEmail(e.target.value)}
                    placeholder="seu.nome@fab.mil.br"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#1867D2] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="signup-password" className="mb-1 block text-xs font-semibold text-slate-700">
                    Senha (mín. 6 caracteres)
                  </label>
                  <input
                    id="signup-password"
                    name="saci_new_password"
                    type="password"
                    autoComplete="new-password"
                    required
                    minLength={6}
                    value={signupPassword}
                    onChange={(e) => setSignupPassword(e.target.value)}
                    placeholder="Mínimo 6 caracteres"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#1867D2] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label htmlFor="signup-posto" className="mb-1 block text-xs font-semibold text-slate-700">
                    Posto / Grad.
                  </label>
                  <select
                    id="signup-posto"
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
                  <label htmlFor="signup-nome-guerra" className="mb-1 block text-xs font-semibold text-slate-700">
                    Nome de Guerra
                  </label>
                  <input
                    id="signup-nome-guerra"
                    type="text"
                    required
                    value={nomeGuerra}
                    onChange={(e) => setNomeGuerra(e.target.value)}
                    placeholder="Ex: SILVA"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm uppercase focus:border-[#1867D2] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="signup-nome-completo" className="mb-1 block text-xs font-semibold text-slate-700">
                    Nome Completo
                  </label>
                  <input
                    id="signup-nome-completo"
                    type="text"
                    value={nomeCompleto}
                    onChange={(e) => setNomeCompleto(e.target.value)}
                    placeholder="Opcional"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#1867D2] focus:outline-none"
                  />
                </div>
              </div>

              {/* Vínculo Multi-OM */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <p className="mb-2 text-xs font-bold text-[#00277A]">
                  Organização Militar (OM)
                </p>
                <div className="mb-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setOmMode("join")}
                    className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                      omMode === "join"
                        ? "border-[#1867D2] bg-blue-50 text-[#1867D2]"
                        : "border-slate-200 bg-white text-slate-600"
                    }`}
                  >
                    <KeyRound className="h-3.5 w-3.5" />
                    Entrar em OM existente
                  </button>
                  <button
                    type="button"
                    onClick={() => setOmMode("create")}
                    className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                      omMode === "create"
                        ? "border-[#1867D2] bg-blue-50 text-[#1867D2]"
                        : "border-slate-200 bg-white text-slate-600"
                    }`}
                  >
                    <Building2 className="h-3.5 w-3.5" />
                    Cadastrar nova OM
                  </button>
                </div>

                {omMode === "join" ? (
                  <div>
                    <label htmlFor="signup-invite-code" className="mb-1 block text-xs font-medium text-slate-700">
                      Código de Convite da OM
                    </label>
                    <input
                      id="signup-invite-code"
                      name="saci_invite_code"
                      type="text"
                      autoComplete="off"
                      required
                      value={inviteCode}
                      onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                      placeholder="Informe o código de convite da OM"
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold uppercase tracking-wider focus:border-[#1867D2] focus:outline-none"
                    />
                    <p className="mt-1 text-[11px] text-slate-500">
                      Solicite o código de convite ao Agente de Controle Interno (ACI) da sua OM.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    <div className="grid gap-2 sm:grid-cols-3">
                      <div>
                        <label className="mb-1 block text-[11px] font-medium text-slate-700">
                          Sigla da OM
                        </label>
                        <input
                          type="text"
                          required
                          value={orgSigla}
                          onChange={(e) => setOrgSigla(e.target.value.toUpperCase())}
                          placeholder="Ex: GAP-SJ"
                          className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm uppercase focus:border-[#1867D2] focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="mb-1 block text-[11px] font-medium text-slate-700">
                          Nome da OM
                        </label>
                        <input
                          type="text"
                          required
                          value={orgNome}
                          onChange={(e) => setOrgNome(e.target.value)}
                          placeholder="Ex: Grupamento de Apoio..."
                          className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm focus:border-[#1867D2] focus:outline-none"
                        />
                      </div>
                    </div>
                    <div className="grid gap-2 sm:grid-cols-3">
                      <input
                        type="text"
                        value={orgOds}
                        onChange={(e) => setOrgOds(e.target.value)}
                        placeholder="ODS (ex: DCTA)"
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:border-[#1867D2] focus:outline-none"
                      />
                      <input
                        type="text"
                        value={orgCidade}
                        onChange={(e) => setOrgCidade(e.target.value)}
                        placeholder="Cidade"
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:border-[#1867D2] focus:outline-none"
                      />
                      <input
                        type="text"
                        maxLength={2}
                        value={orgUf}
                        onChange={(e) => setOrgUf(e.target.value.toUpperCase())}
                        placeholder="UF"
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs uppercase focus:border-[#1867D2] focus:outline-none"
                      />
                    </div>
                    <label className="flex items-center gap-2 text-xs text-slate-700">
                      <input
                        type="checkbox"
                        checked={loadStarterPack}
                        onChange={(e) => setLoadStarterPack(e.target.checked)}
                        className="rounded border-slate-300 text-[#1867D2]"
                      />
                      Carregar pacote inicial padrão FAB (ICA 179-1, MCA 172-3, anexos PCM e feriados)
                    </label>
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#00277A] py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#001C59] disabled:opacity-60"
              >
                {submitting ? "Criando conta e entrando..." : "Criar Conta e Entrar Automaticamente"}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
