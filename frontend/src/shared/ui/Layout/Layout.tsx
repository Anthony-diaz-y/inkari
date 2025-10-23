"use client";

import React from "react";
import { getLayoutClasses } from "./styles";
import { LayoutProps } from "./types";
import { Header } from "../Header/Header";

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className={getLayoutClasses()}>
      <Header />
      <main>{children}</main>
    </div>
  );
};
