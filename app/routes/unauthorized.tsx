import { Link } from "react-router";
import type { Route } from "./+types/unauthorized";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Não Autorizado - praxis CRM" },
    { name: "description", content: "Acesso não autorizado" },
  ];
}

export default function Unauthorized() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-md w-full text-center">
        {/* Ícone de erro */}
        <div className="flex justify-center mb-6">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-red-100">
            <svg
              className="h-12 w-12 text-red-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          </div>
        </div>

        {/* Título e descrição */}
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Acesso Não Autorizado
        </h1>
        <p className="text-lg text-gray-600 mb-8">
          Você precisa estar autenticado para acessar esta página.
        </p>

        {/* Botões de ação */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-lg border border-transparent bg-blue-600 px-6 py-3 text-base font-medium text-white shadow-sm transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            Fazer Login
          </Link>
          <Link
            to="/register"
            className="inline-flex items-center justify-center rounded-lg border border-gray-300 bg-white px-6 py-3 text-base font-medium text-gray-700 shadow-sm transition-colors hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            Criar Conta
          </Link>
        </div>

        {/* Informação adicional */}
        <p className="mt-8 text-sm text-gray-500">
          Se você já possui uma conta, faça login para continuar.
        </p>
      </div>
    </div>
  );
}

