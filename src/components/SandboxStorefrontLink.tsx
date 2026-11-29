"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useAtelierSandbox } from "@/hooks/useAtelierSandbox";
import { buildStorefrontHref } from "@/lib/atelier-sandbox";

export function SandboxStorefrontLink({
  defaultSlug,
  className,
  children,
}: {
  defaultSlug: string;
  className?: string;
  children: ReactNode;
}) {
  const sandbox = useAtelierSandbox();
  const href = sandbox.hydrated
    ? buildStorefrontHref(sandbox.slug, sandbox.atelierName, sandbox.palette)
    : `/${defaultSlug}`;

  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}
