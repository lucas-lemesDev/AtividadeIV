# Sistema de Treinos Esportivos com Carga e Risco de Sobrecarga

API REST desenvolvida em Node.js (ES Modules) com Express, MySQL e Sequelize ORM para gerenciamento semanal de treinos de atletas, cálculo automatizado de carga e identificação didática de risco de sobrecarga.

> **Aviso Didático:** O indicador de risco de sobrecarga implementado neste sistema tem finalidade exclusivamente acadêmica e não substitui avaliações médicas ou fisiológicas clínicas.

---

## 1. Tecnologias Utilizadas

* **Runtime:** Node.js (padrão ES Modules — `import`/`export`)
* **Framework Web:** Express
* **Banco de Dados:** MySQL
* **ORM:** Sequelize (`mysql2` + `sequelize-cli`)
* **Documentação Interativa:** Swagger UI (`swagger-ui-express`)
* **Variáveis de Ambiente:** `dotenv`

---

## 2. Pré-requisitos e Execução

1. **Clonar o projeto e instalar dependências:**
   ```bash
   npm install
   ```

2. **Configurar variáveis de ambiente:**
   Copie o arquivo `.env.example` para `.env` e preencha com as credenciais do seu servidor MySQL:
   ```bash
   cp .env.example .env
   ```

3. **Criar o banco de dados no MySQL:**
   ```sql
   CREATE DATABASE treinos_esportivos_db;
   ```

4. **Executar Migrations e Seeders (Massa de Testes):**
   ```bash
   npm run db:migrate
   npm run db:seed
   ```

5. **Iniciar a aplicação:**
   ```bash
   npm run dev
   ```
   Acesse a documentação Swagger em: `http://localhost:3000/api-docs`

---

## 3. Decisões Técnicas Exigidas

### Estratégia de Criação de Tabelas (Migrations vs. `sync`)
Optou-se pelo uso de **Migrations via Sequelize CLI** (`npm run db:migrate`) como estratégia principal de criação e versionamento do schema do banco de dados. Essa abordagem garante rastreabilidade histórica das alterações estruturais e impede a perda acidental de dados de treinos e atletas — evitando o uso de `sequelize.sync({ force: true })`, que destruiria tabelas e históricos existentes.

### Onde o Sequelize ORM e `async/await` Foram Utilizados
Todas as operações de persistência foram isoladas na camada `src/services/` utilizando métodos assíncronos nativos do Sequelize (`Model.create`, `findAll`, `findByPk`, `findOne`, `update`, `destroy`) encapsulados em blocos `async/await` e `try/catch` nos controllers:
* **Associações (`hasMany` / `belongsTo`):** Definidas em `src/models/index.js` entre `Jogador` e `Treino`, permitindo carregar os dados do atleta nas listagens de sessões via `include`.
* **Agregações e Filtros (`relatorioService.js`):** Emprego de `Op.between` para filtrar a janela semanal (segunda a domingo), `group` e funções SQL agregadas (`fn('COUNT')`, `fn('SUM')`, `fn('AVG')`, `col`) para consolidar cargas por jogador, média por tipo de treino e métricas por posição sem escrita de SQL bruto.

---

## 4. Critérios do Relatório Semanal (`/relatorios/semanal`)

* **Janela da Semana:** Calculada de segunda-feira (`00:00:00`) a domingo (`23:59:59`) a partir da data informada na query `?data=YYYY-MM-DD`.
* **Risco de Sobrecarga:** Sinalizado como `"RISCO DE SOBRECARGA"` **exclusivamente** quando a soma semanal for estritamente maior (`>`) que `cargaMaximaSemanal`. Empates exatos permanecem como `"DENTRO DO LIMITE"`.
* **Rankings e Empates:** Apenas atletas com pelo menos 1 treino na semana participam dos rankings de maior e menor carga. Em caso de empate, o relatório retorna todos os atletas empatados. Semanas sem treinos retornam estrutura zerada de forma segura.