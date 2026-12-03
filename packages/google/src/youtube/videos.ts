import { request_options, type Google } from "@watcher/common";
import { ofetch } from "ofetch";

import type { GoogleClient } from "../internal/client";
import { GoogleService } from "../internal/service";

export class YoutubeVideosService extends GoogleService {
  constructor(client: GoogleClient) {
    super(client);
  }

  async get_by_ids(data: { video_ids: Array<string> }) {
    const url = new URL("https://www.googleapis.com/youtube/v3/videos");
    url.searchParams.set("part", "contentDetails,snippet");
    url.searchParams.set("id", data.video_ids.join(","));

    const response = await ofetch<Google["Youtube"]["Videos"]["List"]>(url.toString(), {
      ...request_options("youtube.data.videos.list"),
      headers: { "X-Goog-Api-Key": this.client.settings.api_key },
    });

    return response.items;
  }
}
