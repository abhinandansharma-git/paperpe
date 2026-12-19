import assert from 'node:assert/strict';
import {
  canResetCapital,
  hasPremiumAccess,
  isAccountWipedOut,
  isPremiumOrder,
} from '../lib/commerce/entitlements.ts';

function run(name, fn) {
  try {
    fn();
    console.log(`PASS ${name}`);
  } catch (error) {
    console.error(`FAIL ${name}`);
    throw error;
  }
}

run('pine script purchases do not unlock Premium', () => {
  assert.equal(
    hasPremiumAccess([
      {
        status: 'paid',
        amount: 2999,
        created_at: new Date().toISOString(),
        product: { slug: 'aria-supreme', name: 'ARIA SUPREME Indicator' },
      },
      {
        status: 'paid',
        amount: 499,
        created_at: new Date().toISOString(),
        product: { slug: 'fear-greed', name: 'Fear & Greed Meter' },
      },
    ]),
    false
  );
});

run('paid premium-monthly within 35 days unlocks Premium', () => {
  assert.equal(
    hasPremiumAccess([
      {
        status: 'paid',
        amount: 399,
        created_at: new Date().toISOString(),
        product: { slug: 'premium-monthly', name: 'PaperPe Premium' },
      },
    ]),
    true
  );
});

run('indicator amount 499 is not treated as a Premium order', () => {
  assert.equal(
    isPremiumOrder({
      status: 'paid',
      amount: 499,
      product: { slug: 'fear-greed', name: 'Fear & Greed Meter' },
    }),
    false
  );
});

run('Free cannot reset and wipeout is detected at zero capital', () => {
  assert.equal(canResetCapital(false), false);
  assert.equal(canResetCapital(true), true);
  assert.equal(isAccountWipedOut(0), true);
  assert.equal(isAccountWipedOut(1000000, 500000), false);
});

console.log('All entitlements tests passed.');
