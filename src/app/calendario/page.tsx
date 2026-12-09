"use client";

import React, { useMemo, useState } from "react";
import { CalendarDays, CheckCircle2, ChevronLeft, ChevronRight } from "lucide-react";
import { useSaci } from "@/lib/data/saci-store";
import {
  buildHolidaySet,
  computePcmMeetingMilestones,
  daysInMonthUTC,
  generateMonthlyObligations,
  nthBusinessDayOfMonth,
  nthLastBusinessDayOfMonth,
} from "@/lib/business-days";
import { cn, formatDateBR, MONTH_NAMES_PT } from "@/lib/utils";
import type { TaskInstance } from "@/lib/types";

export default function CalendarioPage() {
  const { data, toggleTaskComplete } = useSaci();
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [selectedDay, setSelectedDay] = useState(now.toISOString().slice(0, 10));

  const calendarInfo = useMemo(() => {
    if (!data) {
      return {
        daysGrid: [] as Array<string | null>,
        tasksByDay: new Map<string, TaskInstance[]>(),
        holidaysByDay: new Map<string, string>(),
        keyMarkersByDay: new Map<string, string[]>(),
      };
    }
    const hSet = buildHolidaySet(data.holidays);
    const totalDays = daysInMonthUTC(year, month);
    const firstDow = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
    const daysGrid: Array<string | null> = [];
    for (let i = 0; i < firstDow; i++) daysGrid.push(null);
    for (let d = 1; d <= totalDays; d++) {
      daysGrid.push(`${year}-${String(month).padStart(2, "0")}-${String(d).padStart(2, "0")}`);
    }

    const monthly = generateMonthlyObligations(
      data.taskTemplates,
      year,
      month,
      data.holidays,
      data.taskInstances
    );
    const manual = data.taskInstances.filter(
      (t) =>
        !t.template_id &&
        t.status !== "cancelada" &&
        t.due_date.startsWith(`${year}-${String(month).padStart(2, "0")}`)
    );

    const tasksByDay = new Map<string, TaskInstance[]>();
    [...monthly, ...manual].forEach((t) => {
      const list = tasksByDay.get(t.due_date) ?? [];
      list.push(t);
      tasksByDay.set(t.due_date, list);
    });

    const holidaysByDay = new Map<string, string>();
    data.holidays.forEach((h) => holidaysByDay.set(h.holiday_date, h.name));

    const keyMarkersByDay = new Map<string, string[]>();
    const addMarker = (iso: string, label: string) => {
      const cur = keyMarkersByDay.get(iso) ?? [];
      cur.push(label);
      keyMarkersByDay.set(iso, cur);
    };

    addMarker(nthBusinessDayOfMonth(year, month, 2, hSet), "2º dia útil");
    addMarker(nthBusinessDayOfMonth(year, month, 3, hSet), "3º dia útil");
    addMarker(nthBusinessDayOfMonth(year, month, 10, hSet), "10º dia útil");
    addMarker(nthLastBusinessDayOfMonth(year, month, 3, hSet), "Antepenúltimo DU");

    const meeting = data.pcmMeetings.find((m) => m.year === year && m.month === month);
    if (meeting?.meeting_date) {
      computePcmMeetingMilestones(meeting.meeting_date, data.holidays).forEach((ms) => {
        addMarker(ms.dueDate, `PCM ${ms.offsetLabel}`);
      });
    }

    return { daysGrid, tasksByDay, holidaysByDay, keyMarkersByDay };
  }, [data, year, month]);

  if (!data) return null;

  const selectedTasks = calendarInfo.tasksByDay.get(selectedDay) ?? [];
  const selectedHoliday = calendarInfo.holidaysByDay.get(selectedDay);
  const selectedMarkers = calendarInfo.keyMarkersByDay.get(selectedDay) ?? [];

  function prevMonth() {
    if (month === 1) {
      setMonth(12);
      setYear((y) => y - 1);
    } else {
      setMonth((m) => m - 1);
    }
  }
  function nextMonth() {
    if (month === 12) {
      setMonth(1);
      setYear((y) => y + 1);
    } else {
      setMonth((m) => m + 1);
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs lg:col-span-8 sm:p-5">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CalendarDays className="h-5 w-5 text-[#1867D2]" />
            <h2 className="text-base font-bold text-slate-800">
              {MONTH_NAMES_PT[month - 1]} de {year}
            </h2>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={prevMonth}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setYear(now.getFullYear());
                setMonth(now.getMonth() + 1);
                setSelectedDay(now.toISOString().slice(0, 10));
              }}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Hoje
            </button>
            <button
              type="button"
              onClick={nextMonth}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-slate-500 sm:gap-1.5">
          {["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"].map((d) => (
            <div key={d} className="py-1.5">
              {d}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
          {calendarInfo.daysGrid.map((iso, i) => {
            if (!iso) return <div key={`empty-${i}`} className="h-14 rounded-lg bg-slate-50/40 sm:h-24" />;
            const dayNum = Number(iso.slice(8, 10));
            const dayTasks = calendarInfo.tasksByDay.get(iso) ?? [];
            const holiday = calendarInfo.holidaysByDay.get(iso);
            const markers = calendarInfo.keyMarkersByDay.get(iso) ?? [];
            const isSelected = selectedDay === iso;
            const isToday = iso === now.toISOString().slice(0, 10);

            return (
              <button
                key={iso}
                type="button"
                onClick={() => {
                  setSelectedDay(iso);
                  if (window.innerWidth < 1024) {
                    window.setTimeout(() => {
                      document
                        .getElementById("agenda-do-dia")
                        ?.scrollIntoView({ behavior: "smooth", block: "start" });
                    }, 50);
                  }
                }}
                aria-label={`${formatDateBR(iso)}${dayTasks.length ? `, ${dayTasks.length} obrigação(ões)` : ""}${holiday ? `, feriado: ${holiday}` : ""}`}
                className={cn(
                  "flex h-14 flex-col items-center justify-between rounded-lg border p-1 text-left transition sm:h-24 sm:items-start sm:p-2",
                  isSelected
                    ? "border-[#1867D2] bg-blue-50/70 ring-1 ring-[#1867D2]"
                    : holiday
                      ? "border-amber-200 bg-amber-50/40 hover:bg-amber-50"
                      : "border-slate-200 bg-white hover:bg-slate-50"
                )}
              >
                <div className="flex w-full flex-col items-center gap-0.5 sm:flex-row sm:justify-between">
                  <span
                    className={cn(
                      "flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold",
                      isToday ? "bg-[#00277A] text-white" : "text-slate-700"
                    )}
                  >
                    {dayNum}
                  </span>
                  {dayTasks.length > 0 && (
                    <>
                      <span className="hidden rounded-full bg-[#1867D2] px-1.5 py-0.5 text-[10px] font-bold text-white sm:inline">
                        {dayTasks.length}
                      </span>
                      <span className="text-[9px] leading-none font-bold text-[#1867D2] sm:hidden">
                        {dayTasks.length}
                      </span>
                    </>
                  )}
                </div>

                <div className="flex w-full justify-center gap-0.5 sm:hidden" aria-hidden="true">
                  {holiday && <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />}
                  {markers.length > 0 && <span className="h-1.5 w-1.5 rounded-full bg-[#00277A]" />}
                </div>
                <div className="hidden w-full space-y-0.5 overflow-hidden sm:block">
                  {holiday && (
                    <p className="truncate rounded bg-amber-100 px-1 text-[9px] font-semibold text-amber-800">
                      {holiday}
                    </p>
                  )}
                  {markers.slice(0, 2).map((mk, mIdx) => (
                    <p
                      key={mIdx}
                      className="truncate rounded bg-blue-100 px-1 text-[9px] font-semibold text-[#00277A]"
                    >
                      {mk}
                    </p>
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Painel lateral do dia selecionado */}
      <aside id="agenda-do-dia" className="scroll-mt-20 rounded-xl border border-slate-200 bg-white p-4 shadow-xs lg:col-span-4 sm:p-5">
        <h3 className="text-base font-bold text-slate-800">
          Agenda de {formatDateBR(selectedDay)}
        </h3>

        {selectedHoliday && (
          <div className="mt-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800">
            Feriado: {selectedHoliday}
          </div>
        )}

        {selectedMarkers.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {selectedMarkers.map((m, idx) => (
              <span
                key={idx}
                className="rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-[#00277A]"
              >
                {m}
              </span>
            ))}
          </div>
        )}

        <div className="mt-4 space-y-2.5">
          {selectedTasks.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-500">
              Nenhuma obrigação vencendo exatamente neste dia.
            </p>
          ) : (
            selectedTasks.map((t) => {
              const done = t.status === "concluida";
              return (
                <div
                  key={t.period_key ?? t.id}
                  className="rounded-lg border border-slate-200 p-3 text-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className={cn("font-semibold text-slate-800", done && "line-through text-slate-400")}>
                        {t.title}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        Setor: {t.sector_sigla ?? "ACI"} • {t.article_reference ?? "Rotina"}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void toggleTaskComplete(t)}
                      className={cn(
                        "shrink-0 rounded p-1.5 transition",
                        done
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-slate-100 text-slate-500 hover:bg-[#1867D2] hover:text-white"
                      )}
                      title={done ? "Reabrir" : "Concluir"}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </aside>
    </div>
  );
}
