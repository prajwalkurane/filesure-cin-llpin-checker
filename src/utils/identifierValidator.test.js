import test from 'node:test'
import assert from 'node:assert/strict'
import {
  CIN_PATTERN,
  LLPIN_PATTERN,
  detectDuplicates,
  validateInputLines,
  validateCin,
  validateLlpin,
  validateIdentifier,
} from './identifierValidator.js'

test('correctly structured CIN is valid', () => {
  const result = validateCin('L17110MH1973PLC019786')
  assert.equal(result.status, 'VALID')
  assert.equal(result.listingStatus, 'Listed')
  assert.equal(result.state, 'Maharashtra')
  assert.equal(result.incorporationYear, '1973')
  assert.equal(result.category, 'Public Limited Company')
})

test('invalid CIN length is reported exactly', () => {
  const result = validateCin('L17110MH1973PLC')
  assert.equal(result.status, 'INVALID')
  assert.match(result.errors.join(' '), /Incorrect length/)
})

test('invalid CIN character segment is reported', () => {
  const result = validateCin('X17110MH1973PLC019786')
  assert.equal(result.status, 'INVALID')
  assert.match(result.errors.join(' '), /listing indicator/)
})

test('listed and unlisted CIN values parse separately', () => {
  assert.equal(validateCin('L17110MH1973PLC019786').listingStatus, 'Listed')
  assert.equal(validateCin('U72200KA2015PTC082236').listingStatus, 'Unlisted')
})

test('known and unknown state codes are handled', () => {
  assert.equal(validateCin('L17110MH1973PLC019786').state, 'Maharashtra')
  assert.equal(validateCin('L17110ZZ1973PLC019786').state, 'Unknown / Unmapped State Code')
  assert.equal(validateCin('L17110ZZ1973PLC019786').status, 'VALID WITH WARNINGS')
})

test('future incorporation year is invalid', () => {
  const futureYear = String(new Date().getFullYear() + 1)
  const result = validateCin(`L17110MH${futureYear}PLC019786`)
  assert.equal(result.status, 'INVALID')
  assert.match(result.errors.join(' '), /Future incorporation year/)
})

test('correct LLPIN format is valid and lowercase is normalized', () => {
  assert.equal(validateLlpin('AAA-1234').status, 'VALID')
  assert.equal(validateLlpin('aac-1234').status, 'VALID')
  assert.equal(LLPIN_PATTERN.test('AAA-1234'), true)
  assert.equal(CIN_PATTERN.test('L17110MH1973PLC019786'), true)
})

test('invalid LLPIN format has specific errors', () => {
  const result = validateLlpin('AA1234')
  assert.equal(result.status, 'INVALID')
  assert.match(result.errors.join(' '), /Incorrect length/)
  assert.match(result.errors.join(' '), /Missing hyphen/)
})

test('duplicate detection is case-insensitive', () => {
  const results = detectDuplicates([
    validateIdentifier('aac-1234'),
    validateIdentifier(' AAC-1234 '),
  ])
  assert.equal(results.every((item) => item.isDuplicate), true)
})

test('AP is a valid legacy state code and does not trigger a warning', () => {
  const result = validateCin('L17110AP1973PLC019786')
  assert.equal(result.status, 'VALID')
  assert.match(result.state, /legacy\/historical/)
})

test('old incorporation year produces a warning but remains valid', () => {
  const result = validateCin('L17110MH1800PLC019786')
  assert.equal(result.status, 'VALID WITH WARNINGS')
  assert.match(result.warnings.join(' '), /Unusually old incorporation year/)
})

test('unknown category produces a warning, not a hard error', () => {
  const result = validateCin('L17110MH1973ZZZ019786')
  assert.equal(result.status, 'VALID WITH WARNINGS')
  assert.equal(result.category, 'Unknown / Unmapped Category Code')
  assert.match(result.warnings.join(' '), /Unknown \/ Unmapped Category Code/)
})

test('whitespace and lowercase are normalized without removing internal characters', () => {
  assert.equal(validateLlpin('  aac-1234  ').normalizedInput, 'AAC-1234')
  const result = validateLlpin('AA C-1234')
  assert.equal(result.status, 'INVALID')
  assert.match(result.errors.join(' '), /alphabetic|hyphen|length/)
})

test('malformed CIN segment errors do not cascade', () => {
  const result = validateCin('X17110MH1973PLC019786')
  assert.doesNotMatch(result.errors.join(' '), /state\/UT segment/)
})

test('batch validation ignores blank lines and preserves original spacing', () => {
  const result = validateInputLines('\n  AAC-1234  \n\nl17110mh1973plc019786\n')
  assert.equal(result.kind, 'results')
  assert.equal(result.count, 2)
  assert.equal(result.results[0].originalInput, '  AAC-1234  ')
  assert.equal(result.results[1].normalizedInput, 'L17110MH1973PLC019786')
})

test('batch validation rejects more than 500 non-empty lines', () => {
  const input = Array.from({ length: 501 }, () => 'AAC-1234').join('\n')
  const result = validateInputLines(input)
  assert.equal(result.kind, 'limit')
  assert.equal(result.count, 501)
  assert.equal(result.results.length, 0)
})

test('empty and whitespace-only batch validation are empty states', () => {
  assert.equal(validateInputLines('').kind, 'empty')
  assert.equal(validateInputLines(' \n \n').kind, 'empty')
})

test('duplicate status does not replace an invalid base status', () => {
  const result = validateInputLines('AA1234\nAA1234')
  assert.equal(result.results.length, 2)
  assert.equal(result.results.every((item) => item.status === 'INVALID'), true)
  assert.equal(result.results.every((item) => item.isDuplicate), true)
})
