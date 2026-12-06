import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	PUBLIC_API_URL: {
		description: 'Base URL of the Payload CMS (without the /api suffix)',
		public: true,
		static: true
	}
});
