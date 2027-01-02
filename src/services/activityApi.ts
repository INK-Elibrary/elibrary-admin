import { api } from "./api";

export interface AuditActivity {
  id: string;
  user: {
    name: string;
    email: string | null;
    initials: string;
    role: string;
  };
  action: string;
  target: string | null;
  type: string;
  metadata: Record<string, unknown> | null;
  timestamp: string;
  actorId?: string | null;
  actorRole?: string | null;
  resourceType?: string;
  resourceId?: string | null;
  status?: "SUCCESS" | "FAILURE";
  errorReason?: string | null;
  ipAddress?: string | null;
  userAgent?: string | null;
  requestId?: string | null;
  createdAt?: string;
}

interface ActivitiesResponse {
  success: boolean;
  data: {
    activities: AuditActivity[];
    pagination: {
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    };
  };
}

interface GetActivitiesParams {
  page?: number;
  limit?: number;
  search?: string;
  action?: string;
  type?: string;
  status?: string;
  resourceId?: string;
  requestId?: string;
  days?: string;
}

const activityApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getActivities: builder.query<ActivitiesResponse, GetActivitiesParams>({
      query: (params) => ({
        url: "/activities",
        params,
      }),
      providesTags: [{ type: "Activity", id: "LIST" }],
    }),
  }),
});

export const { useGetActivitiesQuery } = activityApi;

export default activityApi;
