# Error Handling in Node

Unlike `Validator` (which forwards HTTP errors via `next(err)`), `NodeValidator` **synchronously throws** exceptions created by `ErrorHandlers.nodeError`.

## Error Shape

Each thrown error is a standard `Error` instance enriched with a `code` property:

```ts
Error & { code: string }
```

- `err.message`: detailed description of the failure and affected field.
- `err.code`: standardized error code (`ErrorCode`) so your application can handle failures programmatically (mapping IPC/RPC responses, returning UI feedback, logging metrics, etc.).

## Error Codes Thrown by `NodeValidator`

| Method | Failure Condition | `err.code` |
| :--- | :--- | :--- |
| `validateBody` / `validatePayload` | Missing field, invalid type, or maximum depth exceeded | `"VALIDATION_ERROR"` |
| `validateQuery` / `validateOptions` | Structural error or value disallowed by `rules` | `"VALIDATION_ERROR"` |
| `validateRegex` | `data` is not a valid object | `"INVALID_INPUT"` |
| `validateRegex` | Missing function arguments or target field missing/empty | `"REQUIRED_FIELD_MISSING"` |
| `validateRegex` | Field value does not match the regular expression | `"INVALID_FORMAT"` |
| `paramId` / `validateId` | `data` is not a valid object or validator rejects the ID | `"INVALID_INPUT"` |
| `paramId` / `validateId` | Target ID field is missing or empty | `"REQUIRED_FIELD_MISSING"` |

## Example with `try / catch`

```ts
import { NodeValidator } from "req-valid-express";
import type { Schema } from "req-valid-express";

const payloadSchema: Schema = {
  email: { type: "string", sanitize: { trim: true, lowercase: true } },
  age: { type: "int" },
};

export function handleIpcCreateUser(rawData: unknown) {
  try {
    const validated = NodeValidator.validatePayload(rawData, payloadSchema);
    NodeValidator.validateRegex(
      validated,
      NodeValidator.ValidReg.EMAIL,
      "email",
      "Invalid email address format"
    );
    return { ok: true, data: validated };
  } catch (err: any) {
    switch (err.code) {
      case "REQUIRED_FIELD_MISSING":
        return { ok: false, reason: "missing_field", message: err.message };
      case "INVALID_FORMAT":
        return { ok: false, reason: "invalid_format", message: err.message };
      case "VALIDATION_ERROR":
      case "INVALID_INPUT":
      default:
        return { ok: false, reason: "validation_error", message: err.message };
    }
  }
}
```
