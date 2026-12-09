import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Choose New Password | PaperPe',
  description: 'Set a new password for your PaperPe account.',
};

export default function ResetPasswordLayout({ children }: { children: React.ReactNode }) {
  return children;
}
