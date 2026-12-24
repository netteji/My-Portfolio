import type { Metadata } from "next";
import "../styles.css";
import "./admin.css";

export const metadata: Metadata = {
  title: "Portfolio",
  description: "Software engineer portfolio",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
