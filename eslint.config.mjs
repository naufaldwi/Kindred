import firebaseRulesPlugin from '@firebase/eslint-plugin-security-rules';

export default [
  {
    ignores: ['dist/**/*', 'node_modules/**/*', 'rust_reference/**/*'],
  },
  firebaseRulesPlugin.configs['flat/recommended'],
];
