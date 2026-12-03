# Schema

A **schema** is an object that describes the expected structure, runtime types, sanitization rules, and default values for incoming data.

## Data Types

Data typing and coercion are performed at **runtime**, independently of TypeScript's static type system while remaining fully compatible with it.

Supported schema types:

- **`string`**: Text values (supports [sanitization](/guide/sanitization) options).
- **`int`**: Integer numbers (coerces integer strings like `"18"` to `18`).
- **`float`**: Decimal numbers (coerces numeric strings like `"15.5"` to `15.5`).
- **`boolean`**: Boolean values (coerces `"true"` / `"false"` to `true` / `false`).
- **`array`**: Lists of primitive items or nested objects.
- **Nested objects**: Any property whose value is a nested sub-schema of fields.

Both `int` and `float` map to TypeScript's `number` type, while remaining distinct during runtime validation.

::: info Required fields and `default`
All fields declared in a schema are **strictly required**. If a field may be omitted (or arrive as `null` / `undefined`), define a `default` value for it. Any incoming property **not** declared in the schema is automatically stripped.
:::

## Field Properties (`FieldSchema`)

Each field can be declared as a configuration object or using shorthand strings (`"string"`, `"int"`, `"float"`, `"boolean"`, `"array"`):

| Property | Type | Description |
| :--- | :--- | :--- |
| `type` | `"string" \| "int" \| "float" \| "boolean" \| "array"` | Expected runtime type of the field. |
| `default` | `any` | Fallback value used when the field is missing or `null`/`undefined`. |
| `sanitize` | `SanitizeOptions` | Transformations applied to `"string"` fields (`trim`, `escape`, `lowercase`, `uppercase`). |

::: tip Fields named `type`
If your payload contains a property literally named `type` (e.g. `{ title: "Video", type: "mp4" }`), you can declare it normally as `type: { type: "string" }`: the engine distinguishes between a field definition and an object schema containing a `type` key.
:::

## Typed Arrays and Nested Objects

- To validate a **typed array**, wrap the item schema inside a single-element array: `[{ type: "string" }]` or `[{ name: { type: "string" }, quantity: { type: "int" } }]`.
- To validate a **nested object**, define a plain object containing its child fields directly.

## Maximum Depth (`maxDepth`)

To protect your application against deeply nested malicious payloads or excessive recursion, the engine enforces a preventive maximum nesting depth:

| Method | Default `maxDepth` |
| :--- | :--- |
| `validateBody` / `validatePayload` | `10` |
| `validateQuery` / `validateOptions` | `5` |
| `validateHeaders` | `3` |

You can customize this limit by passing the `maxDepth` argument to the corresponding method (for example, `Validator.validateBody(schema, 15)`). Exceeding the limit throws `Schema validation exceeded maximum depth at <path>`.

## Complete Example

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

// Example with nested objects and typed arrays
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

To avoid syntax errors when authoring schemas, consider using the built-in [CLI](/guide/cli).
