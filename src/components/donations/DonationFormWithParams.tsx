'use client';
import { useSearchParams } from 'next/navigation';
import DonationForm from './DonationForm';

export default function DonationFormWithParams() {
  const searchParams = useSearchParams();
  const amount = searchParams.get('amount') || undefined;
  return <DonationForm initialAmount={amount} />;
}
