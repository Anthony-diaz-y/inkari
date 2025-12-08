"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { Toaster } from "sonner";
import { getLayoutClasses } from "./styles";
import { LayoutProps } from "./types";
import Header from "../Header/Header";

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin") ?? false;
  return (
    <div className={getLayoutClasses()}>
      {!isAdmin && <Header />}
      <main>{children}</main>
      <Toaster />
    </div>
  );
};
