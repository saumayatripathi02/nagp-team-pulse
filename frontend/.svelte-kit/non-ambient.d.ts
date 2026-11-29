
// this file is generated — do not edit it


declare module "svelte/elements" {
	export interface HTMLAttributes<T> {
		'data-sveltekit-keepfocus'?: true | '' | 'off' | undefined | null;
		'data-sveltekit-noscroll'?: true | '' | 'off' | undefined | null;
		'data-sveltekit-preload-code'?:
			| true
			| ''
			| 'eager'
			| 'viewport'
			| 'hover'
			| 'tap'
			| 'off'
			| undefined
			| null;
		'data-sveltekit-preload-data'?: true | '' | 'hover' | 'tap' | 'off' | undefined | null;
		'data-sveltekit-reload'?: true | '' | 'off' | undefined | null;
		'data-sveltekit-replacestate'?: true | '' | 'off' | undefined | null;
	}
}

export {};


declare module "$app/types" {
	type MatcherParam<M> = M extends (param : string) => param is (infer U extends string) ? U : string;

	export interface AppTypes {
		RouteId(): "/" | "/admin" | "/analytics" | "/challenges" | "/challenges/[id]" | "/habits" | "/login" | "/notifications" | "/recommendations" | "/register";
		RouteParams(): {
			"/challenges/[id]": { id: string }
		};
		LayoutParams(): {
			"/": { id?: string | undefined };
			"/admin": Record<string, never>;
			"/analytics": Record<string, never>;
			"/challenges": { id?: string | undefined };
			"/challenges/[id]": { id: string };
			"/habits": Record<string, never>;
			"/login": Record<string, never>;
			"/notifications": Record<string, never>;
			"/recommendations": Record<string, never>;
			"/register": Record<string, never>
		};
		Pathname(): "/" | "/admin" | "/analytics" | "/challenges" | `/challenges/${string}` & {} | "/habits" | "/login" | "/notifications" | "/recommendations" | "/register";
		ResolvedPathname(): `${"" | `/${string}`}${ReturnType<AppTypes['Pathname']>}`;
		Asset(): string & {};
	}
}