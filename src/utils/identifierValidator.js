import { STATE_CODES, CATEGORY_CODES } from '../data/referenceData.js'

export const CIN_PATTERN = /^[LU][0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}$/
export const LLPIN_PATTERN = /^[A-Z]{3}-[0-9]{4}$/

export function normalizeIdentifier(input) {
  return input.trim().toUpperCase()
}

function cinSegmentErrors(value) {
  const errors = []
  if (!value) return ['Identifier is empty.']
  if (value.length !== 21) errors.push(`Incorrect length: CIN must contain exactly 21 characters (received ${value.length}).`)

  if (value.length >= 1 && !/^[LU]$/.test(value.slice(0, 1))) {
    errors.push('Invalid listing indicator: the first character must be L or U.')
  }
  if (value.length >= 6 && !/^[0-9]{5}$/.test(value.slice(1, 6))) {
    errors.push('Invalid industry/activity segment: characters 2–6 must be five digits.')
  }
  if (value.length >= 8 && !/^[A-Z]{2}$/.test(value.slice(6, 8))) {
    errors.push('Invalid state/UT segment: characters 7–8 must be two letters.')
  }
  if (value.length >= 12 && !/^[0-9]{4}$/.test(value.slice(8, 12))) {
    errors.push('Invalid incorporation-year segment: characters 9–12 must be four digits.')
  }
  if (value.length >= 15 && !/^[A-Z]{3}$/.test(value.slice(12, 15))) {
    errors.push('Invalid company-category segment: characters 13–15 must be three letters.')
  }
  if (value.length >= 21 && !/^[0-9]{6}$/.test(value.slice(15, 21))) {
    errors.push('Invalid registration segment: characters 16–21 must be six digits.')
  }
  if (value.length > 21) errors.push('Remove extra characters; CINs must contain exactly 21 characters.')
  return errors
}

export function validateCin(originalInput) {
  const trimmed = originalInput.trim()
  const normalized = trimmed.toUpperCase()
  const errors = cinSegmentErrors(normalized)

  if (normalized.length !== 21) {
    return { originalInput, normalizedInput: normalized, identifierType: 'CIN', status: 'INVALID', errors, warnings: [], listingStatus: 'Not Applicable', state: 'Not Applicable', incorporationYear: 'Not Applicable', category: 'Not Applicable' }
  }

  if (!CIN_PATTERN.test(normalized)) {
    return { originalInput, normalizedInput: normalized, identifierType: 'CIN', status: 'INVALID', errors: [...new Set(errors)], warnings: [], listingStatus: 'Not Applicable', state: 'Not Applicable', incorporationYear: 'Not Applicable', category: 'Not Applicable' }
  }

  const listingCode = normalized[0]
  const stateCode = normalized.slice(6, 8)
  const year = Number(normalized.slice(8, 12))
  const categoryCode = normalized.slice(12, 15)
  const warnings = []

  if (year > new Date().getFullYear()) {
    errors.push(`Future incorporation year: ${year} is later than the current year ${new Date().getFullYear()}.`)
  } else if (year < 1850) {
    warnings.push(`Unusually old incorporation year: ${year}.`)
  }

  const state = STATE_CODES[stateCode]
  if (!state) warnings.push(`Unknown / Unmapped State Code: ${stateCode}.`)

  const category = CATEGORY_CODES[categoryCode]
  if (!category) warnings.push(`Unknown / Unmapped Category Code: ${categoryCode}.`)

  let status = 'VALID'
  if (errors.length) status = 'INVALID'
  else if (warnings.length) status = 'VALID WITH WARNINGS'

  return {
    originalInput,
    normalizedInput: normalized,
    identifierType: 'CIN',
    status,
    errors,
    warnings,
    listingStatus: listingCode === 'L' ? 'Listed' : 'Unlisted',
    state: state || 'Unknown / Unmapped State Code',
    incorporationYear: String(year),
    category: category || 'Unknown / Unmapped Category Code',
  }
}

export function validateLlpin(originalInput) {
  const trimmed = originalInput.trim()
  const normalized = trimmed.toUpperCase()
  const errors = []

  if (normalized.length !== 8) {
    errors.push(`Incorrect length: LLPIN must contain exactly 8 characters (received ${normalized.length}).`)
  }
  if (!normalized.includes('-')) {
    errors.push('Missing hyphen: the format is AAA-1234.')
  } else if (normalized.indexOf('-') !== 3) {
    errors.push('Incorrect hyphen position: the hyphen must appear after three letters.')
  }

  if (!/^[A-Z]{3}/.test(normalized)) {
    errors.push('Invalid alphabetic section: the first three characters must be letters A–Z.')
  }
  if (!/[0-9]{4}$/.test(normalized)) {
    errors.push('Invalid numeric section: the final four characters must be digits.')
  }
  if (LLPIN_PATTERN.test(normalized) === false && errors.length === 0) {
    errors.push('LLPIN does not match the format AAA-1234.')
  }

  return {
    originalInput,
    normalizedInput: normalized,
    identifierType: 'LLPIN',
    status: errors.length ? 'INVALID' : 'VALID',
    errors,
    warnings: [],
    listingStatus: 'Not Applicable',
    state: 'Not Applicable',
    incorporationYear: 'Not Applicable',
    category: 'Not Applicable',
  }
}

export function validateIdentifier(originalInput) {
  const trimmed = originalInput.trim()
  const normalized = trimmed.toUpperCase()

  if (!trimmed) {
    return { originalInput, normalizedInput: '', identifierType: 'Unknown', status: 'INVALID', errors: ['Identifier is empty.'], warnings: [], listingStatus: 'Not Applicable', state: 'Not Applicable', incorporationYear: 'Not Applicable', category: 'Not Applicable' }
  }

  if (/^[LU]/.test(normalized) || /^\d/.test(normalized) || normalized.length === 21) return validateCin(originalInput)
  if (
    normalized.includes('-') ||
    (normalized.length <= 8 && /\d/.test(normalized))
  ) return validateLlpin(originalInput)

  return {
    originalInput,
    normalizedInput: normalized,
    identifierType: 'Unknown',
    status: 'INVALID',
    errors: ['Unsupported identifier format: input does not match a recognised CIN or LLPIN pattern.'],
    warnings: [],
    listingStatus: 'Not Applicable',
    state: 'Not Applicable',
    incorporationYear: 'Not Applicable',
    category: 'Not Applicable',
  }
}

export function detectDuplicates(results) {
  const counts = new Map()
  results.forEach((result) => {
    const key = result.normalizedInput
    if (key) counts.set(key, (counts.get(key) || 0) + 1)
  })
  return results.map((result) => ({
    ...result,
    isDuplicate: Boolean(result.normalizedInput && counts.get(result.normalizedInput) > 1),
  }))
}

export function validateInputLines(input) {
  const nonEmpty = input
    .split('\n')
    .filter((line) => line.trim())

  if (!input.trim()) {
    return { kind: 'empty', results: [], count: 0 }
  }
  if (nonEmpty.length > 500) {
    return {
      kind: 'limit',
      results: [],
      count: nonEmpty.length,
      message: `You entered ${nonEmpty.length} identifiers. Please reduce the input to 500 lines or fewer before validating.`,
    }
  }

  const results = detectDuplicates(nonEmpty.map(validateIdentifier))
  return { kind: 'results', results, count: results.length }
}
