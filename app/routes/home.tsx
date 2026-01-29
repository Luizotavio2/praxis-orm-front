import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router";
import type { Route } from "./+types/home";
import { isAuthenticated } from "../lib/auth";
import { authenticatedRequest } from "../lib/api";
import { Header } from "../components/Header";
import {
  Users,
  Briefcase,
  DollarSign,
  ArrowRight,
  LayoutDashboard,
  Clock,
} from "lucide-react";

interface DashboardSummary {
  summary: {
    totalClients: number;
    totalServices: number;
    totalRevenue: string;
    averageServicePrice: string;
    pendingServices: number;
    completedServices: number;
    cancelledServices: number;
  };
}

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Home - praxis CRM" },
    { name: "description", content: "Página inicial" },
  ];
}

export default function Home() {
  const navigate = useNavigate();
  const [summary, setSummary] = useState<DashboardSummary["summary"] | null>(
    null
  );
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated()) {
      navigate("/unauthorized", { replace: true });
      return;
    }

    const fetchSummary = async () => {
      try {
        setIsLoading(true);
        const data = await authenticatedRequest<DashboardSummary>(
          "/api/dashboard"
        );
        setSummary(data.summary);
        setError(null);
      } catch (err) {
        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError("Erro ao carregar dados");
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchSummary();
  }, [navigate]);

  if (!isAuthenticated()) {
    return null;
  }

  // Formatar valores monetários
  const formatCurrency = (value: string | number) => {
    const numValue = typeof value === "string" ? parseFloat(value) : value;
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(numValue);
  };

  // Formatar números
  const formatNumber = (value: number) => {
    return new Intl.NumberFormat("pt-BR").format(value);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      {/* Hero Section */}
      <div className="relative h-96 overflow-hidden">
        <img
          src="/homePageImg.jpg"
          alt="Business meeting"
          className="w-full h-full object-cover"
        />
        {/* Overlay escuro */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-900/60 to-indigo-900/40"></div>
        {/* Conteúdo sobre a imagem */}
        <div className="absolute inset-0 flex flex-col justify-center px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl w-full">
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
              Bem-vindo ao praxis CRM
            </h1>
            <p className="text-xl text-white/90 max-w-2xl mb-6">
              Gerencie seus clientes e serviços de forma eficiente e profissional
            </p>
            <Link
              to="/dashboard"
              className="inline-flex items-center rounded-lg border border-transparent bg-blue-600 px-6 py-3 text-base font-medium text-white shadow-sm hover:bg-blue-700 transition-colors"
            >
              <LayoutDashboard className="mr-2 h-5 w-5" />
              Ver Dashboard Completo
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Cards de KPIs */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 -mt-16 relative z-10">
        {isLoading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-8">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="bg-white rounded-lg shadow-md p-6 animate-pulse"
              >
                <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
                <div className="h-8 bg-gray-200 rounded w-3/4"></div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-8">
            <p className="text-red-800">{error}</p>
          </div>
        ) : summary ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-8">
            {/* Card Total de Clientes */}
            <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-blue-600">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    Total de Clientes
                  </p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">
                    {formatNumber(summary.totalClients)}
                  </p>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100">
                  <Users className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </div>

            {/* Card Total de Serviços */}
            <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-indigo-600">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    Total de Serviços
                  </p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">
                    {formatNumber(summary.totalServices)}
                  </p>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-100">
                  <Briefcase className="h-6 w-6 text-indigo-600" />
                </div>
              </div>
            </div>

            {/* Card Receita Total */}
            <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-green-600">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    Receita Total
                  </p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">
                    {formatCurrency(summary.totalRevenue)}
                  </p>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
                  <DollarSign className="h-6 w-6 text-green-600" />
                </div>
              </div>
            </div>

            {/* Card Serviços Pendentes */}
            <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-yellow-600">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    Pendentes
                  </p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">
                    {formatNumber(summary.pendingServices)}
                  </p>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-yellow-100">
                  <Clock className="h-6 w-6 text-yellow-600" />
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
