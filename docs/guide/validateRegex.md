# `validateRegex`

Validates that a specific `string` field exists, is non-empty, and matches a regular expression (`RegExp`). You can pass any custom pattern or one of the built-in patterns from [`ValidReg`](/guide/validReg).

## Signature

### In Express (`Validator`)

```ts
Validator.validateRegex(
  validRegex: RegExp,
  nameOfField: string,
  message: string | null
)
```

- Reads the target field directly from `req.body[nameOfField]`.
- On failure, forwards an error with `status: 400` to `next(err)`.

### In Node.js (`NodeValidator`)

```ts
NodeValidator.validateRegex(
  data: any,
  validRegex: RegExp,
  nameOfField: string,
  message: string | null
)
```

- Reads the target field from `data[nameOfField]` and **returns `data`** when valid.
- On failure, throws an `Error` with `code`:
  - `"INVALID_INPUT"`: `data` is not a valid object.
  - `"REQUIRED_FIELD_MISSING"`: missing function parameters or the target field is missing, non-string, or blank.
  - `"INVALID_FORMAT"`: the value does not match the regular expression.

## Parameters

| Parameter | Type | Description |
| :--- | :--- | :--- |
| `data` *(`NodeValidator` only)* | `object` | Source object containing the field to validate. |
| `validRegex` | `RegExp` | Regular expression to test (e.g. `Validator.ValidReg.EMAIL`). |
| `nameOfField` | `string` | Name of the property to check. |
| `message` | `string \| null` | Optional extra message appended to the format error. |

When format validation fails, the error message is:
`Invalid <nameOfField> format!` (or `Invalid <nameOfField> format! <message>` when `message` is provided).

## Example in Express

```ts
import express from "express";
import { Validator } from "req-valid-express";
import type { Schema } from "req-valid-express";

const userSchema: Schema = {
  email: { type: "string", sanitize: { trim: true, lowercase: true } },
  password: { type: "string" },
};

const router = express.Router();

router.post(
  "/register",
  Validator.validateBody(userSchema),
  Validator.validateRegex(
    Validator.ValidReg.EMAIL,
    "email",
    "Please enter a valid email address"
  ),
  Validator.validateRegex(
    Validator.ValidReg.PASSWORD,
    "password",
    "Must be at least 8 characters and contain an uppercase letter"
  ),
  (req, res) => {
    res.status(201).json({ user: req.body });
  }
);
```

## Example in Node.js (`NodeValidator`)

```ts
import { NodeValidator } from "req-valid-express";

const payload = { email: "user@example.com" };

NodeValidator.validateRegex(
  payload,
  NodeValidator.ValidReg.EMAIL,
  "email",
  "Must be a valid email"
);
// Returns `payload` if valid; throws Error { code: "INVALID_FORMAT" } otherwise
```
