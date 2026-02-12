import axios from 'axios';

const PYTHON_URL = 'http://127.0.0.1:8000/chat';

export const aiService = {
  async ask(message: string): Promise<string> {
    const res = await axios.post<{ reply: string }>(PYTHON_URL, { message });
    return res.data.reply;
  }
};
