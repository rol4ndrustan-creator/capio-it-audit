import type { EngineLibrary, Sample } from "./types";

export const EMPTY_SAMPLE: Sample = { population: null, populationComplete: false, method: "", items: "", tested: null, failed: null };

/** Minimum = the smaller of the population and the table value. Null until the population is known. */
export function sampleMinimum(library: EngineLibrary, frequency: string, highRisk: boolean, population: number | null): number | null {
  const row = library.sampling.table[frequency];
  if (!row || population === null) return null;
  return Math.min(population, highRisk ? row.high_risk : row.normal);
}

/** What is still missing before the sample is "Cukup". Empty means enough. */
export function sampleProblems(library: EngineLibrary, frequency: string, highRisk: boolean, s: Sample, hasEvidence: boolean): string[] {
  const min = sampleMinimum(library, frequency, highRisk, s.population);
  const whole = (n: number | null): n is number => n !== null && Number.isInteger(n) && n >= 0;
  const out: string[] = [];
  if (!whole(s.population)) out.push("jumlah populasi");
  if (!s.populationComplete) out.push("konfirmasi populasi lengkap");
  if (!s.method.trim()) out.push("cara memilih sampel");
  if (!s.items.trim()) out.push("ID item");
  if (!whole(s.tested)) out.push("jumlah diuji");
  else if (min !== null && s.tested < min) out.push(`minimal ${min} item diuji`);
  else if (whole(s.population) && s.tested > s.population) out.push("jumlah diuji tidak boleh melebihi populasi");
  if (!whole(s.failed)) out.push("jumlah gagal");
  else if (whole(s.tested) && s.failed > s.tested) out.push("jumlah gagal tidak boleh melebihi jumlah diuji");
  if (!hasEvidence) out.push("bukti sampel");
  return out;
}
