import { redirect } from 'next/navigation';
import { hasAdminSession } from '../../../lib/admin-auth';
import WholesaleModule from '../../../components/admin/WholesaleModule';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Mayoristas | Admin', robots: { index: false, follow: false } };

export default async function Page() {
  if (!(await hasAdminSession())) redirect('/admin/login');
  return <WholesaleModule />;
}
