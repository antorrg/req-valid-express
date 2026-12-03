# Rules (`QueryRule`)

Las **rules** permiten restringir los valores permitidos de campos específicos (comportamiento tipo `enum`) al utilizar `validateQuery` en Express o `validateQuery` / `validateOptions` en Node.js.

::: info ¿Buscas expresiones regulares predefinidas?
Si necesitas validar formatos como `EMAIL`, `UUIDv4`, `OBJECT_ID` o `PASSWORD` con expresiones regulares, consulta [ValidReg](/es/guide/validReg) y [validateRegex](/es/guide/validateRegex).
:::

## Tipo `QueryRule`

```ts
type QueryRule = Record<string, (string | number | boolean)[]>;
```

Se pasa como **segundo argumento** en `Validator.validateQuery` y como **tercer argumento** en `NodeValidator.validateQuery` / `NodeValidator.validateOptions`.

## Cómo funciona

1. Primero se ejecuta la validación de estructura, tipado, coerción y defaults según el `schema`.
2. Luego, para cada campo definido en `rules`, el motor verifica de forma **estricta** (`typeof candidate === typeof value && candidate === value`) que el valor validado esté incluido en la lista de valores permitidos.

### Reglas y validaciones aplicadas

- Si defines una regla para un campo que **no existe** en el objeto validado → lanza error: `Rule defined for unknown field '<campo>'`.
- Si el valor es `null` o `undefined` → lanza error.
- Si el valor es un array (por ejemplo, query repetida `?order=ASC&order=DESC`) → se rechaza.
- Solo se admiten valores primitivos (`string`, `number`, `boolean`).
- Como la comprobación ocurre **después** del tipado y sanitización, los valores en `rules` deben coincidir con el **tipo ya convertido** (por ejemplo `[1, 2]` para un campo `"int"`, `[true]` para `"boolean"`, `["ASC", "DESC"]` si sanitizaste con `uppercase: true`).

## Ejemplo en Express

```ts
import { Validator } from "req-valid-express";
import type { Schema } from "req-valid-express";

const querySchema: Schema = {
  page: { type: "int", default: 1 },
  limit: { type: "int", default: 5 },
  searchField: { type: "string", default: "levelName", sanitize: { trim: true } },
  sortBy: { type: "string", default: "id", sanitize: { trim: true } },
  order: { type: "string", default: "ASC", sanitize: { trim: true, uppercase: true } },
  level: { type: "int", default: 1 },
  onlyPublished: { type: "boolean", default: true },
};

const rules = {
  searchField: ["levelName", "message", "status"],
  sortBy: ["id", "time", "createdAt"],
  order: ["ASC", "DESC"],
  level: [1, 2, 3],
  onlyPublished: [true, false],
};

router.get("/logs", Validator.validateQuery(querySchema, rules), (req, res) => {
  res.json(req.context?.query);
});
```

Si un cliente envía `?searchField=name`, el middleware responde con `400`:

```text
Invalid value for 'searchField'. Received: 'name'. Allowed: levelName, message, status
```

## Ejemplo en Node.js (`NodeValidator`)

```ts
import { NodeValidator } from "req-valid-express";
import type { Schema } from "req-valid-express";

const optionsSchema: Schema = {
  status: { type: "string", default: "active" },
  limit: { type: "int", default: 10 },
};

const rules = {
  status: ["active", "inactive"],
};

const result = NodeValidator.validateOptions(
  { status: "active", limit: "25" },
  optionsSchema,
  rules
);
// { status: "active", limit: 25 }
```
