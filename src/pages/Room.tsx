import { FormEvent, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { push, ref, remove } from "firebase/database";
import { toast } from "react-toastify";

import emptyImg from "../assets/images/empty-questions.svg";

import { Button } from "../components/Button/Button";
import { Logo } from "../components/Logo";
import { UserBadge } from "../components/UserBadge";
import { Question } from "../components/Question/Question";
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
            {user && user.id === room.authorId && (
              <Link className="button outlined" to={`/admin/rooms/${roomId}`}>
                Painel do admin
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
                {!question.isAnswered && (
                  <button
                    className={`like-button ${question.likeId ? "liked" : ""}`}
                    type="button"
                    aria-label={question.likeId ? "Remover gostei" : "Marcar como gostei"}
                    aria-pressed={!!question.likeId}
                    onClick={() => handleLikeQuestion(question.id, question.likeId)}
                  >
                    {question.likeCount > 0 && <span>{question.likeCount}</span>}
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path
                        d="M7 22H4C3.46957 22 2.96086 21.7893 2.58579 21.4142C2.21071 21.0391 2 20.5304 2 20V13C2 12.4696 2.21071 11.9609 2.58579 11.5858C2.96086 11.2107 3.46957 11 4 11H7M14 9V5C14 4.20435 13.6839 3.44129 13.1213 2.87868C12.5587 2.31607 11.7956 2 11 2L7 11V22H18.28C18.7623 22.0055 19.2304 21.8364 19.5979 21.524C19.9654 21.2116 20.2077 20.7769 20.28 20.3L21.66 11.3C21.7035 11.0134 21.6842 10.7207 21.6033 10.4423C21.5225 10.1638 21.3821 9.90629 21.1919 9.68751C21.0016 9.46873 20.7661 9.29393 20.5016 9.17522C20.2371 9.0565 19.9499 8.99672 19.66 9H14Z"
                        stroke="#737380"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                )}
              </Question>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
