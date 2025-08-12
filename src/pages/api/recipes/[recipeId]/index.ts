import { Recipe } from '@prisma/client';

import type { NextApiRequest, NextApiResponse } from 'next';

import { REDIS_RECIPE_STATS_KEY } from '@/constants';
import valkey from '@/lib/ioredis';
import prisma, { calculateLikedStats, calculateTotalStats } from '@/lib/prisma';
import { ErrorResponse } from '@/types';

export default async function handler(req: NextApiRequest, res: NextApiResponse<ErrorResponse | Recipe>) {
  const id = Number(req.query.recipeId);

  if (req.method === 'GET') {
    try {
      const recipe = await prisma.recipe.findFirst({ where: { id } });

      if (recipe) {
        res.json(recipe);
      } else {
        res.status(404).json({ message: 'Recipe not found.' });
      }

      return;
    } catch (e) {
      // eslint-disable-next-line no-console
      console.error('Failed to fetch recipe. Original error:', e);
      res.status(500).json({ message: 'Failed to fetch recipe.' });
      return;
    }
  }

  if (req.method === 'PATCH') {
    const body = JSON.parse(req.body);
    const isLiked = Boolean(body.isLiked);

    try {
      const recipe = await prisma.recipe.update({
        where: { id },
        data: { isLiked },
      });

      // If redis instance is available, update the cache for liked stats.
      if (valkey?.status === 'ready' || valkey?.status === 'connecting') {
        const recipeStatsCache = await valkey.get(REDIS_RECIPE_STATS_KEY);
        let totalStats;

        if (recipeStatsCache) {
          ({ totalStats } = JSON.parse(recipeStatsCache));
        } else {
          totalStats = await calculateTotalStats();
        }

        const likedStats = await calculateLikedStats();

        await valkey.set(REDIS_RECIPE_STATS_KEY, JSON.stringify({ totalStats, likedStats }));
      }

      if (!recipe) {
        res.status(404).json({ message: 'Recipe not found.' });
      }

      res.json(recipe);
      return;
    } catch (e) {
      // eslint-disable-next-line no-console
      console.error('Failed to update recipe. Original error:', e);
      res.status(500).json({ message: 'Failed to update recipe.' });
      return;
    }
  }

  res.status(405).json({ message: 'Method not allowed.' });
}
