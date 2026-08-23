import 'dotenv/config';
import { getPersonalizedRecommendationsAction } from '../src/app/actions/ai';

async function testRecommendation() {
  console.log('✨ Testing AI Personalized Recommendation Action...');

  const result = await getPersonalizedRecommendationsAction();
  console.log('Recommendation result status:', result.success);

  if (result.success) {
    console.log(`✅ Received ${result.data.length} recommendations:`);
    for (const rec of result.data) {
      console.log(`- [${rec.matchScore}% Match] ${rec.dishName} (${rec.price.toLocaleString()}đ): ${rec.reason}`);
    }
  } else {
    console.error('❌ Recommendation failed:', result.error);
    process.exit(1);
  }
}

testRecommendation()
  .then(() => {
    console.log('🎉 AI Recommendation Test Passed!');
    process.exit(0);
  })
  .catch(err => {
    console.error('❌ Error during test:', err);
    process.exit(1);
  });
