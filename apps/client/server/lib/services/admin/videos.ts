import {
  type AdminVideoDetailResource,
  type AdminVideoResource,
  NotFoundError,
  type Page,
} from "@watcher/common";
import { adminVideos, type repositoryTypes } from "@watcher/database";

import { AbstractService } from "#framework";
import { public_image_url } from "#server/utils/images";

type Filters = Omit<repositoryTypes.adminVideos.FindAllInput, "page" | "per_page">;

const to_resource = (row: repositoryTypes.adminVideos.AdminVideoRow): AdminVideoResource => ({
  id: row.id,
  service: row.service,
  service_id: row.service_id,
  title: row.title,
  duration: row.duration,
  content_type: row.content_type,
  thumbnail: public_image_url(row.thumbnail_small),
  created_at: row.created_at,
  last_synced_at: row.last_synced_at,
  checked_at: row.checked_at,
  channel: { id: row.channel_id, name: row.channel_name, logo: public_image_url(row.channel_logo) },
});

export default class AdminVideosService extends AbstractService {
  async list(filters: Filters, page: number, per_page: number): Promise<Page<AdminVideoResource>> {
    const { items, has_more } = await adminVideos.find_all({ ...filters, page, per_page });

    return { items: items.map(to_resource), has_more };
  }

  async find(id: string): Promise<AdminVideoDetailResource> {
    const row = await adminVideos.find_one({ id });
    if (!row) {
      throw new NotFoundError({ message: "video_not_found" });
    }

    const [guests, usage] = await Promise.all([
      adminVideos.find_guests({ video_id: id }),
      adminVideos.count_usage({ video_id: id }),
    ]);

    return {
      ...to_resource(row),
      description: row.description,
      url: row.url,
      thumbnail_large: row.thumbnail_large ? public_image_url(row.thumbnail_large) : "",
      palette: row.palette,
      guests: guests.map((guest) => ({
        key: guest.key,
        channel:
          guest.subscription_id && guest.name
            ? {
                id: guest.subscription_id,
                name: guest.name,
                logo: public_image_url(guest.logo ?? ""),
              }
            : null,
      })),
      usage,
    };
  }
}
