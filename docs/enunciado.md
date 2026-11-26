# Sistema de Treinos Esportivos com Carga e Risco de Lesão

## 1. Contextualização

Um clube de futebol deseja informatizar o gerenciamento semanal dos treinos dos atletas. A comissão técnica precisa registrar sessões, acompanhar a carga acumulada e identificar situações de possível sobrecarga. O sistema deve preservar os históricos e permitir consultas por jogador, posição e tipo de treino.

> O indicador de risco desta atividade é exclusivamente didático e não corresponde a diagnóstico ou predição clínica de lesão.

## 2. Desafio e requisitos técnicos

- Construir uma API REST com persistência em MySQL por meio do ORM Sequelize. Todas as operações de acesso a dados devem utilizar métodos do Sequelize com `async/await`; não utilizar comandos SQL escritos diretamente nas funcionalidades principais.
- Instalar e configurar `sequelize`, `mysql2`, `express` e `dotenv`; usar Sequelize com o dialeto `mysql`.
- Definir models com validações e associações (`hasMany` e `belongsTo`).
- Implementar operações `create`, `findAll`, `findByPk` ou `findOne`, `update` e `destroy` (ou equivalentes por instância).
- Empregar `try/catch`, respostas JSON, códigos HTTP adequados e variáveis de ambiente para credenciais.
- Utilizar agregações Sequelize (`sum`, `count`, `fn/col` e `group`), além de `include` para relacionamentos.
- Separar, preferencialmente, models, controllers, services, routes e configuração do banco.

## 3. Modelagem do banco de dados com Sequelize

Criar o banco de dados no MySQL e definir ao menos os models abaixo. Os tipos correspondem aos tipos de dados do Sequelize (`DataTypes`).

| Model | Atributos mínimos |
| --- | --- |
| Jogador | `id` (`INTEGER`, PK), `nome` (`STRING`), `posicao` (`ENUM`: `G`, `Z`, `M`, `A`), `ativo` (`BOOLEAN`) |
| Treino | `id` (`INTEGER`, PK), `codigo` (`STRING`, `UNIQUE`), `jogadorId` (FK), `dataTreino` (`DATE`), `tipo` (`ENUM`: `F`, `T`, `E`), `duracaoMin` (`INTEGER`), `intensidade` (`INTEGER`), `carga` (`DECIMAL`) |
| Configuracao | `id` (`INTEGER`, PK), `cargaMaximaSemanal` (`DECIMAL`), `dataVigencia` (`DATE`, opcional) |

Associações obrigatórias: `Jogador.hasMany(Treino)` e `Treino.belongsTo(Jogador)`. A aplicação deve validar intensidade de 1 a 10, duração positiva, código único, tipo e posição válidos. Não apagar o histórico quando um jogador for desativado.

O aluno deverá explicar a estratégia de criação das tabelas: migrations com Sequelize CLI (preferencial) ou sincronização controlada em ambiente de desenvolvimento. Não utilizar `sync({ force: true })` em bases com dados a preservar.

## 4. Regras de negócio

| Tipo de treino | Código | Multiplicador |
| --- | --- | --- |
| Físico | `F` | 1,5 |
| Técnico | `T` | 1,2 |
| Estratégico | `E` | 1,0 |

**Carga do treino** = `(duração em minutos / 10) × intensidade × multiplicador`.

Exemplo: treino físico de 60 minutos, intensidade 8 → `(60 / 10) × 8 × 1,5 = 72` pontos.

A carga semanal é a soma das cargas das sessões do jogador dentro da semana consultada (segunda-feira a domingo). Marcar `"RISCO DE SOBRECARGA"` somente quando essa soma for estritamente maior que a carga máxima semanal configurada; no empate, não sinalizar risco.

A intensidade deve ser validada pelo model ou serviço e retornada como erro HTTP `400` em caso de valor inválido; não é necessário usar `while` de entrada no console.

## 5. Funcionalidades e funções assíncronas

### 5.1. Jogadores, configuração e treinos

