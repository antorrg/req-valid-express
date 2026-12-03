# CLI

::: info Command Line Interface
Interfaz de línea de comandos nativa en Node.js (**cero dependencias externas**).
:::

La librería incluye una herramienta interactiva de línea de comandos que permite crear schemas paso a paso, reduciendo errores de sintaxis y acelerando el desarrollo.

## Ejecución

Puedes ejecutarla directamente con `npx`:

```bash
npx validate-schema
```

o agregar un script a tu `package.json`:

```json
{
  "scripts": {
    "gen:schema": "validate-schema",
    "start": "..."
  }
}
```

y luego ejecutar:

```bash
npm run gen:schema
```

## Flujo interactivo

En la consola se verá algo así:

<img src="../../assets/capturaCLI1.png" alt="Imagen CLI" style="max-width: 100%;" />

Al ejecutar el comando, la consola te guiará paso a paso solicitando:

1. **Ubicación del archivo** (por ejemplo, `src/schemas`).
2. **Formato de salida**:
   - **ESM** (`.mjs` con `export default ...`)
   - **CommonJS** (`.cjs` con `module.exports = ...`)
   - **TypeScript** (`.ts` con `import type { Schema } from "req-valid-express"`)
3. **Nombre del archivo** (sin extensión).
4. **Campos y atributos**: tipo (`string`, `int`, `float`, `boolean`, `object`, `array`), valor `default` opcional y sanitizadores para campos `string` (`trim`, `escape`, `lowercase`, `uppercase`).

![Imagen CLI](../../assets/capturaCLI4.png)

---

## Ejemplo generado en TypeScript

```ts
import type { Schema } from "req-valid-express";

const usercreate: Schema = {
  email: {
    type: "string",
    sanitize: {
      trim: true,
      lowercase: true,
    },
  },
  password: {
    type: "string",
  },
  age: {
    type: "int",
    default: 18,
  },
};

export default usercreate;
```

En las siguientes secciones verás cómo usar estos schemas con [Validator (Express)](/es/guide/validation-express) y [NodeValidator](/es/guide/validation-node).
