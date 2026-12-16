"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import type { ComponentProps } from "react";

export function ThemeProvider(props: ComponentProps<typeof NextThemesProvider>) {
  const scriptProps = {
    ...props.scriptProps,
    type: typeof window === "undefined" ? "text/javascript" : "text/plain",
  };

  return <NextThemesProvider {...props} scriptProps={scriptProps} />;
}
