# Main Validation Methods for Express

The `Validator` class exposes three primary middlewares to validate different parts of an HTTP request:

- [`validateBody`](#validatebody)
- [`validateQuery`](#validatequery)
- [`validateHeaders`](#validateheaders)

All three share the same internal engine (`ValidationEngine`) and the same `Schema` format. They differ only in where they read input data from, their default `maxDepth`, and where they store the validated result.

## General Behavior

All middlewares follow the same pipeline:

1. Extract incoming data from the request (`req.body`, `req.query`, or `req.headers`).
2. Strip any field not declared in the schema.
3. Validate presence, runtime type (with coercion when applicable), sanitization, and `default` values.
4. Store the validated object in `req.body` or `req.context`.
5. On failure, pass an HTTP `400` error to `next(err)` for Express's error handler.

::: tip Express 5 Compatibility (`req.context`)
In Express 5, `req.query` became read-only. For this reason, `validateQuery` and `validateHeaders` store validated data in `req.context.query` and `req.context.headers` without mutating read-only properties. The library automatically augments `Express.Request` in TypeScript so `req.context` is typed out of the box.
:::

---

## `validateBody`

```ts
Validator.validateBody(schema: Schema, maxDepth: number = 10)
```

Reads `req.body`, validates and transforms only the fields declared in the schema, and **overwrites `req.body`** with the validated object.

::: warning Prerequisite
Make sure `app.use(express.json())` is registered before your routes so `req.body` is parsed.
:::

### Example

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

Given this incoming body:

```json
{
  "email": "  USER@Example.com ",
  "password": "secret",
  "enabled": "true",
  "age": "18",
  "extraField": "will be stripped"
}
```

Inside the route handler, `req.body` will be:

```json
{
  "email": "user@example.com",
  "password": "secret",
  "enabled": true,
  "age": 18
}
```

### Customizing `maxDepth`

For deeply nested payloads (such as complex MongoDB documents):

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

Validates and coerces query parameters (`req.query`), optionally enforces strict allowed-value rules (`rules`), and stores the result in **`req.context.query`**.

This is ideal for pagination, filtering, and sorting, since HTTP query parameters always arrive as strings and the engine converts them automatically to `int`, `float`, or `boolean`.

### Example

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

- `GET /items?page=2&order=desc&extra=1` → `req.context.query` is `{ page: 2, limit: 10, order: "DESC", active: true }`.
- `GET /items` (no parameters) → fills all `default` values: `{ page: 1, limit: 10, order: "ASC", active: true }`.
- `GET /items?order=RANDOM` → `400` error: `"Invalid value for 'order'. Received: 'RANDOM'. Allowed: ASC, DESC"`.

See [Rules](/guide/rules) for complete `QueryRule` details.

---

## `validateHeaders`

```ts
Validator.validateHeaders(schema: Schema, maxDepth: number = 3)
```

Validates HTTP headers (`req.headers`) and stores the sanitized, typed result in **`req.context.headers`**.

### Built-in `content-type` Check

Before evaluating the schema, `validateHeaders` always requires the `content-type` header and verifies that it matches one of the accepted formats:

- `application/json`
- `multipart/form-data` (including parameters such as `; boundary=...`)

If `content-type` is missing, it fails with `400` (`"Missing required header: content-type"`). If it does not match the accepted values, it fails with `400` (`"Invalid Content-Type header"`).

::: tip Lowercase Header Names
Node.js and Express normalize all header keys in `req.headers` to **lowercase**. Always declare your header schema keys in lowercase (for example `"content-type"`, `"x-api-key"`).
:::

### Example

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
