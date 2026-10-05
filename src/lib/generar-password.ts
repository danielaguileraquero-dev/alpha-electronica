import { randomInt } from "crypto";

// Sin caracteres que se confunden (0/O, 1/l/I): la contraseña se lee y se
// pasa a mano al servicio técnico.
export const ALFABETO_PASSWORD = "ABCDEFGHJKMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";

export function generarPassword(longitud = 12): string {
  let password = "";
  for (let i = 0; i < longitud; i++) {
    password += ALFABETO_PASSWORD[randomInt(ALFABETO_PASSWORD.length)];
  }
  return password;
}
