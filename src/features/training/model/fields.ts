import { parseDecimal, parseInteger, toInput } from '@/lib/format';

import { fromApiValue, toApiValue, type FieldKey, type FieldSpec } from './recording';

export type FieldValues = Partial<Record<FieldKey, string>>;

/** Valores da API → texto dos campos. */
export function toFieldValues(specs: FieldSpec[], source: Partial<Record<FieldKey, number>> | undefined): FieldValues {
  const values: FieldValues = {};
  for (const spec of specs) values[spec.key] = toInput(fromApiValue(spec, source?.[spec.key]));
  return values;
}

/**
 * Texto dos campos → valores da API. Erros de digitação ficam em `errors` (com o prefixo informado, no mesmo
 * formato de caminho usado pelo servidor), para a tela mostrar sem enviar.
 */
export function readFieldValues(
  specs: FieldSpec[],
  values: FieldValues,
  prefix: string,
  errors: Record<string, string>,
): Partial<Record<FieldKey, number>> {
  const result: Partial<Record<FieldKey, number>> = {};
  for (const spec of specs) {
    const parsed = spec.integer ? parseInteger(values[spec.key] ?? '') : parseDecimal(values[spec.key] ?? '');
    if (parsed.invalid) {
      errors[`${prefix}${spec.key}`] = spec.integer ? 'Use um número inteiro.' : 'Use um número, como 12,5.';
    } else if (parsed.value !== undefined) {
      result[spec.key] = toApiValue(spec, parsed.value);
    }
  }
  return result;
}
