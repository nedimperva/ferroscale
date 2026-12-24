"use client";

import { useLocale, useTranslations } from "next-intl";
import { CURRENCY_SYMBOLS, fsMoney, fsWeight, fsWeightUnit } from "@ferroscale/metal-core";
import type { Project } from "@/hooks/useProjects";
import { priceProject, PERCENT_UNITS, type QuoteLineTotal } from "@/lib/projects/pricing";
import { quoteLineName } from "@/lib/projects/rate-card";
import { qtyText } from "./projects/quote-lines";

/**
 * A printable quote for one project.
 *
 * Rendered into the page and revealed only by `@media print` (see the
 * `fs-print` rules in globals.css), so printing — or "save as PDF", which is
 * the same button on every OS — produces a document with no app chrome, no
 * dependencies, and no network. A fabricator can send it as it stands.
 *
 * It shows the customer's prices only: the steel at its sell price (the
 * markup is folded in, never printed as a percentage), each cost line at
 * what the customer pays, then net, VAT and total. What you pay for work
 * sent out, and what you keep, stay in the app.
 */
export function ProjectQuote({
  project,
  marginPercent,
}: {
  project: Project;
  marginPercent: number;
}) {
  const t = useTranslations("command");
  const locale = useLocale();
  const calcs = project.calculations;
  const price = priceProject(project, marginPercent);
  const sym = CURRENCY_SYMBOLS[price.currency] ?? "€";
  const factor = price.materialCost > 0 ? price.materialSell / price.materialCost : 1;
  const vatOf = (amount: number, vat: number) => (price.vatPercent != null ? amount - vat : amount);

  // Stored short labels tack the length on ("SHS 40x40x3 x L 4000 mm"); the
  // quote has a Length column, so the item column keeps just the profile.
  const itemLabel = (label: string) => label.replace(/\s*[·x]\s*L\s*[\d.]+\s*mm\s*$/i, "");

  const cell: React.CSSProperties = { padding: "6px 8px", borderBottom: "1px solid #ddd" };
  const numeric: React.CSSProperties = { ...cell, textAlign: "right", whiteSpace: "nowrap" };
  const money = (v: number) => `${sym} ${fsMoney(v)}`;
  const lineHow = (row: QuoteLineTotal) => {
    const { line, qty } = row;
    if (PERCENT_UNITS.includes(line.unit)) return `${line.rate} %`;
    if (line.unit === "fixed") return qty === 1 ? "" : qtyText("fixed", qty);
    return `${qtyText(line.unit, qty)} × ${money(line.rate)}`;
  };
  const shownLines = price.lines.filter((row) => row.amount !== 0);

  const facts = [
    project.client ? `${t("quote.client")}: ${project.client}` : null,
    project.category ? `${t("quote.category")}: ${t(`projects.categories.${project.category}`)}` : null,
    project.dueDate ? `${t("quote.due")}: ${project.dueDate}` : null,
    project.description,
  ].filter(Boolean);

  const options = (project.quoteOptions ?? []).map((option) => ({
    option,
    price: priceProject(project, marginPercent, {
      lines: option.lines,
      marginPercent: option.marginPercent,
    }),
  }));

  return (
    <article className="fs-print-doc" style={{ color: "#111", background: "#fff", padding: 16 }}>
      <header
        style={{
          display: "flex",
          alignItems: "baseline",
          gap: 12,
          borderBottom: "2px solid #111",
          paddingBottom: 8,
        }}
      >
        <h1 style={{ fontSize: 20, fontWeight: 800, margin: 0 }}>{project.name}</h1>
        <span style={{ fontSize: 12, opacity: 0.7 }}>{t("quote.title")}</span>
        <span style={{ marginLeft: "auto", fontSize: 12, opacity: 0.7 }}>
          {new Date().toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric" })}
        </span>
      </header>

      {facts.length > 0 && (
        <p style={{ fontSize: 12, margin: "10px 0 0", lineHeight: 1.5, opacity: 0.8 }}>{facts.join(" · ")}</p>
      )}

      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12, marginTop: 14 }}>
        <thead>
          <tr style={{ textAlign: "left" }}>
            <th style={cell}>{t("quote.item")}</th>
            <th style={cell}>{t("result.grade")}</th>
            <th style={numeric}>{t("result.length")}</th>
            <th style={numeric}>{t("result.pieces")}</th>
            <th style={numeric}>{t("result.totalWeight")}</th>
            <th style={numeric}>{t("quote.amount")}</th>
          </tr>
        </thead>
        <tbody>
          {calcs.map((calc) => {
            const r = calc.result;
            const steel = vatOf(r.grandTotalAmount ?? 0, r.vatAmount ?? 0);
            return (
              <tr key={calc.id}>
                <td style={cell}>
                  {itemLabel(calc.templateName ?? calc.normalizedProfile?.shortLabel ?? r.profileLabel)}
                  {calc.assembly ? (
                    <span style={{ fontSize: 10.5, opacity: 0.6, marginLeft: 6 }}>[{calc.assembly}]</span>
                  ) : null}
                  {calc.note ? (
                    <div style={{ fontSize: 10.5, opacity: 0.7, marginTop: 2 }}>{calc.note}</div>
                  ) : null}
                </td>
                <td style={cell}>{r.gradeLabel}</td>
                <td style={numeric}>{Number((r.lengthMm / 1000).toFixed(3))} m</td>
                <td style={numeric}>{r.quantity}</td>
                <td style={numeric}>
                  {fsWeight(r.totalWeightKg)} {fsWeightUnit()}
                </td>
                <td style={numeric}>{money(Math.round(steel * factor * 100) / 100)}</td>
              </tr>
            );
          })}
        </tbody>
        <tfoot>
          <tr>
            <td style={cell} colSpan={4}>
              {t("quote.material")}
            </td>
            <td style={numeric}>
              {fsWeight(price.quantities.kg)} {fsWeightUnit()}
            </td>
            <td style={numeric}>{money(price.materialSell)}</td>
          </tr>

          {shownLines.map((row) => (
            <tr key={row.line.id}>
              <td style={cell} colSpan={4}>
                {quoteLineName(row.line, t)}
              </td>
              <td style={numeric}>{lineHow(row)}</td>
              <td style={numeric}>{money(row.amount)}</td>
            </tr>
          ))}

          {price.paintCoats
            .filter((row) => price.paintBilled && row.cost > 0)
            .map((row) => {
              const name =
                row.coat.kind === "primer"
                  ? t("projects.paintPrimer")
                  : row.coat.kind === "finish"
                    ? t("projects.paintFinish")
                    : row.coat.name?.trim() || t("projects.paintCustom");
              return (
                <tr key={row.coat.id}>
                  <td style={cell} colSpan={4}>
                    {t("quote.paintCoat", { name, layers: row.coat.layers, kg: row.kg })}
                  </td>
                  <td style={numeric} />
                  <td style={numeric}>{money(row.cost)}</td>
                </tr>
              );
            })}

          {price.vatPercent != null && (
            <>
              <tr>
                <td style={{ ...cell, fontWeight: 700 }} colSpan={5}>
                  {t("quote.net")}
                </td>
                <td style={{ ...numeric, fontWeight: 700 }}>{money(price.netTotal)}</td>
              </tr>
              <tr>
                <td style={cell} colSpan={5}>
                  {t("quote.vat", { percent: price.vatPercent })}
                </td>
                <td style={numeric}>{money(price.vatAmount)}</td>
              </tr>
            </>
          )}

          <tr style={{ fontWeight: 800 }}>
            <td style={cell} colSpan={4}>
              {t("quote.total")}
            </td>
            <td style={numeric}>
              {fsWeight(price.quantities.kg)} {fsWeightUnit()}
            </td>
            <td style={numeric}>{money(price.grossTotal)}</td>
          </tr>
        </tfoot>
      </table>

      {options.length > 0 && (
        <section style={{ marginTop: 18 }}>
          <h2 style={{ fontSize: 14, fontWeight: 800, margin: "0 0 6px" }}>{t("quote.options")}</h2>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
            <thead>
              <tr style={{ textAlign: "left" }}>
                <th style={cell} />
                {options.map(({ option }) => (
                  <th key={option.id} style={numeric}>
                    {option.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={cell}>{t("quote.net")}</td>
                {options.map(({ option, price: p }) => (
                  <td key={option.id} style={numeric}>
                    {money(p.netTotal)}
                  </td>
                ))}
              </tr>
              {price.vatPercent != null && (
                <tr>
                  <td style={cell}>{t("quote.vat", { percent: price.vatPercent })}</td>
                  {options.map(({ option, price: p }) => (
                    <td key={option.id} style={numeric}>
                      {money(p.vatAmount)}
                    </td>
                  ))}
                </tr>
              )}
              <tr style={{ fontWeight: 800 }}>
                <td style={cell}>{t("quote.total")}</td>
                {options.map(({ option, price: p }) => (
                  <td key={option.id} style={numeric}>
                    {money(p.grossTotal)}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </section>
      )}
    </article>
  );
}
