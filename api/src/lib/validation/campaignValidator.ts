import Ajv from 'ajv'
import addFormats from 'ajv-formats'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const campaignSchema = JSON.parse(
  readFileSync(
    join(process.cwd(), 'api', 'src', 'lib', 'schemas', 'campaign.schema.json'),
    'utf8'
  )
)

const ajv = new Ajv({ allErrors: true, allowUnionTypes: true })
addFormats(ajv)

const validateCampaign = ajv.compile(campaignSchema)

export class CampaignValidationError extends Error {
  constructor(public readonly errors: string[]) {
    super('Campaign JSON failed schema validation')
  }
}

export const assertCampaignSchema = (payload: unknown) => {
  const valid = validateCampaign(payload)
  if (!valid) {
    const errors =
      validateCampaign.errors?.map(
        (error) => `${error.instancePath || '/'} ${error.message || 'is invalid'}`
      ) ?? ['Unknown schema validation error']
    throw new CampaignValidationError(errors)
  }
}
