'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { ConsentInput } from '@/lib/schema';
import { deleteAll, writeConsent } from '@/lib/store';

export type ConsentState = { error?: string };

export async function saveConsent(_prev: ConsentState, form: FormData): Promise<ConsentState> {
  const parsed = ConsentInput.safeParse({
    email: String(form.get('email') ?? ''),
    sendReport: form.get('sendReport') === 'on',
    marketing: form.get('marketing') === 'on',
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Please check the form.' };
  // Recorded only in the visitor's cookie. The demo sends no email and keeps no lead list.
  await writeConsent({ ...parsed.data, consentedAt: new Date().toISOString() });
  revalidatePath('/report');
  revalidatePath('/embed/report');
  return {};
}

export async function deleteMyData(form: FormData) {
  await deleteAll();
  const target = form.get('from') === 'embed' ? '/embed/report' : '/report';
  revalidatePath(target);
  redirect(`${target}?deleted=1`);
}
