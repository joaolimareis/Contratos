# Sistema de Gestão de Contratos de Aluguel

> 🇺🇸 [Read in English](README.md)

Sistema completo para gerenciar imóveis de aluguel: locadores, locatários, imóveis, contratos e recebimentos mensais, com recibos em PDF e armazenamento de documentos.

O projeto nasceu de uma necessidade real: minha família controlava contratos e pagamentos de aluguel com documentos espalhados e planilhas manuais. Criei o sistema para centralizar tudo e usei o projeto para aprender back-end de ponta a ponta, da modelagem dos dados até o deploy.

**Stack:** Node.js · Express · PostgreSQL · Sequelize · JWT · Armazenamento compatível com S3 · Docker · React (Vite)

---

## Funcionalidades

- **CRUD** de locadores, locatários, imóveis, contratos, recebimentos e usuários
- **Contratos:** envio e download do PDF do contrato assinado
- **Recebimentos:** vencimento, valor cobrado x recebido, status e envio de comprovante
- **Recibos em PDF gerados automaticamente**, com numeração sequencial (pdfmake)
- **Autenticação** com JWT em cookie httpOnly e senhas com bcrypt
- **Validação de entrada** com middlewares (Joi/Zod) nas rotas de escrita
- **Documentação interativa** com Swagger em `/api-docs`
- **Armazenamento de arquivos** em storage compatível com S3 (Garage, localmente)

## Arquitetura

```mermaid
flowchart LR
    UI[React + Vite] -->|REST, cookie JWT| API[API Express]
    API --> V[Middlewares de validação e autenticação]
    V --> S[Services]
    S --> ORM[Sequelize]
    ORM --> DB[(PostgreSQL)]
    S --> ST[(Storage S3)]
    S --> PDF[Recibos em PDF]
```

O back-end segue camadas: `routes → middlewares → controllers → services → models`.

## Modelo de dados

```mermaid
erDiagram
    LOCADOR ||--o{ IMOVEIS : possui
    IMOVEIS ||--o{ CONTRATOS : "é alugado em"
    LOCATARIOS ||--o{ CONTRATOS : assina
    CONTRATOS ||--o{ RECEBIMENTOS : gera
```

As mudanças de esquema são versionadas com migrations do Sequelize.

## Como rodar

Requisitos: Docker, Docker Compose e Node.js 20+.

```bash
git clone https://github.com/joaolimareis/Contratos.git
cd Contratos
cp .env.example .env        # preencha os valores (veja os comentários do arquivo)
docker compose up -d        # PostgreSQL + storage + API
```

- API: http://localhost:3001/api
- Documentação: http://localhost:3001/api-docs

Front-end:

```bash
cd frontend
npm install
npm run dev                 # http://localhost:5173
```

## Decisões de segurança

- Senhas com bcrypt; JWT em cookie httpOnly (inacessível ao JavaScript)
- Todas as rotas, inclusive os arquivos enviados, exigem login (exceto `POST /api/login`)
- Segredos só em variáveis de ambiente (documentadas em `.env.example`; o `.env` nunca vai para o Git)
- Portas do banco e do storage expostas só em `localhost` no Docker Compose

Detalhes da revisão de segurança de dezembro de 2026 e das correções: [SECURITY.md](SECURITY.md) (em inglês).

## O que aprendi

- Modelar um banco relacional e evoluí-lo com segurança usando migrations
- Organizar uma API em camadas, mantendo as regras de negócio fora das rotas
- Lidar com upload de arquivos e gerar documentos (PDF) no servidor
- Segurança básica de aplicação: autenticação, gestão de segredos e mínima exposição

## Próximos passos

- [ ] Corrigir e ampliar os testes automatizados (Vitest + Supertest) e rodá-los no GitHub Actions
- [ ] Permissões por perfil (administrador x somente leitura)
- [ ] Limite de tentativas na rota de login
- [ ] Painel com receita mensal e recebimentos em atraso

## Autor

**João Victor Reis de Lima** · [LinkedIn](https://www.linkedin.com/in/joaolimareis) · [GitHub](https://github.com/joaolimareis)
