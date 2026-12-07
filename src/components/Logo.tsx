import { Link } from "react-router-dom";

import logoImg from "../assets/images/logo.svg";
import logoImgDark from "../assets/images/logo-dark.svg";

const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;

export function Logo({ className }: { className?: string }) {
  return (
    <Link to="/" className={className} aria-label="Voltar para o início">
      <img src={prefersDark ? logoImgDark : logoImg} alt="Letmeask" />
    </Link>
  );
}
