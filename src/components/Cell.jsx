function Cell({ index, value, onClick, disabled, isWinningCell }) {
  const palette = value === 'X'
    ? 'text-emerald-200'
    : value === 'O'
      ? 'text-amber-200'
      : 'text-slate-500'

  const surface = isWinningCell
    ? 'border-emerald-300/80 bg-emerald-400/20 shadow-[0_0_25px_rgba(52,211,153,0.22)]'
    : disabled
      ? 'border-white/8 bg-slate-950/80'
      : 'border-white/12 bg-slate-950/70 hover:-translate-y-0.5 hover:border-cyan-300/60 hover:bg-slate-900/90'

  return (
    <button
      type="button"
      onClick={() => onClick(index)}
      disabled={disabled}
      aria-label={`Casilla ${index + 1}`}
      className={`aspect-square w-full rounded-3xl border text-5xl font-black transition duration-200 sm:text-6xl ${palette} ${surface} ${
        disabled ? 'cursor-not-allowed opacity-90' : 'cursor-pointer'
      }`}
    >
      <span aria-hidden="true">{value ?? ''}</span>
    </button>
  )
}

export default Cell
