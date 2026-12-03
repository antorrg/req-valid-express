# `paramId` / `validateId`

Validates an identifier using either a regular expression (`RegExp`, such as those in [`ValidReg`](/guide/validReg)) or any external validator function (for example `validate` from the `uuid` package or a custom `(id: string) => boolean` function).

## Signature

### In Express (`Validator`)

```ts
Validator.paramId(fieldName: string, validator: RegExp | ((value: string) => boolean))
```

- Reads the identifier from `req.params[fieldName]`.
- If the parameter is missing → `next(err)` with `status: 400` (`"Missing <fieldName>"`).
- If the validator returns `false` → `next(err)` with `status: 400` (`"Invalid parameters"`).

### In Node.js (`NodeValidator`)

```ts
NodeValidator.paramId(data: any, fieldName: string, validator: RegExp | ((value: any) => boolean))
NodeValidator.validateId(data: any, fieldName: string, validator: RegExp | ((value: any) => boolean))
```

- Reads the identifier from `data[fieldName]` and **returns the ID** if valid.
- On failure, throws an `Error` with `code`:
  - `"INVALID_INPUT"`: `data` is not a valid object or the validator rejects the value (`"Invalid parameters"`).
  - `"REQUIRED_FIELD_MISSING"`: the target field is missing or falsy (`"Missing <fieldName>"`).

## Examples in Express

### Using `Validator.ValidReg`

```ts
import express from "express";
import { Validator } from "req-valid-express";

const router = express.Router();

// Validate UUID v4
router.get(
  "/users/:id",
  Validator.paramId("id", Validator.ValidReg.UUIDv4),
  (req, res) => {
    res.json({ userId: req.params.id });
  }
);

// Validate positive integer
router.get(
  "/orders/:orderId",
  Validator.paramId("orderId", Validator.ValidReg.INT),
  (req, res) => {
    res.json({ orderId: req.params.orderId });
  }
);
```

### Using an External Validator Function

```ts
import { validate as isUuid } from "uuid";
import { Validator } from "req-valid-express";

router.put(
  "/users/:userId",
  Validator.paramId("userId", isUuid),
  (req, res) => {
    res.json({ updated: req.params.userId });
  }
);
```

## Example in Node.js (`NodeValidator`)

```ts
import { NodeValidator } from "req-valid-express";

const payload = { userId: "507f1f77bcf86cd799439011" };

const id = NodeValidator.validateId(
  payload,
  "userId",
  NodeValidator.ValidReg.OBJECT_ID
);
// id === "507f1f77bcf86cd799439011"
```

You can also combine it with [`splitObjectProps`](/guide/validation-node#splitobjectprops) to extract the ID from the rest of the payload before validating the remaining fields.
