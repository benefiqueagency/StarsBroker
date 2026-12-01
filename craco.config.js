const CracoLessPlugin = require('craco-less');

module.exports = {
	plugins: [
		{
			plugin: CracoLessPlugin,
			options: {
				lessLoaderOptions: {
					lessOptions: {
						modifyVars: {
							'@primary-color': '#2E354B',
							'@link-color': '#83F6B1',
							'@success-color': '#83F6B1',
							'@warning-color': '#F9E65C',
							'@error-color': '#FF8080',
							'@heading-color': '#eee',
							'@text-color': '#eee',
							'@text-color-secondary': '#91ACD4',
							'@disabled-color': '#4D5972',
							'@border-radius-base': '3px',
							'@border-color-base': '#d9d9d9',
						},
						javascriptEnabled: true,
					},
				},
			},
		},
	],
};
