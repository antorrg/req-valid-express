# Complete Examples

This section collects end-to-end examples for the most common setups: **Express 5 + TypeScript**, **CommonJS**, and framework-agnostic **Node.js** environments (Electron, Next.js, WebSockets).

---

## 1. REST API in Express 5 + TypeScript (ESM)

Combines `validateHeaders`, `validateBody`, `validateRegex`, `validateQuery` with `QueryRule`, `paramId`, and a global error handler:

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
  Validator.validateRegex(Validator.ValidReg.EMAIL, "email", "Invalid email"),
  Validator.validateRegex(
    Validator.ValidReg.PASSWORD,
    "password",
    "At least 8 characters and one uppercase letter"
  ),
  (req, res) => {
    res.status(201).json({
      user: req.body,
      headers: req.context?.headers,
    });
  }
);

// GET /users — query with allowed-value rules (Express 5 safe)
app.get(
  "/users",
  Validator.validateQuery(listUsersQuerySchema, listUsersRules),
  (req, res) => {
    const query = req.context?.query;
    res.json({ filters: query });
  }
);

// GET /users/:id — UUID v4 param validation
app.get(
  "/users/:id",
  Validator.paramId("id", Validator.ValidReg.UUIDv4),
  (req, res) => {
    res.json({ id: req.params.id });
  }
);

// Global error handler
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

## 2. Express Project in CommonJS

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

## 3. Non-HTTP Environment with `NodeValidator` (Electron IPC / Next.js / WebSockets)

Profile update handler receiving a flat payload, validating the ID with `validateId`, separating it with `splitObjectProps`, and validating the remaining update fields with `validatePayload`:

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
    // 1. Validate that userId exists and is a valid UUID v4
    const userId = NodeValidator.validateId(
      rawMessage,
      "userId",
      NodeValidator.ValidReg.UUIDv4
    );

    // 2. Separate the ID from the remaining fields
    const { rest } = NodeValidator.splitObjectProps(rawMessage, ["userId"]);

    // 3. Validate and sanitize the update payload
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
