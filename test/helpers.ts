/** Tira de um save os campos da v6 (decolagem industrial), para testar as migrações. Devolve o próprio objeto. */
export function stripIndustry(s: any) {
  delete s.world.global.mach;
  for (const c of s.world.countries) {
    delete c.era;
    delete c.fiscal.spending.canals;
    for (const r of [c.policy.rates, c.policy.target]) if (r) delete r.canals;
    for (const k of ['theta', 'aInd', 'yInd', 'canals', 'ga', 'ga0', 'patents', 'infant', 'hist']) delete c.econ[k];
  }
  return s;
}
