import { developmentKey } from "./dev-key.ts";

if (process.env.MIRAGLOW_QUOTES_KEY) {
  console.log("Clé personnalisée active. Utilisez la valeur de MIRAGLOW_QUOTES_KEY.");
} else {
  console.log("Clé locale de développement pour les devis");
  console.log(developmentKey());
}
