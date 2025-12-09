import React from "react";
import Header from "../Header/Header";
import { getLayoutClasses } from "./styles";
import { LayoutProps } from "./types";

export const Layout: React.FC<LayoutProps> = async ({ children }) => {
  return (
    <div className={getLayoutClasses()}>
      <Header />
      {/* {pathname.includes("/auth") ? null : } */}
      <main>{children}</main>
    </div>
  );
};
