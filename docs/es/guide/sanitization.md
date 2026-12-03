# Sanitización

La sanitización permite limpiar y normalizar automáticamente los valores de tipo `"string"` durante la validación, sin dependencias externas.

## Opciones disponibles

Todas las opciones son booleanas y se definen dentro de la propiedad `sanitize` de un campo de tipo `"string"`:

| Opción | Descripción | Ejemplo de entrada → salida |
| :--- | :--- | :--- |
| `trim` | Elimina espacios en blanco al inicio y al final. | `"  hola  "` → `"hola"` |
| `escape` | Escapa caracteres HTML peligrosos (`&`, `"`, `'`, `<`, `>`, `/`, `\`, `` ` ``) para prevenir XSS. | `"<script>"` → `"&lt;script&gt;"` |
| `lowercase` | Convierte todo el texto a minúsculas. | `"User@Mail.COM"` → `"user@mail.com"` |
| `uppercase` | Convierte todo el texto a mayúsculas. | `"abc"` → `"ABC"` |

## Orden de ejecución

Cuando combinas varias opciones en un mismo campo, el motor verifica primero que el valor sea un `string` válido y luego aplica las transformaciones en este orden exacto:

1. `trim`
2. `escape`
3. `lowercase`
4. `uppercase`

::: warning Importante
- La sanitización solo aplica a campos con `type: "string"`.
- Si combinas `lowercase: true` y `uppercase: true` en el mismo campo, prevalecerá `uppercase` al ejecutarse al final.
- Si el campo falta y se asigna su valor `default`, el `default` se devuelve tal cual fue definido (no pasa por sanitización).
:::

## Ejemplo de uso

```ts
import type { Schema } from "req-valid-express";
import { Validator } from "req-valid-express";

const commentSchema: Schema = {
  email: {
    type: "string",
    sanitize: {
      trim: true,
      lowercase: true,
    },
  },
  comment: {
    type: "string",
    sanitize: {
      trim: true,
      escape: true,
    },
  },
  countryCode: {
    type: "string",
    default: "AR",
    sanitize: {
      trim: true,
      uppercase: true,
    },
  },
};

router.post("/comments", Validator.validateBody(commentSchema), (req, res) => {
  // Entrada: { email: "  Ana@Example.COM ", comment: '  <script>alert("xss")</script>  ', countryCode: " es " }
  // req.body validado:
  // {
  //   email: "ana@example.com",
  //   comment: "&lt;script&gt;alert(&quot;xss&quot;)&lt;&#x2F;script&gt;",
  //   countryCode: "ES"
  // }
  res.json(req.body);
});
```

También funciona en arrays de strings:

```ts
const tagSchema: Schema = {
  tags: [
    {
      type: "string",
      sanitize: { trim: true, lowercase: true },
    },
  ],
};
```
