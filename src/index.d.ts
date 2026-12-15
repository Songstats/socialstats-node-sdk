type IdentifierValue<K extends string> = K extends
  | "apple_music_artist_id"
  | "apple_music_album_id"
  | "apple_music_track_id"
  | "beatport_label_id"
  | "beatport_album_id"
  | "tidal_artist_id"
  | "post_id"
  | "external_id"
  ? string | number
  : string;
type AtLeastOne<K extends string> = {
  [P in K]: Record<P, IdentifierValue<P>> & {
    [Q in Exclude<K, P>]?: IdentifierValue<Q>;
  };
}[K];
export interface SocialstatsClientOptions {
  apiKey: string;
  baseUrl?: string;
  timeoutMs?: number;
  maxRetries?: number;
  fetchImpl?: typeof fetch;
}
export class SocialstatsHTTPClient {
  constructor(options: SocialstatsClientOptions & { userAgent?: string });
  apiKey: string;
  baseUrl: string;
  timeoutMs: number;
  maxRetries: number;
  fetchImpl: typeof fetch;
  userAgent: string;
  request<T = unknown>(
    method: string,
    path: string,
    options?: {
      params?: Record<string, unknown>;
      json?: unknown;
      headers?: Record<string, string>;
    },
  ): Promise<T>;
  close(): Promise<void>;
}
export class SocialstatsError extends Error {
  constructor(message: string);
}
export class SocialstatsTransportError extends SocialstatsError {
  constructor(message: string, cause: unknown);
  cause: unknown;
}
export class SocialstatsAPIError extends SocialstatsError {
  constructor(
    message: string,
    statusCode: number,
    payload?: unknown,
    headers?: Record<string, string>,
  );
  statusCode: number;
  payload: unknown;
  headers: Record<string, string>;
}
export class SocialstatsClient {
  constructor(options: SocialstatsClientOptions);
  close(): Promise<void>;
  info: InfoAPI;
  creators: CreatorsAPI;
  posts: PostsAPI;
  oauth: OAuthAPI;
}
export interface InfoAPI {
  sources(): Promise<SourcesResponse>;
  status(): Promise<StatusResponse>;
  uptimeCheck(): Promise<UptimeCheckResponse>;
  uptime_check(): Promise<UptimeCheckResponse>;
  definitions(): Promise<DefinitionsResponse>;
}
export interface CreatorsAPI {
  info(params: CreatorInfoParams): Promise<CreatorInfoResponse>;
  stats(params: CreatorStatsParams): Promise<CreatorStatsResponse>;
  historicStats(
    params: CreatorHistoricStatsParams,
  ): Promise<CreatorHistoricStatsResponse>;
  audience(params: CreatorAudienceParams): Promise<CreatorAudienceResponse>;
  audienceDetails(
    params: CreatorAudienceDetailsParams,
  ): Promise<CreatorAudienceDetailsResponse>;
  activities(
    params: CreatorActivitiesParams,
  ): Promise<CreatorActivitiesResponse>;
  content(params: CreatorContentParams): Promise<CreatorContentResponse>;
  authorizedStats(params: CreatorStatsParams): Promise<CreatorStatsResponse>;
  authorizedHistoricStats(
    params: CreatorHistoricStatsParams,
  ): Promise<CreatorHistoricStatsResponse>;
  authorizedAudience(
    params: CreatorAudienceParams,
  ): Promise<CreatorAudienceResponse>;
  authorizedContent(
    params: CreatorContentParams,
  ): Promise<CreatorContentResponse>;
  topPosts(params: CreatorTopPostsParams): Promise<CreatorTopPostsResponse>;
  search(params: CreatorSearchParams): Promise<CreatorSearchResponse>;
  addLinkRequest(
    params: CreatorAddLinkRequestParams,
  ): Promise<CreatorAddLinkRequestResponse>;
  removeLinkRequest(
    params: CreatorRemoveLinkRequestParams,
  ): Promise<CreatorRemoveLinkRequestResponse>;
}
export interface PostsAPI {
  stats(params: PostStatsParams): Promise<PostStatsResponse>;
  historicStats(
    params: PostHistoricStatsParams,
  ): Promise<PostHistoricStatsResponse>;
  authorizedStats(params: PostStatsParams): Promise<PostStatsResponse>;
  authorizedHistoricStats(
    params: PostHistoricStatsParams,
  ): Promise<PostHistoricStatsResponse>;
}
export interface OAuthAPI {
  create(params: OAuthCreateParams): Promise<OAuthCreateResponse>;
  list(params?: OAuthListParams): Promise<OAuthListResult>;
  get(id: string | number): Promise<OAuthGetResponse>;
  revoke(id: string | number): Promise<OAuthRevokeResponse>;
  attemptStatus(stateToken: string): Promise<OAuthAttemptStatusResponse>;
}
export type SourcesResponse = {
  result: "success";
  message: string;
  sources: Array<{ id: string; name: string }>;
};
export type StatusResponse = {
  result: "success";
  message: string;
  status: Record<string, unknown>;
};
export type UptimeResponse = {
  result: "success" | "error";
  message: string;
  status: string;
};
export type UptimeCheckResponse = UptimeResponse;
export type DefinitionsResponse = {
  result: "success";
  message: string;
  definitions: {
    data_type_definitions: Record<string, unknown>;
    rank_type_definitions: Record<string, unknown>;
  };
};
export type CreatorIdentifier = AtLeastOne<
  | "socialstats_creator_id"
  | "instagram_creator_id"
  | "facebook_creator_id"
  | "youtube_creator_id"
  | "tiktok_creator_id"
