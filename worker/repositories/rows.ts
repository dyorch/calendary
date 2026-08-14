// Database row shapes. These mirror migrations/0001_init.sql exactly and
// never cross the HTTP boundary — services map them to camelCase DTOs.

export interface EventRow {
  id: number;
  slug: string;
  title: string;
  host_name: string;
  description: string | null;
  starts_at: string;
  venue: string | null;
  address: string | null;
  maps_url: string | null;
  dress_code: string | null;
  manage_token_hash: string;
  creator_key: string;
  created_at: string;
}

export interface RsvpRow {
  id: number;
  event_id: number;
  client_key: string;
  name: string;
  attending: number;
  guests: number;
  message: string | null;
  created_at: string;
}

export interface WishRow {
  id: number;
  event_id: number;
  client_key: string;
  name: string;
  message: string;
  created_at: string;
}

export interface SongRow {
  id: number;
  event_id: number;
  client_key: string;
  title: string;
  artist: string | null;
  suggested_by: string | null;
  created_at: string;
}

export interface SongWithVotesRow extends SongRow {
  votes: number;
  voted_by_me: number;
}

export interface RsvpSummaryRow {
  attending_count: number;
  total_guests: number;
  not_attending_count: number;
}
