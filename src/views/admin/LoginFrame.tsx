import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import "../../styles/admin.css";

export default function LoginFrame({ children }: { children: ReactNode }) {
  return (
    <div className="office mgLogin">
      <div>
        <Link to="/">
          <div className="mgMark">
            Miraglow<sup>✦</sup>
          </div>
        </Link>
        <div className="loginContent">{children}</div>
        <Link to="/">
          Retour à la boutique <ArrowUpRight />
        </Link>
      </div>
      <div className="loginImage">
        <h2>
          Toutes les peaux,
          <br />
          <em>mille éclats.</em>
        </h2>
      </div>
    </div>
  );
}
