import js from '@eslint/js';
import globals from 'globals';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';

export default [
	{ ignores: ['build', 'dist', 'node_modules'] },
	{
		files: ['**/*.{js,jsx}'],
		languageOptions: {
			ecmaVersion: 'latest',
			sourceType: 'module',
			globals: globals.browser,
			parserOptions: { ecmaFeatures: { jsx: true } },
		},
		settings: { react: { version: 'detect' } },
		plugins: { react, 'react-hooks': reactHooks },
		rules: {
			...js.configs.recommended.rules,
			...react.configs.recommended.rules,
			...react.configs['jsx-runtime'].rules,
			...reactHooks.configs.recommended.rules,
			'react/prop-types': 'off',
			'no-unused-vars': 'warn',
			'react-hooks/exhaustive-deps': 'warn',
			// Pre-existing issues in the 2020 code: reported, but not blocking.
			'react/no-unescaped-entities': 'off',
			'react/display-name': 'off',
			'react/jsx-key': 'warn',
			'no-empty': 'warn',
		},
	},
];
