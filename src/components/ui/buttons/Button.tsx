"use client";
import React from "react";
import styles from "./button.module.scss";

type ButtonVariant = "primary" | "secondary" | "danger";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export const buttonClass = (
  variant: ButtonVariant = "primary",
  size: ButtonSize = "md",
) => `${styles.button} ${styles[variant]} ${styles[size]}`;

export default function Button({
  label,
  variant,
  size,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button type={type} className={buttonClass(variant, size)} {...props}>
      {label}
    </button>
  );
}
