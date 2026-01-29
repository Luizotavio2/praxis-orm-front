import { useState, useEffect } from "react";
import type { FormEvent } from "react";
import { useNavigate, Link } from "react-router";
import type { Route } from "./+types/services.new";
import { isAuthenticated } from "../lib/auth";
import { authenticatedRequest } from "../lib/api";
import { Header } from "../components/Header";
import { ArrowLeft, Plus } from "lucide-react";

interface Client {
  id: number;
  name: string;
}

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Novo Serviço - praxis CRM" },
    { name: "description", content: "Criar novo serviço" },
  ];
}

export default function NewService() {
  const navigate = useNavigate();
  const [clients, setClients] = useState<Client[]>([]);
  const [clientId, setClientId] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [serviceDate, setServiceDate] = useState("");
  const [status, setStatus] = useState<"pending" | "completed" | "cancelled">(
    "pending"
  );
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetchingClients, setIsFetchingClients] = useState(true);

  useEffect(() => {
    if (!isAuthenticated()) {
      navigate("/unauthorized", { replace: true });
      return;
    }

    fetchClients();

    // Set default date to today
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    setServiceDate(today.toISOString().slice(0, 16));
  }, [navigate]);

  const fetchClients = async () => {
    try {
      setIsFetchingClients(true);
      setError(null);
      const data = await authenticatedRequest<{ data: Client[]; pagination: any }>(
        "/api/clients?limit=100"
      );
      if (data && data.data) {
        setClients(data.data);
      } else {
        setError("Formato de resposta inválido ao buscar clientes");
      }
    } catch (err) {
      if (err instanceof Error) {
        setError(`Erro ao carregar clientes: ${err.message}`);
      } else {
        setError("Erro ao carregar clientes. Verifique sua conexão.");
      }
    } finally {
      setIsFetchingClients(false);
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (!clientId) {
      setError("Cliente é obrigatório");
      return;
    }
    if (!description.trim()) {
      setError("Descrição é obrigatória");
      return;
    }
    if (!price || parseFloat(price) <= 0) {
      setError("Preço deve ser maior que zero");
      return;
    }
    if (!serviceDate) {
      setError("Data do serviço é obrigatória");
      return;
    }

    setIsLoading(true);

    try {
      const serviceDateISO = new Date(serviceDate).toISOString();
      await authenticatedRequest("/api/services", {
        method: "POST",
        body: JSON.stringify({
          clientId: parseInt(clientId),
          description: description.trim(),
          price: parseFloat(price),
          serviceDate: serviceDateISO,
          status,
        }),
      });
      navigate("/services");
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Erro ao criar serviço");
      }
      setIsLoading(false);
    }
  };

  if (!isAuthenticated()) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-8">
        <Link
          to="/services"
          className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeft className="mr-2 h-5 w-5" />
          Voltar para Serviços
        </Link>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center space-x-3 mb-6">
            <Plus className="h-8 w-8 text-blue-600" />
            <h1 className="text-3xl font-bold text-gray-900">Novo Serviço</h1>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="rounded-lg bg-red-50 border border-red-200 p-4">
                <p className="text-sm font-medium text-red-800">{error}</p>
              </div>
            )}

            <div>
              <label
                htmlFor="clientId"
                className="block text-sm font-medium text-gray-700 mb-1.5"
              >
                Cliente <span className="text-red-500">*</span>
              </label>
              <select
                id="clientId"
                required
                value={clientId}
                onChange={(e) => setClientId(e.target.value)}
                disabled={isFetchingClients || isLoading}
                className="block w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-20 disabled:opacity-50"
              >
                <option value="">
                  {isFetchingClients
                    ? "Carregando..."
                    : clients.length === 0
                    ? "Nenhum cliente encontrado"
                    : "Selecione um cliente"}
                </option>
                {clients.map((client) => (
                  <option key={client.id} value={client.id}>
                    {client.name}
                  </option>
                ))}
              </select>
              {!isFetchingClients && clients.length === 0 && (
                <p className="mt-2 text-sm text-gray-600">
                  Você precisa criar um cliente antes de cadastrar um serviço.{" "}
                  <Link
                    to="/clients/new"
                    className="text-blue-600 hover:text-blue-800 underline"
                  >
                    Criar cliente agora
                  </Link>
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="description"
                className="block text-sm font-medium text-gray-700 mb-1.5"
              >
                Descrição <span className="text-red-500">*</span>
              </label>
              <textarea
                id="description"
                rows={4}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="block w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-20"
                placeholder="Descreva o serviço a ser realizado"
                disabled={isLoading}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label
                  htmlFor="price"
                  className="block text-sm font-medium text-gray-700 mb-1.5"
                >
                  Preço (R$) <span className="text-red-500">*</span>
                </label>
                <input
                  id="price"
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="block w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-20"
                  placeholder="0.00"
                  disabled={isLoading}
                />
              </div>

              <div>
                <label
                  htmlFor="serviceDate"
                  className="block text-sm font-medium text-gray-700 mb-1.5"
                >
                  Data do Serviço <span className="text-red-500">*</span>
                </label>
                <input
                  id="serviceDate"
                  type="datetime-local"
                  required
                  value={serviceDate}
                  onChange={(e) => setServiceDate(e.target.value)}
                  className="block w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-20"
                  disabled={isLoading}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="status"
                className="block text-sm font-medium text-gray-700 mb-1.5"
              >
                Status
              </label>
              <select
                id="status"
                value={status}
                onChange={(e) =>
                  setStatus(
                    e.target.value as "pending" | "completed" | "cancelled"
                  )
                }
                className="block w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-20"
                disabled={isLoading}
              >
                <option value="pending">Pendente</option>
                <option value="completed">Completo</option>
                <option value="cancelled">Cancelado</option>
              </select>
            </div>

            <div className="flex items-center justify-end space-x-3 pt-4">
              <Link
                to="/services"
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancelar
              </Link>
              <button
                type="submit"
                disabled={isLoading || isFetchingClients}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isLoading ? "Salvando..." : "Salvar"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

