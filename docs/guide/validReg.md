# `ValidReg`

`ValidReg` is a built-in collection of ready-to-use regular expressions exposed as a static property on both classes:

- `Validator.ValidReg`
- `NodeValidator.ValidReg`

It is designed to work seamlessly with [`paramId` / `validateId`](/guide/paramId) and [`validateRegex`](/guide/validateRegex), and can also be used directly anywhere in your codebase.

## Available Regular Expressions

| Property | Description | Regular Expression |
| :--- | :--- | :--- |
| `ValidReg.EMAIL` | Basic email address format validation. | `/^[^\s@]+@[^\s@]+\.[^\s@]+$/` |
| `ValidReg.PASSWORD` | Minimum 8 characters with at least one uppercase letter. | `/^(?=.*[A-Z]).{8,}$/` |
| `ValidReg.UUIDv4` | Universally Unique Identifier v4 (case-insensitive). | `/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i` |
| `ValidReg.INT` | Digits only (positive integers). | `/^\d+$/` |
| `ValidReg.OBJECT_ID` | 24-character hexadecimal ObjectId (MongoDB). | `/^[0-9a-fA-F]{24}$/` |
| `ValidReg.FIREBASE_ID` | 20-character alphanumeric / `-` / `_` Push ID (Firebase). | `/^[A-Za-z0-9_-]{20}$/` |

## Usage Examples

### With `Validator` (Express)

```ts
import { Validator } from "req-valid-express";

// Validate a MongoDB ObjectId in req.params
router.get(
  "/products/:id",
  Validator.paramId("id", Validator.ValidReg.OBJECT_ID),
  (req, res) => {
    res.json({ id: req.params.id });
  }
);

// Validate email format in req.body
router.post(
  "/subscribe",
  Validator.validateRegex(
    Validator.ValidReg.EMAIL,
    "email",
    "Please enter a valid email"
  ),
  (req, res) => {
    res.json({ email: req.body.email });
  }
);
```

### With `NodeValidator` (Node.js)

```ts
import { NodeValidator } from "req-valid-express";

const userId = NodeValidator.validateId(
  { id: "c1d970cf-9bb6-4848-aa76-191f905a2edd" },
  "id",
  NodeValidator.ValidReg.UUIDv4
);
```

### Direct Usage

```ts
import { Validator } from "req-valid-express";

const isValid = Validator.ValidReg.FIREBASE_ID.test("-N8x7yZ1234567890abc");
```
