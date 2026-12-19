import express, { Router } from "express";
import { authenticate } from "../middleware/authenticate.ts";
import { validate } from "../middleware/validate.ts";
import { login, logout, me, register } from "./auth.controller.ts";
import { loginSchema, registerSchema } from "./auth.schema.ts";

export const authRouter = Router();
const parseJson = express.json();

authRouter.post(
  "/register",
  parseJson,
  validate({ body: registerSchema }),
  register,
);
authRouter.post("/login", parseJson, validate({ body: loginSchema }), login);
authRouter.post("/logout", logout);
authRouter.get("/me", authenticate, me);
