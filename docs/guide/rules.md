# Rules (`QueryRule`)

**Rules** allow you to restrict specific fields to an explicit list of allowed values (enum-like validation) when using `validateQuery` in Express or `validateQuery` / `validateOptions` in Node.js.

::: info Looking for built-in regular expressions?
If you need format validation such as `EMAIL`, `UUIDv4`, `OBJECT_ID`, or `PASSWORD`, see [ValidReg](/guide/validReg) and [validateRegex](/guide/validateRegex).
:::

## `QueryRule` Type

```ts
type QueryRule = Record<string, (string | number | boolean)[]>;
```

Pass `rules` as the **second argument** to `Validator.validateQuery` and as the **third argument** to `NodeValidator.validateQuery` / `NodeValidator.validateOptions`.

## How It Works

1. Structural validation, type coercion, sanitization, and default assignment run first according to the `schema`.
2. Next, for every key declared in `rules`, the engine performs a **strict** check (`typeof candidate === typeof value && candidate === value`) to verify the validated value is in the allowed list.

### Validation Guarantees

- Defining a rule for a field that does **not exist** in the validated object throws: `Rule defined for unknown field '<field>'`.
- `null` or `undefined` values are rejected.
- Array values (for example repeated query params like `?order=ASC&order=DESC`) are rejected.
- Only primitive values (`string`, `number`, `boolean`) are supported.
- Because rules run **after** coercion and sanitization, allowed values must match the **post-validation type and format** (e.g. `[1, 2]` for `"int"`, `[true]` for `"boolean"`, `["ASC", "DESC"]` when `uppercase: true` is applied).

## Example in Express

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

If a client requests `?searchField=name`, the middleware responds with `400`:

```text
Invalid value for 'searchField'. Received: 'name'. Allowed: levelName, message, status
```

## Example in Node.js (`NodeValidator`)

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
