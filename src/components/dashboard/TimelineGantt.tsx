"use client";

import React, { useMemo, useState } from "react";
import { Home, Search, ZoomIn, ZoomOut } from "lucide-react";
import { Pagination } from "@/components/ui/Pagination";
import type { TaskInstance } from "@/lib/types";
import { diffDaysISO } from "@/lib/business-days";
import { cn, formatShortDateBR, MONTH_SHORT_PT } from "@/lib/utils";

interface TimelineGanttProps {
  tasks: TaskInstance[];
  rangeStartISO: string;
  rangeEndISO: string;
  todayISO: string;
  onSelectTask?: (task: TaskInstance) => void;
  title?: string;
}

export function TimelineGantt({
  tasks,
  rangeStartISO,
  rangeEndISO,
  todayISO,
  onSelectTask,
  title = "Cronograma de Obrigações e Prazos",
}: TimelineGanttProps) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [hoveredTask, setHoveredTask] = useState<TaskInstance | null>(null);
  const [filterText, setFilterText] = useState("");
  const [compactMode, setCompactMode] = useState(false);

  const filtered = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    const list = q
      ? tasks.filter(
          (t) =>
            t.title.toLowerCase().includes(q) ||
            (t.sector_sigla ?? "").toLowerCase().includes(q) ||
            (t.destination ?? "").toLowerCase().includes(q)
        )
      : tasks;
    return [...list].sort((a, b) => a.due_date.localeCompare(b.due_date));
  }, [tasks, filterText]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const totalSpanDays = Math.max(1, diffDaysISO(rangeStartISO, rangeEndISO));

  // Gera marcadores de eixo X iguais ao estilo da referencia (ex: 5-7 marcos)
  const ticks = useMemo(() => {
    const count = 7;
    const arr: Array<{ label: string; pct: number }> = [];
    for (let i = 0; i <= count; i++) {
      const dayOffset = Math.round((totalSpanDays * i) / count);
      const dt = new Date(
        Date.UTC(
          Number(rangeStartISO.slice(0, 4)),
          Number(rangeStartISO.slice(5, 7)) - 1,
          Number(rangeStartISO.slice(8, 10)) + dayOffset
        )
      );
      const dd = String(dt.getUTCDate()).padStart(2, "0");
      const mShort = MONTH_SHORT_PT[dt.getUTCMonth()] ?? "";
      arr.push({
        label: `${dd} ${mShort.charAt(0) + mShort.slice(1).toLowerCase()}`,
        pct: (i / count) * 100,
      });
    }
    return arr;
  }, [rangeStartISO, totalSpanDays]);

  const todayPct = useMemo(() => {
    const d = diffDaysISO(rangeStartISO, todayISO);
    const pct = (d / totalSpanDays) * 100;
    if (pct < 0 || pct > 100) return null;
    return pct;
  }, [rangeStartISO, todayISO, totalSpanDays]);

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
      {/* Cabeçalho do card + barra de ferramentas à direita (espelhando image.png) */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h2 className="text-base font-bold text-slate-800">{title}</h2>
          <div className="hidden items-center gap-3 text-[11px] text-slate-500 md:flex">
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-xs bg-[#26A0FC]" /> No prazo
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-xs bg-[#4F9CEA]" /> Em andamento
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-xs bg-emerald-500" /> Concluída
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-xs bg-red-500" /> Atrasada
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute top-2 left-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={filterText}
              onChange={(e) => {
                setFilterText(e.target.value);
                setPage(1);
              }}
              placeholder="Filtrar barra..."
              className="h-7.5 w-36 rounded-md border border-slate-200 bg-slate-50 pr-2 pl-7.5 text-xs text-slate-700 focus:border-[#1867D2] focus:bg-white focus:outline-none sm:w-44"
            />
          </div>

          <div className="flex items-center gap-1 text-slate-500">
            <button
              type="button"
              onClick={() => setCompactMode(false)}
              title="Expandir altura das barras"
              className="rounded p-1 hover:bg-slate-100 hover:text-[#1867D2]"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setCompactMode(true)}
              title="Compactar barras"
              className="rounded p-1 hover:bg-slate-100 hover:text-[#1867D2]"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setFilterText("");
                setPage(1);
                setCompactMode(false);
              }}
              title="Redefinir visualização"
              className="rounded p-1 hover:bg-slate-100 hover:text-[#1867D2]"
            >
              <Home className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Área das barras do cronograma */}
      <div className="relative overflow-x-auto pt-5 pb-2">
        <div className="min-w-[680px]">
          <div className="relative rounded-lg border border-slate-100 bg-slate-50/40">
            {/* Linha vertical de Hoje */}
            {todayPct !== null && (
              <div
                style={{ left: `calc(210px + (100% - 210px) * ${todayPct / 100})` }}
                className="pointer-events-none absolute top-0 bottom-0 z-10 w-[2px] bg-amber-500/80"
                title={`Hoje: ${formatShortDateBR(todayISO)}`}
              >
                <span className="absolute -top-4.5 -translate-x-1/2 whitespace-nowrap rounded bg-amber-500 px-1.5 py-0.5 text-[9px] font-bold text-white shadow-xs">
                  Hoje
                </span>
              </div>
            )}

            {pageItems.length === 0 ? (
              <div className="py-12 text-center text-sm text-slate-500">
                Nenhuma tarefa ou obrigação encontrada neste período.
              </div>
            ) : (
              pageItems.map((task, idx) => {
                const startISO = task.start_date && task.start_date <= task.due_date ? task.start_date : task.due_date;
                const rawStartPct = (diffDaysISO(rangeStartISO, startISO) / totalSpanDays) * 100;
                const rawEndPct = (diffDaysISO(rangeStartISO, task.due_date) / totalSpanDays) * 100;

                const clampedStart = Math.max(0, Math.min(97, rawStartPct));
                const clampedEnd = Math.max(clampedStart + 2.5, Math.min(100, rawEndPct + 2));
                const widthPct = Math.max(3.5, clampedEnd - clampedStart);

                const isDone = task.status === "concluida";
                const isOverdue = !isDone && task.due_date < todayISO;

                // Paleta em degrade azul COMPRAER para pendentes, verde concluido, vermelho atrasado
                let barColor =
                  idx % 3 === 0
                    ? "bg-[#26A0FC]"
                    : idx % 3 === 1
                      ? "bg-[#4F9CEA]"
                      : "bg-[#6FB5F2]";
                if (isDone) barColor = "bg-emerald-500/90";
                else if (isOverdue) barColor = "bg-red-500";
                else if (task.status === "em_andamento") barColor = "bg-[#1867D2]";

                const isHovered = hoveredTask?.id === task.id && hoveredTask?.period_key === task.period_key;

                return (
                  <div
                    key={task.period_key ?? task.id}
                    onMouseEnter={() => setHoveredTask(task)}
                    onMouseLeave={() => setHoveredTask(null)}
                    onClick={() => onSelectTask?.(task)}
                    className={cn(
                      "group relative flex cursor-pointer items-center border-b border-slate-100 last:border-b-0 transition hover:bg-blue-50/40",
                      idx % 2 === 0 ? "bg-white/70" : "bg-slate-50/70",
                      compactMode ? "h-8" : "h-10"
                    )}
                  >
                    {/* Rótulo esquerdo */}
                    <div className="flex w-[210px] shrink-0 items-center justify-between gap-2 border-r border-slate-100 pr-3 pl-3">
                      <span
                        className={cn(
                          "truncate text-xs font-medium",
                          isDone
                            ? "text-slate-400 line-through"
                            : isOverdue
                              ? "font-semibold text-red-700"
                              : "text-slate-700"
                        )}
                        title={task.title}
                      >
                        {task.title}
                      </span>
                      <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                        {task.sector_sigla ?? "ACI"}
                      </span>
                    </div>

                    {/* Trilha da barra */}
                    <div className="relative h-full flex-1 px-2">
                      <div
                        style={{
                          left: `${clampedStart}%`,
                          width: `${widthPct}%`,
                        }}
                        className={cn(
                          "absolute top-1/2 flex -translate-y-1/2 items-center justify-between rounded-[3px] px-2 text-[10px] font-semibold text-white shadow-2xs transition-all group-hover:brightness-95",
                          compactMode ? "h-5" : "h-6",
                          barColor
                        )}
                      >
                        {widthPct >= 14 && (
                          <span className="truncate">
                            {task.article_reference || formatShortDateBR(task.due_date)}
                          </span>
                        )}
                      </div>

                      {/* Tooltip branco flutuante idêntico ao COMPRAER */}
                      {isHovered && (
                        <div
                          style={{
                            left: `${Math.min(62, Math.max(4, clampedStart))}%`,
                          }}
                          className="pointer-events-none absolute -top-11 z-30 min-w-[260px] rounded-md border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 shadow-lg"
                        >
                          <div className="font-semibold text-slate-800">
                            {task.sector_sigla ?? "ACI"}: {task.title}
                          </div>
                          <div className="mt-0.5 text-[11px] text-slate-500">
                            Janela: {formatShortDateBR(startISO)} – {formatShortDateBR(task.due_date)} •{" "}
                            <span
                              className={cn(
                                "font-semibold",
                                isDone
                                  ? "text-emerald-600"
                                  : isOverdue
                                    ? "text-red-600"
                                    : "text-[#1867D2]"
                              )}
                            >
                              {isDone
                                ? "Concluída"
                                : isOverdue
                                  ? "Atrasada"
                                  : task.status === "em_andamento"
                                    ? "Em andamento"
                                    : "Pendente"}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Eixo X inferior */}
          <div className="mt-2 flex pl-[210px]">
            <div className="relative h-5 flex-1">
              {ticks.map((tk, i) => (
                <span
                  key={i}
                  style={{ left: `${tk.pct}%` }}
                  className={cn(
                    "absolute whitespace-nowrap text-[11px] font-medium text-slate-500",
                    i === 0
                      ? "translate-x-0"
                      : i === ticks.length - 1
                        ? "-translate-x-full"
                        : "-translate-x-1/2"
                  )}
                >
                  {tk.label}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Paginação inferior igual à referência */}
      <Pagination
        totalItems={filtered.length}
        currentPage={safePage}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
      />
    </section>
  );
}
