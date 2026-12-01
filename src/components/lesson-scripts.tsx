"use client";

import { useEffect, useRef } from "react";

/** Roda os <script> inline da lição (respostas do "Teste", simuladores) depois que o HTML está na página. */
export function LessonScripts({ scripts }: { scripts: string[] }) {
  const ran = useRef(false);
  useEffect(() => {
    if (ran.current) return;
    ran.current = true;
    for (const code of scripts) new Function(code)();
  }, [scripts]);
  return null;
}
