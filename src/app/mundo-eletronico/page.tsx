"use client";

import React, { useMemo, useState } from "react";
import { ExternalLink, Globe, Plus, Trash2 } from "lucide-react";
import { useSaci } from "@/lib/data/saci-store";
import { Modal } from "@/components/ui/Modal";

export default function MundoEletronicoPage() {
  const { data, upsertQuickLink, deleteQuickLink } = useSaci();
  const [modalOpen, setModalOpen] = useState(false);
  const [category, setCategory] = useState("Sistemas Corporativos");
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [description, setDescription] = useState("");

  const grouped = useMemo(() => {
    if (!data) return [];
    const map = new Map<string, typeof data.quickLinks>();
    data.quickLinks.forEach((lk) => {
      const list = map.get(lk.category) ?? [];
      list.push(lk);
      map.set(lk.category, list);
    });
    return Array.from(map.entries());
  }, [data]);

  if (!data) return null;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3.5 shadow-xs">
        <div>
          <h2 className="text-base font-bold text-slate-800">
            Mundo Eletrônico do ACI — {data.organization.sigla}
          </h2>
          <p className="text-xs text-slate-500">
            Atalhos rápidos para os sistemas operacionais da rotina (SILOMS, SIGADAER, TG, SIAFI, GPAER, SCDP, Portal OM e NGI).
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#00277A] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#001C59]"
        >
          <Plus className="h-4 w-4" />
          Adicionar Sistema
        </button>
      </div>

      <div className="space-y-5">
        {grouped.map(([cat, links]) => (
          <section key={cat} className="space-y-3">
            <h3 className="flex items-center gap-2 text-sm font-bold text-[#00277A]">
              <Globe className="h-4 w-4" />
              {cat}
            </h3>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {links.map((lk) => (
                <article
                  key={lk.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-blue-300"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-sm font-bold text-slate-800">{lk.name}</h4>
                      <button
                        type="button"
                        onClick={() => void deleteQuickLink(lk.id)}
                        className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    {lk.description && (
                      <p className="mt-1 text-xs text-slate-500">{lk.description}</p>
                    )}
                  </div>
                  <a
                    href={lk.url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-[#1867D2] transition hover:bg-[#1867D2] hover:text-white"
                  >
                    Acessar Sistema
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Adicionar Link ao Mundo Eletrônico"
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await upsertQuickLink({
              category: category.trim(),
              name: name.trim(),
              url: url.trim(),
              description: description.trim() || null,
            });
            setName("");
            setUrl("");
            setDescription("");
            setModalOpen(false);
          }}
          className="space-y-4"
        >
          <input
            type="text"
            required
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Categoria"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
          />
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nome do Sistema"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
          />
          <input
            type="url"
            required
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://..."
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
          />
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Descrição breve"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#00277A] px-4 py-2 text-xs font-semibold text-white"
            >
              Salvar Link
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
