import { PrismaClient } from '@prisma/client';

const globalForPrisma = global;
const prisma = globalForPrisma.prisma || new PrismaClient();
if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

export default async function handler(req, res) {
  if (req.method === 'POST') {
    try {
      const { nome, palpites, pontos } = req.body;
      if (!nome) return res.status(400).json({ error: 'Nome é obrigatório.' });

      // Upsert: cria se não existe, atualiza se existe (baseado no nome único)
      const user = await prisma.usuarioPalpite.upsert({
        where: { nome },
        update: { palpites, pontos },
        create: { nome, palpites, pontos },
      });
      
      return res.status(200).json({ success: true, user });
    } catch (error) {
      console.error("Erro no DB:", error);
      return res.status(500).json({ error: 'Erro ao salvar no banco.' });
    }
  }

  res.setHeader('Allow', ['POST']);
  return res.status(405).end(`Method ${req.method} Not Allowed`);
}
