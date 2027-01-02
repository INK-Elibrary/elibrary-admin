"use client";

import PageContainer from "@/components/layout/page-container";
import { InteractiveLogsTable } from "@/components/uitripled/interactive-logs-table-shadcnui";
import { AuditDashboard } from "@/components/uitripled/web-performance-page-shadcnui";
import { useAuth } from "@/hooks/useAuth";
import { useRole } from "@/hooks/use-role";
import { useGetActivitiesQuery } from "@/services/activityApi";
import { IconHistory } from "@tabler/icons-react";
import { useEffect, useState } from "react";

const PAGE_SIZE = 10;

const ACTIONS = [
  "all",
  // Auth & security
  "AUTH_LOGIN_SUCCESS",
  "AUTH_LOGIN_FAILED",
  "AUTH_LOGIN_2FA_PENDING",
  "AUTH_LOGIN_2FA_SUCCESS",
  "AUTH_LOGIN_2FA_FAILED",
  "AUTH_OAUTH_LOGIN_SUCCESS",
  "AUTH_OAUTH_LOGIN_FAILED",
  "AUTH_LOGOUT",
  "AUTH_ACCOUNT_LOCKED",
  "AUTH_REGISTER",
  "AUTH_REGISTER_FAILED",
  "AUTH_TOKEN_REFRESH_FAILED",
  "AUTH_PASSWORD_CHANGED",
  "AUTH_PASSWORD_CHANGE_FAILED",
  "AUTH_PASSWORD_RESET_OTP_REQUESTED",
  "AUTH_PASSWORD_RESET_OTP_VERIFIED",
  "AUTH_PASSWORD_RESET_OTP_FAILED",
  "AUTH_PASSWORD_RESET_COMPLETED",
  "AUTH_PASSWORD_RESET_FAILED",
  "AUTH_2FA_SETUP_INITIATED",
  "AUTH_2FA_ENABLED",
  "AUTH_2FA_ENABLE_FAILED",
  "AUTH_2FA_DISABLED",
  "AUTH_2FA_DISABLE_FAILED",
  "AUTH_2FA_RECOVERY_REGENERATED",
  "AUTH_2FA_FACE_ENROLLED",
  "AUTH_2FA_FACE_VERIFIED",
  "AUTH_2FA_FACE_VERIFY_FAILED",
  "AUTH_ACCESS_DENIED",
  // Authorization & users
  "USER_CREATED",
  "USER_RESTORED",
  "USER_UPDATED",
  "USER_DELETED",
  "USER_STATUS_CHANGED",
  "USER_LIST_VIEWED",
  "USER_PROFILE_VIEWED",
  "USER_ROLE_UPDATED",
  "USER_ADMIN_PRIVILEGE_GRANTED",
  "USER_ADMIN_PRIVILEGE_REVOKED",
  "USER_PERMISSIONS_UPDATED",
  "ROLE_CREATED",
  "ROLE_UPDATED",
  "ROLE_DELETED",
  "ROLE_PERMISSIONS_UPDATED",
  "PERMISSION_CREATED",
  "PERMISSION_UPDATED",
  "PERMISSION_DELETED",
  "PERMISSION_ROLES_UPDATED",
  // Sensitive data & operations
  "SETTING_VIEWED",
  "SETTING_UPDATED",
  "BOOK_CREATED",
  "BOOK_UPDATED",
  "BOOK_DELETED",
  "BOOK_DOWNLOADS_VIEWED",
  "FILE_UPLOADED",
  "FILE_BULK_UPLOADED",
  "FILE_DELETED",
  "REPORT_VIEWED",
  "DATA_EXPORTED",
  "DOWNLOAD_HISTORY_VIEWED",
  // Legacy actions (historical entries)
  "created",
  "updated",
  "deleted",
  "restored",
  "uploaded",
  "login",
  "login_2fa_pending",
  "feedback_submitted",
  "feedback_updated",
  "feedback_deleted",
  "REPORT_EXPORTED",
] as const;

const RESOURCE_TYPES = [
  "all",
  "auth",
  "authorization",
  "user",
  "role",
  "permission",
  "setting",
  "book",
  "file",
  "report",
  "download",
  "category",
  "department",
  "material_type",
  "author",
  "editor",
  "publisher",
  "review",
  "feedback",
] as const;

export default function AuditLogsPage() {
  const { user } = useAuth();
  const { isAdmin } = useRole();
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [action, setAction] = useState("all");
  const [resourceType, setResourceType] = useState("all");
  const [status, setStatus] = useState("all");
  const [days, setDays] = useState("30");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 350);

    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const { data, isLoading, isFetching, isError, refetch } =
    useGetActivitiesQuery(
      {
        page,
        limit: PAGE_SIZE,
        search: search || undefined,
        action,
        type: resourceType,
        status: status === "all" ? undefined : status,
        days,
      },
      { skip: !isAdmin, refetchOnMountOrArgChange: 30 },
    );

  const activities = data?.data.activities ?? [];
  const pagination = data?.data.pagination;
  const total = pagination?.total ?? 0;
  const totalPages = Math.max(pagination?.totalPages ?? 1, 1);

  const resetFilters = () => {
    setSearchInput("");
    setSearch("");
    setAction("all");
    setResourceType("all");
    setStatus("all");
    setDays("30");
    setPage(1);
  };

  if (!user) {
    return (
      <PageContainer
        isloading
        pageTitle="Audit Logs"
        pageDescription="Review administrative and user activity."
      >
        <div />
      </PageContainer>
    );
  }

  return (
    <PageContainer
      scrollable
      access={isAdmin}
      pageTitle="Audit Logs"
      pageDescription="Review administrative and user activity across the library."
      accessFallback={
        <div className="text-center">
          <IconHistory className="text-muted-foreground mx-auto mb-3 size-8" />
          <p className="font-medium">Administrator access required</p>
          <p className="text-muted-foreground mt-1 text-sm">
            Only administrators can view audit logs.
          </p>
        </div>
      }
    >
      <AuditDashboard
        logs={activities}
        total={total}
        page={page}
        totalPages={totalPages}
        days={days}
        isLoading={isLoading}
        isFetching={isFetching}
        isError={isError}
        onRefresh={() => {
          void refetch();
        }}
      >
        <InteractiveLogsTable
          logs={activities}
          total={total}
          page={page}
          totalPages={totalPages}
          search={searchInput}
          action={action}
          resourceType={resourceType}
          status={status}
          days={days}
          actions={ACTIONS}
          resourceTypes={RESOURCE_TYPES}
          isLoading={isLoading}
          isFetching={isFetching}
          isError={isError}
          onSearchChange={setSearchInput}
          onActionChange={(value) => {
            setAction(value);
            setPage(1);
          }}
          onResourceTypeChange={(value) => {
            setResourceType(value);
            setPage(1);
          }}
          onStatusChange={(value) => {
            setStatus(value);
            setPage(1);
          }}
          onDaysChange={(value) => {
            setDays(value);
            setPage(1);
          }}
          onPageChange={setPage}
          onReset={resetFilters}
          onRefresh={() => {
            void refetch();
          }}
        />
      </AuditDashboard>
    </PageContainer>
  );
}
