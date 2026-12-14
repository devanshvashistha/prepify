import type { Metadata } from "next";
import { ThemeToasts } from "@/components/theme";
import "@fontsource-variable/inter/index.css";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Prepify", template: "%s · Prepify" },
  description: "Technical placement preparation workspace",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `
          let dark = matchMedia('(prefers-color-scheme: dark)').matches;
          try {
            const saved = localStorage.getItem('prepify-theme');
            if (saved) dark = saved === 'dark';
          } catch {}
          document.documentElement.dataset.theme = dark ? 'dark' : 'light';
        ` }} />
      </head>
      <body>
        {children}
        <ThemeToasts />
      </body>
    </html>
  );
}
