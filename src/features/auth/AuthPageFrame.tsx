import type { ReactNode } from 'react';
import { Link } from 'react-router';

interface AuthPageFrameProps {
  title: string;
  description: string;
  children: ReactNode;
}

export function AuthPageFrame({ title, description, children }: AuthPageFrameProps) {
  return (
    <main className="min-h-screen bg-canvas px-4 py-8 text-text-primary sm:px-6 sm:py-12">
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-md flex-col justify-center">
        <Link
          aria-label="CliniCenter"
          className="mb-8 text-center text-4xl font-bold tracking-tight text-brand-900"
          to="/"
        >
          Clini<span className="text-brand-700">Center</span>
        </Link>
        <section
          aria-labelledby="auth-title"
          className="rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8"
        >
          <h1 className="text-2xl font-semibold text-brand-900" id="auth-title">
            {title}
          </h1>
          <p className="mt-2 text-sm leading-6 text-text-secondary">{description}</p>
          <div className="mt-6">{children}</div>
        </section>
        <p className="mt-6 text-center text-lg text-text-secondary">
          Sua clínica, conectada.
        </p>
      </div>
    </main>
  );
}