>;
export type CreatorInfoResponse = {
  result: "success";
  message: string;
  creator_info: CreatorInfo;
};
export type CreatorInfo = {
  socialstats_creator_id: string;
  avatar: string | null;
  site_url: string;
  name: string;
  country?: string | null;
  bio?: string | null;
  links?: Array<CreatorLink>;
};
export type CreatorLink = {
  source: string;
  external_id: string;
  username: string | null;
  url: string;
  verified: boolean;
  authorization_status?: string;
  is_authorized: boolean;
};
export type CreatorInfoParams = CreatorIdentifier & { with_links?: boolean };
export type CreatorStatsResponse = CreatorSourceResponse & {
  stats: Array<SourcePayload>;
};
export type CreatorSourceResponse = {
  result: "success";
  message: string;
  creator_info: CreatorInfo;
  source_ids: Array<string>;
};
export type SourcePayload = {
  source: string;
  data: Record<string, unknown>;
  authorization_status?: string;
  is_authorized?: boolean;
  data_access_used?: "public" | "authorized";
};
export type CreatorStatsParams = CreatorIdentifier & {
  source?: string | readonly string[];
  data_access?: "auto" | "public";
};
export type CreatorHistoricStatsResponse = CreatorStatsResponse;
export type CreatorHistoricStatsParams = CreatorIdentifier & {
  source?: string | readonly string[];
  start_date?: string;
  end_date?: string;
  with_aggregates?: boolean;
  data_access?: "auto" | "public";
};
export type CreatorAudienceResponse = CreatorSourceResponse & {
  audience: Array<SourcePayload>;
};
export type CreatorAudienceParams = CreatorIdentifier & {
  source?: string | readonly string[];
  data_access?: "auto" | "public";
};
export type CreatorAudienceDetailsResponse = CreatorSourceResponse & {
  audience: Array<PublicSourcePayload>;
};
export type PublicSourcePayload = {
  source: string;
  data: Record<string, unknown>;
};
export type CreatorAudienceDetailsParams = CreatorIdentifier & {
  source?: string | readonly string[];
  country_code: string;
};
export type CreatorActivitiesResponse = CreatorSourceResponse & {
  data: Array<Record<string, unknown>>;
};
export type CreatorActivitiesParams = CreatorIdentifier & {
  source?: string | readonly string[];
  limit?: number;
  offset?: number;
  milestones?: boolean;
  comments?: boolean;
  tier?: number;
  data_access?: "auto" | "public";
};
export type CreatorContentResponse = CreatorSourceResponse & {
  content: Array<PublicContentSource>;
  next_url?: string;
};
export type PublicContentSource = {
  source: string;
  data: Array<PostListItem>;
  authorization_status?: string;
  is_authorized?: boolean;
  data_access_used?: "public" | "authorized";
};
export type PostListItem = {
  post_id: string;
  image_url: string | null;
  title: string | null;
  creator_name: string | null;
  media_type: string | null;
  posted_at: string | null;
  post_date: string | null;
  site_url: string;
  external_url: string | null;
  views_total: number;
  likes_total: number;
};
export type CreatorContentParams = CreatorIdentifier & {
  source?: string | readonly string[];
  limit?: number;
  offset?: number;
  start_date?: string;
  end_date?: string;
  with_links?: boolean;
  data_access?: "auto" | "public";
};
export type CreatorTopPostsResponse = CreatorSourceResponse & {
  data: Array<{
    source: string;
    authorization_status?: string;
    is_authorized?: boolean;
    data_access_used?: "public" | "authorized";
    metric?: string;
    scope?: "total";
    top_posts?: Array<{
      post_id?: string;
      image_url?: string | null;
      title?: string | null;
      creator_name?: string | null;
      media_type?: string | null;
      posted_at?: string | null;
      post_date?: string | null;
      site_url?: string;
      external_url?: string | null;
      rank_value?: number;
    }>;
  }>;
};
export type CreatorTopPostsParams = CreatorIdentifier & {
  source?: string | readonly string[];
  metric?:
    | "views"
    | "likes"
    | "comments"
    | "shares"
    | "media"
    | "saves"
    | "reposts";
  scope?: "total";
  limit?: number;
  offset?: number;
  start_date?: string;
  end_date?: string;
  with_links?: boolean;
  data_access?: "auto" | "public";
};
export type CreatorSearchResponse = {
  result: "success";
  message: string;
  results: Array<CreatorInfo>;
};
export type CreatorSearchParams = {
  q: string;
  limit?: number;
  offset?: number;
};
export type LinkRequestResponse = { result: "success"; message: string };
export type CreatorAddLinkRequestResponse = LinkRequestResponse;
export type CreatorAddLinkRequestParams = CreatorIdentifier & { link: string };
export type CreatorRemoveLinkRequestResponse = CreatorAddLinkRequestResponse;
export type CreatorRemoveLinkRequestParams = CreatorIdentifier & {
  link: string;
};
export type PostStatsResponse = {
  result: "success";
  message: string;
  post_info: PostInfo;
  stats: PostStats;
  comments?: Array<PostComments>;
  locations?: Array<Record<string, unknown>>;
  creator_info: CreatorInfo;
  authorization_status?: string;
  is_authorized?: boolean;
  data_access_used?: "public" | "authorized";
  demographics?: Record<string, unknown>;
  rankings?: Array<Record<string, unknown>>;
  retentions?: Record<string, unknown>;
};
export type PostInfo = {
  source: string;
  post_id: string;
  image_url: string | null;
  title: string | null;
  creator_name: string | null;
  media_type: string | null;
  posted_at: string | null;
  post_date: string | null;
  site_url: string;
  external_url: string | null;
};
export type PostStats = { general: MetricGroup; [key: string]: unknown };
export type MetricGroup = Record<string, MetricValues>;
export type MetricValues = Record<string, number | Record<string, number>>;
export type PostComments = {
  source: string;
  sentiments?: {
    overall_sentiment_score?: number;
    sentiment_category?: "negative" | "neutral" | "positive" | "very positive";
  };
  keywords?: Array<string>;
  comments?: Array<{
    sentiment?: number;
    category?: "negative" | "neutral" | "positive" | "very_positive";
  }>;
};
export type PostStatsParams = CreatorIdentifier &
  AtLeastOne<"post_id" | "id_unique" | "external_id"> & {
    source_id: "youtube" | "instagram" | "tiktok" | "facebook";
  } & {
    with_comments?: boolean;
    with_locations?: boolean;
    data_access?: "auto" | "public";
  };
