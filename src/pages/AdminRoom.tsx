import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ref, remove, update } from "firebase/database";
import { toast } from "react-toastify";

import emptyImg from "../assets/images/empty-questions.svg";

import { Button } from "../components/Button/Button";
import { Logo } from "../components/Logo";
import { UserBadge } from "../components/UserBadge";
import { Question, QuestionAction } from "../components/Question/Question";
import { IconCheck, IconLike, IconStar, IconTrash, IconUndo } from "../components/Icons";
import { RoomCode } from "../components/RoomCode/Roomcode";
import { useAuth } from "../hooks/useAuth";
import { useRoom } from "../hooks/useRoom";
import { database } from "../services/firebase";
import { NotFound } from "./NotFound";

import "../styles/room.scss";

export function AdminRoom() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { id: roomId = "" } = useParams();

  const room = useRoom(roomId);
  const isAdmin = !!user && user.id === room.authorId;

  // Quem não criou a sala é levado para a visão de participante.
  useEffect(() => {
    if (!authLoading && !room.loading && room.exists && !isAdmin) {
      navigate(`/rooms/${roomId}`, { replace: true });
    }
  }, [authLoading, room.loading, room.exists, isAdmin, roomId, navigate]);

  async function run(action: Promise<void>, errorMessage: string) {
    try {
      await action;
      return true;
    } catch (error) {
      console.error(error);
      toast.error(errorMessage);
      return false;
    }
  }

  async function handleEndRoom() {
    if (!window.confirm("Encerrar a sala? Ninguém mais poderá enviar perguntas.")) {
      return;
    }
    const ok = await run(
      update(ref(database, `rooms/${roomId}`), { endedAt: new Date().toISOString() }),
      "Não foi possível encerrar a sala."
    );
    if (ok) {
      toast.info("Sala encerrada.");
    }
  }

  async function handleDeleteQuestion(questionId: string) {
    if (window.confirm("Tem certeza que você deseja excluir esta pergunta?")) {
      await run(remove(ref(database, `rooms/${roomId}/questions/${questionId}`)), "Não foi possível excluir.");
    }
  }

  async function handleCheckQuestionAsAnswered(questionId: string) {
    await run(
      update(ref(database, `rooms/${roomId}/questions/${questionId}`), { isAnswered: true, isHighlighted: false }),
      "Não foi possível marcar como respondida."
    );
  }

  async function handleReopenQuestion(questionId: string) {
    await run(
      update(ref(database, `rooms/${roomId}/questions/${questionId}`), { isAnswered: false }),
      "Não foi possível reabrir a pergunta."
    );
  }

  async function handleToggleHighlight(questionId: string, isHighlighted: boolean) {
    await run(
      update(ref(database, `rooms/${roomId}/questions/${questionId}`), { isHighlighted: !isHighlighted }),
      "Não foi possível destacar a pergunta."
    );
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
            {room.endedAt ? (
              <Button isOutlined disabled>
                Sala encerrada
              </Button>
            ) : (
              <Button isOutlined onClick={handleEndRoom} disabled={!isAdmin}>
                Encerrar sala
              </Button>
            )}
          </div>
        </div>
      </header>

      <main>
        <div className="room-title">
          <h1>{room.loading ? "Carregando..." : `Sala ${room.title}`}</h1>
          {room.questions.length > 0 && <span>{room.questions.length} pergunta(s)</span>}
        </div>

        {room.endedAt && (
          <div className="room-closed">Esta sala foi encerrada. As perguntas continuam visíveis.</div>
        )}

        {!room.loading && room.questions.length === 0 ? (
          <div className="empty-state">
            <img src={emptyImg} alt="" />
            <h2>Nenhuma pergunta por aqui...</h2>
            <p>Envie o código desta sala para as pessoas e as perguntas aparecem aqui em tempo real.</p>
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
                {question.likeCount > 0 && (
                  <span className="like-count" title={`${question.likeCount} voto(s)`}>
                    <IconLike width={18} height={18} />
                    {question.likeCount}
                  </span>
                )}
                {question.isAnswered ? (
                  <QuestionAction label="Reabrir pergunta" onClick={() => handleReopenQuestion(question.id)}>
                    <IconUndo />
                  </QuestionAction>
                ) : (
                  <>
                    <QuestionAction
                      label="Marcar como respondida"
                      variant="success"
                      onClick={() => handleCheckQuestionAsAnswered(question.id)}
                    >
                      <IconCheck />
                    </QuestionAction>
                    <QuestionAction
                      label={question.isHighlighted ? "Tirar destaque" : "Destacar pergunta"}
                      variant="highlight"
                      active={question.isHighlighted}
                      onClick={() => handleToggleHighlight(question.id, question.isHighlighted)}
                    >
                      <IconStar filled={question.isHighlighted} />
                    </QuestionAction>
                  </>
                )}
                <QuestionAction label="Excluir pergunta" variant="danger" onClick={() => handleDeleteQuestion(question.id)}>
                  <IconTrash />
                </QuestionAction>
              </Question>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
