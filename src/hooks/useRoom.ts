import { useEffect, useState } from "react";
import { onValue, ref } from "firebase/database";

import { database, isValidRoomCode } from "../services/firebase";
import { useAuth } from "./useAuth";

type FirebaseQuestions = Record<
  string,
  {
    author: { name: string; avatar: string };
    content: string;
    isAnswered: boolean;
    isHighlighted: boolean;
    likes?: Record<string, { authorId: string }>;
  }
>;

export type QuestionType = {
  id: string;
  author: { name: string; avatar: string };
  content: string;
  isAnswered: boolean;
  isHighlighted: boolean;
  likeCount: number;
  likeId: string | undefined;
};

type RoomState = {
  loading: boolean;
  exists: boolean;
  title: string;
  authorId?: string;
  endedAt?: string;
  questions: QuestionType[];
};

const initialState: RoomState = { loading: true, exists: false, title: "", questions: [] };

// Não respondidas antes das respondidas, destacadas no topo, depois as mais curtidas.
function sortQuestions(a: QuestionType, b: QuestionType) {
  if (a.isAnswered !== b.isAnswered) return a.isAnswered ? 1 : -1;
  if (a.isHighlighted !== b.isHighlighted) return a.isHighlighted ? -1 : 1;
  return b.likeCount - a.likeCount;
}

export function useRoom(roomId: string | undefined) {
  const { user } = useAuth();
  const [room, setRoom] = useState<RoomState>(initialState);

  useEffect(() => {
    if (!roomId || !isValidRoomCode(roomId)) {
      setRoom({ ...initialState, loading: false });
      return;
    }

    setRoom(initialState);

    return onValue(
      ref(database, `rooms/${roomId}`),
      (snapshot) => {
        const data = snapshot.val();
        if (!data) {
          setRoom({ ...initialState, loading: false });
          return;
        }

        const firebaseQuestions: FirebaseQuestions = data.questions ?? {};
        const questions = Object.entries(firebaseQuestions)
          .map(([key, value]) => {
            const likes = Object.entries(value.likes ?? {});
            return {
              id: key,
              content: value.content,
              author: value.author,
              isHighlighted: !!value.isHighlighted,
              isAnswered: !!value.isAnswered,
              likeCount: likes.length,
              likeId: likes.find(([, like]) => like.authorId === user?.id)?.[0],
            };
          })
          .sort(sortQuestions);

        setRoom({
          loading: false,
          exists: true,
          title: data.title ?? "",
          authorId: data.authorId,
          endedAt: typeof data.endedAt === "string" ? data.endedAt : undefined,
          questions,
        });
      },
      () => setRoom({ ...initialState, loading: false })
    );
  }, [roomId, user?.id]);

  return room;
}
