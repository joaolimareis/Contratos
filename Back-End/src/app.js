import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";
import swaggerUi from "swagger-ui-express";
import swaggerJsdoc from "swagger-jsdoc";
import cookieParser from "cookie-parser";

import usuariosRoutes from "./routes/usuariosRoutes.js";
import locatariosRoutes from "./routes/locatariosRotues.js";
import locadorRoutes from "./routes/locadorRoutes.js";
import imoveisRoutes from "./routes/imoveisRoutes.js";
import contratosRoutes from "./routes/contratosRoutes.js";
import recebimentosRoutes from "./routes/recebimentosRoutes.js";
import loginRoutes from "./routes/loginRoutes.js";

import errorHandling from "./middlewares/errorHandler.js";
import authMiddleware from "./middlewares/authMiddleware.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

const app = express();

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

app.use(express.json());
app.use(cookieParser());

app.use((req, res, next) => {
  console.log(`${req.method} ${req.originalUrl}`);
  next();
});

const isProduction =
  process.env.NODE_ENV === "production" ||
  process.env.VERCEL === "1";

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "API CONTRATOS",
      version: "2.1.0",
      description: "Documentação da API",
    },
    servers: isProduction
      ? [
          {
            url: "https://contratos-henna.vercel.app",
            description: "Banco teste Neon",
          },
        ]
      : [
          {
            url: "http://localhost:3001",
            description: "Local",
          },
        ],
  },

  apis: [
    path
      .join(__dirname, "routes", "*.js")
      .replaceAll("\\", "/"),
  ],
};

const specs = swaggerJsdoc(options);

const swaggerOptions = {
  customCss: `
    .swagger-ui .topbar {
      display: none !important;
    }

    .curl-command {
      display: none !important;
    }
  `,

  customCssUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.17.14/swagger-ui.min.css",

  customJs: [
    "https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.17.14/swagger-ui-bundle.js",
    "https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.17.14/swagger-ui-standalone-preset.js",
  ],

  customfavIcon:
    "https://cdn.jsdelivr.net/gh/homarr-labs/dashboard-icons/svg/swagger.svg",

  swaggerOptions: {
    persistAuthorization: true,
  },
};

app.use("/api-docs", swaggerUi.serve);

app.get(
  "/api-docs",
  swaggerUi.setup(specs, swaggerOptions)
);

app.get("/", (req, res) => {
  res.redirect("/api-docs");
});

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "Backend funcionando",
  });
});

// ROTAS
// Rota pública: login (a rota /me já exige token por conta própria)
app.use("/api", loginRoutes);

// Daqui para baixo, todas as rotas exigem usuário autenticado
app.use("/api", authMiddleware);
app.use("/api", usuariosRoutes);
app.use("/api", locatariosRoutes);
app.use("/api", locadorRoutes);
app.use("/api", imoveisRoutes);
app.use("/api", contratosRoutes);
app.use("/api", recebimentosRoutes);

// Arquivos enviados (contratos, comprovantes) também só com login
app.use("/uploads", authMiddleware, express.static(path.join(__dirname, "uploads")));

// TRATAMENTO DE ERROS — SEMPRE POR ÚLTIMO
app.use(errorHandling);

export default app;