export const swaggerDocument = {
  openapi: '3.0.0',
  info: {
    title: 'API - Sistema de Treinos Esportivos e Carga',
    version: '1.0.0',
    description: 'API REST para gerenciamento semanal de treinos, cálculo de carga e monitoramento didático de risco de sobrecarga.'
  },
  servers: [
    {
      url: 'http://localhost:3000',
      description: 'Servidor Local de Desenvolvimento'
    }
  ],
  paths: {
    '/jogadores': {
      post: {
        tags: ['Jogadores'],
        summary: 'Cadastrar novo atleta',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['nome', 'posicao'],
                properties: {
                  nome: { type: 'string', example: 'Pedro Henrique' },
                  posicao: { type: 'string', enum: ['G', 'Z', 'M', 'A'], example: 'M' }
                }
              }
            }
          }
        },
        responses: {
          201: { description: 'Atleta cadastrado com sucesso' },
          400: { description: 'Dados inválidos' }
        }
      },
      get: {
        tags: ['Jogadores'],
        summary: 'Listar todos os atletas',
        responses: {
          200: { description: 'Lista de atletas retornada com sucesso' }
        }
      }
    },
    '/jogadores/{id}': {
      get: {
        tags: ['Jogadores'],
        summary: 'Consultar atleta por ID',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          200: { description: 'Dados do atleta' },
          404: { description: 'Jogador não encontrado' }
        }
      },
      put: {
        tags: ['Jogadores'],
        summary: 'Atualizar dados do atleta',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  nome: { type: 'string', example: 'Pedro Henrique Silva' },
                  posicao: { type: 'string', enum: ['G', 'Z', 'M', 'A'], example: 'A' }
                }
              }
            }
          }
        },
        responses: {
          200: { description: 'Atleta atualizado' },
          400: { description: 'Dados inválidos' },
          404: { description: 'Jogador não encontrado' }
        }
      }
    },
    '/jogadores/{id}/desativar': {
      patch: {
        tags: ['Jogadores'],
        summary: 'Desativar atleta preservando histórico de treinos',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          200: { description: 'Atleta desativado com sucesso' },
          400: { description: 'Atleta já desativado' },
          404: { description: 'Jogador não encontrado' }
        }
      }
    },
    '/configuracao': {
      get: {
        tags: ['Configuração'],
        summary: 'Consultar limite máximo semanal de carga vigente',
        responses: {
          200: { description: 'Configuração vigente' },
          404: { description: 'Nenhuma configuração cadastrada' }
        }
      },
      put: {
        tags: ['Configuração'],
        summary: 'Cadastrar ou atualizar limite máximo semanal de carga',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['cargaMaximaSemanal'],
                properties: {
                  cargaMaximaSemanal: { type: 'number', example: 150.00 },
                  dataVigencia: { type: 'string', format: 'date', example: '2026-10-01' }
                }
              }
            }
          }
        },
        responses: {
          200: { description: 'Limite atualizado com sucesso' },
          400: { description: 'Valor inválido' }
        }
      }
    },
    '/treinos': {
      post: {
        tags: ['Treinos'],
        summary: 'Registrar sessão de treino e calcular carga',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['codigo', 'jogadorId', 'dataTreino', 'tipo', 'duracaoMin', 'intensidade'],
                properties: {
                  codigo: { type: 'string', example: 'TRN-021' },
                  jogadorId: { type: 'integer', example: 1 },
                  dataTreino: { type: 'string', format: 'date-time', example: '2026-10-06T09:00:00Z' },
                  tipo: { type: 'string', enum: ['F', 'T', 'E'], example: 'F' },
                  duracaoMin: { type: 'integer', example: 60 },
                  intensidade: { type: 'integer', minimum: 1, maximum: 10, example: 8 }
                }
              }
            }
          }
        },
        responses: {
          201: { description: 'Treino registrado e carga calculada' },
          400: { description: 'Validação falhou ou jogador inativo' },
          404: { description: 'Jogador não encontrado' },
          409: { description: 'Código de treino duplicado' }
        }
      },
      get: {
        tags: ['Treinos'],
        summary: 'Listar treinos com filtros opcionais',
        parameters: [
          { name: 'jogadorId', in: 'query', schema: { type: 'integer' } },
          { name: 'tipo', in: 'query', schema: { type: 'string', enum: ['F', 'T', 'E'] } },
          { name: 'dataInicio', in: 'query', schema: { type: 'string', format: 'date', example: '2026-10-05' } },
          { name: 'dataFim', in: 'query', schema: { type: 'string', format: 'date', example: '2026-10-11' } }
        ],
        responses: {
          200: { description: 'Lista de treinos com dados do atleta' }
        }
      }
    },
    '/treinos/jogador/{id}': {
      get: {
        tags: ['Treinos'],
        summary: 'Consultar histórico de treinos de um atleta',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          200: { description: 'Treinos do atleta' },
          404: { description: 'Jogador não encontrado' }
        }
      }
    },
    '/treinos/{codigo}': {
      delete: {
        tags: ['Treinos'],
        summary: 'Excluir sessão de treino pelo código único',
        parameters: [{ name: 'codigo', in: 'path', required: true, schema: { type: 'string', example: 'TRN-021' } }],
        responses: {
          200: { description: 'Treino excluído com sucesso' },
          404: { description: 'Código não encontrado' }
        }
      }
    },
    '/relatorios/semanal': {
      get: {
        tags: ['Relatórios'],
        summary: 'Consolidar indicadores semanais de carga e risco de sobrecarga',
        parameters: [
          { name: 'data', in: 'query', required: true, schema: { type: 'string', format: 'date', example: '2026-10-05' } }
        ],
        responses: {
          200: { description: 'Relatório consolidado da semana (segunda a domingo)' },
          400: { description: 'Data inválida ou configuração ausente' }
        }
      }
    }
  }
};