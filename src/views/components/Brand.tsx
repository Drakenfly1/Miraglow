import { Link } from "react-router-dom";
import { labels, byBrand } from "../../models/catalog";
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
  Avène: (
    <g textAnchor="middle" fill="#d06d50">
      <text x="100" y="28" fontSize="13" letterSpacing="1">
        EAU THERMALE
      </text>
      <text x="100" y="76" fontFamily="Georgia,serif" fontSize="57">
        Avène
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
  Eucerin: (
    <>
      <text
        x="100"
        y="55"
        textAnchor="middle"
        fill="#17243c"
        fontSize="44"
        fontWeight="bold"
        letterSpacing="-2"
      >
        Eucerin
      </text>
      <path d="M31 61h138l-69 16Z" fill="#b30621" />
    </>
  ),

  CeraVe: (
    <>
      <path fill="#0385c7" d="M106 6L195 53 106 94Z" />
      <text x="8" y="66" fontSize="48" fill="#163954" letterSpacing="-3">
        Cera
      </text>
      <text x="105" y="66" fontSize="47" letterSpacing="-4" fill="white">
        Ve
      </text>
    </>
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
  "La Roche-Posay": (
    <>
      <path fill="#00a4e4" d="M78 1h44v42H78z" />
      <text
        x="100"
        y="69"
        textAnchor="middle"
        fontSize="23"
        letterSpacing="-.8"
      >
        LA ROCHE-POSAY
      </text>
      <text x="100" y="81" textAnchor="middle" fontSize="8.6">
        LABORATOIRE DERMATOLOGIQUE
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
          <Link key={b} to={byBrand(b)}>
            <Brand name={b} />
          </Link>
        ))}
      </div>
    </section>
  );
}
