# `ValidReg`

`ValidReg` es una colección de expresiones regulares listas para usar, expuesta como propiedad estática en ambas clases:

- `Validator.ValidReg`
- `NodeValidator.ValidReg`

Está diseñada para usarse junto con [`paramId` / `validateId`](/es/guide/paramId) y [`validateRegex`](/es/guide/validateRegex), aunque también puedes emplearla directamente en cualquier parte de tu aplicación.

## Expresiones regulares disponibles

| Propiedad | Descripción | Expresión Regular |
| :--- | :--- | :--- |
| `ValidReg.EMAIL` | Valida formato básico de correo electrónico. | `/^[^\s@]+@[^\s@]+\.[^\s@]+$/` |
| `ValidReg.PASSWORD` | Mínimo 8 caracteres y al menos una letra mayúscula. | `/^(?=.*[A-Z]).{8,}$/` |
| `ValidReg.UUIDv4` | Identificador único universal versión 4 (case-insensitive). | `/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i` |
| `ValidReg.INT` | Solo dígitos (números enteros positivos). | `/^\d+$/` |
| `ValidReg.OBJECT_ID` | ObjectId hexadecimal de 24 caracteres (MongoDB). | `/^[0-9a-fA-F]{24}$/` |
| `ValidReg.FIREBASE_ID` | Push ID de 20 caracteres alfanuméricos / `-` / `_` (Firebase). | `/^[A-Za-z0-9_-]{20}$/` |

## Ejemplos de uso

### Con `Validator` (Express)

```ts
import { Validator } from "req-valid-express";

// Validar un ID de MongoDB en req.params
router.get(
  "/products/:id",
  Validator.paramId("id", Validator.ValidReg.OBJECT_ID),
  (req, res) => {
    res.json({ id: req.params.id });
  }
);

// Validar formato de email en req.body
router.post(
  "/subscribe",
  Validator.validateRegex(
    Validator.ValidReg.EMAIL,
    "email",
    "Ingrese un email válido"
  ),
  (req, res) => {
    res.json({ email: req.body.email });
  }
);
```

### Con `NodeValidator` (Node.js)

```ts
import { NodeValidator } from "req-valid-express";

const userId = NodeValidator.validateId(
  { id: "c1d970cf-9bb6-4848-aa76-191f905a2edd" },
  "id",
  NodeValidator.ValidReg.UUIDv4
);
```

### Uso directo

```ts
import { Validator } from "req-valid-express";

const isValid = Validator.ValidReg.FIREBASE_ID.test("-N8x7yZ1234567890abc");
```
