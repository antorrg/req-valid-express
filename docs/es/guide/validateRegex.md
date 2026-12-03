# `validateRegex`

Valida que un campo específico de tipo `string` exista, no esté vacío y cumpla con una expresión regular (`RegExp`). Puedes usar cualquier patrón propio o los incluidos en [`ValidReg`](/es/guide/validReg).

## Firma

### En Express (`Validator`)

```ts
Validator.validateRegex(
  validRegex: RegExp,
  nameOfField: string,
  message: string | null
)
```

- Lee el campo directamente desde `req.body[nameOfField]`.
- Si falla, llama a `next(err)` con `status: 400`.

### En Node.js (`NodeValidator`)

```ts
NodeValidator.validateRegex(
  data: any,
  validRegex: RegExp,
  nameOfField: string,
  message: string | null
)
```

- Lee el campo desde `data[nameOfField]` y, si es válido, **retorna `data`**.
- Si falla, lanza un `Error` con `code`:
  - `"INVALID_INPUT"`: si `data` no es un objeto válido.
  - `"REQUIRED_FIELD_MISSING"`: si faltan parámetros de la función o el campo objetivo falta / no es `string` / está vacío.
  - `"INVALID_FORMAT"`: si el valor no coincide con la expresión regular.

## Parámetros

| Parámetro | Tipo | Descripción |
| :--- | :--- | :--- |
| `data` *(solo `NodeValidator`)* | `object` | Objeto que contiene el campo a validar. |
| `validRegex` | `RegExp` | Expresión regular a evaluar (por ejemplo `Validator.ValidReg.EMAIL`). |
| `nameOfField` | `string` | Nombre de la propiedad a validar. |
| `message` | `string \| null` | Mensaje complementario opcional que se agrega al error de formato. |

Si el formato falla, el mensaje generado es:
`Invalid <nameOfField> format!` (o `Invalid <nameOfField> format! <message>` si se proporcionó `message`).

## Ejemplo en Express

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
    "Introduzca un correo electrónico válido"
  ),
  Validator.validateRegex(
    Validator.ValidReg.PASSWORD,
    "password",
    "Debe tener al menos 8 caracteres y una mayúscula"
  ),
  (req, res) => {
    res.status(201).json({ user: req.body });
  }
);
```

## Ejemplo en Node.js (`NodeValidator`)

```ts
import { NodeValidator } from "req-valid-express";

const payload = { email: "usuario@ejemplo.com" };

NodeValidator.validateRegex(
  payload,
  NodeValidator.ValidReg.EMAIL,
  "email",
  "Debe ser un email válido"
);
// Retorna `payload` si es válido; lanza Error { code: "INVALID_FORMAT" } si no coincide
```
