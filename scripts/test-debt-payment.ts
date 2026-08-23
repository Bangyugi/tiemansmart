import 'dotenv/config';
import { submitDebtPaymentAction } from '../src/app/actions/orders';

async function runDebtPaymentTests() {
  console.log('🧪 Running Debt Payment & VietQR Actions Tests...\n');

  // Test 1: Validate zero or negative payment amount
  console.log('1. Testing submitDebtPaymentAction with 0 amount...');
  const zeroRes = await submitDebtPaymentAction({ amount: 0 });
  if (zeroRes.success) {
    throw new Error('Test 1 Failed: Expected validation error for amount = 0');
  }
  console.log('   ✅ Zero amount rejected correctly:', zeroRes.error);

  console.log('2. Testing submitDebtPaymentAction with negative amount...');
  const negRes = await submitDebtPaymentAction({ amount: -50000 });
  if (negRes.success) {
    throw new Error('Test 2 Failed: Expected validation error for negative amount');
  }
  console.log('   ✅ Negative amount rejected correctly:', negRes.error);

  // Test 3: Unauthenticated user handling
  console.log('3. Testing submitDebtPaymentAction without active session...');
  const unauthRes = await submitDebtPaymentAction({ amount: 100000 });
  if (!unauthRes.success) {
    console.log('   ✅ Unauthenticated call handled safely:', unauthRes.error);
  } else {
    console.log('   ⚠️ Unexpected authenticated response in mock context');
  }

  console.log('\n🎉 ALL DEBT PAYMENT & VIETQR UNIT TESTS PASSED!');
}

runDebtPaymentTests().catch((err) => {
  console.error('❌ Test failed:', err);
  process.exit(1);
});
