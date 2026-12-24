// Deploy the assembled static directory with cf deploy ./build.
export default {
  worker: {
    name: 'anwar-games',
    compatibilityDate: '2026-12-24',
    domains: ['games.anwar.bd'],
    workersDev: false,
    observability: {enabled: true, traces: {enabled: true, headSamplingRate: 0.01}},
  },
}
