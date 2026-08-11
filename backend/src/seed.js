// backend/src/seed.js
// Popula o banco com dados fictícios coerentes para desenvolvimento e demonstração.
// Uso (a partir da pasta backend/): npm run seed
//
// ATENÇÃO: este script APAGA o conteúdo das coleções users, vacinas e pacientes
// antes de inserir os dados. Use apenas em ambiente local/dev.
import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

import User from './models/User.js';
import Vacina from './models/Vacina.js';
import Paciente from './models/Paciente.js';

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/vaxcontrol';

// Helpers de data (relativos a hoje, para os relatórios ficarem coerentes)
const hoje = new Date();
const emDias = (d) => new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + d);
// Aplicações espalhadas por meses/dias/horas variados (por-mes e heatmap dia×hora)
const aplic = (mes, dia, hora) => new Date(hoje.getFullYear(), mes, dia, hora, 0, 0);

async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log('Conectado a', MONGO_URI);

  await Promise.all([
    User.deleteMany({}),
    Vacina.deleteMany({}),
    Paciente.deleteMany({}),
  ]);
  console.log('Coleções limpas (users, vacinas, pacientes).');

  // ---------------- USUÁRIOS ----------------
  const hash = (senha) => bcrypt.hash(senha, 10);
  const users = await User.create([
    { name: 'Administrador', email: 'admin@vaxcontrol.com', password: await hash('admin123'), tipo: 'admin' },
    { name: 'Maria Enfermeira', email: 'maria@vaxcontrol.com', password: await hash('func123'), tipo: 'funcionario' },
    { name: 'João Técnico', email: 'joao@vaxcontrol.com', password: await hash('func123'), tipo: 'funcionario' },
  ]);
  console.log(`${users.length} usuários criados.`);

  // ---------------- VACINAS ----------------
  // status: Ativa | Vencendo | Inativa ; validade variada para os relatórios
  const vacinas = await Vacina.create([
    { nome: 'BCG', fabricante: 'Fundação Butantan', lotePadrao: 'BCG-2025A', numDoses: 1, intervalosDias: [], pubaAlvo: 'Recém-nascidos', validade: emDias(400), status: 'Ativa' },
    { nome: 'Hepatite B', fabricante: 'Fundação Butantan', lotePadrao: 'HEPB-2025A', numDoses: 3, intervalosDias: [30, 150], pubaAlvo: 'Todas as idades', validade: emDias(300), status: 'Ativa' },
    { nome: 'Tríplice Viral (SCR)', fabricante: 'Fiocruz', lotePadrao: 'SCR-2025A', numDoses: 2, intervalosDias: [90], pubaAlvo: 'Crianças e adultos', validade: emDias(20), status: 'Vencendo' },
    { nome: 'COVID-19', fabricante: 'Pfizer', lotePadrao: 'COV-2025A', numDoses: 2, intervalosDias: [21], pubaAlvo: 'Adultos', validade: emDias(200), status: 'Ativa' },
    { nome: 'Influenza', fabricante: 'GSK', lotePadrao: 'FLU-2024A', numDoses: 1, intervalosDias: [], pubaAlvo: 'Idosos e grupos de risco', validade: emDias(-10), status: 'Inativa' },
    { nome: 'Febre Amarela', fabricante: 'Fiocruz', lotePadrao: 'FA-2025A', numDoses: 1, intervalosDias: [], pubaAlvo: 'Áreas endêmicas', validade: emDias(500), status: 'Ativa' },
  ]);
  console.log(`${vacinas.length} vacinas criadas.`);
  const v = Object.fromEntries(vacinas.map((x) => [x.nome, x._id]));

  // ---------------- PACIENTES ----------------
  // Idades variadas cobrem as faixas etárias do relatório.
  // Doses incluem "Reforço" para alimentar o relatório de pacientes com atraso.
  const pacientes = await Paciente.create([
    {
      nome: 'Ana Souza', cpf: '111.111.111-11', dataNascimento: new Date('1990-04-12'),
      endereco: 'Rua das Flores, 100', cidade: 'Fortaleza', estado: 'CE', cep: '60000-000',
      telefone: '(85) 90000-0001', genero: 'Feminino', email: 'ana@example.com',
      observacoes: 'Sem alergias conhecidas.',
      historicoVacinas: [
        { vacina: v['Hepatite B'], dataAplicacao: aplic(0, 15, 9), dose: '1ª dose' },
        { vacina: v['Hepatite B'], dataAplicacao: aplic(1, 15, 10), dose: '2ª dose' },
        { vacina: v['COVID-19'], dataAplicacao: aplic(2, 3, 14), dose: '1ª dose' },
      ],
    },
    {
      nome: 'Bruno Lima', cpf: '222.222.222-22', dataNascimento: new Date('1970-09-30'),
      endereco: 'Av. Central, 55', cidade: 'Fortaleza', estado: 'CE', cep: '60000-010',
      telefone: '(85) 90000-0002', genero: 'Masculino', email: 'bruno@example.com',
      observacoes: 'Hipertenso.',
      historicoVacinas: [
        { vacina: v['Influenza'], dataAplicacao: aplic(3, 8, 8), dose: '1ª dose' },
        { vacina: v['COVID-19'], dataAplicacao: aplic(2, 20, 11), dose: '1ª dose' },
        { vacina: v['COVID-19'], dataAplicacao: aplic(3, 12, 15), dose: 'Reforço' },
      ],
    },
    {
      nome: 'Carla Mendes', cpf: '333.333.333-33', dataNascimento: new Date('2015-01-22'),
      endereco: 'Rua Nova, 12', cidade: 'Caucaia', estado: 'CE', cep: '61600-000',
      telefone: '(85) 90000-0003', genero: 'Feminino', email: 'carla@example.com',
      observacoes: 'Acompanhamento pediátrico.',
      historicoVacinas: [
        { vacina: v['BCG'], dataAplicacao: aplic(0, 5, 8), dose: 'Dose única' },
        { vacina: v['Tríplice Viral (SCR)'], dataAplicacao: aplic(4, 18, 10), dose: '1ª dose' },
      ],
    },
    {
      nome: 'Diego Alves', cpf: '444.444.444-44', dataNascimento: new Date('2010-06-05'),
      endereco: 'Trav. do Sol, 8', cidade: 'Fortaleza', estado: 'CE', cep: '60000-020',
      telefone: '(85) 90000-0004', genero: 'Masculino', email: 'diego@example.com',
      observacoes: '',
      historicoVacinas: [
        { vacina: v['Tríplice Viral (SCR)'], dataAplicacao: aplic(1, 9, 13), dose: '1ª dose' },
        { vacina: v['Tríplice Viral (SCR)'], dataAplicacao: aplic(4, 9, 13), dose: '2ª dose' },
        { vacina: v['Febre Amarela'], dataAplicacao: aplic(5, 2, 16), dose: 'Reforço' },
      ],
    },
    {
      nome: 'Elena Rocha', cpf: '555.555.555-55', dataNascimento: new Date('1950-11-11'),
      endereco: 'Rua da Paz, 300', cidade: 'Maracanaú', estado: 'CE', cep: '61900-000',
      telefone: '(85) 90000-0005', genero: 'Feminino', email: 'elena@example.com',
      observacoes: 'Diabética.',
      historicoVacinas: [
        { vacina: v['Influenza'], dataAplicacao: aplic(3, 8, 9), dose: 'Dose única' },
        { vacina: v['Febre Amarela'], dataAplicacao: aplic(5, 21, 11), dose: '1ª dose' },
      ],
    },
  ]);
  console.log(`${pacientes.length} pacientes criados.`);

  console.log('\nSeed concluído. Login de teste:');
  console.log('  admin@vaxcontrol.com / admin123   (admin)');
  console.log('  maria@vaxcontrol.com / func123    (funcionário)');

  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  console.error('Erro no seed:', err.message);
  process.exit(1);
});
