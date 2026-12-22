import { Children, type ReactNode } from 'react';
import { View } from 'react-native';

import { Press } from './press';
import { DSText } from './text';
import { useDS } from './theme';

/**
 * Peças das telas largas (web, ADR 0006 do app): cabeçalho com o segmentado no meio, grade de colunas iguais e tabela de
 * dados.
 */

/** Título da tela à esquerda, `center` (o segmentado da aba) no meio e `right` (a ação da tela) à direita. */
export function WideHeader({ title, center, right }: { title: ReactNode; center?: ReactNode; right?: ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 20, minHeight: 48, paddingTop: 20 }}>
      <View style={{ flex: 1, minWidth: 0 }}>
        {typeof title === 'string' ? (
          <DSText accessibilityRole="header" variant="pageTitle" numberOfLines={1}>
            {title}
          </DSText>
        ) : (
          title
        )}
      </View>
      {center ? <View style={{ width: 420 }}>{center}</View> : null}
      <View style={{ flex: 1, flexDirection: 'row', justifyContent: 'flex-end', gap: 10 }}>{right}</View>
    </View>
  );
}

/** Itens em `columns` colunas de mesma largura e altura; a última linha não estica. */
export function WideGrid({ columns, gap = 16, children }: { columns: number; gap?: number; children: ReactNode }) {
  const items = Children.toArray(children);
  const rows = Array.from({ length: Math.ceil(items.length / columns) }, (_, r) => items.slice(r * columns, (r + 1) * columns));
  return (
    <View style={{ gap }}>
      {rows.map((row, r) => (
        <View key={r} style={{ flexDirection: 'row', gap }}>
          {Array.from({ length: columns }, (_, i) => (
            <View key={i} style={{ flex: 1, minWidth: 0 }}>
              {row[i]}
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

export type DataColumn = { label: string; flex?: number; width?: number; align?: 'left' | 'right'; strong?: boolean };
export type DataRow = { key: string; cells: ReactNode[]; onPress?: () => void; accessibilityLabel?: string };

/**
 * Tabela de dados: cabeçalho em legenda e linhas separadas por fio. Célula de texto usa o papel `text` (ou `value`, com
 * `strong`), com algarismos de largura fixa. Coluna sem `label` serve para ações. Linha com `onPress` vira botão.
 */
export function DataTable({ columns, rows, accessibilityLabel }: { columns: DataColumn[]; rows: DataRow[]; accessibilityLabel: string }) {
  const { c } = useDS();
  const cellStyle = (col: DataColumn) => ({
    ...(col.width ? { width: col.width } : { flex: col.flex ?? 1 }),
    minWidth: 0,
    alignItems: col.align === 'right' ? ('flex-end' as const) : ('flex-start' as const),
  });
  const rowStyle = { flexDirection: 'row', alignItems: 'center', gap: 16, borderBottomColor: c.border.subtle } as const;
  return (
    <View role="table" aria-label={accessibilityLabel}>
      <View role="row" style={[rowStyle, { paddingBottom: 10, borderBottomWidth: 1 }]}>
        {columns.map((col, i) => (
          <View key={i} role="columnheader" style={cellStyle(col)}>
            <DSText variant="meta">{col.label}</DSText>
          </View>
        ))}
      </View>
      {rows.map((row, r) => {
        const style = [rowStyle, { minHeight: 52, paddingVertical: 4, borderBottomWidth: r < rows.length - 1 ? 1 : 0 }];
        const cells = columns.map((col, i) => {
          const cell = row.cells[i];
          return (
            <View key={i} role={row.onPress ? undefined : 'cell'} style={cellStyle(col)}>
              {typeof cell === 'string' ? (
                <DSText variant={col.strong ? 'value' : 'text'} numeric numberOfLines={2} style={{ textAlign: col.align }}>
                  {cell}
                </DSText>
              ) : (
                cell
              )}
            </View>
          );
        });
        return row.onPress ? (
          <Press key={row.key} onPress={row.onPress} pressedScale={1} accessibilityRole="button" accessibilityLabel={row.accessibilityLabel} style={style}>
            {cells}
          </Press>
        ) : (
          <View key={row.key} role="row" style={style}>
            {cells}
          </View>
        );
      })}
    </View>
  );
}
