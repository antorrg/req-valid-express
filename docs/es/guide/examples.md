# Ejemplos completos

Esta sección reúne ejemplos prácticos y completos para los escenarios más habituales con **Express 5**, **CommonJS** y entornos **Node.js agnósticos** (Electron, Next.js, WebSockets).

---

## 1. API REST en Express 5 + TypeScript (ESM)

Combina `validateHeaders`, `validateBody`, `validateRegex`, `validateQuery` con `QueryRule`, `paramId` y un error handler global:

```ts
import express, { Request, Response, NextFunction } from "express";
import { Validator } from "req-valid-express";
import type { Schema } from "req-valid-express";

const app = express();
app.use(express.json());

const createUserSchema: Schema = {
  name: { type: "string", sanitize: { trim: true, escape: true } },
  email: { type: "string", sanitize: { trim: true, lowercase: true } },
  password: { type: "string" },
  age: { type: "int", default: 18 },
  tags: [{ type: "string", sanitize: { trim: true, lowercase: true } }],
};

const listUsersQuerySchema: Schema = {
  page: { type: "int", default: 1 },
  limit: { type: "int", default: 10 },
  sortBy: { type: "string", default: "createdAt", sanitize: { trim: true } },
  order: { type: "string", default: "DESC", sanitize: { trim: true, uppercase: true } },
};

const listUsersRules = {
  sortBy: ["createdAt", "name", "age"],
  order: ["ASC", "DESC"],
};

const headerSchema: Schema = {
  "content-type": { type: "string", sanitize: { trim: true, lowercase: true } },
};

// POST /users — headers + body + regex
app.post(
  "/users",
  Validator.validateHeaders(headerSchema),
  Validator.validateBody(createUserSchema),
  Validator.validateRegex(Validator.ValidReg.EMAIL, "email", "Email inválido"),
  Validator.validateRegex(
    Validator.ValidReg.PASSWORD,
    "password",
    "Mínimo 8 caracteres y una mayúscula"
  ),
  (req, res) => {
    res.status(201).json({
      user: req.body,
      headers: req.context?.headers,
    });
  }
);

// GET /users — query con reglas permitidas (Express 5 safe)
app.get(
  "/users",
  Validator.validateQuery(listUsersQuerySchema, listUsersRules),
  (req, res) => {
    const query = req.context?.query;
    res.json({ filters: query });
  }
);

// GET /users/:id — validación de parámetro UUID v4
app.get(
  "/users/:id",
  Validator.paramId("id", Validator.ValidReg.UUIDv4),
  (req, res) => {
    res.json({ id: req.params.id });
  }
);

// Middleware global de errores
app.use(
  (
    err: Error & { status?: number },
    _req: Request,
    res: Response,
    _next: NextFunction
  ) => {
    res.status(err.status ?? 500).json({ error: err.message });
  }
);

app.listen(3000);
```

---

## 2. Proyecto Express en CommonJS

```js
const express = require("express");
const { Validator } = require("req-valid-express");

const app = express();
app.use(express.json());

const querySchema = {
  page: { type: "int", default: 1 },
  limit: { type: "int", default: 20 },
};

app.get("/products", Validator.validateQuery(querySchema), (req, res) => {
  res.json({ query: req.context.query });
});

app.use((err, req, res, next) => {
  res.status(err.status || 500).json({ error: err.message });
});

app.listen(3000);
```

---

## 3. Entorno no HTTP con `NodeValidator` (Electron IPC / Next.js / WebSockets)

Ejemplo de actualización de perfil recibiendo un payload plano, separando el ID con `splitObjectProps`, validando el identificador con `validateId` y validando los datos restantes con `validatePayload`:

```ts
import { NodeValidator } from "req-valid-express";
import type { Schema } from "req-valid-express";

const updateProfileSchema: Schema = {
  displayName: { type: "string", sanitize: { trim: true, escape: true } },
  bio: { type: "string", default: "", sanitize: { trim: true, escape: true } },
  notifications: { type: "boolean", default: true },
};

export async function updateUserProfile(rawMessage: Record<string, unknown>) {
  try {
    // 1. Validar que el ID exista y tenga formato UUID v4
    const userId = NodeValidator.validateId(
      rawMessage,
      "userId",
      NodeValidator.ValidReg.UUIDv4
    );

    // 2. Separar el ID del resto de los campos
    const { rest } = NodeValidator.splitObjectProps(rawMessage, ["userId"]);

    // 3. Validar y sanitizar el payload de actualización
    const dataToUpdate = NodeValidator.validatePayload(rest, updateProfileSchema);

    return { ok: true, userId, dataToUpdate };
  } catch (err: any) {
    return {
      ok: false,
      code: err.code ?? "VALIDATION_ERROR",
      message: err.message,
    };
  }
}
```
