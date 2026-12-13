/* eslint-disable global-require, import/no-extraneous-dependencies */
const postcssConfig = {
	plugins: [require('autoprefixer')],
};

// If we are in production mode, then add cssnano
if (process.env.NODE_ENV === 'production') {
	postcssConfig.plugins.push(
		require('cssnano')({
			// default preset, but leave calc() alone and strip all comments
			disable: ['calc'],
			options: { discardComments: { removeAll: true } },
		}),
	);
}

module.exports = postcssConfig;
