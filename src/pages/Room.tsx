import { FormEvent, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { push, ref, remove } from "firebase/database";
import { toast } from "react-toastify";

import emptyImg from "../assets/images/empty-questions.svg";

import { Button } from "../components/Button/Button";
import { Logo } from "../components/Logo";
import { UserBadge } from "../components/UserBadge";
import { Question, QuestionAction } from "../components/Question/Question";
import { IconExit, IconLike } from "../components/Icons";
import { RoomCode } from "../components/RoomCode/Roomcode";
import { useAuth } from "../hooks/useAuth";
import { useRoom } from "../hooks/useRoom";
import { database } from "../services/firebase";
import { NotFound } from "./NotFound";

import "../styles/room.scss";

const MAX_QUESTION = 1000;

export function Room() {
  const { user, signInWithGoogle } = useAuth();
  const { id: roomId = "" } = useParams();
  const [newQuestion, setNewQuestion] = useState("");
  const [sending, setSending] = useState(false);

  const room = useRoom(roomId);
  const isClosed = !!room.endedAt;

  async function handleSendQuestion(event: FormEvent) {
    event.preventDefault();

    const content = newQuestion.trim();
    if (!content || !user || isClosed) {
      return;
    }

    setSending(true);
    try {
      await push(ref(database, `rooms/${roomId}/questions`), {
        content,
        author: { name: user.name, avatar: user.avatar },
        isHighlighted: false,
        isAnswered: false,
      });
      setNewQuestion("");
      toast.success("Pergunta enviada!");
    } catch (error) {
      console.error(error);
      toast.error("Não foi possível enviar a pergunta.");
    } finally {
      setSending(false);
    }
  }

  async function handleLikeQuestion(questionId: string, likeId: string | undefined) {
    const current = user ?? (await signInWithGoogle());
    if (!current) {
      return;
    }

    const likesPath = `rooms/${roomId}/questions/${questionId}/likes`;
    try {
      if (likeId) {
        await remove(ref(database, `${likesPath}/${likeId}`));
      } else {
        await push(ref(database, likesPath), { authorId: current.id });
      }
    } catch (error) {
      console.error(error);
      toast.error("Não foi possível registrar o voto.");
    }
  }

  if (!room.loading && !room.exists) {
    return <NotFound title="Sala não encontrada" message="Confira o código da sala e tente de novo." />;
  }

  return (
    <div id="page-room">
      <header>
        <div className="content">
          <Logo className="logo" />
          <div>
            <UserBadge />
            <RoomCode code={roomId} />
            {user && user.id === room.authorId ? (
              <Link className="button outlined" to={`/admin/rooms/${roomId}`}>
                Painel do admin
              </Link>
            ) : (
              // Volta para o início sem encerrar a sessão do Google.
              <Link className="button outlined leave-room" to="/" title="Sair da sala (você continua logado)">
                <IconExit />
                Sair da sala
              </Link>
            )}
          </div>
        </div>
      </header>

      <main>
        <div className="room-title">
          <h1>{room.loading ? "Carregando..." : `Sala ${room.title}`}</h1>
          {room.questions.length > 0 && <span>{room.questions.length} pergunta(s)</span>}
        </div>

        {isClosed ? (
          <div className="room-closed">Esta sala foi encerrada. Não é possível enviar novas perguntas.</div>
        ) : (
          <form onSubmit={handleSendQuestion}>
            <textarea
              placeholder="O que você quer perguntar?"
              aria-label="Sua pergunta"
              maxLength={MAX_QUESTION}
              onChange={(event) => setNewQuestion(event.target.value)}
              value={newQuestion}
            />

            <div className="form-footer">
              {user ? (
                <div className="user-info">
                  <img src={user.avatar} alt="" referrerPolicy="no-referrer" />
                  <span>{user.name}</span>
                </div>
              ) : (
                <span>
                  Para enviar uma pergunta,{" "}
                  <button type="button" onClick={signInWithGoogle}>
                    faça seu login
                  </button>
                  .
                </span>
              )}
              <Button type="submit" disabled={!user || sending || !newQuestion.trim()}>
                {sending ? "Enviando..." : "Enviar pergunta"}
              </Button>
            </div>
          </form>
        )}

        {!room.loading && room.questions.length === 0 ? (
          <div className="empty-state">
            <img src={emptyImg} alt="" />
            <h2>Nenhuma pergunta por aqui...</h2>
            <p>Seja a primeira pessoa a fazer uma pergunta!</p>
          </div>
        ) : (
          <div className="question-list">
            {room.questions.map((question) => (
              <Question
                key={question.id}
                content={question.content}
                author={question.author}
                isAnswered={question.isAnswered}
                isHighlighted={question.isHighlighted}
              >
                {question.isAnswered ? (
                  question.likeCount > 0 && (
                    <span className="like-count">
                      <IconLike width={18} height={18} />
                      {question.likeCount}
                    </span>
                  )
                ) : (
                  <QuestionAction
                    className="like-button"
                    variant="highlight"
                    active={!!question.likeId}
                    label={question.likeId ? "Remover meu voto" : "Votar nesta pergunta"}
                    onClick={() => handleLikeQuestion(question.id, question.likeId)}
                  >
                    {question.likeCount > 0 && <span>{question.likeCount}</span>}
                    <IconLike filled={!!question.likeId} />
                  </QuestionAction>
                )}
              </Question>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
