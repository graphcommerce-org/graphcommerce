/* eslint-disable import/no-extraneous-dependencies */
import { promises as fs } from 'fs'
import path from 'path'
import { exit } from 'process'
import type { meshConfig as meshConfigBase } from '@graphcommerce/graphql-mesh/meshConfig'
import {
  loadConfig,
  packageRoots,
  replaceConfigInString,
  resolveDependenciesSync,
  sig,
} from '@graphcommerce/next-config'
import type { GraphQLMeshCLIParams } from '@graphql-mesh/cli'
import { DEFAULT_CLI_PARAMS, graphqlMesh } from '@graphql-mesh/cli'
import type { Logger, YamlConfig } from '@graphql-mesh/types'
import { DefaultLogger, fileURLToPath } from '@graphql-mesh/utils'
import dotenv from 'dotenv'
import 'tsx/cjs'
import 'tsx/esm'
import type { Entries, OmitIndexSignature } from 'type-fest'
import yaml from 'yaml'
import { findConfig } from '../utils/findConfig'

dotenv.config({ quiet: true })

function resolvePath(pathStr: string) {
  return fileURLToPath(import.meta.resolve(pathStr))
}

export function handleFatalError(e: Error, logger: Logger = new DefaultLogger('◈')) {
  logger.error(e.stack || e.message)
  // eslint-disable-next-line no-console
  console.log(e)
  if (process.env.JEST == null) exit(1)
}

const root = process.cwd()
const meshDir = path.dirname(resolvePath('@graphcommerce/graphql-mesh'))
const relativePath = path.join(path.relative(meshDir, root), '/')

const cliParams: GraphQLMeshCLIParams = {
  ...DEFAULT_CLI_PARAMS,
  playgroundTitle: 'GraphCommerce® Mesh',
}

const tmpMesh = '_tmp_mesh'
const tmpMeshLocation = path.join(root, `.${tmpMesh}rc.yml`)

async function cleanup() {
  try {
    await fs.stat(tmpMeshLocation).then((r) => {
      if (r.isFile()) return fs.unlink(tmpMeshLocation)
      return undefined
    })
  } catch {
    // ignore
  }
  return undefined
}

const main = async () => {
  const baseConf = (await findConfig({})) as YamlConfig.Config
  const graphCommerce = loadConfig(root)

  const meshConfigf = (await import('@graphcommerce/graphql-mesh/meshConfig')) as unknown as {
    default: {
      meshConfig: typeof meshConfigBase
    }
  }
  const conf = meshConfigf.default.meshConfig(baseConf, graphCommerce)

  // We're configuring a custom fetch function
  conf.customFetch = '@graphcommerce/graphql-mesh/customFetch'
  conf.serve = { ...conf.serve, endpoint: '/api/graphql' }

  // Rewrite additionalResolvers so we can use module resolution more easily
  conf.additionalResolvers = conf.additionalResolvers ?? []
  conf.additionalResolvers = conf.additionalResolvers?.map((additionalResolver) => {
    if (typeof additionalResolver !== 'string') return additionalResolver
    if (additionalResolver.startsWith('@'))
      return path.relative(root, resolvePath(additionalResolver))

    return additionalResolver
  })

  type DefinedHandler = OmitIndexSignature<YamlConfig.Handler>

  conf.sources = conf.sources.map((source) => {
    const definedHandlers = Object.entries(source.handler) as Entries<DefinedHandler>
    return {
      ...source,
      handler: Object.fromEntries(
        definedHandlers.map(([key, value]) => {
          if (key === 'openapi' && value) {
            const openapi = value as NonNullable<DefinedHandler['openapi']>
            if (openapi.source.startsWith('@')) {
              return [key, { ...openapi, source: path.relative(root, resolvePath(openapi.source)) }]
            }
          }

          return [key, value]
        }),
      ),
    }
  })

  // Rewrite additionalTypeDefs so we can use module resolution more easily
  if (!conf.additionalTypeDefs) conf.additionalTypeDefs = []
  conf.additionalTypeDefs = (
    Array.isArray(conf.additionalTypeDefs) ? conf.additionalTypeDefs : [conf.additionalTypeDefs]
  ).map((additionalTypeDef) => {
    if (typeof additionalTypeDef === 'string' && additionalTypeDef.startsWith('@'))
      return path.relative(root, resolvePath(additionalTypeDef))

    return additionalTypeDef
  })

  // Scan the current working directory to also read the graphqls files, except the config schema.
  conf.additionalTypeDefs.push('graphql/**/*.graphqls', '!graphql/Config.graphqls')
  conf.additionalTypeDefs.push('components/**/*.graphqls')
  conf.additionalTypeDefs.push('lib/**/*.graphqls')
  conf.additionalTypeDefs.push('app/**/*.graphqls')

  const deps = resolveDependenciesSync()
  const packages = [...deps.values()].filter((p) => p !== '.')

  const mV = graphCommerce.magentoVersion ?? 246
  sig()

  packageRoots(packages).forEach((r) => {
    conf.additionalTypeDefs.push(`${r}/*/schema/**/*.graphqls`)

    const scanVersions = [245, 246, 247, 248, 249, 250, 251, 252, 253, 254]
      .filter((v) => v > mV)
      .map((v) => `${r}/*/schema-${v}/**/*.graphqls`)

    conf.additionalTypeDefs.push(...scanVersions)

    if (globalThis.gcl?.includes(atob('QGdyYXBoY29tbWVyY2UvYWRvYmUtY29tbWVyY2U='))) {
      conf.additionalTypeDefs.push(`${r}/*/schema-ac/**/*.graphqls`)
      const scanVersionAC = [245, 246, 247, 248, 249, 250, 251, 252, 253, 254]
        .filter((v) => v > mV)
        .map((v) => `${r}/*/schema-ac-${v}/**/*.graphqls`)
      conf.additionalTypeDefs.push(...scanVersionAC)
    }
  })

  if (!conf.serve) conf.serve = {}
  if (!conf.serve.playgroundTitle) conf.serve.playgroundTitle = 'GraphCommerce® Mesh'

  conf.plugins = [
    ...(conf.plugins ?? []),
    {
      httpDetailsExtensions: {
        if: "env.NODE_ENV === 'development'",
      },
    },
  ]

  const yamlString = replaceConfigInString(yaml.stringify(conf), graphCommerce)
  await fs.writeFile(tmpMeshLocation, yamlString)

  // Reexport the mesh to is can be used by packages
  await fs.writeFile(
    `${meshDir}/.mesh.ts`,
    `export type * from '${relativePath.split(path.sep).join('/')}.mesh'
export {
  getBuiltMesh as getBuiltMeshBase,
  execute,
  subscribe,
  createBuiltMeshHTTPHandler as createBuiltMeshHTTPHandlerBase,
  rawServeConfig,
} from '${relativePath.split(path.sep).join('/')}.mesh'`,
    { encoding: 'utf8' },
  )

  await graphqlMesh({ ...cliParams, configName: tmpMesh })

  await cleanup()
}

process.on('SIGINT', cleanup)
process.on('SIGTERM', cleanup)

main().catch((e) => {
  // eslint-disable-next-line @typescript-eslint/no-floating-promises
  cleanup()
  if (e instanceof Error) {
    handleFatalError(e, new DefaultLogger(DEFAULT_CLI_PARAMS.initialLoggerPrefix))
  }
})
