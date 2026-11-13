/** @type {import('tailwindcss').Config} */

/*
 * Sistema de diseño de OdontoNet.
 *
 * Tokens semánticos: usar `primary`, `accent`, `ink`, `line`, `surface` y los
 * de estado (`danger`, `warning`, `success`, `info`) en lugar de colores
 * sueltos. Todos los pares texto/fondo indicados cumplen contraste AA (4.5:1).
 *
 * Los colores de estado de cita y de doctor (agenda) y los del periodontograma
 * tienen significado clínico y viven en su propio código, no aquí.
 */

// Grises fríos con un leve sesgo hacia el azul marino del color principal.
// Reemplazan la escala `gray`/`slate` de Tailwind para que las pantallas que
// aún usan esas clases queden en armonía con el resto del sistema.
const neutral = {
  50: "#f7f8fa",
  100: "#f0f2f5",
  200: "#e3e6ec",
  300: "#cfd6e0",
  400: "#6a7487", // más oscuro que el gray-400 de Tailwind: como texto llega a AA sobre blanco
  500: "#5b6475",
  600: "#475467",
  700: "#344054",
  800: "#1d2939",
  900: "#101828",
  950: "#0b1220",
};

export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        gray: neutral,
        slate: neutral,

        // Azul marino: acciones principales, navegación activa y foco.
        primary: {
          DEFAULT: "#13294b",
          hover: "#1c3966",
          soft: "#e8eef7",
          fg: "#ffffff",
        },
        // Verde menta: acentos suaves (fondos de chips, avatar, resumen).
        accent: {
          50: "#f2f8f6",
          100: "#e6f4ef",
          200: "#d6ece4",
          700: "#0d5a49",
          800: "#0d4a3c",
        },
        // Texto.
        ink: {
          DEFAULT: "#101828", // títulos y datos
          body: "#1f2430", // texto corrido
          muted: "#5b6475", // secundario (≥ 5.3:1 sobre blanco y canvas)
          subtle: "#667085", // ayudas; solo sobre blanco
        },
        // Bordes y divisores.
        line: {
          subtle: "#eceff3",
          DEFAULT: "#e3e6ec",
          strong: "#cfd6e0",
        },
        // Superficies.
        surface: {
          canvas: "#f5f6f9", // fondo de la app
          DEFAULT: "#ffffff", // tarjetas, barra superior, modales
          sunken: "#fafbfc", // encabezados de tabla, zonas secundarias
        },
        danger: {
          DEFAULT: "#b42318",
          solid: "#c0271c",
          hover: "#a11f15",
          soft: "#fef3f2",
          border: "#f1b8b2",
        },
        warning: {
          DEFAULT: "#93370d",
          soft: "#fffaeb",
          border: "#fedf89",
        },
        success: {
          DEFAULT: "#067647",
          soft: "#ecfdf3",
          border: "#abefc6",
        },
        info: {
          DEFAULT: "#1849a9",
          soft: "#eff4ff",
          border: "#b2ccff",
        },
      },
      fontFamily: {
        sans: [
          '"Inter Variable"',
          "Inter",
          "system-ui",
          "-apple-system",
          '"Segoe UI"',
          "Roboto",
          "sans-serif",
        ],
      },
      borderRadius: {
        control: "10px", // botones, campos
        card: "16px", // tarjetas, modales
      },
      boxShadow: {
        card: "0 1px 2px rgba(16, 24, 40, 0.05)",
        raised: "0 1px 2px rgba(16, 24, 40, 0.05), 0 8px 24px -8px rgba(16, 24, 40, 0.12)",
        modal: "0 24px 48px -12px rgba(16, 24, 40, 0.25)",
      },
      ringColor: {
        focus: "rgba(19, 41, 75, 0.22)",
      },
    },
  },
  plugins: [],
};
