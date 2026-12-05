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
]);
