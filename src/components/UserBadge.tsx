import { useAuth } from "../hooks/useAuth";

import "./user-badge.scss";

// Mostra com qual conta Google a pessoa está e permite sair ou trocar de conta.
export function UserBadge() {
  const { user, signOut } = useAuth();

  if (!user) {
    return null;
  }

  return (
    <div className="user-badge">
      <img src={user.avatar} alt="" referrerPolicy="no-referrer" />
      <span title={user.name}>{user.name}</span>
      <button type="button" onClick={signOut}>
        Sair
      </button>
    </div>
  );
}
