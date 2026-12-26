// node scripts/navigation-audit.mjs ./scripts/navigation-routing.mjs
// Add e.g. MODE=rickshaw before the command to measure a different mode.
const mode=process.env.MODE||'car'
if(!['car','rickshaw','foot'].includes(mode))throw Error('Use MODE=car, MODE=rickshaw or MODE=foot')
export default (city,from,to)=>city.route(from,to,{mode})
