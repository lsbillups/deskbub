import { assertCheckoutAllowed } from '../runtime-safety';
import { createAdminClient } from '@/lib/supabase/admin';

const customerId = /^cust_[a-z0-9]+$/i;
const accountId = /^cca_[a-z0-9]+$/i;
const transactionId = /^cct_[a-z0-9]+$/i;

async function request(path: string, body?: Record<string, string>) {
  assertCheckoutAllowed();
  const key = process.env.CREEM_API_KEY;
  if (!key) throw new Error('Creem wallet access is unavailable.');
  const base = key.startsWith('creem_test_') ? 'https://test-api.creem.io' : 'https://api.creem.io';
  const response = await fetch(base + path, {
    headers: { 'x-api-key': key, 'Content-Type': 'application/json' },
    method: body ? 'POST' : 'GET', redirect: 'error', cache: 'no-store', signal: AbortSignal.timeout(12_000),
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  if (!response.ok) throw new Error(`Creem wallet HTTP ${response.status}.`);
  return response.json();
}

export async function generationCustomer(userId: string) {
  const { data, error } = await createAdminClient().from('deskbub_creem_wallet_links')
    .select('customer_id').eq('user_id', userId).maybeSingle();
  if (error || (data && !customerId.test(data.customer_id))) throw new Error('Creem customer link unavailable.');
  return data?.customer_id as string | undefined;
}

export async function generationWallet(userId: string) {
  const customer = await generationCustomer(userId);
  if (!customer) return null;
  const list = await request('/v1/customer-credits/accounts?customer_id=' + encodeURIComponent(customer) + '&limit=100');
  if (!Array.isArray(list?.data) || list.has_more) throw new Error('Unexpected Creem wallet listing.');
  const named = (list.data as { id: string; name: string; customer_id: string; status: string }[])
    .filter(item => item.name === 'generation');
  if (!named.length) return null;
  const wallet = named[0];
  if (named.length !== 1 || !accountId.test(wallet.id) || wallet.customer_id !== customer || wallet.status !== 'active') {
    throw new Error('Creem generation wallet is unavailable.');
  }
  const { balance } = await request(`/v1/customer-credits/accounts/${wallet.id}/balance`);
  if (typeof balance !== 'string' || !/^\d+(?:\.0+)?$/.test(balance) || !Number.isSafeInteger(Number(balance))) {
    throw new Error('Invalid Creem wallet balance.');
  }
  return { id: wallet.id, balance: Number(balance) };
}

export async function debitGeneratedVideo(wallet: string, generation: string, moderation: string) {
  if (!accountId.test(wallet) || !moderation) throw new Error('Missing Creem wallet or moderation decision.');
  const result = await request(`/v1/customer-credits/accounts/${wallet}/debit`, {
    amount: '1', reference: `gen:${generation}`, idempotency_key: `debit_${generation}`, moderation_id: moderation,
  });
  if (!transactionId.test(result?.id)) throw new Error('Creem did not return a debit transaction.');
  return result.id as string;
}
