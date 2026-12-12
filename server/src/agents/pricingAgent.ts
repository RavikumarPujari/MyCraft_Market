import { calculatePricingBreakdown, type PricingBreakdownResult } from '../services/pricing';

export interface PricingAgentInput {
  artisanMinHourlyRateMinor: number;
  craftingDays: number;
  materialsCount: number;
  craftId: string;
  queryText: string;
}

export async function runPricingAgent(
  input: PricingAgentInput,
): Promise<PricingBreakdownResult> {
  const hourlyRate = Math.max(input.artisanMinHourlyRateMinor, 25000); // min 250 INR/hr default
  const labourHours = Math.max(2, input.craftingDays * 4);
  const materialsMinor = Math.max(10000, input.materialsCount * 6000);
  const overheadMinor = 5000;
  const complexityMultiplier = input.craftingDays >= 5 ? 1.25 : 1.1;
  const packagingMinor = 7500;

  return calculatePricingBreakdown({
    materialsMinor,
    labourHours,
    artisanHourlyRateMinor: hourlyRate,
    overheadMinor,
    complexityMultiplier,
    packagingMinor,
    craftId: input.craftId,
    queryText: input.queryText,
  });
}
