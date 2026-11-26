'use strict';

module.exports = {
  async up(queryInterface) {
    const agora = new Date();

    // 1. Configuração inicial (Limite semanal de 150 pontos)
    await queryInterface.bulkInsert('Configuracoes', [
      {
        id: 1,
        cargaMaximaSemanal: 150.00,
        dataVigencia: new Date('2026-10-01T00:00:00Z'),
        createdAt: agora,
        updatedAt: agora
      }
    ]);

    // 2. Seis atletas cobrindo todas as quatro posições (G, Z, M, A)
    await queryInterface.bulkInsert('Jogadores', [
      { id: 1, nome: 'Carlos Eduardo', posicao: 'G', ativo: true, createdAt: agora, updatedAt: agora },
      { id: 2, nome: 'Rafael Silva', posicao: 'Z', ativo: true, createdAt: agora, updatedAt: agora },
      { id: 3, nome: 'Lucas Mendes', posicao: 'Z', ativo: true, createdAt: agora, updatedAt: agora },
      { id: 4, nome: 'Bruno Costa', posicao: 'M', ativo: true, createdAt: agora, updatedAt: agora },
      { id: 5, nome: 'Gabriel Santos', posicao: 'A', ativo: true, createdAt: agora, updatedAt: agora },
      { id: 6, nome: 'Matheus Oliveira', posicao: 'A', ativo: true, createdAt: agora, updatedAt: agora }
    ]);

    // 3. Vinte treinos distribuídos em 2 semanas distintas (Semana 1: 05/10 a 11/10 | Semana 2: 12/10 a 18/10)
    // Fórmula: (duracaoMin / 10) * intensidade * multiplicador (F: 1.5, T: 1.2, E: 1.0)
    const treinos = [
      // --- SEMANA 1 (2026-10-05 a 2026-10-11) ---
      // Jogador 4 (Bruno Costa - M) -> Soma = 72 + 60 + 50 = 182.00 (> 150 -> RISCO DE SOBRECARGA)
      { codigo: 'TRN-001', jogadorId: 4, dataTreino: new Date('2026-10-05T09:00:00Z'), tipo: 'F', duracaoMin: 60, intensidade: 8, carga: 72.00, createdAt: agora, updatedAt: agora },
      { codigo: 'TRN-002', jogadorId: 4, dataTreino: new Date('2026-10-07T09:00:00Z'), tipo: 'T', duracaoMin: 50, intensidade: 10, carga: 60.00, createdAt: agora, updatedAt: agora },
      { codigo: 'TRN-003', jogadorId: 4, dataTreino: new Date('2026-10-09T09:00:00Z'), tipo: 'E', duracaoMin: 50, intensidade: 10, carga: 50.00, createdAt: agora, updatedAt: agora },

      // Jogador 5 (Gabriel Santos - A) -> Soma = 90 + 60 = 150.00 (== 150 -> EMPATE EXATO, DENTRO DO LIMITE)
      { codigo: 'TRN-004', jogadorId: 5, dataTreino: new Date('2026-10-05T15:00:00Z'), tipo: 'F', duracaoMin: 60, intensidade: 10, carga: 90.00, createdAt: agora, updatedAt: agora },
      { codigo: 'TRN-005', jogadorId: 5, dataTreino: new Date('2026-10-08T15:00:00Z'), tipo: 'T', duracaoMin: 50, intensidade: 10, carga: 60.00, createdAt: agora, updatedAt: agora },

      // Jogador 1 (Carlos Eduardo - G) -> Soma = 36 + 30 = 66.00 (DENTRO DO LIMITE)
      { codigo: 'TRN-006', jogadorId: 1, dataTreino: new Date('2026-10-06T10:00:00Z'), tipo: 'T', duracaoMin: 60, intensidade: 5, carga: 36.00, createdAt: agora, updatedAt: agora },
      { codigo: 'TRN-007', jogadorId: 1, dataTreino: new Date('2026-10-09T10:00:00Z'), tipo: 'E', duracaoMin: 60, intensidade: 5, carga: 30.00, createdAt: agora, updatedAt: agora },

      // Jogador 2 (Rafael Silva - Z) -> Soma = 54 + 48 = 102.00
      { codigo: 'TRN-008', jogadorId: 2, dataTreino: new Date('2026-10-06T14:00:00Z'), tipo: 'F', duracaoMin: 45, intensidade: 8, carga: 54.00, createdAt: agora, updatedAt: agora },
      { codigo: 'TRN-009', jogadorId: 2, dataTreino: new Date('2026-10-10T09:00:00Z'), tipo: 'T', duracaoMin: 50, intensidade: 8, carga: 48.00, createdAt: agora, updatedAt: agora },

      // Jogador 3 (Lucas Mendes - Z) -> Soma = 40.00
      { codigo: 'TRN-010', jogadorId: 3, dataTreino: new Date('2026-10-07T16:00:00Z'), tipo: 'E', duracaoMin: 50, intensidade: 8, carga: 40.00, createdAt: agora, updatedAt: agora },

      // --- SEMANA 2 (2026-10-12 a 2026-10-18) ---
      // Jogador 6 (Matheus Oliveira - A) -> Soma = 81 + 84 = 165.00 (> 150 -> RISCO DE SOBRECARGA)
      { codigo: 'TRN-011', jogadorId: 6, dataTreino: new Date('2026-10-12T09:00:00Z'), tipo: 'F', duracaoMin: 60, intensidade: 9, carga: 81.00, createdAt: agora, updatedAt: agora },
      { codigo: 'TRN-012', jogadorId: 6, dataTreino: new Date('2026-10-14T09:00:00Z'), tipo: 'T', duracaoMin: 70, intensidade: 10, carga: 84.00, createdAt: agora, updatedAt: agora },

      // Jogador 4 (Bruno Costa - M) -> Soma = 45 + 36 = 81.00
      { codigo: 'TRN-013', jogadorId: 4, dataTreino: new Date('2026-10-13T10:00:00Z'), tipo: 'F', duracaoMin: 50, intensidade: 6, carga: 45.00, createdAt: agora, updatedAt: agora },
      { codigo: 'TRN-014', jogadorId: 4, dataTreino: new Date('2026-10-16T10:00:00Z'), tipo: 'E', duracaoMin: 60, intensidade: 6, carga: 36.00, createdAt: agora, updatedAt: agora },

      // Jogador 5 (Gabriel Santos - A) -> Soma = 63 + 42 = 105.00
      { codigo: 'TRN-015', jogadorId: 5, dataTreino: new Date('2026-10-13T15:00:00Z'), tipo: 'F', duracaoMin: 60, intensidade: 7, carga: 63.00, createdAt: agora, updatedAt: agora },
      { codigo: 'TRN-016', jogadorId: 5, dataTreino: new Date('2026-10-17T09:00:00Z'), tipo: 'E', duracaoMin: 70, intensidade: 6, carga: 42.00, createdAt: agora, updatedAt: agora },

      // Jogador 1 (Carlos Eduardo - G) -> Soma = 24.00
      { codigo: 'TRN-017', jogadorId: 1, dataTreino: new Date('2026-10-14T11:00:00Z'), tipo: 'T', duracaoMin: 40, intensidade: 5, carga: 24.00, createdAt: agora, updatedAt: agora },

      // Jogador 2 (Rafael Silva - Z) -> Soma = 67.50
      { codigo: 'TRN-018', jogadorId: 2, dataTreino: new Date('2026-10-15T09:00:00Z'), tipo: 'F', duracaoMin: 50, intensidade: 9, carga: 67.50, createdAt: agora, updatedAt: agora },

      // Jogador 3 (Lucas Mendes - Z) -> Soma = 48 + 35 = 83.00
      { codigo: 'TRN-019', jogadorId: 3, dataTreino: new Date('2026-10-15T16:00:00Z'), tipo: 'T', duracaoMin: 50, intensidade: 8, carga: 48.00, createdAt: agora, updatedAt: agora },
      { codigo: 'TRN-020', jogadorId: 3, dataTreino: new Date('2026-10-18T10:00:00Z'), tipo: 'E', duracaoMin: 50, intensidade: 7, carga: 35.00, createdAt: agora, updatedAt: agora }
    ];

    await queryInterface.bulkInsert('Treinos', treinos);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('Treinos', null, {});
    await queryInterface.bulkDelete('Jogadores', null, {});
    await queryInterface.bulkDelete('Configuracoes', null, {});
  }
};