export type DynamicRowCondition =
  | { component: 'condition_text'; property?: string; value?: string }
  | {
      component: 'condition_number'
      property?: string
      operator?: 'EQUAL' | 'LTE' | 'GTE'
      value?: string
    }
  | { component: 'condition_and'; conditions?: DynamicRowCondition[] }
  | { component: 'condition_or'; conditions?: DynamicRowCondition[] }

/** The values at a dot path. An array on the path gives the values of each of its items. */
function valuesAt(value: unknown, path: string[]): unknown[] {
  if (Array.isArray(value)) return value.flatMap((item) => valuesAt(item, path))
  if (path.length === 0) return value === null || value === undefined ? [] : [value]
  if (typeof value !== 'object' || value === null) return []
  return valuesAt((value as Record<string, unknown>)[path[0]], path.slice(1))
}

/** Matches a condition of a `dynamic_row` story against the properties of a page. */
export function matchDynamicRowCondition(condition: DynamicRowCondition, properties: object) {
  if (condition.component === 'condition_and')
    return (condition.conditions ?? []).every((c) => matchDynamicRowCondition(c, properties))

  if (condition.component === 'condition_or')
    return (condition.conditions ?? []).some((c) => matchDynamicRowCondition(c, properties))

  const values = valuesAt(properties, (condition.property ?? '').trim().split('.'))

  if (condition.component === 'condition_text')
    return values.some((value) => String(value) === condition.value)

  // Storyblok returns the value of a number field as a string.
  const expected = Number(condition.value)
  if (!condition.value || Number.isNaN(expected)) return false

  return values.some((value) => {
    if (value === '' || Number.isNaN(Number(value))) return false
    if (condition.operator === 'LTE') return Number(value) <= expected
    if (condition.operator === 'GTE') return Number(value) >= expected
    return Number(value) === expected
  })
}
