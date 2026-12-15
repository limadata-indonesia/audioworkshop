"use client";
// Lets a dynamic route (product/brand/news article/news category — all
// server components fetching headless data) publish its resolved title to
// the global <Breadcrumbs /> client component, which has no way to fetch
// that data itself. Keyed by pathname so a stale label from the previous
// page never flashes on the next one.
import { createContext, useContext, useState, useEffect } from "react";
import { usePathname } from "next/navigation";

const BreadcrumbLabelContext = createContext(null);

export function BreadcrumbLabelProvider({ children }) {
  const [entry, setEntry] = useState(null); // { path, label }
  return <BreadcrumbLabelContext.Provider value={{ entry, setEntry }}>{children}</BreadcrumbLabelContext.Provider>;
}

// Read the registered label for the current path, if any.
export function useBreadcrumbLabel() {
  const ctx = useContext(BreadcrumbLabelContext);
  const path = usePathname();
  if (!ctx?.entry || ctx.entry.path !== path) return null;
  return ctx.entry.label;
}

function useSetBreadcrumbLabel(label) {
  const ctx = useContext(BreadcrumbLabelContext);
  const path = usePathname();
  useEffect(() => {
    if (!ctx || !label) return;
    ctx.setEntry({ path, label });
  }, [ctx, path, label]);
}

// Render this from a dynamic page (server component) once it has the real
// title, e.g. <SetBreadcrumbLabel label={product.name} />.
export function SetBreadcrumbLabel({ label }) {
  useSetBreadcrumbLabel(label);
  return null;
}
