import type { ReactNode } from "react";
import "./globals.css";

type Props = {
  children: ReactNode;
};

// The locale layout renders <html> and <body> so `lang` can follow the active locale.
// A root layout is still required because the root not-found page exists.
export default function RootLayout({ children }: Props) {
  return children;
}
