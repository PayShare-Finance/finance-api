import { randomInt } from "crypto";
import { CODE_LENGTH } from "../constants";

export function generateCode(): number{
  return randomInt(
    10 ** (CODE_LENGTH - 1),
    10 ** CODE_LENGTH,
  );
}