export type PostHistoricResponse = {
  result: "success";
  message: string;
  history: Array<Record<string, unknown>>;
  post_info: PostInfo;
  creator_info: CreatorInfo;
  authorization_status?: string;
  is_authorized?: boolean;
  data_access_used?: "public" | "authorized";
};
export type PostHistoricStatsResponse = PostHistoricResponse;
export type PostHistoricStatsParams = CreatorIdentifier &
  AtLeastOne<"post_id" | "id_unique" | "external_id"> & {
    source_id: "youtube" | "instagram" | "tiktok" | "facebook";
  } & {
    start_date?: string;
    end_date?: string;
    data_access?: "auto" | "public";
  };
export type OAuthCreateResponse = {
  result: "success";
  message: string;
  authorization_url: string;
  state_token: string;
  expires_at: string;
  source_id: string;
  socialstats_creator_id: string;
  external_reference?: string | null;
};
export type OAuthCreateParams = CreatorIdentifier & {
  source_id: "instagram" | "facebook" | "tiktok" | "youtube";
  return_url?: string;
  external_reference?: string;
  platform?: string;
};
export type OAuthListResponse = {
  result: "success";
  message: string;
  authorizations: Array<OAuthAuthorization>;
};
export type OAuthAuthorization = {
  id?: number;
  socialstats_creator_id: string;
  source_id: string;
  entity_external_id: string;
  status:
    | "active"
    | "pending"
    | "failed"
    | "revoked"
    | "token_expired"
    | "expired_attempt"
    | "missing_scope"
    | "wrong_profile"
    | "wrong_source"
    | "provider_error"
    | "missing_facebook"
    | "missing_facebook_entity"
    | "instagram_unauthorized"
    | "facebook_unauthorized"
    | "missing_profile";
  is_authorized: boolean;
  external_reference?: string | null;
  message: string | null;
  authorized_at?: string | null;
  last_synced_at?: string | null;
  revoked_at?: string | null;
  expired_at?: string | null;
};
export type OAuthAttemptResponse = {
  result: "success" | "error";
  status:
    | "pending"
    | "active"
    | "failed"
    | "expired_attempt"
    | "missing_scope"
    | "wrong_profile"
    | "wrong_source"
    | "provider_error"
    | "revoked"
    | "missing_facebook"
    | "missing_facebook_entity"
    | "instagram_unauthorized"
    | "facebook_unauthorized"
    | "missing_profile";
  message: string;
  source_id: string;
  socialstats_creator_id: string;
  external_reference?: string | null;
  authorization?: OAuthAuthorization | null;
};
export type OAuthListResult = OAuthListResponse | OAuthAttemptResponse;
export type OAuthListParams = {
  source_id?: "instagram" | "facebook" | "tiktok" | "youtube";
  socialstats_creator_id?: string;
  instagram_creator_id?: string;
  facebook_creator_id?: string;
  youtube_creator_id?: string;
  tiktok_creator_id?: string;
  include_inactive?: boolean;
  state_token?: string;
};
export type OAuthAuthorizationResponse = {
  result: "success";
  message: string;
  authorization: OAuthAuthorization;
};
export type OAuthGetResponse = OAuthAuthorizationResponse;
export type OAuthRevokeResponse = OAuthGetResponse;
export type OAuthAttemptStatusResponse = OAuthAttemptResponse;
