"use client";

import { reportesMock, type ReporteDiario } from "./data";

const KEY = "tina.reportes.v1";
export const EVENTO_REPORTES = "tina:reportes";

export function leerReportesLocales(): ReporteDiario[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as ReporteDiario[]) : [];
  } catch {
    return [];
  }
}

export function guardarReporteLocal(r: ReporteDiario) {
  const actuales = leerReportesLocales().filter((x) => !(x.fecha === r.fecha && x.estudianteId === r.estudianteId));
  window.localStorage.setItem(KEY, JSON.stringify([r, ...actuales]));
  window.dispatchEvent(new Event(EVENTO_REPORTES));
}

export function borrarReportesLocales() {
  window.localStorage.removeItem(KEY);
  window.dispatchEvent(new Event(EVENTO_REPORTES));
}

/** Mock + locales; un reporte local reemplaza al mock del mismo día (@@unique estudianteId+fecha). */
export function todosLosReportes(): ReporteDiario[] {
  const locales = leerReportesLocales();
  const mapa = new Map<string, ReporteDiario>();
  for (const r of reportesMock) mapa.set(`${r.estudianteId}|${r.fecha}`, r);
  for (const r of locales) mapa.set(`${r.estudianteId}|${r.fecha}`, r);
  return [...mapa.values()].sort((a, b) => (a.fecha < b.fecha ? 1 : a.fecha > b.fecha ? -1 : b.creadoEn.localeCompare(a.creadoEn)));
}
