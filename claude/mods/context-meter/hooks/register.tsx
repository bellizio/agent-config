import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, SessionContextUsage } from 'claude-code'

import type { Fill } from '../types'

const fill = atom({ plugin: 'context-meter', key: 'fill' } as const, null)
const warnedAt = atom({ plugin: 'context-meter', key: 'warnedAt' } as const, 0)

const WARN = 60
const CLEAR = 80
const BAR_WIDTH = 20

// context.window is the model's full limit; the auto-compact window is only in the breakdown.
const measure = async ($: EngineInterface, c: SessionContextUsage): Promise<Fill | null> => {
  if (c.tokens === undefined) {
    return null
  }
  const { context } = await $.session.usage({ breakdown: 'summary' })
  const window = context.breakdown?.rawMaxTokens ?? c.window
  return { tokens: c.tokens, window, percent: Math.round((c.tokens / window) * 100) }
}

const kTokens = (n: number) =>
  n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1)}M` : `${Math.round(n / 1000)}k`

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const { context } = await $.session.usage()
    const f = await measure($, context)
    await update($, fill, () => f)
    return next(e)
  })

  on('session.measure', async ($, e, next) => {
    if (e.changed.includes('context')) {
      const f = await measure($, e.context)
      await update($, fill, () => f)

      if (f) {
        const level = f.percent >= CLEAR ? CLEAR : f.percent >= WARN ? WARN : 0
        const prev = await read($, warnedAt)
        if (level > prev) {
          $.ui.toast(
            level === CLEAR
              ? `Context is ${f.percent}% full — good time to /clear`
              : `Context is ${f.percent}% full`,
          )
        }
        await update($, warnedAt, () => level)
      }
    }
    return next(e)
  })

  on('session.end', async ($, e, next) => {
    if (e.reason === 'clear') {
      await update($, fill, () => null)
      await update($, warnedAt, () => 0)
    }
    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const f = await read($, fill)
    if (e.props.hasSurvey || f === null) {
      return next(e)
    }

    const { Box, Text } = $.ui.resolve(e)
    const filled = Math.min(BAR_WIDTH, Math.round((f.percent / 100) * BAR_WIDTH))
    const color = f.percent >= CLEAR ? 'error' : f.percent >= WARN ? 'warning' : 'success'

    return (
      <Box>
        <Text dimColor>Context </Text>
        <Text color={color}>{'█'.repeat(filled)}</Text>
        <Text dimColor>{'░'.repeat(BAR_WIDTH - filled)}</Text>
        <Text color={color}> {f.percent}%</Text>
        <Text dimColor>
          {' '}· {kTokens(f.tokens)} / {kTokens(f.window)} tokens
          {f.percent >= CLEAR ? ' · consider /clear' : ''}
        </Text>
      </Box>
    )
  })
}
