import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Gift, Sparkles } from "lucide-react";
import { season, resolveBundle, type Campaign } from "../../models/season";
import { products } from "../../models/catalog";
import { useShop } from "../../controllers/shop";
import { Pack } from "./Product";

export function Holiday({
  campaign = season,
  preview = false,
}: {
  campaign?: Campaign;
  preview?: boolean;
}) {
  const [now, tick] = useState(Date.now);
  const remaining = Math.ceil((Date.parse(campaign.date) - now) / 1000);
  useEffect(() => {
    if (!campaign.enabled || !(remaining > 0)) return;
    const timer = setInterval(() => tick(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [campaign.date, campaign.enabled, remaining > 0]);
  if (!campaign.enabled && !preview) return null;
  const featured =
    campaign.bundles.map(resolveBundle).find((items) => items.length) ||
    products.slice(0, 3);
  return (
    <section
      className={"festive " + (preview ? "previewFest" : "wrap")}
      data-theme={campaign.theme}
    >
      <div className="snow" aria-hidden="true">
        {Array.from({ length: 26 }, (_, i) => (
          <i
            key={i}
            style={{
              left: ((i * 37) % 100) + "%",
              animationDelay: -i * 0.77 + "s",
              animationDuration: 7 + (i % 6) + "s",
            }}
          />
        ))}
      </div>
      <div className="festCopy">
        <span>
          <Sparkles />
          {remaining > 0 ? campaign.tag : "Édition de Noël"}
        </span>
        <h2>{campaign.title}</h2>
        <p>{campaign.intro}</p>
        {remaining > 0 && (
          <div className="festClock">
            {[86400, 3600, 60, 1].map((unit, i) => (
              <div key={unit}>
                <b>
                  {String(
                    Math.floor(remaining / unit) %
                      (i === 0 ? Infinity : i === 1 ? 24 : 60),
                  ).padStart(2, "0")}
                </b>
                {["jours", "heures", "min", "sec"][i]}
              </div>
            ))}
          </div>
        )}
        <Link
          className="pill"
          to={campaign.destination}
          target={preview ? "_blank" : undefined}
        >
          {campaign.cta}
          <ArrowUpRight />
        </Link>
      </div>
      <div className="festDisplay" aria-hidden="true">
        {featured.slice(0, 3).map((p) => (
          <Pack p={p} key={p.id} />
        ))}
        <Gift />
      </div>
    </section>
  );
}
export function GiftPacks() {
  const { add, money, open } = useShop();
  const packs = season.bundles
    .map((b) => ({ ...b, items: resolveBundle(b) }))
    .filter((b) => b.items.length);
  if (!packs.length) return null;
  return (
    <div className="giftBlock">
      <h2>Les coffrets Miraglow</h2>
      <div className="bundleGrid">
        {packs.map((b, i) => {
          const sold = b.items.some((p) => p.stock === 0);
          return (
            <article key={i}>
              <h3>{b.name}</h3>
              <div>
                {b.items.map((p) => (
                  <button key={p.id} onClick={() => open(p)}>
                    <Pack p={p} />
                  </button>
                ))}
              </div>
              <p>{b.items.map((p) => p.name).join(" · ")}</p>
              <button
                disabled={sold}
                className="pill dark"
                onClick={() => add(b.items)}
              >
                <Gift />
                {sold
                  ? "Rupture de stock"
                  : "Ajouter le coffret · " +
                    money(b.items.reduce((sum, p) => sum + p.price, 0))}
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
}
