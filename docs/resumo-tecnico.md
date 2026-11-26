# Resumo Técnico — Sistema de Treinos Esportivos

## 1. Visão Geral

API REST desenvolvida em **Node.js** para gerenciamento semanal de treinos esportivos de um clube de futebol, com cálculo automático de carga de treino, consolidação semanal de desempenho e sinalização didática de risco de sobrecarga.

> **Aviso:** O indicador `"RISCO DE SOBRECARGA"` possui finalidade exclusivamente acadêmica e não corresponde a diagnóstico ou predição clínica de lesão.

### Arquitetura em Camadas (`src/`)

- `config/`: configuração de conexão Sequelize (`database.cjs`, `database.js`) e especificação OpenAPI (`swagger.js`).
- `database/`: versionamento e carga inicial do banco via `migrations/` e `seeders/`.
- `models/`: definição dos modelos `Jogador`, `Treino`, `Configuracao` e associações (`index.js`).
- `services/`: regras de negócio, validações, cálculo de carga e consultas/agregações no Sequelize.
- `controllers/`: recebimento das requisições HTTP, chamada assíncrona aos serviços e envio das respostas JSON.
- `routes/`: definição dos endpoints REST no Express.
- `middlewares/`: tratamento centralizado de erros (`errorHandler.js`).

---

## 2. Tecnologias Utilizadas

| Tecnologia | Pacote / Versão (`package.json`) | Finalidade |
| :--- | :--- | :--- |
| **Node.js (ES Modules)** | `"type": "module"` | Runtime JavaScript no servidor utilizando `import`/`export` |
| **Express** | `express` (`^4.19.2`) | Framework web para roteamento REST e middlewares |
| **MySQL** | `mysql2` (`^3.11.0`) | Driver de conexão com o banco relacional MySQL |
| **Sequelize ORM** | `sequelize` (`^6.37.3`) | Mapeamento objeto-relacional, validações, associações e agregações |
| **Sequelize CLI** | `sequelize-cli` (`^6.6.2`) | Execução de migrations e seeders (`.sequelizerc.cjs`) |
| **Dotenv** | `dotenv` (`^16.4.5`) | Carregamento de variáveis de ambiente a partir do `.env` |
| **Swagger UI** | `swagger-ui-express` (`^5.0.1`) | Documentação interativa da API em `/api-docs` |
| **Nodemon** | `nodemon` (`^3.1.4`) | Reinicialização automática em desenvolvimento (`npm run dev`) |

---

## 3. Funcionalidades Implementadas

### 3.1. Gestão de Atletas (`/jogadores`)
- `POST /jogadores`: cadastra atleta (`nome`, `posicao` entre `G`, `Z`, `M`, `A`, `ativo` padrão `true`) com retorno HTTP `201`.
- `GET /jogadores`: lista todos os atletas ordenados por `id`.
- `GET /jogadores/:id`: consulta atleta por ID (`404` se inexistente).
- `PUT /jogadores/:id`: atualiza `nome` e `posicao` do atleta.
- `PATCH /jogadores/:id/desativar`: altera `ativo` para `false` preservando integralmente o histórico de treinos (`400` caso já esteja desativado).

### 3.2. Configuração de Carga Máxima (`/configuracao`)
- `GET /configuracao`: retorna a configuração vigente de `cargaMaximaSemanal` (`404` se não houver registro).
- `PUT /configuracao`: atualiza a configuração existente ou cria uma nova caso não exista, exigindo valor positivo (`400` se inválido).

### 3.3. Registro, Consulta e Exclusão de Treinos (`/treinos`)
- **Cálculo de Carga (`calcularCarga`):** valida tipo (`F` = `1.5`, `T` = `1.2`, `E` = `1.0`), `duracaoMin` inteiro `> 0` e `intensidade` inteira entre `1` e `10`, aplicando:
  $$\text{carga} = \left(\frac{\text{duracaoMin}}{10}\right) \times \text{intensidade} \times \text{multiplicador}$$
- `POST /treinos`: verifica se o jogador existe (`404`) e está ativo (`400`), valida unicidade de `codigo` (`409` se duplicado), calcula a carga e persiste o treino (`201`).
- `GET /treinos`: lista treinos trazendo os dados do atleta via `include`, com suporte a filtros por `jogadorId`, `tipo` e período (`dataInicio` e `dataFim`).
- `GET /treinos/jogador/:id`: lista o histórico de treinos de um atleta específico (`404` se o jogador não existir).
- `DELETE /treinos/:codigo`: exclui sessão pelo código único (`404` se não existir).

