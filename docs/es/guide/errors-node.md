# Manejo de errores en Node

A diferencia de `Validator` (que propaga errores HTTP vía `next(err)`), `NodeValidator` **lanza (`throw`) excepciones** de forma síncrona mediante `ErrorHandlers.nodeError`.

## Estructura del error

Cada error lanzado es una instancia estándar de `Error` enriquecida con la propiedad `code`:

```ts
Error & { code: string }
```

- `err.message`: descripción detallada del problema y el campo afectado.
- `err.code`: código de error estandarizado (`ErrorCode`) para que puedas reaccionar de forma programática (mostrar mensajes al usuario, mapear códigos RPC/IPC, registrar métricas, etc.).

## Códigos de error emitidos por `NodeValidator`

| Método | Condición de error | `err.code` |
| :--- | :--- | :--- |
| `validateBody` / `validatePayload` | Campo faltante, tipo inválido, profundidad máxima excedida | `"VALIDATION_ERROR"` |
| `validateQuery` / `validateOptions` | Error de estructura o valor no permitido por `rules` | `"VALIDATION_ERROR"` |
| `validateRegex` | `data` no es un objeto válido | `"INVALID_INPUT"` |
| `validateRegex` | Parámetros de función faltantes o campo objetivo vacío/ausente | `"REQUIRED_FIELD_MISSING"` |
| `validateRegex` | El valor no coincide con la expresión regular | `"INVALID_FORMAT"` |
| `paramId` / `validateId` | `data` no es un objeto válido o el validador rechaza el ID | `"INVALID_INPUT"` |
| `paramId` / `validateId` | El campo del ID está ausente o vacío | `"REQUIRED_FIELD_MISSING"` |

## Ejemplo con `try / catch`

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
      "Formato de correo inválido"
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
