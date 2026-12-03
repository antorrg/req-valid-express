# Métodos principales de validación para Node

La clase `NodeValidator` permite usar exactamente el mismo motor de validación (`ValidationEngine`) fuera de Express: en **Next.js** (Server Actions / Route Handlers), **Electron** (IPC), **WebSockets**, workers o scripts de Node.js.

En lugar de devolver middlewares `(req, res, next)`, recibe los datos directamente como primer argumento y **retorna el objeto validado** (o lanza un error con código `ErrorCode` si falla).

## Métodos y alias semánticos

| Método (estilo Express) | Alias semántico | Uso recomendado |
| :--- | :--- | :--- |
| [`validateBody`](#validatebody-validatepayload) | `validatePayload` | Validar objetos complejos o payloads anidados (`maxDepth = 10`). |
| [`validateQuery`](#validatequery-validateoptions) | `validateOptions` | Validar objetos planos de opciones con `QueryRule` opcional (`maxDepth = 5`). |
| [`paramId`](/es/guide/paramId) | `validateId` | Validar y extraer un identificador de un objeto. |
| [`validateRegex`](/es/guide/validateRegex) | — | Validar un campo `string` específico mediante una expresión regular. |
| [`splitObjectProps`](#splitobjectprops) | — | Separar propiedades de un objeto plano en propiedades extraídas + `rest`. |

> Ambos nombres (el original y su alias) apuntan a la misma función interna. Puedes usar el que mejor encaje con la semántica de tu proyecto.

---

## `validateBody` / `validatePayload`

```ts
NodeValidator.validateBody(data: any, schema: Schema, maxDepth: number = 10)
NodeValidator.validatePayload(data: any, schema: Schema, maxDepth: number = 10)
```

Valida, tipa, sanitiza y filtra un objeto `data` contra `schema`, devolviendo un objeto nuevo únicamente con los campos declarados.

### Ejemplo

```ts
import { NodeValidator } from "req-valid-express";
import type { Schema } from "req-valid-express";

const userSchema: Schema = {
  email: { type: "string", sanitize: { trim: true, lowercase: true } },
  age: { type: "int" },
  active: { type: "boolean", default: true },
};

const input = {
  email: "  Alice@Example.COM ",
  age: "28",
  extra: "ignorado",
};

const user = NodeValidator.validatePayload(input, userSchema);
// Resultado:
// { email: "alice@example.com", age: 28, active: true }
```

Si la validación falla, lanza un `Error` con `code: "VALIDATION_ERROR"`.

---

## `validateQuery` / `validateOptions`

```ts
NodeValidator.validateQuery(data: any, schema: Schema, rules: QueryRule = {}, maxDepth: number = 5)
NodeValidator.validateOptions(data: any, schema: Schema, rules: QueryRule = {}, maxDepth: number = 5)
```

Valida el objeto `data` contra `schema` y luego verifica que los campos declarados en `rules` coincidan estrictamente con alguno de los valores permitidos.

### Ejemplo

```ts
import { NodeValidator } from "req-valid-express";
import type { Schema } from "req-valid-express";

const filterSchema: Schema = {
  status: { type: "string", default: "active" },
  limit: { type: "int", default: 20 },
};

const rules = {
  status: ["active", "inactive", "archived"],
};

const options = NodeValidator.validateOptions(
  { status: "active", limit: "15" },
  filterSchema,
  rules
);
// Resultado:
// { status: "active", limit: 15 }
```

Si un valor no está dentro de `rules`, lanza un `Error` con `code: "VALIDATION_ERROR"`. Más detalles en [Rules](/es/guide/rules).

---

## `splitObjectProps`

```ts
NodeValidator.splitObjectProps<T, K>(obj: T, propsToExtract: K[]): Pick<T, K> & { rest: Omit<T, K> }
```

Utilidad tipada que extrae las propiedades indicadas al nivel superior del objeto resultante y agrupa el resto bajo la propiedad `rest`.

Es especialmente útil cuando recibes un payload plano (por ejemplo, en un handler IPC de Electron o una Server Action) y necesitas separar el identificador del resto de los datos antes de pasarlos a un servicio o consulta de base de datos.

### Ejemplo

```ts
import { NodeValidator } from "req-valid-express";

const payload = {
  userId: "c1d970cf-9bb6-4848-aa76-191f905a2edd",
  name: "Ada Lovelace",
  role: "admin",
};

const { userId, rest } = NodeValidator.splitObjectProps(payload, ["userId"]);

// userId -> "c1d970cf-9bb6-4848-aa76-191f905a2edd"
// rest   -> { name: "Ada Lovelace", role: "admin" }
```

Si una propiedad solicitada en `propsToExtract` no existe en el objeto original, simplemente no se añade al resultado y `rest` conserva las propiedades existentes.