### 3.4. Relatório Semanal de Performance (`/relatorios/semanal?data=YYYY-MM-DD`)
- **Janela semanal (`obterIntervaloSemana`):** calcula automaticamente segunda-feira (`00:00:00`) a domingo (`23:59:59`) a partir da data de referência informada.
- **Indicadores consolidados (`gerarRelatorioSemanal`):**
  - Total de treinos da semana.
  - Carga semanal e quantidade de treinos por jogador, sinalizando `"RISCO DE SOBRECARGA"` **exclusivamente** quando `cargaSemanal > cargaMaximaSemanal` (empates permanecem `"DENTRO DO LIMITE"`).
  - Maior e menor carga semanal (considerando apenas atletas com ao menos 1 treino na semana, com tratamento explícito de empates).
  - Contagem de jogadores em risco de sobrecarga.
  - Média de carga por tipo de treino (`F`, `T`, `E`).
  - Quantidade de treinos e carga média por sessão agrupados por posição (`G`, `Z`, `M`, `A`).
  - Tratamento seguro para semanas sem treinos (retorna contadores zerados e listas vazias).

### 3.5. Banco de Dados, Erros e Documentação
- **Migrations e Seeders:** estrutura criada em `src/database/migrations/` e massa inicial em `src/database/seeders/20261115000001-massa-dados-inicial.cjs` (1 configuração com limite `150.00`, 6 atletas cobrindo `G`, `Z`, `M`, `A` e 20 treinos dos tipos `F`, `T`, `E` distribuídos em duas semanas).
- **Tratamento Global de Erros (`src/middlewares/errorHandler.js`):** padroniza respostas JSON com status `400`, `404`, `409` e `500`, tratando `SequelizeValidationError`, `SequelizeUniqueConstraintError` e `AppError` sem expor credenciais ou detalhes internos do banco.
- **Swagger UI:** documentação interativa disponível em `/api-docs` (`src/config/swagger.js`).

---

## 4. Onde o Sequelize e `async/await` Foram Utilizados

Todas as interações com o MySQL foram implementadas exclusivamente via métodos assíncronos do **Sequelize ORM** com `async/await` e `try/catch`, sem uso de SQL escrito manualmente:

1. **Inicialização e Conexão (`src/server.js` e `src/models/index.js`)**
   - Em `src/server.js`, a função `iniciarServidor` é `async` e utiliza `await sequelize.authenticate()` dentro de `try/catch` para validar a conexão com o MySQL antes de subir o servidor Express.
   - Em `src/models/index.js`, os modelos `Jogador`, `Configuracao` e `Treino` são inicializados e relacionados com `Jogador.hasMany(Treino)` e `Treino.belongsTo(Jogador)`.

2. **Camada de Serviços (`src/services/*.js`)**
   - `jogadorService.js`: utiliza `await Jogador.create()`, `await Jogador.findAll()`, `await Jogador.findByPk()` e `await jogador.update()`.
   - `configuracaoService.js`: utiliza `await Configuracao.findOne()`, `await configExistente.update()` e `await Configuracao.create()`.
   - `treinoService.js`: utiliza `await Jogador.findByPk()`, `await Treino.findOne()`, `await Treino.create()`, `await Treino.findAll()` (com `include` de `Jogador` e filtros `where` / `Op.between`) e `await treino.destroy()`.
   - `relatorioService.js`: utiliza `await Configuracao.findOne()`, `await Treino.count()` e `await Treino.findAll()` com `Op.between`, `include`, `group` e funções agregadas `fn('COUNT')`, `fn('SUM')`, `fn('AVG')` e `col()`.

3. **Camada de Controllers (`src/controllers/*.js`)**
   - Todos os métodos dos controllers (`jogadorController.js`, `configuracaoController.js`, `treinoController.js` e `relatorioController.js`) são funções `async (req, res, next)` que aguardam (`await`) os respectivos serviços em blocos `try/catch`, encaminhando eventuais erros para o `errorHandler` via `next(error)`.

4. **Migrations e Seeders (`src/database/migrations/` e `src/database/seeders/`)**
   - Os arquivos `.cjs` executam operações `async up` e `async down` com `await queryInterface.createTable()`, `dropTable()`, `bulkInsert()` e `bulkDelete()`.
