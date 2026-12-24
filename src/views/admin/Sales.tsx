import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import {
  List,
  LayoutGrid,
  Grid3X3,
  Search,
  Download,
  ChevronDown,
  Package,
  MessageCircle,
  Clock3,
  Check,
  PackageCheck,
  Truck,
  X,
  ShoppingBag,
} from "lucide-react";
import { normalize, inventory } from "../../models/catalog";
import { states, read, save, whatsapp, type Order } from "../../models/office";
import { formatPrice } from "../../models/currency";
import type { useRegistry } from "./OrderAccess";
import { Pack } from "../components/Product";
import { Pagination } from "../components/Pagination";
import "../../styles/sales.css";

type Update = ReturnType<typeof useRegistry>["update"];
const icons = [ShoppingBag, Clock3, Check, Truck, PackageCheck, X];
const views = [
  ["duo", "Deux colonnes", LayoutGrid],
  ["compact", "Trois colonnes", Grid3X3],
  ["list", "Liste", List],
] as const;
const amount = (o: Order) =>
  o.base === "XAF" ? o.total : Math.round(o.total * 603);
function exportOrders(list: Order[]) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(list, null, 2)], { type: "application/json" }),
  );
  a.download = "commandes.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
function Ticket({ o, update }: { o: Order; update: Update }) {
  const count = o.items.reduce((n, i) => n + i.qty, 0);
  const Icon = icons[states.indexOf(o.status) + 1];
  const product = (id: string) => inventory.find((p) => p.id === id);
  return (
    <motion.details
      className="ticket"
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <summary>
        <span className="buyer">
          <b>{o.customer}</b>
          <small>
            {new Date(o.date).toLocaleString("fr-FR", {
              day: "numeric",
              month: "short",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </small>
        </span>
        <span className="phase" data-state={states.indexOf(o.status)}>
          <Icon />
          {o.status}
        </span>
        <span className="basketPreview">
          {o.items.slice(0, 3).map((line, index) => {
            const p = product(line.id);
            return (
              <span key={index} title={line.name ?? p?.name}>
                {p ? <Pack p={p} /> : <Package />}
              </span>
            );
          })}
          {o.items.length > 3 && <small>+{o.items.length - 3}</small>}
          <small>
            {count} article{count > 1 ? "s" : ""}
          </small>
        </span>
        <span className="ticketRef" title={o.id}>
          #{o.id.slice(-8)}
        </span>
        <strong>{formatPrice(amount(o), o.currency)}</strong>
        <ChevronDown />
      </summary>
      <div className="ticketBody">
        <small>{o.id}</small>
        {o.unverified && (
          <b>Montant à vérifier · import ou produit personnalisé</b>
        )}
        {o.items.map((line, i) => {
          const p = product(line.id);
          return (
            <div className="ticketItem" key={i}>
              {p ? <Pack p={p} /> : <Package />}
              <span>
                {line.qty} × {line.name || p?.name || line.id}
                <small>
                  {[line.size, line.color].filter(Boolean).join(" · ")}
                </small>
              </span>
              {line.price != null && o.base === "XAF" && (
                <b>{formatPrice(line.qty * line.price, o.currency)}</b>
              )}
            </div>
          );
        })}
        <details>
          <summary>Message original</summary>
          <p>{o.message}</p>
        </details>
        <div className="actions">
          <select
            value={o.status}
            aria-label="État de la commande"
            onChange={(e) => update(o, e.target.value as Order["status"])}
          >
            {states.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <a href={whatsapp(o.message)} target="_blank" rel="noreferrer">
            <MessageCircle />
            Rouvrir WhatsApp ↗
          </a>
        </div>
      </div>
    </motion.details>
  );
}
export function Sales({
  rows,
  update,
  short = false,
}: {
  rows: Order[];
  update: Update;
  short?: boolean;
}) {
  const [view, choose] = useState(() => read<string>("orderView", "duo"));
  const [status, filter] = useState(""),
    [query, set] = useState(""),
    [sort, order] = useState("recent");
  const matching = rows.filter((o) =>
    normalize(
      [
        o.customer,
        o.id,
        ...o.items.map(
          (i) => i.name || inventory.find((p) => p.id === i.id)?.name || i.id,
        ),
      ].join(" "),
    ).includes(normalize(query.trim())),
  );
  const list = matching
    .filter((o) => !status || o.status === status)
    .sort((a, b) =>
      sort === "amount"
        ? amount(b) - amount(a)
        : sort === "old"
          ? a.date - b.date
          : b.date - a.date,
    );
  const tickets = (slice: Order[]) => (
    <div className={"tickets " + (short ? "list" : view)}>
      {slice.map((o) => (
        <Ticket key={o.id} o={o} update={update} />
      ))}
    </div>
  );
  const empty = (
    <div className="surface empty">
      <PackageCheck />
      <h3>
        {rows.length ? "Aucun résultat" : "Aucune commande pour le moment"}
      </h3>
      {!!rows.length && (
        <button
          onClick={() => {
            set("");
            filter("");
          }}
        >
          Effacer les filtres
        </button>
      )}
    </div>
  );
  if (short)
    return (
      <section className="sales">
        <div className="actions">
          <h2>Dernières commandes</h2>
          <Link to="/dashboard/commandes">Tout voir →</Link>
        </div>
        {rows.length ? tickets(rows) : empty}
      </section>
    );
  return (
    <section className="sales">
      <div className="orderTools">
        <div className="invSearch">
          <Search />
          <input
            aria-label="Rechercher une commande"
            type="search"
            placeholder="Client, référence ou produit"
            value={query}
            onChange={(e) => set(e.target.value)}
          />
        </div>
        <select
          aria-label="Trier les commandes"
          value={sort}
          onChange={(e) => order(e.target.value)}
        >
          <option value="recent">Plus récentes</option>
          <option value="old">Plus anciennes</option>
          <option value="amount">Montant décroissant</option>
        </select>
        <div className="orderViews">
          {views.map(([id, label, Icon]) => (
            <button
              key={id}
              aria-pressed={view === id}
              aria-label={label}
              title={label}
              onClick={() => {
                choose(id);
                save("orderView", id);
              }}
            >
              <Icon />
            </button>
          ))}
        </div>
        <button
          className="primary"
          disabled={!list.length}
          onClick={() => exportOrders(list)}
        >
          <Download />
          Exporter
        </button>
      </div>
      <div className="orderFilters">
        {["", ...states].map((s, i) => {
          const Icon = icons[i];
          return (
            <button
              key={s}
              aria-pressed={status === s}
              onClick={() => filter(s)}
            >
              <Icon />
              {s || "Toutes"}
              <span>
                {s
                  ? matching.filter((o) => o.status === s).length
                  : matching.length}
              </span>
            </button>
          );
        })}
      </div>
      {list.length ? (
        <Pagination
          scope="orderPage"
          key={JSON.stringify([query, status, sort])}
          items={list}
        >
          {tickets}
        </Pagination>
      ) : (
        empty
      )}
    </section>
  );
}
