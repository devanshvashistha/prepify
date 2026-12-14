import type { ReactNode } from "react";

import { GraduationCap } from "lucide-react";
import { ThemeToggle } from "@/components/theme";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="grid min-h-dvh grid-rows-[auto_1fr] bg-card lg:grid-cols-[46%_1fr] lg:grid-rows-1">
      <div className="relative flex flex-col overflow-hidden bg-[#083d3b] p-6 text-white lg:p-14">
        <div className="flex items-center gap-3 text-2xl font-bold tracking-tight">
          <GraduationCap className="size-9 rounded-lg bg-[#acf1d4] p-1 text-[#083d3b]" /> Prepify
          <ThemeToggle />
        </div>
        <div className="my-auto hidden lg:block">
          <svg viewBox="0 0 420 300" aria-hidden className="mx-auto mb-8 w-full max-w-md">
            <circle cx="210" cy="150" r="136" fill="#10514d" />
            <g fill="none" stroke="#6db9a6" strokeDasharray="3 8">
              <ellipse cx="210" cy="150" rx="202" ry="88" transform="rotate(-25 210 150)" />
            </g>
            <g stroke="#062f31" strokeWidth="4" strokeLinejoin="round">
              {["#71cfb3", "#ffc16e", "#aeefda"].map((color, i) => (
                <g key={color} transform={`translate(${i === 1 ? 20 : 0} ${-i * 43})`}>
                  <path d="M94 203 233 159 318 194 318 224 177 269 94 234Z" fill={color} />
                  <path d="M177 238 318 194V224L177 269Z" fill="#fff9e9" />
                  <path d="M94 203 177 238V269L94 234Z" fill={color} />
                  <path d="M110 225 134 235" stroke="#062f31" strokeLinecap="round" />
                </g>
              ))}
              <path d="M221 95 268 114 191 138 145 119Z" fill="#fff9e9" />
              <path d="M221 139 243 132V180L232 171 221 186Z" fill="#ff926d" />
            </g>
            <path fill="#ffce84" d="M129 34q0 28 26 28-26 0-26 28 0-28-26-28 26 0 26-28M323 60q0 18 18 18-18 0-18 18 0-18-18-18 18 0 18-18" />
          </svg>
          <p className="mx-auto max-w-md text-center text-3xl font-semibold tracking-tight">
            Your placement preparation,<br />one step at a time.
          </p>
        </div>
      </div>
      <div className="flex items-center justify-center px-6 py-10">{children}</div>
    </main>
  );
}
