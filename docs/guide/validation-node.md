# Main Validation Methods for Node

The `NodeValidator` class lets you use the exact same validation engine (`ValidationEngine`) outside Express: in **Next.js** (Server Actions / Route Handlers), **Electron** (IPC), **WebSockets**, background workers, or plain Node.js scripts.

Instead of returning Express middlewares `(req, res, next)`, it accepts the data directly as its first argument and **returns the validated object** (or throws a structured error with `code` on failure).

## Methods and Semantic Aliases

| Method (Express-style) | Semantic Alias | Recommended Use |
| :--- | :--- | :--- |
| [`validateBody`](#validatebody-validatepayload) | `validatePayload` | Validate complex objects or nested payloads (`maxDepth = 10`). |
| [`validateQuery`](#validatequery-validateoptions) | `validateOptions` | Validate flat option objects with optional `QueryRule` (`maxDepth = 5`). |
| [`paramId`](/guide/paramId) | `validateId` | Validate and extract an identifier from an object. |
| [`validateRegex`](/guide/validateRegex) | — | Validate a specific `string` field against a regular expression. |
| [`splitObjectProps`](#splitobjectprops) | — | Split a flat object into extracted properties plus `rest`. |

> Both names (original and alias) point to the exact same internal function. Use whichever fits your project's terminology best.

---

## `validateBody` / `validatePayload`

```ts
NodeValidator.validateBody(data: any, schema: Schema, maxDepth: number = 10)
NodeValidator.validatePayload(data: any, schema: Schema, maxDepth: number = 10)
```

Validates, coerces, sanitizes, and strips `data` against `schema`, returning a fresh object containing only declared fields.

### Example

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
  extra: "stripped",
};

const user = NodeValidator.validatePayload(input, userSchema);
// Result:
// { email: "alice@example.com", age: 28, active: true }
```

If validation fails, an `Error` with `code: "VALIDATION_ERROR"` is thrown.

---

## `validateQuery` / `validateOptions`

```ts
NodeValidator.validateQuery(data: any, schema: Schema, rules: QueryRule = {}, maxDepth: number = 5)
NodeValidator.validateOptions(data: any, schema: Schema, rules: QueryRule = {}, maxDepth: number = 5)
```

Validates `data` against `schema` and then verifies that any field listed in `rules` strictly matches one of the allowed values.

### Example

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
// Result:
// { status: "active", limit: 15 }
```

If a value violates `rules`, an `Error` with `code: "VALIDATION_ERROR"` is thrown. See [Rules](/guide/rules) for details.

---

## `splitObjectProps`

```ts
NodeValidator.splitObjectProps<T, K>(obj: T, propsToExtract: K[]): Pick<T, K> & { rest: Omit<T, K> }
```

A typed utility that extracts specified keys to the top level of the returned object and groups all remaining properties under `rest`.

This is especially useful when receiving a flat payload (for example in an Electron IPC handler or a Next.js Server Action) and you want to separate an ID from the update payload before passing them to a service or database layer.

### Example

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

If a key requested in `propsToExtract` does not exist on the source object, it is simply omitted from the result while `rest` preserves all existing keys.
