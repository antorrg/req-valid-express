# `paramId` / `validateId`

Valida un identificador utilizando tanto una expresión regular (`RegExp`, como las de [`ValidReg`](/es/guide/validReg)) como una función validadora externa (por ejemplo `validate` de la librería `uuid` o una función propia `(id: string) => boolean`).

## Firma

### En Express (`Validator`)

```ts
Validator.paramId(fieldName: string, validator: RegExp | ((value: string) => boolean))
```

- Extrae el valor desde `req.params[fieldName]`.
- Si falta el parámetro → `next(err)` con `status: 400` (`"Missing <fieldName>"`).
- Si el validador retorna `false` → `next(err)` con `status: 400` (`"Invalid parameters"`).

### En Node.js (`NodeValidator`)

```ts
NodeValidator.paramId(data: any, fieldName: string, validator: RegExp | ((value: any) => boolean))
NodeValidator.validateId(data: any, fieldName: string, validator: RegExp | ((value: any) => boolean))
```

- Extrae el valor desde `data[fieldName]` y, si es válido, **retorna el ID**.
- Si falla, lanza un `Error` con `code`:
  - `"INVALID_INPUT"`: si `data` no es un objeto válido o si el validador rechaza el valor (`"Invalid parameters"`).
  - `"REQUIRED_FIELD_MISSING"`: si el campo no existe o es falsy (`"Missing <fieldName>"`).

## Ejemplos en Express

### Usando `Validator.ValidReg`

```ts
import express from "express";
import { Validator } from "req-valid-express";

const router = express.Router();

// Validar UUID v4
router.get(
  "/users/:id",
  Validator.paramId("id", Validator.ValidReg.UUIDv4),
  (req, res) => {
    res.json({ userId: req.params.id });
  }
);

// Validar entero positivo
router.get(
  "/orders/:orderId",
  Validator.paramId("orderId", Validator.ValidReg.INT),
  (req, res) => {
    res.json({ orderId: req.params.orderId });
  }
);
```

### Usando una función validadora externa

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

## Ejemplo en Node.js (`NodeValidator`)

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

También puedes combinarlo con [`splitObjectProps`](/es/guide/validation-node#splitobjectprops) para separar el ID del resto de los datos del payload antes de validarlos.
