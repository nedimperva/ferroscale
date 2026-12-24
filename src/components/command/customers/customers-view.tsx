"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import type { Customer } from "@/hooks/useCustomers";
import type { Project } from "@/hooks/useProjects";
import { filterCustomers } from "@/lib/customers/query";
import { DeskBack, DeskViewHeader } from "../desktop/desk-rail";
import { DeskIcon } from "../desktop/desk-atoms";
import { SearchField } from "../search-field";
import { EmptyState } from "../empty-state";
import { CustomerFilterChips, CustomerRows } from "./customer-list";
import { PhoneCustomerCards } from "./customer-phone";
import { DESK_PRIMARY, SOFT_PRIMARY } from "../phone/soft";
import { CustomerDetail } from "./customer-detail";
import type { CustomerActions } from "./customer-actions";

/**
 * Customers, rendered twice like every list surface: rows with their jobs on
 * the wide workspace, cards inside the phone's library sheet, and both drill
 * into the customer's own page. Which customer is open belongs to the caller,
 * so Projects can send you straight to one.
 */
export function CustomersView({
  customers,
  projects,
  marginPercent,
  actions,
  selectedId,
  onSelect,
  onOpenProject,
  compact = false,
}: {
  customers: Customer[];
  projects: Project[];
  marginPercent: number;
  actions: CustomerActions;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onOpenProject: (projectId: string) => void;
  compact?: boolean;
}) {
  const t = useTranslations("command");
  const [search, setSearch] = useState("");
  const selected = selectedId ? (customers.find((c) => c.id === selectedId) ?? null) : null;
  // Opening an archived customer from a project leads back to the Archived
  // list, where that customer is.
  const [archivedFilter, setArchivedFilter] = useState(() => Boolean(selected?.archivedAt));
  const [lastSelectedId, setLastSelectedId] = useState(selectedId);
  if (selectedId !== lastSelectedId) {
    setLastSelectedId(selectedId);
    if (selected && Boolean(selected.archivedAt) !== archivedFilter) setArchivedFilter(Boolean(selected.archivedAt));
  }

  const visible = useMemo(
    () => filterCustomers(customers, { search, archived: archivedFilter }),
    [customers, search, archivedFilter],
  );
  const jobCount = projects.filter((p) => p.customerId).length;

  const addCustomer = () => {
    const customer = actions.onCreate({ name: t("customers.defaultName") });
    if (!customer) return;
    setSearch("");
    setArchivedFilter(false);
    onSelect(customer.id);
  };

  const newButton = (
    <button
      type="button"
      onClick={addCustomer}
      className={compact ? SOFT_PRIMARY : DESK_PRIMARY}
    >
      <DeskIcon name="plus" stroke="var(--action-contrast)" />
      {t("customers.newCustomer")}
    </button>
  );

  const searchField = (
    <SearchField
      compact={compact}
      value={search}
      onChange={setSearch}
      placeholder={t("customers.searchPlaceholder")}
      ariaLabel={t("customers.searchAria")}
    />
  );

  const emptyList =
    customers.length === 0 ? (
      <EmptyState compact title={t("customers.emptyTitle")} body={t("customers.emptyBody")} action={newButton} />
    ) : (
      <div className="px-4 py-6 text-[15px] text-muted">
        {archivedFilter && !search ? t("customers.emptyArchived") : t("customers.noMatch")}
      </div>
    );

  const rows =
    visible.length === 0 ? (
      emptyList
    ) : compact ? (
      <PhoneCustomerCards
        customers={visible}
        projects={projects}
        marginPercent={marginPercent}
        onSelect={onSelect}
      />
    ) : (
      <CustomerRows
        customers={visible}
        projects={projects}
        marginPercent={marginPercent}
        onSelect={onSelect}
        onOpenProject={onOpenProject}
        onNewProject={actions.onNewProject}
      />
    );

  const detail = (customer: Customer) => (
    <CustomerDetail
      key={customer.id}
      customer={customer}
      projects={projects}
      marginPercent={marginPercent}
      actions={actions}
      onOpenProject={onOpenProject}
      compact={compact}
    />
  );

  if (compact) {
    // The way back is the page's own Back button, in the sheet's header.
    if (selected) return detail(selected);
    return (
      <div className="flex flex-col gap-2.5 pb-4">
        <div className="flex items-center gap-2">
          <div className="flex-1 min-w-0">{searchField}</div>
          {newButton}
        </div>
        {customers.length > 0 && (
          <CustomerFilterChips compact archived={archivedFilter} onChange={setArchivedFilter} />
        )}
        {rows}
      </div>
    );
  }

  if (selected) {
    return (
      <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-3">
        <div className="flex flex-shrink-0">
          <DeskBack label={t("customers.back")} onClick={() => onSelect(null)} />
        </div>
        {detail(selected)}
      </div>
    );
  }

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-3">
      <DeskViewHeader
        title={t("customers.title")}
        subtitle={t("customers.subtitle", {
          customers: customers.filter((c) => !c.archivedAt).length,
          jobs: jobCount,
        })}
        actions={
          <>
            <div className="w-[260px]">{searchField}</div>
            <CustomerFilterChips archived={archivedFilter} onChange={setArchivedFilter} />
            {newButton}
          </>
        }
      />
      <div className="min-h-0 flex-1 overflow-y-auto">{rows}</div>
    </div>
  );
}
