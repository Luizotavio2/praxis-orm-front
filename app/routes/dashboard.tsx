import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import type { Route } from "./+types/dashboard";
import { isAuthenticated } from "../lib/auth";
import { authenticatedRequest } from "../lib/api";
import { Header } from "../components/Header";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import {
  Users,
  Briefcase,
  DollarSign,
  Clock,
  CheckCircle,
  XCircle,
} from "lucide-react";

interface DashboardData {
  summary: {
    totalClients: number;
    totalServices: number;
    totalRevenue: string;
    averageServicePrice: string;
    pendingServices: number;
    completedServices: number;
    cancelledServices: number;
  };
  recentClients: Array<{
    id: number;
    name: string;
    phone: string;
    createdAt: string;
  }>;
  recentServices: Array<{
    id: number;
    description: string;
    price: number;
    status: string;
    serviceDate: string;
    client: {
      id: number;
      name: string;
    };
  }>;
  revenueByMonth: Array<{
    month: string;
    revenue: number;
  }>;
  servicesByStatus: {
    pending?: number;
    completed?: number;
    cancelled?: number;
  };
}

const COLORS = {
  pending: "#EAB308", // yellow-500
  completed: "#22C55E", // green-500
  cancelled: "#EF4444", // red-500
};

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Dashboard - praxis CRM" },
    { name: "description", content: "Dashboard com métricas e gráficos" },
  ];
}

