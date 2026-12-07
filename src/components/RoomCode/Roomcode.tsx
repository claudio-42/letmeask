import { toast } from "react-toastify";

import copyImg from "../../assets/images/copy.svg";

import "./room-code.scss";

type RoomCodeProps = {
  code: string;
};

export function RoomCode({ code }: RoomCodeProps) {
  async function copyRoomCode() {
    try {
      await navigator.clipboard.writeText(code);
      toast.success("Código da sala copiado!");
    } catch {
      toast.error("Não foi possível copiar. Selecione o código e copie manualmente.");
    }
  }

  return (
    <button className="room-code" onClick={copyRoomCode} title="Copiar código da sala">
      <div>
        <img src={copyImg} alt="Copiar código da sala" />
      </div>
      <span>
        <strong>Sala</strong> #{code}
      </span>
    </button>
  );
}
