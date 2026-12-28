import type {
  graphqlConfig as graphqlConfigType,
  StrictTypedTypePolicies,
} from '@graphcommerce/graphql'
import type { FunctionPlugin, PluginConfig } from '@graphcommerce/next-config'

export const config: PluginConfig = {
  type: 'function',
  module: '@graphcommerce/graphql',
}

/** A field id is unique within its form only, so each field stays inside its `SendplaneForm`. */
const sendplaneTypePolicies: StrictTypedTypePolicies = {
  SendplaneField: { keyFields: false },
}

export const graphqlConfig: FunctionPlugin<typeof graphqlConfigType> = (prev, conf) => {
  const results = prev(conf)
  return { ...results, policies: [...results.policies, sendplaneTypePolicies] }
}
