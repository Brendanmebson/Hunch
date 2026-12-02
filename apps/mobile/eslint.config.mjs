import rootConfig from '../../eslint.config.mjs';

export default [...rootConfig, { ignores: ['babel.config.js', 'metro.config.js', 'tailwind.config.js', '.expo/**'] }];
