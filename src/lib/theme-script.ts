// Fica fora do módulo "use client" para o layout (Server Component) poder embutir a string.

export type Theme = "dark" | "light";
export const THEME_KEY = "theme";

/** Roda no <head> antes da pintura: aplica o tema salvo ou, sem escolha, o do sistema. */
export const themeScript = `(function(){try{var t=localStorage.getItem("${THEME_KEY}");if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: light)").matches?"light":"dark";if(t==="light"){var c=document.documentElement.classList;c.remove("dark");c.add("light")}}catch(e){}})()`;
