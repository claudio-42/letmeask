import { Link } from "react-router-dom";

import emptyImg from "../assets/images/empty-questions.svg";
import { Logo } from "../components/Logo";

import "../styles/room.scss";

type NotFoundProps = {
  title?: string;
  message?: string;
};

export function NotFound({
  title = "Página não encontrada",
  message = "O endereço que você abriu não existe.",
}: NotFoundProps) {
  return (
    <div id="page-room">
      <header>
        <div className="content">
          <Logo className="logo" />
        </div>
      </header>
      <main>
        <div className="empty-state">
          <img src={emptyImg} alt="" />
          <h2>{title}</h2>
          <p>{message}</p>
          <Link to="/">Voltar para o início</Link>
        </div>
      </main>
    </div>
  );
}
