import { Request } from "express";

export interface AuthPayload {
  id: number;
  role: string;
}

export interface AuthRequest extends Request {
  user?: AuthPayload;
}