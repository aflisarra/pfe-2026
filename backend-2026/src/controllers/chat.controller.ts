import { Request, Response } from 'express';
import { aiService } from '../services/ai.service';

export const chatController = async (req: Request, res: Response) => {
  const { message } = req.body;

  if (!message) {
    return res.status(400).json({ reply: 'Message vide' });
  }

  const reply = await aiService.ask(message);
  res.json({ reply });
};
