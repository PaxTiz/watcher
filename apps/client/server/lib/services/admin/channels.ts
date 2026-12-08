import {
  type AdminChannelDetailResource,
  type AdminChannelResource,
  NotFoundError,
  type Paginated,
} from "@watcher/common";
import { adminChannels, type repositoryTypes } from "@watcher/database";

import { AbstractService } from "#framework";
import { public_image_url } from "#server/utils/images";

type Filters = Omit<repositoryTypes.adminChannels.FindAllInput, "page" | "per_page">;

const LATEST_VIDEOS_LIMIT = 12;

const to_resource = (row: repositoryTypes.adminChannels.AdminChannelRow): AdminChannelResource => ({
  id: row.id,
  service: row.service,
  service_id: row.service_id,
  name: row.name,
  slug: row.slug,
  url: row.url,
  logo: public_image_url(row.logo),
  followers: row.followers,
  videos: row.videos,
  sync: {
    last_synced_at: row.last_synced_at,
    last_video_at: row.last_video_at,
    checked_at: row.checked_at,
    next_check_at: row.next_check_at,
    failures: row.failures ?? 0,
    websub_expires_at: row.websub_expires_at,
    websub_renew_at: row.websub_renew_at,
    live_stream_id: row.live_stream_id,
    vods_due_at: row.vods_due_at,
  },
});

export default class AdminChannelsService extends AbstractService {
  async list(
    filters: Filters,
    page: number,
    per_page: number,
  ): Promise<Paginated<AdminChannelResource>> {
    const { items, total } = await adminChannels.find_all({ ...filters, page, per_page });

    return { items: items.map(to_resource), total, has_more: page * per_page < total };
  }

  async find(id: string): Promise<AdminChannelDetailResource> {
    const row = await adminChannels.find_one({ id });
    if (!row) {
      throw new NotFoundError({ message: "subscription_not_found" });
    }

    const videos = await adminChannels.find_latest_videos({
      service: row.service,
      channel_id: row.service_id,
      limit: LATEST_VIDEOS_LIMIT,
    });

    return {
      ...to_resource(row),
      latest_videos: videos.map(({ thumbnail_small, ...video }) => ({
        ...video,
        thumbnail: public_image_url(thumbnail_small),
      })),
    };
  }
}
