# Error Handling in Express

Whenever any `Validator` middleware detects a missing field, invalid type, violated rule, or exceeded `maxDepth`, it creates an HTTP error via `ErrorHandlers.expressError` and forwards it through `next(err)`.

## Error Shape

The forwarded error is a standard `Error` instance with an extra `status` property (`400` for validation failures):

```ts
Error & { status: number }
```

- `err.message`: descriptive message explaining the failure and field path (e.g. `"Missing field: email at email"`, `"Invalid integer value"`, `"Invalid Content-Type header"`).
- `err.status`: HTTP status code (`400` for validation errors).

## Global Express Error Handler

To catch these errors and return consistent responses, register a 4-argument error-handling middleware `(err, req, res, next)` at the end of your Express application (after all routes):

```ts
import express, { Request, Response, NextFunction } from "express";

const app = express();
app.use(express.json());

// ... your routes using Validator.*

app.use(
  (
    err: Error & { status?: number },
    _req: Request,
    res: Response,
    _next: NextFunction
  ) => {
    const status = err.status ?? 500;
    const message = err.message ?? "Internal server error";
    res.status(status).json({ error: message });
  }
);

app.listen(3000);
```

## Common Error Messages

| Scenario | Status | Message |
| :--- | :--- | :--- |
| Missing required field | `400` | `Missing field: <field> at <path>` |
| Field arrives as `null` or `undefined` with no `default` | `400` | `Missing required field at <path>` |
| Invalid integer | `400` | `Invalid integer value` |
| Invalid float | `400` | `Invalid float value` |
| Invalid boolean | `400` | `Invalid boolean value` |
| Expected array | `400` | `Expected array at <path>` |
| Expected object | `400` | `Expected object at <path>` |
| Maximum depth exceeded | `400` | `Schema validation exceeded maximum depth at <path>` |
| Value not in `QueryRule` | `400` | `Invalid value for '<field>'. Received: '<value>'. Allowed: ...` |
| Missing or invalid `content-type` header | `400` | `Missing required header: content-type` / `Invalid Content-Type header` |
| `validateRegex` failure | `400` | `Invalid <field> format! <optional message>` |
| `paramId` missing or invalid | `400` | `Missing <field>` / `Invalid parameters` |

::: tip Non-Express Environments
When using `NodeValidator` outside Express (Next.js, Electron, WebSockets, etc.), errors are thrown synchronously with a typed `err.code`. See [Error Handling in Node](/guide/errors-node).
:::
