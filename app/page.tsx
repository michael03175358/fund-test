import { FundDashboard } from "@/components/FundDashboard";
import { getFeaturedFunds } from "@/data/liveFunds";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const fetchCache = "force-no-store";

type HomeProps = {
  searchParams: Promise<{ fund?: string | string[] }>;
};

export default async function Home({ searchParams }: HomeProps) {
  const params = await searchParams;
  const fundParam = Array.isArray(params.fund) ? params.fund[0] : params.fund;
  const funds = await getFeaturedFunds();

  return <FundDashboard funds={funds} initialSelectedCode={fundParam} />;
}
