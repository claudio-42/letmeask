import { FormEvent, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { push, ref } from "firebase/database";
import { toast } from "react-toastify";

import illustrationImg from "../assets/images/illustration.svg";

import { Button } from "../components/Button/Button";
import { Logo } from "../components/Logo";
import { UserBadge } from "../components/UserBadge";
import { useAuth } from "../hooks/useAuth";
import { database } from "../services/firebase";

import "../styles/auth.scss";

export function NewRoom() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [newRoom, setNewRoom] = useState("");
  const [saving, setSaving] = useState(false);

  // Só quem está logado cria sala.
  useEffect(() => {
    if (!loading && !user) {
      navigate("/", { replace: true });
    }
  }, [loading, user, navigate]);

  async function handleCreateRoom(event: FormEvent) {
    event.preventDefault();

    const title = newRoom.trim();
    if (!title || !user) {
      return;
    }

    setSaving(true);
    try {
      const firebaseRoom = await push(ref(database, "rooms"), {
        title,
        authorId: user.id,
      });
      navigate(`/admin/rooms/${firebaseRoom.key}`);
    } catch (error) {
      console.error(error);
      toast.error("Não foi possível criar a sala.");
      setSaving(false);
    }
  }

  return (
    <div id="page-auth">
      <aside>
        <img src={illustrationImg} alt="Ilustração simbolizando perguntas e respostas" />
        <strong>Crie salas de Q&amp;A ao vivo</strong>
        <p>Tire as dúvidas da sua audiência em tempo real</p>
      </aside>
      <main>
        <div className="main-content">
          <Logo className="logo" />
          <UserBadge />
          <h2>Criar uma nova sala</h2>
          <form onSubmit={handleCreateRoom}>
            <input
              type="text"
              placeholder="Nome da sala"
              aria-label="Nome da sala"
              maxLength={100}
              onChange={(event) => setNewRoom(event.target.value)}
              value={newRoom}
            />
            <Button type="submit" disabled={saving || !newRoom.trim()}>
              {saving ? "Criando..." : "Criar sala"}
            </Button>
          </form>
          <p>
            Quer entrar em uma sala existente? <Link to="/">Clique aqui</Link>
          </p>
        </div>
      </main>
    </div>
  );
}
