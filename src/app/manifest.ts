import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "SACI — Sistema da Assessoria de Controle Interno",
    short_name: "SACI",
    description:
      "Controle Interno Multi-OM: tarefas, prestação de contas, legislações, inventários e gestão de riscos.",
    lang: "pt-BR",
    dir: "ltr",
    start_url: "/",
    scope: "/",
    display: "standalone",
    display_override: ["standalone", "minimal-ui"],
    orientation: "any",
    background_color: "#F1F4F7",
    theme_color: "#00277A",
    categories: ["productivity", "business", "government"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Tarefas & Checklists", short_name: "Tarefas", url: "/tarefas", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Calendário Administrativo", short_name: "Calendário", url: "/calendario", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Assuntos & Legislações", short_name: "Legislações", url: "/legislacoes", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
    ],
  };
}
