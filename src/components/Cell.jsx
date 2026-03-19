function Cell({ index, value, onClick, disabled, isWinningCell, theme = 'dark' }) {
  const isLight = theme === 'light'

  const palette = value === 'X'
    ? isLight ? 'text-emerald-600' : 'text-emerald-200'
    : value === 'O'
      ? isLight ? 'text-amber-600' : 'text-amber-200'
      : isLight ? 'text-slate-400' : 'text-slate-500'

  const surface = isWinningCell
    ? isLight
      ? 'border-emerald-400 bg-emerald-100 shadow-[0_0_25px_rgba(16,185,129,0.16)]'
      : 'border-emerald-300/80 bg-emerald-400/20 shadow-[0_0_25px_rgba(52,211,153,0.22)]'
    : disabled
      ? isLight
        ? 'border-slate-200 bg-white/75'
        : 'border-white/8 bg-slate-950/80'
      : isLight
        ? 'border-slate-200 bg-white/90 hover:-translate-y-0.5 hover:border-cyan-400/60 hover:bg-cyan-50'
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
      {value ? (
        <span aria-hidden="true" className={isWinningCell ? 'ui-cell-mark ui-winning-glow' : 'ui-cell-mark'}>
          {value}
        </span>
      ) : null}
    </button>
  )
}

export default Cell
