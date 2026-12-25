export const initialLetter = {
  subject: "Les nouveautés Miraglow sont arrivées",
  title: "Du neuf dans votre routine",
  message:
    "Un nouveau parfum, un soin à découvrir ou un cadeau à offrir ? Faites un tour dans notre sélection de nouveautés et trouvez votre prochain coup de cœur.",
  button: "Découvrir les nouveautés",
  theme: "Forêt",
  path: "/boutique?nouveautes=1",
};
export type Letter = typeof initialLetter;
export const destinations: Record<string, string> = {
  "/boutique?nouveautes=1": "Nouveautés",
  "/boutique": "Boutique",
  "/coffret": "Coffrets",
  "/routine": "Routines",
  "/marques": "Marques",
};
export const themes: Record<string, string> = {
  Forêt: "#183c2a",
  Prune: "#573554",
  Terre: "#89452d",
};
export function parseLetter(value: unknown): Letter | null {
  if (!value || typeof value !== "object") return null;
  const { subject, title, message, button, theme, path } = value as Letter;
  if (
    [subject, title, message, button, theme, path].some(
      (s) => typeof s !== "string" || !s.trim(),
    ) ||
    subject.length > 120 ||
    title.length > 90 ||
    message.length > 1500 ||
    button.length > 45 ||
    /[\r\n]/.test(subject) ||
    !Object.hasOwn(themes, theme) ||
    !Object.hasOwn(destinations, path)
  )
    return null;
  return { subject, title, message, button, theme, path };
}
function escape(s: string) {
  return s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
export function renderLetter(letter: Letter, site: string, token: string) {
  const color = themes[letter.theme],
    link = site + letter.path,
    remove = site + "/desabonnement#" + token;
  const html = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
 <body style="margin:0;background:#f7f6f0;font:16px/1.6 Arial,sans-serif;color:#20382c">
 <div style="max-width:580px;margin:auto;text-align:center;background:white">
 <div style="background:${color};color:white;padding:30px 20px">
 <strong style="font: bold 34px Georgia,serif;letter-spacing:-2px;color:#ccf6b2">Mira<i>glow</i> ✦</strong>
 <p style="font-size:11px;letter-spacing:3px">LA LETTRE MIRAGLOW</p>
 <h1 style="font:normal 34px/1.15 Georgia,serif;overflow-wrap:anywhere">${escape(letter.title)}</h1></div>
 <div style="padding:24px;overflow-wrap:anywhere">
 <p>${escape(letter.message).replaceAll("\n", "<br>")}</p>
 <a href="${link}" style="margin:12px auto;padding:13px 22px;border-radius:40px;display:inline-block;text-decoration:none;color:white;background:${color}">${escape(letter.button)} →</a>
 </div>
 <div style="font-size:12px;padding:20px;background:#eff3ea">Vous recevez cette lettre à la suite de votre inscription chez Miraglow.<br><a style="color:#20382c" href="${remove}">Se désabonner</a></div></div></body></html>`;
  return {
    html,
    text: [
      letter.title,
      letter.message,
      letter.button + " → " + link,
      "Se désabonner " + remove,
    ].join("\n\n"),
  };
}
