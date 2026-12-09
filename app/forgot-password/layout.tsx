import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Reset Password | PaperPe',
  description: 'Reset your PaperPe account password securely using your registered email.',
};

export default function ForgotPasswordLayout({ children }: { children: React.ReactNode }) {
  return children;
}
