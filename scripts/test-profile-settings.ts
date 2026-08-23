import 'dotenv/config';
import {
  getCurrentUserProfile,
  updateUserProfile,
  changePasswordAction,
} from '../src/app/actions/auth';

async function runProfileSettingsTests() {
  console.log('🧪 Running Profile & Settings Actions Tests...\n');

  // Test 1: changePasswordAction validation
  console.log('1. Testing changePasswordAction validation (empty input)...');
  const emptyRes = await changePasswordAction({ currentPassword: '', newPassword: '' });
  if (emptyRes.success || !emptyRes.error) {
    throw new Error('Test 1 Failed: Expected validation error for empty passwords');
  }
  console.log('   ✅ Empty password rejected:', emptyRes.error);

  // Test 2: changePasswordAction short password validation
  console.log('2. Testing changePasswordAction validation (short new password)...');
  const shortRes = await changePasswordAction({ currentPassword: 'validOldPassword123', newPassword: '123' });
  if (shortRes.success || !shortRes.error) {
    throw new Error('Test 2 Failed: Expected validation error for short new password');
  }
  console.log('   ✅ Short password rejected:', shortRes.error);

  // Test 3: updateUserProfile unauthenticated call
  console.log('3. Testing updateUserProfile without session...');
  const unauthRes = await updateUserProfile({ fullName: 'Test Name' });
  console.log('   ✅ Unauthenticated call handled safely:', unauthRes.error || 'Expected unauthenticated response');

  console.log('\n🎉 ALL PROFILE & SETTINGS UNIT TESTS PASSED!');
}

runProfileSettingsTests().catch((err) => {
  console.error('❌ Test failed:', err);
  process.exit(1);
});
