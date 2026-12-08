import * as Crypto from 'expo-crypto';

import {
  bancoCompartilhado
} from './sharedMedicationRepository';

import {
  escopo,
  campos
} from '../validators/sharedMedicationValidator';


export async function importarMedicamentosLocais(
  ctx
) {
  const scope = escopo(ctx, true);

  const db = await bancoCompartilhado();

  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS importacoes_legadas (
      usuario_id TEXT NOT NULL,
      idoso_id TEXT NOT NULL,
      legado_id INTEGER NOT NULL,
      client_id TEXT NOT NULL,

      PRIMARY KEY (
        usuario_id,
        idoso_id,
        legado_id
      )
    );
  `);

  const resultado = {
    importados: 0,
    ignorados: 0,
    invalidos: 0
  };

  await db.withExclusiveTransactionAsync(
    async tx => {
      const medicamentos = await tx.getAllAsync(
        `SELECT * FROM medicamentos
         WHERE usuario_id = ?
         ORDER BY id`,
        [scope[0]]
      );

      for (const medicamento of medicamentos) {
        const existente = await tx.getFirstAsync(
          `SELECT client_id
           FROM importacoes_legadas
           WHERE usuario_id = ?
             AND idoso_id = ?
             AND legado_id = ?`,
          [...scope, medicamento.id]
        );

        if (existente) {
          resultado.ignorados++;
          continue;
        }

        let dados;

        try {
          dados = campos({
            nome: medicamento.nome,
            dosagem: medicamento.dosagem,
            horario: medicamento.horario,
            observacoes: medicamento.observacoes ?? ''
          });
        } catch {
          resultado.invalidos++;
          continue;
        }

        const clientId = Crypto.randomUUID();

        const chave = [
          ...scope,
          clientId
        ];

        await tx.runAsync(
          `INSERT INTO medicamentos_compartilhados (
            usuario_id,
            idoso_id,
            client_id,
            nome,
            dosagem,
            horario,
            observacoes,
            versao,
            estado
          )
          VALUES (?, ?, ?, ?, ?, ?, ?, 0, 'pendente')`,
          [
            ...chave,
            dados.nome,
            dados.dosagem,
            dados.horario,
            dados.observacoes
          ]
        );

        await tx.runAsync(
          `INSERT INTO operacoes_pendentes (
            usuario_id,
            idoso_id,
            client_id,
            tipo,
            payload
          )
          VALUES (?, ?, ?, 'criar', ?)`,
          [
            ...chave,
            JSON.stringify({
              clientId,
              ...dados
            })
          ]
        );

        await tx.runAsync(
          `INSERT INTO importacoes_legadas (
            usuario_id,
            idoso_id,
            legado_id,
            client_id
          )
          VALUES (?, ?, ?, ?)`,
          [
            ...scope,
            medicamento.id,
            clientId
          ]
        );

        resultado.importados++;
      }
    }
  );

  return resultado;
}