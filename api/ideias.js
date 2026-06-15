import { PrismaClient } from '@prisma/client';

// Singleton pattern para não exaurir as conexões no Vercel (Serverless)
const globalForPrisma = global;
const prisma = globalForPrisma.prisma || new PrismaClient();
if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

export default async function handler(req, res) {
  // Lida com GET (buscar ideias)
  if (req.method === 'GET') {
    try {
      const ideias = await prisma.ideia.findMany({
        orderBy: { created_at: 'desc' },
      });
      return res.status(200).json(ideias);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao buscar ideias.' });
    }
  }

  // Lida com POST (inserir nova ideia)
  if (req.method === 'POST') {
    try {
      const { nome, timeFavorito } = req.body;
      if (!nome || !timeFavorito) {
        return res.status(400).json({ error: 'Nome e time_favorito são obrigatórios.' });
      }

      const novaIdeia = await prisma.ideia.create({
        data: {
          nome,
          time_favorito: timeFavorito,
        },
      });
      return res.status(201).json(novaIdeia);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao inserir ideia.' });
    }
  }

  // Outros métodos não permitidos
  res.setHeader('Allow', ['GET', 'POST']);
  return res.status(405).end(`Method ${req.method} Not Allowed`);
}
