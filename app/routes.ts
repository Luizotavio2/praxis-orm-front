import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/login.tsx"),
  route("register", "routes/register.tsx"),
  route("unauthorized", "routes/unauthorized.tsx"),
  route("home", "routes/home.tsx"),
  route("dashboard", "routes/dashboard.tsx"),
  route("clients", "routes/clients.tsx"),
  route("clients/new", "routes/clients.new.tsx"),
  route("clients/:id/edit", "routes/clients.$id.edit.tsx"),
  route("services", "routes/services.tsx"),
  route("services/new", "routes/services.new.tsx"),
  route("services/:id/edit", "routes/services.$id.edit.tsx"),
] satisfies RouteConfig;