export default function Dashboard() {
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated()) {
      navigate("/unauthorized", { replace: true });
      return;
    }

    const fetchDashboard = async () => {
      try {
        setIsLoading(true);
        const data = await authenticatedRequest<DashboardData>("/api/dashboard");
        setDashboardData(data);
        setError(null);
      } catch (err) {
        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError("Erro ao carregar dados do dashboard");
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboard();
  }, [navigate]);

  const formatCurrency = (value: string | number) => {
    const numValue = typeof value === "string" ? parseFloat(value) : value;
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(numValue);
  };

  const formatNumber = (value: number) => {
    return new Intl.NumberFormat("pt-BR").format(value);
  };

  const formatMonth = (month: string) => {
    const [year, monthNum] = month.split("-");
    const date = new Date(parseInt(year), parseInt(monthNum) - 1);
    return date.toLocaleDateString("pt-BR", { month: "short", year: "numeric" });
  };

  // Preparar dados para gráfico de pizza (status)
  const statusChartData = dashboardData
    ? [
        {
          name: "Pendente",
          value: dashboardData.servicesByStatus.pending || 0,
          color: COLORS.pending,
        },
        {
          name: "Completo",
          value: dashboardData.servicesByStatus.completed || 0,
          color: COLORS.completed,
        },
        {
          name: "Cancelado",
          value: dashboardData.servicesByStatus.cancelled || 0,
          color: COLORS.cancelled,
        },
      ].filter((item) => item.value > 0)
    : [];

  if (!isAuthenticated()) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="mt-2 text-gray-600">
            Visão geral das suas métricas e estatísticas
          </p>
        </div>

        {/* Loading State */}
        {isLoading && (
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
        )}

        {/* Error State */}
        {error && !isLoading && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-8">
            <p className="text-red-800">{error}</p>
          </div>
        )}

        {/* Cards de Métricas */}
        {dashboardData && (
          <>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-8">
              {/* Total de Clientes */}
              <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-blue-600">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">
                      Total de Clientes
                    </p>
                    <p className="text-3xl font-bold text-gray-900 mt-2">
                      {formatNumber(dashboardData.summary.totalClients)}
                    </p>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100">
                    <Users className="h-6 w-6 text-blue-600" />
                  </div>
                </div>
              </div>

              {/* Total de Serviços */}
              <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-indigo-600">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">
                      Total de Serviços
                    </p>
                    <p className="text-3xl font-bold text-gray-900 mt-2">
                      {formatNumber(dashboardData.summary.totalServices)}
                    </p>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-100">
                    <Briefcase className="h-6 w-6 text-indigo-600" />
                  </div>
                </div>
              </div>

              {/* Receita Total */}
              <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-green-600">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">
                      Receita Total
                    </p>
                    <p className="text-3xl font-bold text-gray-900 mt-2">
                      {formatCurrency(dashboardData.summary.totalRevenue)}
                    </p>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
                    <DollarSign className="h-6 w-6 text-green-600" />
                  </div>
                </div>
              </div>

              {/* Preço Médio */}
              <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-purple-600">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">
                      Preço Médio
                    </p>
                    <p className="text-3xl font-bold text-gray-900 mt-2">
                      {formatCurrency(dashboardData.summary.averageServicePrice)}
                    </p>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-purple-100">
                    <DollarSign className="h-6 w-6 text-purple-600" />
                  </div>
                </div>
              </div>
            </div>

            {/* Gráficos */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              {/* Gráfico de Receita por Mês */}
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">
                  Receita por Mês
                </h2>
                {dashboardData.revenueByMonth.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={dashboardData.revenueByMonth}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis
                        dataKey="month"
                        tickFormatter={formatMonth}
                        style={{ fontSize: "12px" }}
                      />
                      <YAxis
                        tickFormatter={(value) =>
                          `R$ ${(value / 1000).toFixed(0)}k`
                        }
                        style={{ fontSize: "12px" }}
                      />
                      <Tooltip
                        formatter={(value: number | undefined) => 
                          value ? formatCurrency(value) : formatCurrency(0)
                        }
                        labelFormatter={(label) => formatMonth(label)}
                      />
                      <Legend />
                      <Line
                        type="monotone"
                        dataKey="revenue"
                        stroke="#3B82F6"
                        strokeWidth={2}
                        name="Receita"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-64 text-gray-500">
                    <p>Nenhum dado disponível</p>
                  </div>
                )}
              </div>

              {/* Gráfico de Pizza - Status dos Serviços */}
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">
                  Serviços por Status
                </h2>
                {statusChartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={statusChartData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) =>
                          `${name}: ${percent ? (percent * 100).toFixed(0) : 0}%`
                        }
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {statusChartData.map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={entry.color}
                          />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-64 text-gray-500">
                    <p>Nenhum serviço encontrado</p>
                  </div>
                )}
              </div>
            </div>

            {/* Gráfico de Barras - Status dos Serviços */}
            <div className="bg-white rounded-lg shadow-md p-6 mb-8">
              <h2 className="text-xl font-bold text-gray-900 mb-4">
                Distribuição de Serviços por Status
              </h2>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart
                  data={[
                    {
                      name: "Pendente",
                      value: dashboardData.servicesByStatus.pending || 0,
                    },
                    {
                      name: "Completo",
                      value: dashboardData.servicesByStatus.completed || 0,
                    },
                    {
                      name: "Cancelado",
                      value: dashboardData.servicesByStatus.cancelled || 0,
                    },
                  ]}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="value" fill="#3B82F6" name="Quantidade" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Listas de Recentes */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Clientes Recentes */}
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">
                  Clientes Recentes
                </h2>
                {dashboardData.recentClients.length > 0 ? (
                  <div className="space-y-4">
                    {dashboardData.recentClients.map((client) => (
                      <div
                        key={client.id}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                      >
                        <div>
                          <p className="font-medium text-gray-900">
                            {client.name}
                          </p>
                          <p className="text-sm text-gray-600">
                            {client.phone || "Sem telefone"}
                          </p>
                        </div>
                        <p className="text-sm text-gray-500">
                          {new Date(client.createdAt).toLocaleDateString(
                            "pt-BR"
                          )}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500">Nenhum cliente encontrado</p>
                )}
              </div>

              {/* Serviços Recentes */}
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">
                  Serviços Recentes
                </h2>
                {dashboardData.recentServices.length > 0 ? (
                  <div className="space-y-4">
                    {dashboardData.recentServices.slice(0, 5).map((service) => (
                      <div
                        key={service.id}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                      >
                        <div className="flex-1">
                          <p className="font-medium text-gray-900">
                            {service.description}
                          </p>
                          <p className="text-sm text-gray-600">
                            {service.client.name} •{" "}
                            {formatCurrency(service.price)}
                          </p>
                        </div>
                        <div className="ml-4">
                          {service.status === "pending" && (
                            <Clock className="h-5 w-5 text-yellow-600" />
                          )}
                          {service.status === "completed" && (
                            <CheckCircle className="h-5 w-5 text-green-600" />
                          )}
                          {service.status === "cancelled" && (
                            <XCircle className="h-5 w-5 text-red-600" />
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500">Nenhum serviço encontrado</p>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

