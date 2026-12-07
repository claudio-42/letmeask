import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { get, ref } from "firebase/database";
import { toast } from "react-toastify";

import illustrationImg from "../assets/images/illustration.svg";
import googleIconImg from "../assets/images/google-icon.svg";

import { Button } from "../components/Button/Button";
import { Logo } from "../components/Logo";
import { UserBadge } from "../components/UserBadge";
import { useAuth } from "../hooks/useAuth";
import { database, isValidRoomCode } from "../services/firebase";

import "../styles/auth.scss";

export function Home() {
  const navigate = useNavigate();
  const { user, signInWithGoogle } = useAuth();
  const [roomCode, setRoomCode] = useState("");
  const [joining, setJoining] = useState(false);

  async function handleCreateRoom() {
    const signedIn = user ?? (await signInWithGoogle());
    if (signedIn) {
      navigate("/rooms/new");
    }
  }

  async function handleJoinRoom(event: FormEvent) {
    event.preventDefault();

    // Aceita o código puro, com "#" na frente ou o link completo da sala.
    const code = roomCode.trim().replace(/^#/, "").split("/").filter(Boolean).pop() ?? "";

    if (!isValidRoomCode(code)) {
      toast.error("Código de sala inválido.");
      return;
    }

    setJoining(true);
    try {
      const snapshot = await get(ref(database, `rooms/${code}`));

      if (!snapshot.exists()) {
        toast.error("Sala não encontrada.");
        return;
      }

      if (snapshot.val().endedAt) {
        toast.info("Esta sala já foi encerrada.");
        return;
      }

      navigate(`/rooms/${code}`);
    } catch (error) {
      console.error(error);
      toast.error("Não foi possível entrar na sala.");
    } finally {
      setJoining(false);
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
          <button onClick={handleCreateRoom} className="create-room">
            <img src={googleIconImg} alt="" />
            {user ? "Criar uma nova sala" : "Crie sua sala com o Google"}
          </button>
          <div className="separator">ou entre em uma sala</div>
          <form onSubmit={handleJoinRoom}>
            <input
              type="text"
              placeholder="Digite o código da sala"
              aria-label="Código da sala"
              onChange={(event) => setRoomCode(event.target.value)}
              value={roomCode}
            />
            <Button type="submit" disabled={joining || !roomCode.trim()}>
              {joining ? "Entrando..." : "Entrar na sala"}
            </Button>
          </form>
        </div>
      </main>
    </div>
  );
}