- Cadastrar, listar, consultar, atualizar e desativar jogadores.
- Cadastrar/atualizar e consultar o limite máximo semanal de carga.
- Cadastrar treino vinculado ao jogador ativo, calcular sua carga e armazená-la.
- Listar treinos com dados do jogador e filtrar por atleta, tipo e período.
- Excluir um treino pelo código, com retorno `404` caso não exista.

### 5.2. Funções mínimas

| Função | Responsabilidade |
| --- | --- |
| `cadastrarJogador()` | `Model.create()` |
| `listarJogadores()` | `Model.findAll()` |
| `atualizarJogador()` | `Model.update()` / `instância.update()` |
| `desativarJogador()` | Alterar `ativo` para `false` |
| `registrarTreino()` | Validar, calcular e criar treino |
| `listarTreinos()` | `findAll()` com `include` e `where` |
| `excluirTreino()` | `destroy()` com verificação |
| `calcularCarga()` | Regra de negócio em função reutilizável |
| `gerarRelatorioSemanal()` | Agregações e consolidação da semana |

## 6. Relatório semanal de performance

Disponibilizar relatório por semana de referência, contendo:

| Indicador | Descrição |
| --- | --- |
| Total de treinos | Quantidade cadastrada na semana |
| Por jogador | Carga semanal e número de treinos |
| Maior carga semanal | Nome, posição, total e quantidade de treinos |
| Menor carga semanal | Nome, posição e total |
| Jogadores em risco | Contagem daqueles que excederam o limite |
| Média por tipo | Carga média das sessões `F`, `T` e `E` |
| Por posição | Quantidade total de treinos e carga média por sessão |

Obrigatório demonstrar consultas com Sequelize usando `include`, `where`, `Op.between` ou equivalente, `group` e funções de agregação. Explicitar tratamento de semanas sem treinos e empates. Considerar jogadores com pelo menos um treino na semana para os rankings, informando esse critério no relatório.

## 7. API REST obrigatória

| Método | Endpoint | Finalidade |
| --- | --- | --- |
| `POST` | `/jogadores` | Cadastrar atleta |
| `GET` | `/jogadores` | Listar atletas |
| `GET` | `/jogadores/:id` | Consultar atleta |
| `PUT` | `/jogadores/:id` | Atualizar atleta |
| `PATCH` | `/jogadores/:id/desativar` | Desativar atleta |
| `GET` / `PUT` | `/configuracao` | Consultar ou atualizar limite |
| `POST` | `/treinos` | Registrar sessão |
| `GET` | `/treinos` | Listar e filtrar sessões |
| `GET` | `/treinos/jogador/:id` | Treinos do atleta |
| `DELETE` | `/treinos/:codigo` | Excluir sessão |
| `GET` | `/relatorios/semanal?data=2026-10-05` | Consolidar semana |

Usar status `200`, `201`, `400`, `404`, `409` e `500` conforme a situação, sem expor detalhes sensíveis do banco. O exemplo de data serve apenas para demonstrar o formato da requisição.

## 8. Testes obrigatórios

- Cadastrar ao menos seis atletas cobrindo as quatro posições e vinte treinos com os três tipos.
- Configurar um limite que produza pelo menos um atleta acima do limite e um abaixo.
- Validar manualmente a carga de um treino e confrontar com a resposta da API.
- Testar código duplicado, intensidade inválida e duração não positiva.
- Testar cadastro de treino para atleta inexistente ou inativo.
- Consultar duas semanas diferentes e comparar indicadores por atleta, tipo e posição.
- Demonstrar tratamento de falhas sem vazar credenciais.

## 9. Entregáveis

- Código-fonte completo do projeto Node.js, incluindo models, associações, rotas, controllers e services.
- Migrations e seeders (ou script de criação documentado) e massa de dados de teste.
- Arquivo `.env.example` sem senhas reais e `README` com instruções de execução.
- Evidências das requisições e respostas pelo Swagger.
- Breve explicação de onde Sequelize e `async/await` foram utilizados.
