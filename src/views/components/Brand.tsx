import { useLogos } from "../../controllers/logos";
import { Link } from "react-router-dom";
import { labels, byBrand } from "../../models/catalog";
const files = new Map(
  Object.entries({
    CeraVe: "cerave.png",
    Dior: "dior.svg",
    Chanel: "chanel-1.svg",
    NIVEA: "nivea-logo.svg",
    Dove: "dove.svg",
    "Johnson’s": "johnson-s.svg",
    "Giorgio Armani": "giorgio-armani-2.svg",
    "KIKO Milano": "kiko.svg",
    "La Roche-Posay": "la-roche-posay-1.svg",
    Avène: "avene.svg",
    Eucerin: "eucerin-logo.svg",
  }),
);
const marks: Record<string, React.ReactNode> = {
  Miraglow: (
    <text
      x="100"
      y="64"
      textAnchor="middle"
      fontFamily="var(--serif)"
      fontSize="39"
      fontWeight="700"
    >
      Miraglow
    </text>
  ),
  Bioderma: (
    <g textAnchor="middle">
      <text x="100" y="56" fontSize="30" letterSpacing="3">
        BIODERMA
      </text>
      <text x="100" y="71" fontSize="9" letterSpacing="1">
        LABORATOIRE DERMATOLOGIQUE
      </text>
    </g>
  ),
  Vichy: (
    <g textAnchor="middle">
      <text x="100" y="60" letterSpacing="7" fontSize="42">
        VICHY
      </text>
      <text x="98" y="77" fontSize="12" letterSpacing="2">
        LABORATOIRES
      </text>
    </g>
  ),
  medicube: (
    <>
      <text
        x="90"
        y="65"
        textAnchor="middle"
        fontSize="39"
        fontWeight="700"
        letterSpacing="-2"
      >
        medicube
      </text>
      <path d="M179 25h8v5h5v8h-5v5h-8v-5h-5v-8h5Z" />
    </>
  ),
  "Sephora Collection": (
    <>
      <text x="103" y="52" textAnchor="middle" fontSize="29" letterSpacing="4">
        SEPHORA
      </text>
      <text x="101" y="72" textAnchor="middle" fontSize="12" letterSpacing="4">
        COLLECTION
      </text>
    </>
  ),
  "The Ordinary": (
    <g fontWeight="700" letterSpacing="-1.8">
      <text x="10" y="37" fontSize="26">
        The
      </text>
      <text x="8" y="74" fontSize="41">
        Ordinary.
      </text>
    </g>
  ),
  "Kojie San": (
    <>
      <text x="11" y="62" fontWeight="700" fontSize="41" letterSpacing="-2">
        kojie•san
      </text>
      <circle cx="185" cy="34" r="6" fill="#cf2525" />
      <text x="22" y="79" fontSize="11" letterSpacing="5">
        コウジ酸
      </text>
    </>
  ),
  "Aura Cacia": (
    <g fill="#4e306f">
      <text
        x="100"
        y="64"
        textAnchor="middle"
        fontFamily="Georgia,serif"
        fontSize="32"
      >
        Aura Cacia
      </text>
      <path d="M70 28Q85 1 100 27Q115 1 130 28Q114 12 100 35Q85 12 70 28" />
    </g>
  ),
};
export function Brand({ name }: { name: string }) {
  const custom = useLogos().get(name);
  const file = files.get(name);
  if (custom || file)
    return (
      <img
        className="wordmark"
        alt={name}
        src={custom ?? "/brands/" + file}
        data-brand={custom ? undefined : name}
      />
    );
  return (
    <svg
      className="wordmark"
      role="img"
      aria-label={name}
      viewBox="0 0 200 100"
      fontFamily="Arial,sans-serif"
    >
      {marks[name] ?? (
        <text
          x="100"
          y="61"
          textAnchor="middle"
          fontWeight="700"
          fontSize={Math.min(36, 300 / name.length)}
        >
          {name}
        </text>
      )}
    </svg>
  );
}
export function BrandList() {
  return (
    <section className="wrap brandSection">
      <h2>Nos marques</h2>
      <div className="logos">
        {labels.map((b) => (
          <Link key={b} to={byBrand(b)} title={b}>
            <Brand name={b} />
          </Link>
        ))}
      </div>
    </section>
  );
}
