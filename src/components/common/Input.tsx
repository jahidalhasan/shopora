import React from "react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export function Input({ label, error, className = "", ...props }: InputProps) {
  return (
    <div className="mb-4">
      {label && (
        <label className="label" htmlFor={props.id}>
          {label}
        </label>
      )}
      <input
        className={`input ${error ? "border-error focus:ring-error-500 focus:border-error-500" : ""} ${className}`}
        id={props.id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${props.id}-error` : undefined}
        {...props}
      />
      {error && (
        <p id={`${props.id}-error`} className="mt-1 text-xs text-error">
          {error}
        </p>
      )}
    </div>
  );
}

export function Textarea({ label, error, className = "", ...props }: InputProps & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <div className="mb-4">
      {label && <label className="label" htmlFor={props.id}>{label}</label>}
      <textarea
        className={`input ${error ? "border-error focus:ring-error-500 focus:border-error-500" : ""} ${className}`}
        id={props.id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${props.id}-error` : undefined}
        {...props}
      />
      {error && (
        <p id={`${props.id}-error`} className="mt-1 text-xs text-error">
          {error}
        </p>
      )}
    </div>
  );
}
