# Schema

Un **schema** es un objeto que describe la estructura esperada y las reglas de validación, coerción, sanitización y valores por defecto para los datos de entrada.

## Tipos de datos

El tipado y la conversión de datos se realizan en **tiempo de ejecución**, de forma independiente del tipado estático de TypeScript, aunque en total armonía con este.

Los tipos soportados por el schema son:

- **`string`**: Texto (admite opciones de [sanitización](/es/guide/sanitization)).
- **`int`**: Números enteros (convierte strings numéricos enteros como `"18"` a `18`).
- **`float`**: Números decimales (convierte strings numéricos como `"15.5"` a `15.5`).
- **`boolean`**: Valores booleanos (convierte `"true"` / `"false"` a `true` / `false`).
- **`array`**: Listas de elementos o de objetos anidados.
- **Objetos anidados**: Cualquier propiedad cuyo valor sea un sub-esquema de campos.

Tanto `int` como `float` corresponden al tipo `number` de TypeScript, pero se diferencian a nivel de validación en runtime.

::: info Campos requeridos y `default`
Todos los campos declarados en un schema son **estrictamente requeridos**. Si un campo puede omitirse (o llegar como `null` / `undefined`), asígnale una propiedad `default`. Cualquier campo entrante que **no** figure en el schema será eliminado automáticamente.
:::

## Propiedades de un campo (`FieldSchema`)

Cada campo puede declararse como objeto de configuración o en formato abreviado (`"string"`, `"int"`, `"float"`, `"boolean"`, `"array"`):

| Propiedad | Tipo | Descripción |
| :--- | :--- | :--- |
| `type` | `"string" \| "int" \| "float" \| "boolean" \| "array"` | Tipo esperado del campo. |
| `default` | `any` | Valor por defecto si el campo falta o llega como `null`/`undefined`. |
| `sanitize` | `SanitizeOptions` | Transformaciones aplicables a campos `"string"` (`trim`, `escape`, `lowercase`, `uppercase`). |

::: tip Campos llamados `type`
Si tus datos tienen una propiedad llamada literalmente `type` (por ejemplo, `{ title: "Video", type: "mp4" }`), puedes declararla normalmente como `type: { type: "string" }`: el motor distingue entre una definición de campo y un esquema que contiene una clave `type`.
:::

## Arrays tipados y objetos anidados

- Para validar un **array con elementos tipados**, encierra el esquema del elemento dentro de un array de un solo ítem: `[{ type: "string" }]` o `[{ name: { type: "string" }, quantity: { type: "int" } }]`.
- Para validar un **objeto anidado**, declara directamente un objeto con sus propiedades internas.

## Profundidad máxima (`maxDepth`)

Para proteger tu aplicación contra payloads maliciosos o recursión excesiva, el motor limita la profundidad máxima de anidamiento de forma preventiva:

| Método | `maxDepth` por defecto |
| :--- | :--- |
| `validateBody` / `validatePayload` | `10` |
| `validateQuery` / `validateOptions` | `5` |
| `validateHeaders` | `3` |

Puedes ajustar este límite pasando el parámetro `maxDepth` al método correspondiente (por ejemplo, `Validator.validateBody(schema, 15)`). Si el payload supera la profundidad permitida, se lanza el error `Schema validation exceeded maximum depth at <ruta>`.

## Ejemplo completo

```ts
import type { Schema } from "req-valid-express";

const userCreate: Schema = {
  name: { type: "string", sanitize: { trim: true } },
  email: { type: "string", sanitize: { trim: true, lowercase: true } },
  password: { type: "string" },
  picture: {
    type: "string",
    default: "https://example.com/avatar.png",
  },
};

// Ejemplo con objetos anidados y arrays tipados
const productCreate: Schema = {
  name: { type: "string", sanitize: { trim: true } },
  description: { type: "string", sanitize: { trim: true, escape: true } },
  enabled: { type: "boolean", default: true },
  tags: [{ type: "string", sanitize: { trim: true, lowercase: true } }],
  metadata: {
    sku: { type: "string" },
    weight: { type: "float", default: 0 },
  },
  items: [
    {
      name: { type: "string" },
      quantity: { type: "int" },
    },
  ],
};
```

Para generar esquemas sin errores de sintaxis se recomienda utilizar el [CLI incluido](/es/guide/cli).
