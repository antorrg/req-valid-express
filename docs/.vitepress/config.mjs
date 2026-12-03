import { defineConfig } from 'vitepress'

export default defineConfig({
  title: "req-valid-express",
  description: "Type-safe request validation for Express and Node.js",
  base: "/req-valid-express/", // IMPORTANTE para GitHub Pages

  locales: {
    root: {
      label: 'English',
      lang: 'en',
      themeConfig: {
        nav: [
          { text: "Home", link: "/" },
          {
            text: "Guide",
            items: [
              { text: "Getting Started", link: "/guide/introduction" },
              { text: "Validator (Express)", link: "/guide/validation-express" },
              { text: "NodeValidator", link: "/guide/validation-node" }
            ]
          },
          { text: "Examples", link: "/guide/examples" }
        ],

        sidebar: {
          "/guide/": [
            {
              text: "Getting Started",
              collapsed: false,
              items: [
                { text: "Introduction", link: "/guide/introduction" },
                { text: "Getting Started", link: "/guide/getting-started" },
                { text: "Schemas", link: "/guide/schema" },
                { text: "Sanitization", link: "/guide/sanitization" },
                { text: "CLI", link: "/guide/cli" }
              ]
            },
            {
              text: "Validator (Express)",
              collapsed: false,
              items: [
                { text: "Main Methods", link: "/guide/validation-express" },
                { text: "Error Handling", link: "/guide/errors-express" }
              ]
            },
            {
              text: "NodeValidator (Node.js)",
              collapsed: false,
              items: [
                { text: "Main Methods", link: "/guide/validation-node" },
                { text: "Error Handling", link: "/guide/errors-node" }
              ]
            },
            {
              text: "Shared Utilities",
              collapsed: false,
              items: [
                { text: "Rules (QueryRule)", link: "/guide/rules" },
                { text: "validateRegex", link: "/guide/validateRegex" },
                { text: "paramId / validateId", link: "/guide/paramId" },
                { text: "ValidReg", link: "/guide/validReg" }
              ]
            },
            {
              text: "Resources",
              collapsed: false,
              items: [
                { text: "Examples", link: "/guide/examples" }
              ]
            }
          ]
        }
      }
    },
    es: {
      label: 'Español',
      lang: 'es',
      link: '/es/',
      themeConfig: {
        nav: [
          { text: "Inicio", link: "/es/" },
          {
            text: "Guía",
            items: [
              { text: "Primeros Pasos", link: "/es/guide/introduction" },
              { text: "Validator (Express)", link: "/es/guide/validation-express" },
              { text: "NodeValidator", link: "/es/guide/validation-node" }
            ]
          },
          { text: "Ejemplos", link: "/es/guide/examples" }
        ],

        sidebar: {
          "/es/guide/": [
            {
              text: "Primeros Pasos",
              collapsed: false,
              items: [
                { text: "Introducción", link: "/es/guide/introduction" },
                { text: "Comenzar", link: "/es/guide/getting-started" },
                { text: "Schemas", link: "/es/guide/schema" },
                { text: "Sanitización", link: "/es/guide/sanitization" },
                { text: "CLI", link: "/es/guide/cli" }
              ]
            },
            {
              text: "Validator (Express)",
              collapsed: false,
              items: [
                { text: "Métodos principales", link: "/es/guide/validation-express" },
                { text: "Manejo de errores", link: "/es/guide/errors-express" }
              ]
            },
            {
              text: "NodeValidator (Node.js)",
              collapsed: false,
              items: [
                { text: "Métodos principales", link: "/es/guide/validation-node" },
                { text: "Manejo de errores", link: "/es/guide/errors-node" }
              ]
            },
            {
              text: "Validadores auxiliares",
              collapsed: false,
              items: [
                { text: "Rules (QueryRule)", link: "/es/guide/rules" },
                { text: "validateRegex", link: "/es/guide/validateRegex" },
                { text: "paramId / validateId", link: "/es/guide/paramId" },
                { text: "ValidReg", link: "/es/guide/validReg" }
              ]
            },
            {
              text: "Recursos",
              collapsed: false,
              items: [
                { text: "Ejemplos", link: "/es/guide/examples" }
              ]
            }
          ]
        }
      }
    }
  }
})
