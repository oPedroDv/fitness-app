// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

/** Fronteiras da arquitetura (docs/decisions/0002): cada camada só importa as de baixo. */
const noAppRoutes = { group: ['@/app', '@/app/*'], message: 'Rotas (src/app) não são importadas: use a tela exportada pela feature.' };
const featureInternals = {
  group: ['@/features/*/*'],
  message: 'Outra feature só pelo index (`@/features/<área>`); dentro da própria feature, use caminho relativo.',
};
const noFeatures = { group: ['@/features', '@/features/*'], message: 'Esta camada não depende de features.' };
const rule = (...patterns) => ({ 'no-restricted-imports': ['error', { patterns }] });

/**
 * Hierarquia visual (docs/decisions/0004): texto só pelos papéis do `DSText`, sem tamanho, fonte ou peso escritos à mão.
 * Vale para todas as telas e para os componentes de composição do design system; os controles (botões, chips,
 * segmentado, campo, aviso) guardam a própria tipografia em `src/ui/inoveo`.
 */
const hierarchyMigrated = [
  'src/features/**',
  'src/app/**',
  'src/ui/inoveo/area-chart.tsx',
  'src/ui/inoveo/card.tsx',
  'src/ui/inoveo/card-header.tsx',
  'src/ui/inoveo/empty-state.tsx',
  'src/ui/inoveo/list-row.tsx',
  'src/ui/inoveo/section.tsx',
  'src/ui/inoveo/stack-header.tsx',
  'src/ui/inoveo/toggle.tsx',
];
const hierarchyOnly = {
  'no-restricted-syntax': [
    'error',
    {
      selector: 'Property[key.name=/^(fontSize|fontFamily|fontWeight)$/]',
      message:
        'Use um papel do DSText (`variant`, lista em src/ui/inoveo/tokens.ts, ADRs 0004 e 0005); não escreva fonte, tamanho ou peso na tela.',
    },
  ],
};

module.exports = defineConfig([
  expoConfig,
  { ignores: ['dist/*', 'src/api/schema.d.ts', 'docs/*'] },
  { files: ['src/app/**'], rules: rule(featureInternals) },
  {
    files: ['src/features/**'],
    rules: rule(noAppRoutes, featureInternals, {
      group: ['../../*'],
      message: 'Não atravesse para outra feature por caminho relativo: use `@/features/<área>`.',
    }),
  },
  {
    files: ['src/ui/**'],
    rules: rule(noAppRoutes, noFeatures, {
      group: ['@/api', '@/api/*', '@/auth', '@/auth/*'],
      message: 'O design system não conhece API nem sessão: receba dados por props.',
    }),
  },
  { files: ['src/lib/**', 'src/api/**', 'src/auth/**'], rules: rule(noAppRoutes, noFeatures) },
  { files: hierarchyMigrated, rules: hierarchyOnly },
]);
