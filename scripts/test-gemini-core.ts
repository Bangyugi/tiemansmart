import { GoogleGenerativeAI } from '@google/generative-ai';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

async function testGemini() {
  const apiKey = process.env.GEMINI_API_KEY;
  console.log('Testing Gemini API key:', apiKey ? `${apiKey.substring(0, 8)}...` : 'MISSING');
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not defined in .env');
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  
  const candidateModels = [
    'gemini-3.6-flash',
    'gemini-2.0-flash',
    'gemini-2.0-flash-exp',
    'gemini-1.5-flash-latest',
    'gemini-1.5-pro-latest',
    'gemini-pro'
  ];

  for (const modelName of candidateModels) {
    try {
      console.log(`Testing model: ${modelName}...`);
      const model = genAI.getGenerativeModel({ model: modelName });
      const result = await model.generateContent('Giới thiệu ngắn gọn 1 câu về Tiệm Ăn Smart.');
      console.log(`✅ Success with model [${modelName}]:`);
      console.log(result.response.text());
      return modelName;
    } catch (err: any) {
      console.log(`❌ Model [${modelName}] failed: ${err.message}`);
    }
  }

  throw new Error('All candidate models failed');
}

testGemini().catch(err => {
  console.error('❌ Gemini Core Test Failed:', err);
  process.exit(1);
});
