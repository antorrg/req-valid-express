# Métodos principales de validación para Express

La clase `Validator` expone tres middlewares principales para validar las distintas partes de una petición HTTP:

- [`validateBody`](#validatebody)
- [`validateQuery`](#validatequery)
- [`validateHeaders`](#validateheaders)

Los tres comparten el mismo motor interno (`ValidationEngine`) y el mismo formato de `Schema`. La diferencia entre ellos radica en el origen de los datos, la profundidad máxima por defecto y el lugar donde almacenan el resultado validado.

## Comportamiento general

Todos los middlewares siguen el mismo flujo:

1. Extraen los datos de entrada de la petición (`req.body`, `req.query` o `req.headers`).
2. Eliminan cualquier campo que no esté declarado en el schema.
3. Validan existencia, tipo (con coerción cuando corresponde), sanitización y valores `default`.
4. Almacenan el objeto resultante en `req.body` o en `req.context`.
5. Si la validación falla, pasan un error con `status: 400` a `next(err)` para que lo procese el error handler de Express.

::: tip Compatibilidad con Express 5 (`req.context`)
En Express 5, `req.query` pasó a ser de solo lectura. Por este motivo, `validateQuery` y `validateHeaders` almacenan los datos validados en `req.context.query` y `req.context.headers` sin mutar las propiedades originales. La librería extiende automáticamente `Express.Request` en TypeScript para que `req.context` esté tipado sin configuración adicional.
:::

---

## `validateBody`

```ts
Validator.validateBody(schema: Schema, maxDepth: number = 10)
```

Toma los datos de `req.body`, valida y transforma únicamente los campos definidos en el schema y **sobrescribe `req.body`** con el objeto validado.

::: warning Requisito previo
Asegúrate de registrar `app.use(express.json())` antes de tus rutas para que `req.body` esté parseado.
:::

### Ejemplo

```ts
import express from "express";
import { Validator } from "req-valid-express";
import type { Schema } from "req-valid-express";

const userCreate: Schema = {
  email: { type: "string", sanitize: { trim: true, lowercase: true } },
  password: { type: "string" },
  enabled: { type: "boolean", default: true },
  age: { type: "int" },
};

const router = express.Router();

router.post("/users", Validator.validateBody(userCreate), (req, res) => {
  res.json(req.body);
});
```

Si llega este body:

```json
{
  "email": "  USER@Example.com ",
  "password": "secret",
  "enabled": "true",
  "age": "18",
  "extraField": "será eliminado"
}
```

Dentro del handler, `req.body` será:

```json
{
  "email": "user@example.com",
  "password": "secret",
  "enabled": true,
  "age": 18
}
```

### Ajustando `maxDepth`

Si necesitas validar documentos con mayor nivel de anidamiento (por ejemplo, documentos complejos de MongoDB):

```ts
router.post("/deep-users", Validator.validateBody(deepSchema, 15), (req, res) => {
  res.json(req.body);
});
```

---

## `validateQuery`

```ts
Validator.validateQuery(schema: Schema, rules: QueryRule = {}, maxDepth: number = 5)
```

Valida y convierte los parámetros de consulta (`req.query`), aplica opcionalmente reglas estrictas de valores permitidos (`rules`) y guarda el resultado en **`req.context.query`**.

Es ideal para paginación, filtros y ordenamiento, ya que en HTTP todos los query params llegan como `string` y el motor los convierte automáticamente a `int`, `float` o `boolean`.

### Ejemplo

```ts
import { Validator } from "req-valid-express";
import type { Schema } from "req-valid-express";

const querySchema: Schema = {
  page: { type: "int", default: 1 },
  limit: { type: "int", default: 10 },
  order: { type: "string", default: "ASC", sanitize: { trim: true, uppercase: true } },
  active: { type: "boolean", default: true },
};

const queryRules = {
  order: ["ASC", "DESC"],
};

router.get("/items", Validator.validateQuery(querySchema, queryRules), (req, res) => {
  const { page, limit, order, active } = req.context!.query!;
  res.json({ page, limit, order, active });
});
```

- `GET /items?page=2&order=desc&extra=1` → `req.context.query` será `{ page: 2, limit: 10, order: "DESC", active: true }`.
- `GET /items` (sin parámetros) → rellena todos los valores `default`: `{ page: 1, limit: 10, order: "ASC", active: true }`.
- `GET /items?order=RANDOM` → error `400`: `"Invalid value for 'order'. Received: 'RANDOM'. Allowed: ASC, DESC"`.

Consulta la sección [Rules](/es/guide/rules) para ver todos los detalles de `QueryRule`.

---

## `validateHeaders`

```ts
Validator.validateHeaders(schema: Schema, maxDepth: number = 3)
```

Valida los encabezados HTTP (`req.headers`) y guarda el resultado sanitizado y tipado en **`req.context.headers`**.

### Verificación automática de `content-type`

Antes de evaluar el schema, `validateHeaders` exige siempre la presencia del encabezado `content-type` y verifica que sea uno de los formatos admitidos:

- `application/json`
- `multipart/form-data` (incluyendo parámetros como `; boundary=...`)

Si falta `content-type`, responde con error `400` (`"Missing required header: content-type"`). Si el valor no coincide con los formatos permitidos, responde con error `400` (`"Invalid Content-Type header"`).

::: tip Nombres de headers en minúsculas
Node.js y Express normalizan los nombres de los headers en `req.headers` a **minúsculas**. Declara siempre las claves del schema en minúsculas (por ejemplo `"content-type"`, `"x-api-key"`).
:::

### Ejemplo

```ts
import { Validator } from "req-valid-express";
import type { Schema } from "req-valid-express";

const headerSchema: Schema = {
  "content-type": {
    type: "string",
    sanitize: { trim: true, lowercase: true },
  },
  "x-client-version": {
    type: "string",
    default: "1.0.0",
    sanitize: { trim: true },
  },
};

router.post("/upload", Validator.validateHeaders(headerSchema), (req, res) => {
  res.json({ headers: req.context?.headers });
});
```
