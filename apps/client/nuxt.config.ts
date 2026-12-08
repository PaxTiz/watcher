import { createRequire } from "node:module";

import { z } from "zod";

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",

  future: {
    compatibilityVersion: 5,
  },

  typescript: {
    strict: true,
  },

  devtools: { enabled: true },

  components: [{ path: "~/components", pathPrefix: false }],

  watcherUi: {
    css: ["~/assets/css/app.css"],
  },

  app: {
    head: {
      titleTemplate: "%s - Watcher",
      link: [
        {
          rel: "icon",
          type: "image/svg+xml",
          href: "/images/favicon.svg",
        },
      ],
    },
  },

  modules: [
    "@nuxtjs/color-mode",
    "@vueuse/nuxt",
    "nuxt-auth-utils",
    "nuxt-skew-protection",
    "@watcher/i18n",
    "@watcher/ui",
  ],

  colorMode: {
    preference: "dark",
    fallback: "dark",
    classSuffix: "",
  },

  auth: {
    webAuthn: true,
  },

  skewProtection: {
    updateStrategy: "sse",
  },

  vite: {
    optimizeDeps: {
      include: [
        "reka-ui",
        "date-fns",
        "date-fns/locale",
        "@videojs/html/i18n",
        "@videojs/html/video/player",
        "@videojs/html/video/skin",
        "@videojs/html/media/hlsjs-video",
        "@videojs/html/media/youtube-video",
        "vue-sonner",
        "zod/mini",
      ],
    },
  },

  vue: {
    compilerOptions: {
      isCustomElement: (tag) =>
        ["media-i18n", "video-player", "video-skin", "hlsjs-video", "youtube-video"].includes(tag),
    },
  },

  nitro: {
    // Server code imports everything explicitly (`nuxt/server`, `nitropack/runtime`,
    // `#framework/auth` for nuxt-auth-utils, `#server/...`): nothing is injected implicitly
    imports: {
      autoImport: false,
    },

    // Loaded by name in a pino worker: the bundler can't see it
    externals: {
      traceInclude: [createRequire(import.meta.url).resolve("pino-roll")],
    },

    experimental: {
      tasks: true,
      asyncContext: true,
    },

    scheduledTasks: {
      "0 * * * *": [
        "database:purge",
        "subscriptions:sync",
        "twitch:eventsub",
        "sync:health",
        "stats:snapshot",
      ],
      "*/10 * * * *": ["youtube:websub", "twitch:expire"],
      "* * * * *": ["youtube:feeds", "twitch:channels"],
    },

    storage: {
      oauth_tokens: { driver: "lru-cache" },

      sessions: { driver: "lru-cache", ttl: 30_000 },

      cache: { driver: "lru-cache", max: 500 },
    },
  },

  runtimeConfig: {
    public: {
      environment: z.enum(["local", "production"]).default("local"),
    },

    siteUrl: z.string().default(""),

    logLevel: z.enum(["trace", "debug", "info", "warn", "error", "fatal"]).optional(),

    images: {
      driver: z.enum(["filesystem", "s3"]).default("filesystem"),

      // Public URL of the bucket, for the `s3` driver (e.g. `https://<bucket>.s3.fr-par.scw.cloud`)
      publicUrl: z.string().default(""),

      s3: {
        endpoint: z.string().default(""), // e.g. `https://s3.fr-par.scw.cloud`
        region: z.string().default(""),
        bucket: z.string().default(""),
        accessKeyId: z.string().default(""),
        secretAccessKey: z.string().default(""),
        forcePathStyle: z.boolean().default(false), // `<endpoint>/<bucket>` instead of `<bucket>.<endpoint>`
        storageClass: z.string().default(""), // e.g. `ONEZONE_IA` for Scaleway One Zone (empty: the default of the provider)
      },
    },

    encryption: {
      credentials: {
        access_token: z.string(),
        refresh_token: z.string(),
      },
    },

    google: {
      apiKey: z.string(),
      websubSecret: z.string().default(""), // empty: no WebSub, the feeds are only polled
    },

    twitch: {
      playerClientId: z.string(),
      eventsubSecret: z.string().default(""), // empty: no EventSub, the lives are only polled
    },

    // Typed and completed by `nuxt-auth-utils` (empty strings by default): checked where used
    oauth: {
      google: {
        clientId: "",
        clientSecret: "",
      },

      twitch: {
        clientId: "",
        clientSecret: "",
      },
    },
  },
});
