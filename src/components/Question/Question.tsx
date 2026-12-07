import { ButtonHTMLAttributes, ReactNode } from "react";
import cx from "classnames";

import { IconCheck, IconStar } from "../Icons";

import "./question.scss";

type QuestionProps = {
  content: string;
  author: {
    name: string;
    avatar: string;
  };
  children?: ReactNode;
  isAnswered?: boolean;
  isHighlighted?: boolean;
};

export function Question({ content, author, isAnswered = false, isHighlighted = false, children }: QuestionProps) {
  const highlighted = isHighlighted && !isAnswered;

  return (
    <article className={cx("question", { answered: isAnswered, highlighted })}>
      {(highlighted || isAnswered) && (
        <div className="question-badges">
          {highlighted && (
            <span className="badge badge-highlight">
              <IconStar filled width={14} height={14} />
              Em destaque
            </span>
          )}
          {isAnswered && (
            <span className="badge badge-answered">
              <IconCheck width={14} height={14} />
              Respondida
            </span>
          )}
        </div>
      )}
      <p>{content}</p>
      <footer>
        <div className="user-info">
          <img src={author.avatar} alt="" referrerPolicy="no-referrer" />
          <span>{author.name}</span>
        </div>
        <div className="question-actions">{children}</div>
      </footer>
    </article>
  );
}

type ActionButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  label: string;
  variant?: "default" | "success" | "highlight" | "danger";
  active?: boolean;
};

// Botão de ação da pergunta: ícone com rótulo acessível, dica no hover e cor por tipo de ação.
export function QuestionAction({
  label,
  variant = "default",
  active = false,
  className,
  children,
  ...props
}: ActionButtonProps) {
  return (
    <button
      type="button"
      className={cx("question-action", `variant-${variant}`, { active }, className)}
      aria-label={label}
      aria-pressed={active || undefined}
      data-tooltip={label}
      {...props}
    >
      {children}
    </button>
  );
}
