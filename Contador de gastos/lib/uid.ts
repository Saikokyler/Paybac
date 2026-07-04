export function uid(): string{
  // simple uid for local use
  return 'e_' + Math.random().toString(36).slice(2,9) + '_' + Date.now().toString(36)
}
